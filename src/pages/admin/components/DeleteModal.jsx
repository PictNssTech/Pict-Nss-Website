import React, { useState } from 'react';

const DeleteModal = ({
  isOpen,
  onClose,
  activeModuleTitle,
  moduleKey,
  itemToDelete, // null if opening general "Delete by Title + Date"
  onDeleteById,
  onDeleteByTitleDate
}) => {
  // Mode: 'byId' or 'byTitleDate'
  const [mode, setMode] = useState(itemToDelete ? 'byId' : 'byTitleDate');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [force, setForce] = useState(false);
  const [conflictData, setConflictData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync mode when itemToDelete changes
  React.useEffect(() => {
    if (itemToDelete) {
      setMode('byId');
    } else {
      setMode('byTitleDate');
    }
    setTitle('');
    setDate('');
    setForce(false);
    setError('');
    setConflictData(null);
  }, [itemToDelete, isOpen]);

  // A confirmed "force delete" must never carry over to a different search
  const changeSearch = (setValue) => (e) => {
    setValue(e.target.value);
    setForce(false);
    setConflictData(null);
  };

  if (!isOpen) return null;

  const handleDeleteById = async () => {
    if (!itemToDelete) return;
    setLoading(true);
    setError('');
    try {
      await onDeleteById(itemToDelete.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to delete record.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteByTitleDate = async (e) => {
    e?.preventDefault();
    if (!title.trim() || !date.trim()) {
      setError('Both Title and Date are required.');
      return;
    }

    setLoading(true);
    setError('');
    setConflictData(null);

    try {
      const result = await onDeleteByTitleDate(title.trim(), date.trim(), force);
      if (result.conflict) {
        setConflictData(result);
      } else {
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete by title and date.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 transform animate-scale-up">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-red-600 to-rose-600 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-lg">Delete Record</h3>
              <p className="text-white/80 text-xs">Module: {activeModuleTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex border-b border-gray-100 bg-gray-50/70 p-1.5 gap-1.5 text-xs font-semibold">
          {itemToDelete && (
            <button
              type="button"
              onClick={() => {
                setMode('byId');
                setError('');
              }}
              className={`flex-1 py-2 rounded-xl transition-all ${
                mode === 'byId'
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Option 1: Delete Selected (by ID)
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMode('byTitleDate');
              setError('');
            }}
            className={`flex-1 py-2 rounded-xl transition-all ${
              mode === 'byTitleDate'
                ? 'bg-white text-red-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            Option 2: Delete by Title + Date
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Mode 1: By ID */}
          {mode === 'byId' && itemToDelete && (
            <div className="space-y-4 text-sm text-gray-700">
              <p className="text-gray-600">
                Are you sure you want to permanently delete this item? Files uploaded for it are deleted too.
              </p>
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-400">ID:</span>
                  <span className="font-mono text-xs text-gray-800 font-semibold">{itemToDelete.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-400">Title:</span>
                  <span className="text-xs font-semibold text-gray-900 text-right">{itemToDelete.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-400">Date:</span>
                  <span className="text-xs text-gray-700">{itemToDelete.date || itemToDelete.dates || itemToDelete.publishDate || 'N/A'}</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteById}
                  disabled={loading}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
                >
                  {loading ? 'Deleting...' : 'Confirm Delete (by ID)'}
                </button>
              </div>
            </div>
          )}

          {/* Mode 2: By Title + Date */}
          {mode === 'byTitleDate' && (
            <form onSubmit={handleDeleteByTitleDate} className="space-y-4 text-sm">
              <p className="text-xs text-gray-500">
                Enter the exact <span className="font-semibold text-gray-800">Title</span> and <span className="font-semibold text-gray-800">Date</span> of the document you wish to delete:
              </p>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Exact Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Blood Donation Drive 2026"
                  value={title}
                  onChange={changeSearch(setTitle)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Exact Date String <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. February 05, 2026 or 2026-02-05"
                  value={date}
                  onChange={changeSearch(setDate)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                />
              </div>

              {/* Conflict resolution banner */}
              {conflictData && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs space-y-2 animate-fade-in">
                  <div className="font-bold flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>Duplicate Matches Warning</span>
                  </div>
                  <p>{conflictData.message}</p>
                  <label className="flex items-center gap-2 font-medium cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={force}
                      onChange={(e) => setForce(e.target.checked)}
                      className="rounded text-red-600 focus:ring-red-500"
                    />
                    <span>Force delete all {conflictData.count} matches</span>
                  </label>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
                >
                  {loading ? 'Searching & Deleting...' : conflictData && force ? 'Force Delete All Matches' : 'Delete by Title + Date'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
