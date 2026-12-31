"""Hook for a new definitions release: point WEISHAUPT_NEXT_METADATA at its `weishaupt-metadata-<v>.json` (with its
`sha256sums-<v>.txt` beside it) and run this file. It checks, without a release of the integration, that the file is
accepted beside the configuration and what it would bring: messages read without an entity name (they wait), types
the model does not know, writable settings. Skipped when the variable is not set (CI), but for the rule on what a
release may drop."""
from __future__ import annotations

import copy
import json
import os
import shutil
from pathlib import Path

import pytest

from custom_components.weishaupt.metadata_file import choose, version_tuple
from custom_components.weishaupt.model import METADATA_FILE, Model
from custom_components.weishaupt.mqtt_bridge import _mqtt_write_specs
from custom_components.weishaupt.writes import BOILER_REASON

NEXT = os.environ.get("WEISHAUPT_NEXT_METADATA")


def lost(before: Model, after: Model) -> list[str]:
    """The messages `after` no longer has although an entity of `before` may rest on them: not those it renames
    (`renamed_from`), nor those `before` held as hypotheses. A hypothesis is no promise: only the bridge's experimental
    reads show it, and a release may refute it or make it a second path at the level `service` (4.7.1: three
    temperatures of ga315)."""
    renamed = {m.renamed_from for m in after.messages.values() if m.renamed_from}
    return sorted(set(before.messages) - set(after.messages) - renamed - set(before.hypotheses))


def test_only_a_hypothesis_may_go_without_a_word():
    data = json.loads(METADATA_FILE.read_text(encoding="utf-8"))
    before = Model.from_dict(data)
    hypothesis, public = "ga315/AutomatOutputs", "ga315/AutomatIonisation"
    assert hypothesis in before.hypotheses and public in before.messages and public not in before.hypotheses
    for key, expected in ((hypothesis, []), (public, [public])):
        after = copy.deepcopy(data)
        del after["messages"][key]
        assert lost(before, Model.from_dict(after)) == expected
    # renamed: its entities follow
    after = copy.deepcopy(data)
    del after["messages"][public]
    after["messages"][hypothesis]["renamed_from"] = public
    assert lost(before, Model.from_dict(after)) == []


@pytest.mark.skipif(not NEXT, reason="WEISHAUPT_NEXT_METADATA not set")
def test_the_next_release_is_taken_and_complete(tmp_path):
    source = Path(NEXT)
    version = source.stem.removeprefix("weishaupt-metadata-")
    for name in (source.name, f"sha256sums-{version}.txt"):
        shutil.copyfile(source.parent / name, tmp_path / name)
    choice = choose(tmp_path)
    assert choice.source == source.name, choice.refused  # checksum, schema, version range, content
    model: Model = choice.model
    unnamed = [d.key for d in model.value_entities if not d.name.get("en")]
    assert unnamed == [], f"messages without an English label: {unnamed}"
    bundled = Model.load()
    added = sorted(set(model.messages) - set(bundled.messages))
    removed = sorted(set(bundled.messages) - set(model.messages))
    print(f"\n{version}: {len(model.messages)} messages, {len(added)} added, {len(removed)} removed; "
          f"{len(model.setting_entities)} settings entities; added: {added[:20]}")
    # every setting with write conditions is one this version writes, as far as the metadata decides (as through the bridge);
    # but for a value another device keeps, and the date and time broadcast, which has its own button
    settings = {m.key for m in model.messages.values() if m.write is not None and m.kind == "setting"}
    specs, reasons = _mqtt_write_specs(model, {m.circuit for m in model.messages.values()}, set(model.messages),
                                       int(version.split(".")[0]), version_tuple(version))
    left = {key: reasons.get(key) for key in settings - set(specs) if model.messages[key].shared_with is None}
    left.pop("broadcast/Datetime", None)
    # a boiler's own setting (P42 of the WTC-A 03.15, 4.10.0) is written by the bridge's sequence only: refused here, and so it stays
    left = {key: reason for key, reason in left.items()
            if (model.messages[key].write.risk, reason) != ("boiler", BOILER_REASON)}
    assert left == {}
    opened = sorted(settings - {m.key for m in bundled.messages.values() if m.write is not None})
    print(f"{len(opened)} settings opened: {opened}")
    # a message removed or renamed without `renamed_from` would orphan entities: the second number must change
    gone = lost(bundled, model)
    assert not gone or version.split(".")[1] != bundled.version.split(".")[1], gone
