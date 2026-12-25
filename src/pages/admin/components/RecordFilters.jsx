import React from 'react';
import Icon from '../../../components/Icon';
import { TEAM_GROUPS } from '../moduleForms';

const Choices = ({ label, icon, options, selected, onSelect }) => (
  <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
    <span className="mr-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
      <Icon name={icon} className="w-4 h-4" /> {label}:
    </span>
    {options.map((option) => (
      <button
        key={option}
        type="button"
        onClick={() => onSelect(option)}
        aria-pressed={option === selected}
        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition duration-200 active:scale-95 ${
          option === selected ? 'bg-action text-white' : 'bg-tile text-muted hover:text-heading hover:-translate-y-0.5'
        }`}
      >
        {option}
      </button>
    ))}
  </div>
);

const RecordFilters = ({ all, items, filterBy, filters, onChange }) => {
  const years = [...new Set(items.map((item) => item.year))].sort((a, b) => b - a);
  const set = (key) => (value) => onChange({ ...filters, [key]: value });

  return (
    <div className="bg-card rounded-xl p-4 border border-line flex flex-wrap items-center justify-between gap-4">
      <div className="relative w-full sm:w-72 text-muted">
        <Icon name="search" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          aria-label="Search records"
          placeholder="Search..."
          value={filters.search}
          onChange={(e) => set('search')(e.target.value)}
          className="w-full pl-10 pr-3 py-2 text-sm bg-card text-ink rounded-lg border border-muted/40"
        />
      </div>
      {filterBy && (
        <Choices icon="users" label="Group" options={[all, ...TEAM_GROUPS]} selected={filters.group} onSelect={set('group')} />
      )}
      <Choices icon="calendar" label="Year" options={[all, ...years]} selected={filters.year} onSelect={set('year')} />
    </div>
  );
};

export default RecordFilters;
