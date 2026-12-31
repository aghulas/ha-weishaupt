"""Constants of the integration."""
from __future__ import annotations

DOMAIN = "weishaupt"

CONF_TRANSPORT = "transport"
TRANSPORT_EBUSD = "ebusd"
TRANSPORT_MQTT = "mqtt"
CONF_BASE_TOPIC = "base_topic"
DEFAULT_BASE_TOPIC = "weishaupt"

CONF_REQUEST_GAP = "request_gap"
CONF_CYCLIC_INTERVAL = "cyclic_interval"
CONF_COUNTER_INTERVAL = "counter_interval"
CONF_WRITES_ENABLED = "writes_enabled"
CONF_ALLOW_STOCK_WRITES = "allow_stock_writes"
CONF_TELEGRAM_DB = "telegram_db"
CONF_MAX_WRITES_PER_HOUR = "max_writes_per_hour"
DEFAULT_TELEGRAM_DB = "/share/ebusd/telegrams.db"  # the telegram log of the ebusd add-on of the test installation

# Load on the bus. No interval is established by a record: these are choices, explained in docs/manual.md.
DEFAULT_REQUEST_GAP = 2  # seconds between two requests that may go to the bus, whatever is due
MIN_REQUEST_GAP, MAX_REQUEST_GAP = 1, 30
DEFAULT_CYCLIC_INTERVAL = 300  # live values
MIN_CYCLIC_INTERVAL, MAX_CYCLIC_INTERVAL = 60, 3600
PASSIVE_INTERVAL = 30  # passive messages: read from ebusd's cache, never requested from the bus
PASSIVE_MAX_AGE = 900  # a passive value older than this is not shown
SETTING_INTERVAL = 6 * 3600  # settings and diagnostics: read at start, then rarely
DEFAULT_COUNTER_INTERVAL = 3600  # counters and the fault memory (ebusd mode; the bridge keeps its own hour)
# 10 minutes at least: one pass of the counters and fault memories of two gas boilers is 34 requests (68 s at the
# default gap), one of an oil boiler 36; any faster and they would take the bus from the live values. One hour at
# most: Home Assistant's long-term statistics are hourly, and a counter read less often leaves empty hours.
MIN_COUNTER_INTERVAL, MAX_COUNTER_INTERVAL = 600, 3600
PROGRAM_INTERVAL = 24 * 3600  # weekly programs
RETRY_INTERVAL = 60  # after a failed or invalid reading
NO_SIGNAL_PAUSE = 60  # no request while ebusd reports no signal
CONNECTION_RETRY = 30
# Seconds `homeassistant.update_entity` waits for the values it asked for; what is not read by then stays queued. Below
# the 10 s after which Home Assistant logs an update as slow; about four messages at the default gap.
REFRESH_WAIT = 9.0
FAILURES_BEFORE_UNKNOWN = 3  # consecutive failed readings before the value of a message is dropped

MANUFACTURER = "Weishaupt"
# a device type not listed (a later release of the definitions) has no model, nothing else
MODELS = {"boiler": "WTC", "oil_boiler": "WTC-OB", "gas_boiler_a": "WTC-A", "gas_boiler_a_early": "WTC-A",
          "manager": "WCM-KA", "module": "WCM-EM", "room": "WCM-FS", "solar": "WRSol"}
MODELS_BY_ID = {"solar-module": "WCM-SOL"}  # a device whose type covers two models (definitions 4.11.0)
# the boiler automats, gas (08/18; the WTC-A series at 08, definitions 3.1.0 and later, that of software 02.16 from 4.8.0) and oil (WTC-OB at 08,
# definitions 2.4.0 and later): never written by the integration itself, whatever the metadata says. The
# only way is the sequence of the bridge (`boiler_writes`), for the settings the bridge names
BOILER_DEVICE_TYPES = frozenset({"boiler", "oil_boiler", "gas_boiler_a", "gas_boiler_a_early"})
# the addresses of boilers 1 to 5: held also with a metadata file that gives them to a device of another type
BOILER_ADDRESSES = frozenset({"08", "18", "38", "78", "f8"})
DOCUMENTATION_URL = "https://github.com/aghulas/ha-weishaupt"

# Writes
EVENT_WRITE = f"{DOMAIN}_write"
EVENT_CHANGE = f"{DOMAIN}_change"  # one per change asked by a user, for the logbook (logbook.py)
PENDING_TTL = 900  # seconds a requested change of a regulation setting waits for its confirmation
JOURNAL_SIZE = 50  # writes kept for the diagnostics download
