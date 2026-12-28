"""The suite in parts (`parts.py`): no test file is left out, and a test that did not run is noticed."""
import pytest

import parts


@pytest.mark.parametrize("count", (1, 2, 3, 6, 9))
def test_each_file_is_in_exactly_one_part(count):
    files = sorted(path.name for path in parts.TESTS.glob("test_*.py"))
    assert sorted(file for part in range(1, count + 1) for file in parts.files_of(part, count)) == files


def test_a_file_without_a_duration_gets_a_part_and_the_longest_ones_are_spread():
    durations = {"a": 90.0, "b": 50.0, "c": 40.0, "gone": 500.0}
    assert parts.assign(["a", "b", "c"], durations, 2) == {"a": 1, "b": 2, "c": 2}
    assert parts.assign(["a", "b", "c", "new"], durations, 2).keys() == {"a", "b", "c", "new"}


@pytest.mark.parametrize("part", ("0/3", "4/3"))
def test_a_part_that_does_not_exist_is_refused(part):
    with pytest.raises(ValueError):
        parts.parse(part)


def test_the_records_tell_what_is_missing():
    both = ["t::a", "t::b"]
    first, second = {"collected": both, "ran": {"t::a": 1}}, {"collected": both, "ran": {"t::b": 1}}
    assert parts.problems([first, second]) == []
    assert parts.problems([first]) == ["never ran: t::b"]
    assert parts.problems([first, second, first]) == ["ran more often than collected: t::a"]
    assert parts.problems([first, {"collected": ["t::b"], "ran": {"t::b": 1}}]) == [
        "process 2 collected other tests than process 1"]
    assert parts.problems([]) and parts.problems([{"collected": [], "ran": {}}])
