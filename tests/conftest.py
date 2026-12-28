"""Test set-up.

Run the suite with `scripts/test.sh`, which creates the environment of `requirements_test.txt`.

The modules without Home Assistant dependency (`report_core`, `ebusd`, `model`, `guard`, `writes`) are loaded on their own as
`weishaupt_core.*`. With a bare pytest (no Home Assistant test plugin) the tests of `test_ha_*.py` are not
collected and the asynchronous tests are skipped with a message, instead of failing.
"""
from __future__ import annotations

import importlib.util
import json
import os
import sys
import types
from collections import Counter
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "custom_components" / "weishaupt"
DATA = Path(__file__).resolve().parent / "data"
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(Path(__file__).resolve().parent))

sys.modules.setdefault("weishaupt_core", types.ModuleType("weishaupt_core")).__path__ = [str(SRC)]
for name in ("report_core", "ebusd", "model", "guard", "writes", "programs", "clock", "metadata_file"):
    spec = importlib.util.spec_from_file_location(f"weishaupt_core.{name}", SRC / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)

try:
    import pytest_homeassistant_custom_component  # noqa: F401
    HAVE_HA = True
except ImportError:
    HAVE_HA = False
    collect_ignore_glob = ["test_ha_*.py"]

import parts  # noqa: E402
from fake_ebusd import FakeEbusd  # noqa: E402


class Part:
    """One process of a run in parts: it keeps the files of its part (`TESTS_PART`) and records what it collected
    and ran (`TESTS_RECORD`), see `parts.py`."""

    def __init__(self) -> None:
        self.others: list[str] = []
        self.collected: list[str] = []
        self.ran: Counter[str] = Counter()

    @pytest.hookimpl(trylast=True)
    def pytest_collection_modifyitems(self, config, items):
        if not (part := os.environ.get("TESTS_PART")):
            return
        mine = parts.files_of(*parts.parse(part))
        others = [item for item in items if item.path.name not in mine]
        items[:] = [item for item in items if item.path.name in mine]
        self.others = [item.nodeid for item in others]
        config.hook.pytest_deselected(items=others)

    def pytest_collection_finish(self, session):
        self.collected = [item.nodeid for item in session.items] + self.others

    def pytest_runtest_logreport(self, report):
        self.ran[report.nodeid] += report.duration

    def pytest_sessionfinish(self):
        if folder := os.environ.get("TESTS_RECORD"):
            Path(folder).mkdir(parents=True, exist_ok=True)
            (Path(folder) / f"record-{os.getpid()}.json").write_text(
                json.dumps({"collected": self.collected, "ran": self.ran}), encoding="utf-8")


def pytest_configure(config):
    # with -n the tests run in the workers, the process that starts them has nothing to record
    if hasattr(config, "workerinput") or not config.getoption("numprocesses", None):
        config.pluginmanager.register(Part())


@pytest.fixture(scope="session")
def golden() -> dict:
    """Answers of a real ebusd (fork build 26.1) that loaded release 0.5.5, recorded without a bus."""
    return json.loads((DATA / "ebusd-golden.json").read_text(encoding="utf-8"))


@pytest.fixture
async def fake(golden, socket_enabled):
    server = FakeEbusd(golden)
    await server.start()
    yield server
    await server.stop()


if HAVE_HA:
    @pytest.fixture
    def hass_config_dir(tmp_path_factory):
        """An empty configuration folder for each test. The one of the test package is among its installed files:
        shared by every process that uses the environment, two runs at a time emptied it under each other."""
        import shutil
        folder = tmp_path_factory.mktemp("configuration")
        yield str(folder)
        shutil.rmtree(folder, ignore_errors=True)  # a definitions file is 15 MB, and pytest keeps its folders

    @pytest.fixture(autouse=True)
    def _custom_integrations(enable_custom_integrations):
        yield

    @pytest.fixture
    def entity_registry_enabled_by_default():
        """Create every entity enabled, for the tests about entities that are disabled when created."""
        from unittest.mock import PropertyMock, patch
        with patch("homeassistant.helpers.entity.Entity.entity_registry_enabled_default",
                   new_callable=PropertyMock, return_value=True):
            yield
else:
    import inspect

    @pytest.fixture
    def socket_enabled():
        yield

    def pytest_collection_modifyitems(items):
        skip = pytest.mark.skip(reason="needs the test environment: run scripts/test.sh")
        for item in items:
            if inspect.iscoroutinefunction(getattr(item, "function", None)) or "fake" in item.fixturenames:
                item.add_marker(skip)
