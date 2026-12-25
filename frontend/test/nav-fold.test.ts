import assert from "node:assert/strict";
import { test } from "node:test";
import { groupOf, isOpen, loadFolds, navGroups, saveFold, startsFolded, UNFOLDED_UP_TO } from "../src/nav-fold.ts";

const ids = (...list: string[]): { id: string }[] => list.map((id) => ({ id }));
const memory = (): Pick<Storage, "getItem" | "setItem"> => {
  const kept: Record<string, string> = {};
  return { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } };
};

test("a small installation is unfolded and in the order of the tree, a larger one folded", () => {
  assert.equal(startsFolded(UNFOLDED_UP_TO), false);
  assert.equal(startsFolded(UNFOLDED_UP_TO + 1), true);
  assert.equal(isOpen({}, "manager", undefined, 3), true);
  assert.equal(isOpen({}, "manager", undefined, 20), false);
  const small = ids("manager", "boiler1", "system");
  assert.deepEqual(navGroups(small), [{ group: null, devices: small }]);
});

test("a large installation is in groups, numbers in their order", () => {
  const groups = navGroups(ids("boiler1", "boiler2", "manager", "module2", "room1", "room10", "room2", "solar", "boiler5", "system"));
  assert.deepEqual(groups.map((g) => [g.group, g.devices.map((d) => d.id)]), [
    ["boilers", ["boiler1", "boiler2", "boiler5"]],
    ["circuits", ["module2", "room1", "room2", "room10"]],
    ["installation", ["manager", "solar", "system"]],
  ]);
  // a cascade of several automats: by place, not by automat
  assert.deepEqual(navGroups(ids("boiler1", "boiler5", "gas-boiler-a-3", "manager", "oil-boiler-2", "room5", "room8"))[0].devices
    .map((d) => d.id), ["boiler1", "oil-boiler-2", "gas-boiler-a-3", "boiler5"]);
  assert.equal(groupOf("oil-boiler"), "boilers");
  assert.equal(groupOf("something-new"), "installation");
});

test("the device of the page shown is always unfolded, the others as chosen", () => {
  assert.equal(isOpen({ room1: false }, "room1", "room1", 20), true);
  assert.equal(isOpen({ room1: false }, "room1", "room2", 3), false);
  assert.equal(isOpen({ room1: true }, "room1", "room2", 20), true);
});

test("the choices made by hand are kept per installation, in the browser", () => {
  const storage = memory();
  saveFold(storage, "one", "room1", true);
  saveFold(storage, "one", "boiler1", false);
  assert.deepEqual(loadFolds(storage, "one"), { room1: true, boiler1: false });
  assert.deepEqual(loadFolds(storage, "two"), {});
  assert.deepEqual(loadFolds({ getItem: () => "not json" }, "one"), {});
  assert.deepEqual(loadFolds({ getItem: () => '{"room1":"yes"}' }, "one"), {});
  assert.deepEqual(loadFolds(undefined, "one"), {});
});
