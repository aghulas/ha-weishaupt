/** What the panel holds of one installation beside its tree and readings, empty. Set when another installation is
 * chosen, so that nothing of the former one (a snapshot comparison, a copy of a program in preparation, a change
 * being typed, a read on demand, a choice of sensors to follow, the data logger's values) shows against the new one as if it were its own. */
export function freshInstallation() {
  return {
    _compare: undefined,
    _snapshots: undefined,
    _snapshotCache: {},
    _snapshotError: undefined,
    _deleting: undefined,
    _copy: undefined,
    _journal: undefined,
    _journalError: undefined,
    _faults: undefined,
    _editing: undefined,
    _draft: "",
    _rowResult: {},
    _weekDraft: {},
    _weekBase: {},
    _weekResult: {},
    _reads: {},
    _pending: {},
    _followNote: undefined,
    _dragPreview: undefined,
    _dragError: {},
    _logger: undefined, // the logger's choice: read again from this browser for the installation chosen
    _loggerData: undefined,
    _loggerHover: undefined,
    _navOpen: false,
    _unreadOpen: {},
  };
}
