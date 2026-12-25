import React, { useState, useEffect, useRef, useCallback } from 'react';
import Icon, { IconTile } from '../../../components/Icon';
import { loadItems, createItem, updateItem, deleteItem, deleteItemByTitleDate } from '../moduleApi';
import DeleteModal from './DeleteModal';
import Notice, { Loading } from './Notice';
import RecordCard from './RecordCard';
import RecordFilters from './RecordFilters';
import RecordForm from './RecordForm';
import Toast from './Toast';

const ALL = 'All';
const CARDS_AT_ONCE = 24;
const SEARCH_FIELDS = ['title', 'role', 'author', 'location', 'schoolName', 'category', 'shortDescription'];

const matches = (item, search) =>
  SEARCH_FIELDS.some((field) => String(item[field] || '').toLowerCase().includes(search.trim().toLowerCase()));

// The dashboard mounts a new workspace for each module, so nothing carries over
const ModuleWorkspace = ({ module }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filters, setFilters] = useState({ search: '', year: ALL, group: ALL });
  const [limit, setLimit] = useState(CARDS_AT_ONCE);
  const [editing, setEditing] = useState(null); // null, 'new' or the record being changed
  const [deleting, setDeleting] = useState(null); // null, 'search' or the record to delete
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const loadData = useCallback(async () => {
    try {
      setItems(await loadItems(module.key));
      setLoadError('');
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [module.key]);

  useEffect(() => {
    loadData();
    return () => clearTimeout(toastTimer.current);
  }, [loadData]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };

  const openForm = (target) => {
    setEditing(target);
    window.scrollTo(0, 0);
  };

  const handleSave = async (form, keepProgress) => {
    try {
      const saved =
        editing === 'new'
          ? await createItem(module.key, form, keepProgress)
          : await updateItem(module.key, editing.id, form, keepProgress);
      showToast(`${editing === 'new' ? 'Added' : 'Updated'} "${saved.title}".`);
      await loadData();
      setEditing(null);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    await deleteItem(module.key, id);
    await loadData();
    showToast('The record was deleted.');
  };

  const handleDeleteByTitleDate = async (title, date, force) => {
    const result = await deleteItemByTitleDate(module.key, title, date, force);
    if (!result.conflict) {
      await loadData();
      showToast(`Deleted ${result.deletedCount} record(s) matching "${title}".`);
    }
    return result;
  };

  const changeFilters = (changed) => {
    setFilters(changed);
    setLimit(CARDS_AT_ONCE);
  };

  const visibleItems = items.filter(
    (item) =>
      (filters.year === ALL || item.year === filters.year) &&
      (filters.group === ALL || item[module.filterBy] === filters.group) &&
      matches(item, filters.search)
  );

  const renderRecords = () => {
    if (loading) return <Loading />;
    if (loadError) {
      return (
        <Notice role="alert" icon="alert" title="Could not load the records" text={loadError}>
          <button type="button" onClick={loadData} className="btn-primary mt-5">Try again</button>
        </Notice>
      );
    }
    if (!visibleItems.length) {
      return (
        <Notice
          icon={items.length ? 'search' : module.icon}
          title="No records found"
          text={items.length ? 'Try another search or filter.' : 'Use "Upload New" to add the first one.'}
        />
      );
    }
    return (
      <>
        <div className="rise-in grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleItems.slice(0, limit).map((item) => (
            <RecordCard key={item.id} item={item} onEdit={() => openForm(item)} onDelete={() => setDeleting(item)} />
          ))}
        </div>
        {visibleItems.length > limit && (
          <div className="pt-3 text-center">
            <button type="button" onClick={() => setLimit(limit + CARDS_AT_ONCE)} className="btn-outline">
              Show more records ({visibleItems.length - limit} left)
            </button>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-card rounded-xl p-5 sm:p-6 border border-line flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <IconTile name={module.icon} />
          <div>
            <h2 className="font-heading text-2xl text-heading">
              {module.name} <span className="font-sans text-sm text-muted">({items.length})</span>
            </h2>
            <p className="text-muted text-sm mt-1">{module.description}</p>
          </div>
        </div>
        <div className="flex flex-wrap xl:flex-nowrap xl:flex-shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className={`btn bg-tile ${editing ? 'text-ink hover:bg-line' : 'text-heading'}`}
          >
            <Icon name="list" className="w-4 h-4" /> Read / Manage
          </button>
          <button type="button" onClick={() => openForm('new')} className="btn-primary">
            <Icon name="plus" className="w-4 h-4" /> Upload New
          </button>
          <button
            type="button"
            onClick={() => setDeleting('search')}
            className="btn border border-danger/30 text-danger hover:bg-danger/10"
          >
            <Icon name="trash" className="w-4 h-4" /> Delete by {module.titleLabel || 'Title'} + {module.dateLabel || 'Date'}
          </button>
        </div>
      </div>

      {editing ? (
        <RecordForm
          key={editing === 'new' ? 'new' : editing.id}
          module={module}
          item={editing === 'new' ? null : editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <>
          <RecordFilters all={ALL} items={items} filterBy={module.filterBy} filters={filters} onChange={changeFilters} />
          {renderRecords()}
        </>
      )}

      {deleting && (
        <DeleteModal
          module={module}
          item={deleting === 'search' ? null : deleting}
          onClose={() => setDeleting(null)}
          onDeleteById={handleDelete}
          onDeleteByTitleDate={handleDeleteByTitleDate}
        />
      )}
      {toast && <Toast {...toast} />}
    </div>
  );
};

export default ModuleWorkspace;
