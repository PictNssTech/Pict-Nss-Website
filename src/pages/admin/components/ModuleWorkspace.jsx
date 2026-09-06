import React, { useState, useEffect } from 'react';
import {
  getModuleItems,
  createModuleItem,
  updateModuleItem,
  deleteModuleItemById,
  deleteModuleItemsByIds,
  deleteModuleItemsBySection,
  deleteModuleItemByTitleAndDate,
  resetModuleData,
  archiveBatchToAlumni
} from '../adminStore';
import DeleteModal from './DeleteModal';
// import SectionLayoutDesigner from './SectionLayoutDesigner'; // Kept commented locally for future reference

const ModuleWorkspace = ({ moduleKey, moduleTitle, moduleDescription }) => {
  // State
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState('read'); // 'read' | 'upload' | 'edit'
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedSection, setSelectedSection] = useState('ALL'); // For team module
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  // Form State
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [formLoading, setFormLoading] = useState(false);

  // Delete Modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Selected IDs for multi-select / batch deletion
  const [selectedIds, setSelectedIds] = useState([]);

  // Load items when module changes
  useEffect(() => {
    loadData();
    setActiveTab('read');
    setEditingItem(null);
    setFormData({});
    setSelectedSection('ALL');
    setSelectedIds([]);
  }, [moduleKey]);

  const loadData = () => {
    const list = getModuleItems(moduleKey);
    setItems(list);
  };

  const toggleSelectItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllVisible = () => {
    if (selectedIds.length === filteredItems.length && filteredItems.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map((it) => it.id));
    }
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (
      window.confirm(
        `Are you sure you want to permanently delete ${selectedIds.length} selected member(s)? This action cannot be undone.`
      )
    ) {
      const res = deleteModuleItemsByIds(moduleKey, selectedIds);
      loadData();
      setSelectedIds([]);
      showToast(`Deleted ${res.deletedCount} selected record(s) successfully.`);
    }
  };

  const handleClearCurrentSection = () => {
    if (selectedSection === 'ALL') return;
    const sectionName =
      {
        core: 'Core Team',
        technical: 'Technical Team',
        officers: 'Program Officers',
        volunteers: 'Active Volunteers',
        alumni: 'Alumni & Former Leads'
      }[selectedSection] || selectedSection;

    if (
      window.confirm(
        `Are you sure you want to delete ALL members currently in "${sectionName}"? This action cannot be undone.`
      )
    ) {
      const res = deleteModuleItemsBySection(moduleKey, selectedSection);
      loadData();
      setSelectedIds([]);
      showToast(`Deleted all ${res.deletedCount} member(s) from "${sectionName}".`);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Extract unique years from items
  const availableYears = Array.from(
    new Set(
      items
        .map((it) => it.year || (it.date ? new Date(it.date).getFullYear() : null))
        .filter(Boolean)
    )
  ).sort((a, b) => b - a);

  // Filtered items
  const filteredItems = items
    .filter((it) => {
      if (moduleKey === 'team') {
        const matchesSection = selectedSection === 'ALL' || it.section === selectedSection;
        const textTarget = `${it.name || it.title || ''} ${it.role || ''} ${it.academicYear || ''} ${it.section || ''}`.toLowerCase();
        const matchesSearch = !searchQuery || textTarget.includes(searchQuery.toLowerCase());
        return matchesSection && matchesSearch;
      }
      const itYear = String(it.year || (it.date ? new Date(it.date).getFullYear() : ''));
      const matchesYear = selectedYear === 'ALL' || itYear === String(selectedYear);
      const textTarget = `${it.title || ''} ${it.location || ''} ${it.schoolName || ''} ${it.category || ''} ${it.shortDescription || ''}`.toLowerCase();
      const matchesSearch = !searchQuery || textTarget.includes(searchQuery.toLowerCase());
      return matchesYear && matchesSearch;
    })
    .sort((a, b) => {
      if (moduleKey === 'team') {
        // Sort by section priority, line, then order
        const sectionOrder = { officers: 1, technical: 2, core: 3, volunteers: 4, alumni: 5 };
        const secA = sectionOrder[a.section] || 9;
        const secB = sectionOrder[b.section] || 9;
        if (secA !== secB) return secA - secB;
        if ((a.line || 1) !== (b.line || 1)) return (a.line || 1) - (b.line || 1);
        return (a.orderInLine || 1) - (b.orderInLine || 1);
      }
      return 0;
    });

  // Handle opening upload form (accepts optional prefill for Layout Designer's "Add to Row" shortcut)
  const handleOpenUpload = (prefill = {}) => {
    setEditingItem(null);
    if (moduleKey === 'team') {
      setFormData({
        name: '',
        role: '',
        section: 'core',
        line: 1,
        orderInLine: 1,
        variant: 'default',
        academicYear: '2026–27',
        profilePic: '',
        linkedin: '',
        instagram: '',
        email: '',
        ...prefill, // override defaults with any pre-fill from Layout Designer
      });
    } else {
      setFormData({
        year: new Date().getFullYear(),
        date: new Date().toISOString().split('T')[0],
        volunteers: 30,
        category: moduleKey === 'gallery' ? 'Activities' : undefined
      });
    }
    setActiveTab('upload');
  };

  // Handle opening edit form
  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      ...item,
      name: item.name || item.title || '',
      line: item.line || 1,
      orderInLine: item.orderInLine || 1,
      variant: item.variant || 'default',
      section: item.section || 'core',
      academicYear: item.academicYear || '2026–27',
      galleryInput: Array.isArray(item.gallery) ? item.gallery.join('\n') : ''
    });
    setActiveTab('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle Form Submission (Create or Update)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const processed = { ...formData };
      if (moduleKey === 'team') {
        processed.name = processed.name || processed.title || 'Team Member';
        processed.title = processed.name; // Keep generic title/name compatibility
        processed.year = processed.year || (processed.academicYear ? parseInt(processed.academicYear) : 2026);
        processed.line = Number(processed.line) || 1;
        processed.orderInLine = Number(processed.orderInLine) || 1;
        processed.section = processed.section || 'core';
        processed.variant = processed.variant || 'default';
        processed.date = processed.academicYear || '2026–27';
      }
      if (processed.galleryInput) {
        processed.gallery = processed.galleryInput
          .split('\n')
          .map((url) => url.trim())
          .filter(Boolean);
        delete processed.galleryInput;
      }

      if (activeTab === 'upload') {
        const created = createModuleItem(moduleKey, processed);
        showToast(`Successfully added "${created.name || created.title || 'Record'}"!`);
      } else {
        const updated = updateModuleItem(moduleKey, editingItem.id, processed);
        showToast(`Successfully updated "${updated.name || updated.title || 'Record'}"!`);
      }

      loadData();
      setActiveTab('read');
      setEditingItem(null);
    } catch (err) {
      showToast(err.message || 'Error saving record', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  // Delete Actions
  const handleConfirmDeleteById = async (id) => {
    try {
      deleteModuleItemById(moduleKey, id);
      loadData();
      showToast(`Record ${id} was deleted successfully.`);
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const handleConfirmDeleteByTitleDate = async (title, date, force) => {
    const res = deleteModuleItemByTitleAndDate(moduleKey, title, date, force);
    if (!res.conflict) {
      loadData();
      showToast(`Deleted ${res.deletedCount} record(s) matching "${title}".`);
    }
    return res;
  };

  const handleResetData = () => {
    if (window.confirm(`Reset all ${moduleTitle} data back to original defaults?`)) {
      resetModuleData(moduleKey);
      loadData();
      showToast(`Restored original default data for ${moduleTitle}.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-semibold flex items-center gap-3 animate-slide-down ${
            toast.type === 'error'
              ? 'bg-red-600 text-white border border-red-700'
              : 'bg-secondary text-white border border-secondary/80'
          }`}
        >
          {toast.type === 'error' ? (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Module Title Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black text-secondary tracking-tight">{moduleTitle}</h2>
            <span className="px-3 py-1 rounded-full bg-primary/40 text-secondary text-xs font-bold">
              {items.length} items
            </span>
          </div>
          <p className="text-gray-500 text-sm mt-1">{moduleDescription}</p>
        </div>

        {/* Action Button Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('read')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'read'
                ? 'bg-secondary text-white shadow-md shadow-secondary/20'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            <span>Read / Manage</span>
          </button>

          <button
            type="button"
            onClick={handleOpenUpload}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'upload'
                ? 'bg-secondary text-white shadow-md shadow-secondary/20'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Upload New</span>
          </button>

          {/* Archive Core to Alumni (Team module only) */}
          {moduleKey === 'team' && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Are you sure you want to manually archive the 2026–27 Core Team heads to the Alumni section? This can be updated or undone at any time.')) {
                  archiveBatchToAlumni('2026–27');
                  loadData();
                  showToast('Core Team was successfully archived to Alumni.');
                }
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-all flex items-center gap-1.5"
              title="Manually archive 2026–27 Core Team to Alumni"
            >
              <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
              <span>Archive Core to Alumni</span>
            </button>
          )}

          {/* Layout Designer tab (Team module only) - Kept commented for future reference
          moduleKey === 'team' && (
            <button
              type="button"
              onClick={() => { setActiveTab('layout'); setSelectedIds([]); }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'layout'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-300/30'
                  : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
              }`}
              title="Open the visual section layout designer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              <span>Layout Designer</span>
            </button>
          ) */}

          <button
            type="button"
            onClick={() => {
              setItemToDelete(null);
              setDeleteModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-50 text-red-600 border border-rose-200 hover:bg-rose-100 transition-all flex items-center gap-2"
            title="Delete by Title and Date / Name and Role"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>Delete by Title+Date</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: READ / BROWSE */}
      {activeTab === 'read' && (
        <div className="space-y-6">
          {/* Filter and Search Bar */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder={moduleKey === 'team' ? 'Search members by name, role...' : `Search ${moduleTitle.toLowerCase()}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary"
              />
            </div>

            {/* Team Section Filter OR Year Filters */}
            {moduleKey === 'team' ? (
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <span className="text-xs font-semibold text-gray-400 mr-1">Section:</span>
                {[
                  { key: 'ALL', label: 'All' },
                  { key: 'technical', label: 'Technical Team' },
                  { key: 'core', label: 'Core Team' },
                  { key: 'officers', label: 'Program Officers' },
                  { key: 'alumni', label: 'Alumni & Leads' },
                  { key: 'volunteers', label: 'Volunteers' }
                ].map((sec) => {
                  const secCount = sec.key === 'ALL'
                    ? items.length
                    : items.filter((it) => it.section === sec.key).length;
                  const isSelected = selectedSection === sec.key;
                  return (
                    <button
                      key={sec.key}
                      type="button"
                      onClick={() => setSelectedSection(sec.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-secondary text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <span>{sec.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                          isSelected
                            ? 'bg-white/25 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {secCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <span className="text-xs font-semibold text-gray-400 mr-1">Year:</span>
                <button
                  type="button"
                  onClick={() => setSelectedYear('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    selectedYear === 'ALL'
                      ? 'bg-secondary text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  All
                </button>
                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      String(selectedYear) === String(yr)
                        ? 'bg-secondary text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Records Grid */}
          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
              <div className="w-14 h-14 mx-auto bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-gray-800">No records found</h3>
              <p className="text-gray-500 text-xs mt-1">Try resetting your search query or filter, or add a new record.</p>
              <button
                type="button"
                onClick={handleOpenUpload}
                className="mt-4 px-4 py-2 bg-secondary text-white text-xs font-bold rounded-xl shadow hover:bg-secondary/90 transition-all"
              >
                + {moduleKey === 'team' ? 'Add Team Member' : 'Upload First Record'}
              </button>
            </div>
          ) : moduleKey === 'team' ? (
            <div className="space-y-4">
              {/* Batch Action & Selection Toolbar */}
              <div className="bg-white px-5 py-3.5 rounded-2xl border border-gray-100 shadow-2xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSelectAllVisible}
                    className="text-xs font-bold text-gray-700 hover:text-secondary flex items-center gap-2 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.length > 0 && selectedIds.length === filteredItems.length}
                      readOnly
                      className="w-4 h-4 rounded text-secondary focus:ring-secondary/20 cursor-pointer"
                    />
                    <span>
                      {selectedIds.length === filteredItems.length && filteredItems.length > 0
                        ? 'Deselect All'
                        : `Select All (${filteredItems.length})`}
                    </span>
                  </button>

                  {selectedIds.length > 0 && (
                    <span className="text-xs bg-secondary/10 text-secondary font-bold px-2.5 py-0.5 rounded-full animate-fade-in">
                      {selectedIds.length} selected
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {/* Delete Selected (X) */}
                  {selectedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleDeleteSelected}
                      className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md shadow-red-600/20 transition-all flex items-center gap-1.5 animate-fade-in"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>Delete Selected ({selectedIds.length})</span>
                    </button>
                  )}

                  {/* Clear Entire Section */}
                  {selectedSection !== 'ALL' && filteredItems.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearCurrentSection}
                      className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                      title="Delete all members currently in this section"
                    >
                      <svg className="w-3.5 h-3.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>Clear Section ({filteredItems.length})</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Dedicated Team Members Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map((member) => {
                  const sectionLabels = {
                    technical: { label: 'Technical Team', color: 'bg-blue-100 text-blue-800' },
                    core: { label: 'Core Team', color: 'bg-emerald-100 text-emerald-800' },
                    officers: { label: 'Program Officer', color: 'bg-purple-100 text-purple-800' },
                    alumni: { label: 'Alumni & Leads', color: 'bg-amber-100 text-amber-800' },
                    volunteers: { label: 'Volunteer', color: 'bg-gray-100 text-gray-800' }
                  };
                  const secInfo = sectionLabels[member.section] || { label: member.section, color: 'bg-gray-100 text-gray-800' };
                  const isSelected = selectedIds.includes(member.id);

                  return (
                    <div
                      key={member.id}
                      className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group relative ${
                        isSelected ? 'border-secondary ring-2 ring-secondary/30' : 'border-gray-100'
                      }`}
                    >
                      {/* Checkbox in top-right for multi-select */}
                      <div className="absolute top-3.5 right-3.5 z-10">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectItem(member.id)}
                          className="w-4 h-4 rounded text-secondary focus:ring-secondary/20 cursor-pointer"
                          title="Select member for deletion"
                        />
                      </div>

                      <div className="p-5 flex items-start gap-4 pr-10">
                        {/* Photo / Avatar */}
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200">
                          <img
                            src={member.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name || 'Member')}&background=2e3191&color=fff&size=200`}
                            alt={member.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name || 'Member')}&background=2e3191&color=fff&size=200`;
                            }}
                          />
                        </div>

                      <div className="flex-grow min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${secInfo.color}`}>
                            {secInfo.label}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                            Row {member.line || 1} • #{member.orderInLine || 1}
                          </span>
                        </div>
                        <h3 className="font-bold text-gray-900 text-base truncate" title={member.name}>
                          {member.name}
                        </h3>
                        <p className="text-xs font-semibold text-secondary truncate mt-0.5" title={member.role}>
                          {member.role}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-2">
                          <span>{member.academicYear || '2026–27'}</span>
                          {member.variant === 'large' && (
                            <span className="text-amber-600 font-bold bg-amber-50 px-1.5 py-0.2 rounded">★ Lead</span>
                          )}
                          {member.linkedin && (
                            <span className="text-blue-600 font-semibold">LinkedIn ✓</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Actions Footer */}
                    <div className="px-5 py-3 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-gray-400 truncate max-w-[120px]">
                        ID: {member.id}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(member)}
                          className="px-3 py-1.5 bg-white border border-gray-200 hover:border-secondary hover:text-secondary rounded-lg text-xs font-bold text-gray-700 transition-all flex items-center gap-1 shadow-2xs"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setItemToDelete({ ...member, title: member.name });
                            setDeleteModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 bg-rose-50 hover:bg-red-600 hover:text-white rounded-lg text-xs font-bold text-red-600 transition-all flex items-center"
                          title="Delete Member"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          ) : (
            /* Standard Event Cards Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => {
                const previewImg = item.thumbnail || item.src || item.coverImage;
                const itemDate = item.date || item.dates || item.publishDate || item.eventDate || `Year ${item.year}`;

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                  >
                    {/* Top Media / Thumbnail */}
                    {previewImg && (
                      <div className="h-44 w-full bg-gray-100 overflow-hidden relative">
                        <img
                          src={previewImg}
                          alt={item.title || 'Preview'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=400';
                          }}
                        />
                        <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold">
                          {item.year || 'N/A'}
                        </div>
                        {item.category && (
                          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-secondary/90 text-white text-[11px] font-semibold">
                            {item.category}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Content */}
                    <div className="p-5 flex-grow">
                      <div className="flex items-center justify-between text-xs text-gray-400 mb-1 font-medium">
                        <span>{itemDate}</span>
                        {item.volunteers && (
                          <span className="text-secondary font-semibold">{item.volunteers} Volunteers</span>
                        )}
                      </div>

                      <h3 className="font-bold text-gray-900 text-base line-clamp-1 mb-1.5" title={item.title}>
                        {item.title || 'Untitled'}
                      </h3>

                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {item.shortDescription || item.description || item.subtitle || 'No description provided.'}
                      </p>

                      {item.location && (
                        <div className="mt-3 flex items-center text-xs text-gray-500 gap-1">
                          <svg className="w-3.5 h-3.5 text-accent flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          </svg>
                          <span className="truncate">{item.location}</span>
                        </div>
                      )}

                      {item.schoolName && (
                        <div className="mt-2 text-xs text-secondary font-medium">
                          🏫 {item.schoolName}
                        </div>
                      )}
                    </div>

                    {/* Card Actions Footer */}
                    <div className="px-5 py-3.5 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono text-gray-400 truncate max-w-[120px]" title={String(item.id)}>
                        ID: {item.id}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="px-3 py-1.5 bg-white border border-gray-200 hover:border-secondary hover:text-secondary rounded-lg text-xs font-bold text-gray-700 transition-all flex items-center gap-1 shadow-2xs"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span>Update</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setItemToDelete(item);
                            setDeleteModalOpen(true);
                          }}
                          className="px-2.5 py-1.5 bg-rose-50 hover:bg-red-600 hover:text-white rounded-lg text-xs font-bold text-red-600 transition-all flex items-center"
                          title="Delete by ID"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer Reset utility */}
          <div className="pt-6 text-center">
            <button
              type="button"
              onClick={handleResetData}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors underline cursor-pointer"
            >
              Reset {moduleTitle} to original seed data
            </button>
          </div>
        </div>
      )}

      {/* VIEW 2 & 3: UPLOAD / EDIT FORM (Matching user sketch) */}
      {(activeTab === 'upload' || activeTab === 'edit') && (
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-card border border-gray-100 max-w-3xl mx-auto">
          {/* Form Header */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-5 mb-6">
            <div>
              <h3 className="text-xl font-black text-secondary">
                {activeTab === 'upload'
                  ? (moduleKey === 'team' ? 'Add New Team Member' : `Upload New ${moduleTitle.replace('Settings', '')}`)
                  : `Update Record: ${editingItem?.name || editingItem?.title || ''}`}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {activeTab === 'upload'
                  ? (moduleKey === 'team'
                      ? 'Configure member position, row/order layout, and profile details for the public team page.'
                      : 'Fill in the information below. New items will automatically reflect in frontend routes (e.g. year 2027).')
                  : `Editing record with ID: ${editingItem?.id}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('read')}
              className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-800 bg-gray-100 rounded-xl"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-6">
            {moduleKey === 'team' ? (
              <>
                {/* Member Name */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Akshay Gadhve"
                    value={formData.name || formData.title || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-medium"
                  />
                </div>

                {/* Role / Designation with Quick Suggestion Chips */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Role / Designation <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] text-gray-400">Type any custom title or click below</span>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Overall Activity Head, Technical Head, Design Head..."
                    value={formData.role || ''}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-medium"
                  />
                  {/* Quick Chips */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {[
                      'Overall Activity Head',
                      'Technical Head',
                      'Public Relation Head',
                      'Treasurer',
                      'Design Head',
                      'Content Head',
                      'Data & CCA Head',
                      'Publicity Head',
                      'Social Media & Videography Head',
                      'Program Officer',
                      'NSS Volunteer & Developer',
                      'Active Volunteer',
                    ].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setFormData({ ...formData, role: chip })}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                          formData.role === chip
                            ? 'bg-secondary text-white shadow-sm'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section & Academic Year */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Section Placement <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.section || 'core'}
                      onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none bg-white font-medium"
                    >
                      <option value="core">Core Team (Student Leadership 2026–27)</option>
                      <option value="technical">Technical Team (Digital & Dev)</option>
                      <option value="officers">Program Officers & Mentors</option>
                      <option value="volunteers">Active Volunteers</option>
                      <option value="alumni">Alumni & Former Leads</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Academic Tenure / Year <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2026–27"
                      value={formData.academicYear || '2026–27'}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value, year: parseInt(e.target.value) || 2026 })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-medium"
                    />
                  </div>
                </div>

                {/* Visual Layout Designer: Row & Order Model */}
                <div className="p-4 sm:p-5 bg-gradient-to-br from-amber-50/50 via-white to-orange-50/40 rounded-2xl border border-amber-200/70 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <h4 className="text-xs font-black text-amber-900 uppercase tracking-wider">
                      Visual Layout Model (Row & Symmetrical Order)
                    </h4>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Cards sharing the same <strong>Row / Line #</strong> render side-by-side symmetrically (supporting up to 4–5 cards per row).
                    Use <strong>Order in Row</strong> to position cards from left to right.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Row / Line # <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="20"
                        required
                        placeholder="1"
                        value={formData.line !== undefined ? formData.line : 1}
                        onChange={(e) => setFormData({ ...formData, line: Number(e.target.value) })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-bold text-secondary bg-white"
                      />
                      <span className="text-[11px] text-gray-400 mt-1 block">1 = Top Row, 2 = 2nd Row...</span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Order in Row <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        required
                        placeholder="1"
                        value={formData.orderInLine !== undefined ? formData.orderInLine : 1}
                        onChange={(e) => setFormData({ ...formData, orderInLine: Number(e.target.value) })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-bold text-secondary bg-white"
                      />
                      <span className="text-[11px] text-gray-400 mt-1 block">Left-to-right (1, 2, 3...)</span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Card Variant
                      </label>
                      <select
                        value={formData.variant || 'default'}
                        onChange={(e) => setFormData({ ...formData, variant: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none bg-white font-medium"
                      >
                        <option value="default">Standard Card</option>
                        <option value="large">Featured / Large Card</option>
                        <option value="small">Compact Card (Volunteers)</option>
                      </select>
                      <span className="text-[11px] text-gray-400 mt-1 block">Visual prominence</span>
                    </div>
                  </div>
                </div>

                {/* Profile Photo URL & Local File Converter */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Profile Photo URL / Upload
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="https://res.cloudinary.com/... or /about/photo.jpg"
                      value={formData.profilePic || ''}
                      onChange={(e) => setFormData({ ...formData, profilePic: e.target.value })}
                      className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-mono text-xs"
                    />
                    <label className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-2 whitespace-nowrap">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                      <span>Choose Image File</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setFormData({ ...formData, profilePic: reader.result });
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>

                  {/* Live Avatar Preview */}
                  <div className="mt-3 flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <img
                      src={formData.profilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || 'NSS Head')}&background=0D5C75&color=fff&size=150`}
                      alt="Avatar preview"
                      className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                      onError={(e) => {
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name || 'NSS Head')}&background=0D5C75&color=fff&size=150`;
                      }}
                    />
                    <div>
                      <p className="text-xs font-bold text-gray-800">
                        {formData.name || 'Member Name Preview'}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {formData.profilePic ? 'Custom image loaded' : 'Auto UI-Avatars fallback active until custom photo is linked'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Social & Contact Links */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      LinkedIn Profile URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/username"
                      value={formData.linkedin || ''}
                      onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Instagram URL / Username
                    </label>
                    <input
                      type="text"
                      placeholder="https://instagram.com/username or @handle"
                      value={formData.instagram || ''}
                      onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="student@pict.edu or nss@pict.edu"
                      value={formData.email || ''}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Department / Branch / Role Subtitle
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Computer Engineering / E&TC"
                      value={formData.department || formData.subtitle || ''}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value, subtitle: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                    />
                  </div>
                </div>

                {/* Quote or Bio */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Quote / Personal Statement / Bio
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Dedicated to empowering communities and leading with the spirit of Not Me But You..."
                    value={formData.quote || formData.bio || ''}
                    onChange={(e) => setFormData({ ...formData, quote: e.target.value, bio: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                  />
                </div>
              </>
            ) : (
              <>
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Blood Donation Drive 2027"
                    value={formData.title || ''}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-medium"
                  />
                </div>

                {/* Year & Date Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Academic / Event Year <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="2000"
                      max="2100"
                      placeholder="e.g. 2027"
                      value={formData.year || ''}
                      onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. February 05, 2027 or 2027-02-05"
                      value={formData.date || formData.dates || formData.publishDate || ''}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none font-medium"
                    />
                  </div>
                </div>

                {/* Module-Specific Fields */}
                {moduleKey === 'activities' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Location
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. PICT Campus, Pune"
                        value={formData.location || ''}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Volunteer Count
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 40"
                        value={formData.volunteers || ''}
                        onChange={(e) => setFormData({ ...formData, volunteers: Number(e.target.value) })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                      />
                    </div>
                  </div>
                )}

                {moduleKey === 'schoolteaching' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Week Label <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Week 27"
                        value={formData.weekLabel || ''}
                        onChange={(e) => setFormData({ ...formData, weekLabel: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        School Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Vimlabai Lunkad Vidyalaya"
                        value={formData.schoolName || ''}
                        onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Target Class / Standard
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 1st - 7th Standard"
                        value={formData.targetClass || ''}
                        onChange={(e) => setFormData({ ...formData, targetClass: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                      />
                    </div>
                  </div>
                )}

                {moduleKey === 'gallery' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Category <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.category || 'Activities'}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none bg-white font-medium"
                      >
                        <option value="Activities">Activities</option>
                        <option value="Camps">Camps</option>
                        <option value="SchoolTeaching">School Teaching</option>
                        <option value="Magazine">Magazine</option>
                        <option value="General">General</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Photo URL (Cloudinary / Web) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="url"
                        required
                        placeholder="https://res.cloudinary.com/..."
                        value={formData.src || ''}
                        onChange={(e) => setFormData({ ...formData, src: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                      />
                    </div>
                  </div>
                )}

                {moduleKey === 'magazine' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Subtitle
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Journey of Service"
                        value={formData.subtitle || ''}
                        onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Total Pages
                      </label>
                      <input
                        type="number"
                        min="1"
                        placeholder="24"
                        value={formData.totalPages || ''}
                        onChange={(e) => setFormData({ ...formData, totalPages: Number(e.target.value) })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Accent Color
                      </label>
                      <input
                        type="color"
                        value={formData.accentColor || '#1E40AF'}
                        onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                        className="w-full h-11 p-1 rounded-xl border border-gray-200 cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {/* Thumbnail / Cover Image (unless gallery module which has src) */}
                {moduleKey !== 'gallery' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Primary Thumbnail / Cover Image URL (Cloudinary)
                    </label>
                    <input
                      type="url"
                      placeholder="https://res.cloudinary.com/..."
                      value={formData.thumbnail || formData.coverImage || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          thumbnail: e.target.value,
                          coverImage: e.target.value
                        })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                    />
                    {(formData.thumbnail || formData.coverImage) && (
                      <div className="mt-2 flex items-center gap-3">
                        <img
                          src={formData.thumbnail || formData.coverImage}
                          alt="Thumbnail preview"
                          className="w-16 h-12 rounded-lg object-cover border border-gray-200"
                          onError={(e) => (e.target.style.display = 'none')}
                        />
                        <span className="text-xs text-gray-400">Live preview of thumbnail</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Short Description */}
                {moduleKey !== 'gallery' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Short Description
                    </label>
                    <textarea
                      rows={2}
                      placeholder="A concise summary displayed on cards..."
                      value={formData.shortDescription || ''}
                      onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                    />
                  </div>
                )}

                {/* Detailed Description */}
                {moduleKey !== 'gallery' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Full Detailed Description
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Full narrative description of the event or report..."
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                    />
                  </div>
                )}

                {/* Gallery URLs (Multiple images support) */}
                {(moduleKey === 'activities' || moduleKey === 'camps' || moduleKey === 'schoolteaching') && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Event Gallery Images (one Cloudinary URL per line)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="https://res.cloudinary.com/...\nhttps://res.cloudinary.com/..."
                      value={formData.galleryInput !== undefined ? formData.galleryInput : (Array.isArray(formData.gallery) ? formData.gallery.join('\n') : '')}
                      onChange={(e) => setFormData({ ...formData, galleryInput: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 font-mono text-xs focus:ring-2 focus:ring-secondary/20 focus:border-secondary outline-none"
                    />
                  </div>
                )}
              </>
            )}

            {/* Submit Bar */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setActiveTab('read')}
                className="px-5 py-3 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formLoading}
                className="px-8 py-3 bg-secondary text-white font-bold text-sm rounded-xl shadow-lg hover:bg-secondary/90 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                {formLoading ? 'Saving...' : activeTab === 'upload' ? 'Publish Record' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VIEW 4: LAYOUT DESIGNER (Team module only) - Kept commented for future reference
      activeTab === 'layout' && moduleKey === 'team' && (
        <SectionLayoutDesigner
          moduleKey={moduleKey}
          items={items}
          onRefresh={loadData}
          showToast={showToast}
          onAddToRow={(section, lineNum) => {
            const existingInRow = items.filter(
              (it) => it.section === section && (it.line || 1) === lineNum
            );
            handleOpenUpload({
              section,
              line: lineNum,
              orderInLine: existingInRow.length + 1,
            });
          }}
        />
      ) */}

      {/* Delete Modal for both ID & Title+Date */}

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setItemToDelete(null);
        }}
        activeModuleTitle={moduleTitle}
        moduleKey={moduleKey}
        itemToDelete={itemToDelete}
        onDeleteById={handleConfirmDeleteById}
        onDeleteByTitleDate={handleConfirmDeleteByTitleDate}
      />
    </div>
  );
};

export default ModuleWorkspace;
