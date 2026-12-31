"""The metadata file beside the configuration: which one is used, and why a file is not."""
import copy
import hashlib
import json

import pytest

from weishaupt_core.metadata_file import accepted, choose, version_tuple
from weishaupt_core.model import METADATA_FILE

BUNDLED = json.loads(METADATA_FILE.read_text(encoding="utf-8"))


def _release_of(version: str) -> str:
    return ".".join(map(str, version_tuple(version)))


def release(folder, version: str, change=None, schema=None, sums: str | None = None, name: str | None = None):
    """Write `weishaupt-metadata-<version>.json` and its `sha256sums-<version>.txt`, as a release has them."""
    folder.mkdir(exist_ok=True)
    data = copy.deepcopy(BUNDLED)
    data["definitions"]["version"] = version
    if schema is not None:
        data["schema"] = schema
    if change:
        change(data)
    text = json.dumps(data).encode()
    file = folder / (name or f"weishaupt-metadata-{version}.json")
    file.write_bytes(text)
    digest = sums or hashlib.sha256(text).hexdigest()
    (folder / f"sha256sums-{version}.txt").write_text(f"{digest}  {file.name}\n")
    return file


def test_without_a_folder_the_bundled_copy(tmp_path):
    choice = choose(tmp_path / "weishaupt")
    assert choice.source == "bundled" and choice.model.version == BUNDLED["definitions"]["version"]


def test_a_newer_verified_file_is_used(tmp_path):
    folder = tmp_path / "weishaupt"
    release(folder, "4.11.1")
    choice = choose(folder)
    assert (choice.source, choice.model.version, choice.refused) == ("weishaupt-metadata-4.11.1.json", "4.11.1", {})


def test_a_bad_checksum_is_refused(tmp_path):
    folder = tmp_path / "weishaupt"
    release(folder, "4.11.1", sums="0" * 64)
    choice = choose(folder)
    assert choice.source == "bundled" and "sha256" in choice.refused["weishaupt-metadata-4.11.1.json"]


def test_no_sums_file_is_refused(tmp_path):
    folder = tmp_path / "weishaupt"
    release(folder, "4.11.1")
    (folder / "sha256sums-4.11.1.txt").unlink()
    assert "sha256sums-4.11.1.txt" in choose(folder).refused["weishaupt-metadata-4.11.1.json"]


def test_a_newer_schema_is_refused(tmp_path):
    folder = tmp_path / "weishaupt"
    release(folder, "4.11.1", schema=2)
    choice = choose(folder)
    assert choice.source == "bundled" and "schema 2" in choice.refused["weishaupt-metadata-4.11.1.json"]


@pytest.mark.parametrize("version,why", [("6.0.0", "outside the range"), ("0.5.15", "outside the range"),
                                         ("3.0.1", "not newer")])
def test_a_version_out_of_range_or_not_newer_is_refused(tmp_path, version, why):
    folder = tmp_path / "weishaupt"
    release(folder, version)
    choice = choose(folder)
    assert choice.source == "bundled" and why in choice.refused[f"weishaupt-metadata-{version}.json"]


def test_a_file_whose_name_and_content_disagree_is_refused(tmp_path):
    folder = tmp_path / "weishaupt"
    release(folder, "4.11.1", change=lambda d: d["definitions"].update(version="0.5.10"))
    assert "it says definitions 0.5.10" in choose(folder).refused["weishaupt-metadata-4.11.1.json"]


def test_a_content_that_builds_no_model_is_refused(tmp_path):
    folder = tmp_path / "weishaupt"
    release(folder, "4.11.1", change=lambda d: d.pop("devices"))
    assert "does not build a model" in choose(folder).refused["weishaupt-metadata-4.11.1.json"]


def test_the_newest_valid_file_wins(tmp_path):
    folder = tmp_path / "weishaupt"
    release(folder, "4.11.1")
    release(folder, "4.11.2", sums="1" * 64)
    release(folder, "4.11.3", schema=3)
    choice = choose(folder)
    assert choice.model.version == "4.11.1"
    assert set(choice.refused) == {"weishaupt-metadata-4.11.2.json", "weishaupt-metadata-4.11.3.json"}


def test_accepted():
    assert accepted("0.6.0") and accepted("0.7.0") and accepted("1.3.0") and not accepted("0.5.15") and accepted("2.0.0") and accepted("2.9.9") and accepted("3.0.0") and accepted("3.9.9") and accepted("4.0.0") and accepted("4.9.9") and accepted("5.0.0") and accepted("5.9.9") and not accepted("6.0.0")


def test_pre_releases():
    """A pre-release of the definitions (`-rc.N`, a GitHub pre-release) counts as its release for the range, and
    comes before it in the order of the files."""
    from weishaupt_core.metadata_file import version_order, version_tuple
    assert accepted("4.0.0-rc.1") and accepted("4.1.0-rc.2") and accepted("5.0.0-rc.1") and not accepted("6.0.0-rc.1")
    assert version_tuple("4.0.0-rc.1") == version_tuple("4.0.0-rc.2") == (4, 0, 0)
    assert accepted("4.0.0-rc.2") and version_order("4.0.0-rc.2") == (4, 0, 0, 0, 2)
    # the bundled copy (2.7.0: 4.0.0; 2.7.0b2: 4.0.0-rc.2) is in the range the integration accepts
    assert accepted(BUNDLED["definitions"]["version"])
    assert version_order("4.0.0-rc.1") < version_order("4.0.0-rc.2") < version_order("4.0.0") < version_order("4.0.1-rc.1")
    with pytest.raises(ValueError):
        version_tuple("4.0.0-beta")


def test_a_pre_release_file_is_used_and_its_release_wins(tmp_path):
    folder = tmp_path / "weishaupt"
    release(folder, "4.11.1-rc.1")
    choice = choose(folder)
    assert (choice.source, choice.model.version) == ("weishaupt-metadata-4.11.1-rc.1.json", "4.11.1-rc.1")
    release(folder, "4.11.1-rc.2")
    release(folder, "4.11.1")
    assert choose(folder).model.version == "4.11.1"


def test_a_pre_release_of_the_bundled_version_is_not_newer(tmp_path):
    """The first pre-release of the bundled release is never newer than the bundled copy, whether that copy is the
    release (2.7.0 bundles 4.0.0) or a later pre-release of it (the beta 2.7.0b2 bundled 4.0.0-rc.2)."""
    folder = tmp_path / "weishaupt"
    first = f"{_release_of(BUNDLED['definitions']['version'])}-rc.1"
    release(folder, first)
    choice = choose(folder)
    assert choice.source == "bundled" and "not newer" in choice.refused[f"weishaupt-metadata-{first}.json"]


def test_the_release_of_a_bundled_pre_release_wins(tmp_path):
    """An older pre-release beside the configuration is refused. With a bundled pre-release (2.7.0b2: 4.0.0-rc.2) the
    release it comes before is used; with the release bundled (2.7.0: 4.0.0, 2.7.1: 4.1.0) the same release beside it
    is not newer."""
    folder = tmp_path / "weishaupt"
    bundled = BUNDLED["definitions"]["version"]
    target = _release_of(bundled)
    release(folder, f"{target}-rc.1")
    assert "not newer" in choose(folder).refused[f"weishaupt-metadata-{target}-rc.1.json"]
    release(folder, target)
    choice = choose(folder)
    if bundled == target:  # the release itself is bundled
        assert choice.source == "bundled" and "not newer" in choice.refused[f"weishaupt-metadata-{target}.json"]
    else:
        assert bundled.startswith(f"{target}-rc.")
        assert (choice.source, choice.model.version, choice.refused) == (f"weishaupt-metadata-{target}.json", target, {})
