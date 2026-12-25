import React, { useLayoutEffect, useRef, useState } from 'react';
import Icon, { IconTile } from '../../../components/Icon';

const inputClass = 'w-full px-3.5 py-2.5 rounded-lg bg-card border border-muted/40 text-sm';
const tabClass = 'flex-1 py-2 rounded-lg text-xs font-semibold transition-colors';

// Deletes one chosen record by its ID, or records found by title and date
const DeleteModal = ({ module, item, onClose, onDeleteById, onDeleteByTitleDate }) => {
  const [byId, setById] = useState(Boolean(item));
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [force, setForce] = useState(false);
  const [conflict, setConflict] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dialogRef = useRef(null);

  const titleLabel = module.titleLabel || 'Title';
  const dateLabel = module.dateLabel || 'Date';

  // The browser keeps the focus inside an open dialog and returns it afterwards
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const handleCancel = (e) => {
    e.preventDefault();
    onClose();
  };

  // A confirmed "delete all" must never carry over to a different search
  const changeSearch = (setValue) => (e) => {
    setValue(e.target.value);
    setForce(false);
    setConflict(null);
  };

  const switchMode = (value) => {
    setById(value);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = byId ? await onDeleteById(item.id) : await onDeleteByTitleDate(title.trim(), date.trim(), force);
      if (result?.conflict) {
        setConflict(result);
        setBusy(false);
      } else {
        onClose();
      }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-heading"
      onCancel={handleCancel}
      className="animate-rise m-auto p-0 w-[calc(100%-2rem)] max-w-lg rounded-xl bg-card text-ink shadow-xl backdrop:bg-black/60"
    >
      <form onSubmit={handleSubmit} className="p-6 space-y-5 text-sm">
        <div className="flex items-start justify-between gap-4">
          <IconTile name="trash" className="bg-danger/10 text-danger" />
          <div className="flex-1">
            <h3 id="delete-heading" className="font-heading text-xl text-danger">Delete a record</h3>
            <p className="text-muted text-xs mt-0.5">{module.name}. This cannot be undone. Files uploaded for it are deleted too.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg text-muted hover:bg-tile">
            <Icon name="close" />
          </button>
        </div>

        {item && (
          <div className="flex gap-1.5 p-1 rounded-lg bg-tile">
            {[true, false].map((value) => (
              <button
                key={String(value)}
                type="button"
                onClick={() => switchMode(value)}
                aria-pressed={byId === value}
                className={`${tabClass} ${byId === value ? 'bg-card text-danger shadow-sm' : 'text-muted'}`}
              >
                {value ? 'This record (by ID)' : `By ${titleLabel.toLowerCase()} and ${dateLabel.toLowerCase()}`}
              </button>
            ))}
          </div>
        )}

        {error && <p role="alert" className="p-3 rounded-lg bg-danger/10 text-danger">{error}</p>}

        {byId ? (
          <dl className="p-4 rounded-lg bg-band grid grid-cols-[auto,1fr] gap-x-4 gap-y-1.5">
            <dt className="text-muted">{titleLabel}</dt>
            <dd className="font-semibold">{item.title}</dd>
            <dt className="text-muted">{dateLabel}</dt>
            <dd>{item.date || item.dates || item.publishDate || item.year}</dd>
            <dt className="text-muted">ID</dt>
            <dd className="break-all">{item.id}</dd>
          </dl>
        ) : (
          <>
            <div>
              <label htmlFor="delete-title" className="block font-semibold mb-1">Exact {titleLabel.toLowerCase()}</label>
              <input id="delete-title" type="text" required value={title} onChange={changeSearch(setTitle)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="delete-date" className="block font-semibold mb-1">{dateLabel}</label>
              <input
                id="delete-date"
                type="text"
                required
                placeholder={module.dateExample || 'e.g. February 05, 2026 or 2026-02-05'}
                value={date}
                onChange={changeSearch(setDate)}
                className={inputClass}
              />
            </div>
          </>
        )}

        {!byId && conflict && (
          <div role="alert" className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 space-y-2">
            <p>{conflict.message}</p>
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} />
              Delete all {conflict.count} matching records
            </label>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="btn text-muted hover:bg-tile">Cancel</button>
          <button type="submit" disabled={busy || (!byId && conflict && !force)} className="btn bg-red-600 text-white hover:bg-red-700">
            <Icon name="trash" className="w-4 h-4" />
            {busy ? 'Deleting...' : force && !byId ? 'Delete all' : 'Delete'}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default DeleteModal;
