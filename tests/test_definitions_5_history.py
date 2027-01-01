"""The history of the burner's entity over the rename of the definitions 5.0.0 (`burnerrunning`, `burnerheating`),
with Home Assistant's recorder: what was recorded before is there, under the same entity, after either order of update."""
from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.components.recorder.history import get_significant_states
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.components.recorder.common import async_wait_recording_done

from ha_common import make_entry, settled, setup
from test_definitions_5 import ORDERS, Bus, _burner, _customise, _metadata, _same, bundled_again  # noqa: F401
from test_gas_boiler_a import _single_gas_boiler_a


@pytest.fixture(autouse=True)
def _custom_integrations(recorder_mock, enable_custom_integrations):
    """As in conftest.py, after the recorder, which has to be set up before Home Assistant."""


@pytest.mark.parametrize("order", ["integration first", "definitions first"])
async def test_the_history_goes_on(hass, fake, order):
    _single_gas_boiler_a(fake, "ga12")
    start = dt_util.utcnow() - timedelta(minutes=1)
    bus, entry = Bus(fake), make_entry(hass, fake)
    recorded: list[int] = []
    for step, (metadata, ebusd) in enumerate(ORDERS[order]):
        _metadata(hass, metadata)
        bus.on(ebusd)
        if step:
            assert await hass.config_entries.async_reload(entry.entry_id)
            await hass.async_block_till_done()
        else:
            await setup(hass, entry)
            _customise(hass, _burner(hass, entry)[0].entity_id)
        await settled(hass, entry)
        _same(hass, entry, "ga12", metadata)
        await async_wait_recording_done(hass)
        found = await hass.async_add_executor_job(
            get_significant_states, hass, start, None, ["binary_sensor.my_burner"], None, True, False)
        recorded.append(sum(1 for state in found["binary_sensor.my_burner"] if state.state == "on"))
    assert recorded == sorted(set(recorded)) and recorded[0] >= 1  # every step adds to the same history
