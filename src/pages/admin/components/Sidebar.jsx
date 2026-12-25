import React, { useState } from 'react';
import Icon from '../../../components/Icon';
import { MAIN_MODULES, MORE_MODULES, AUDIT_LOG } from '../modules';

const itemClass = 'group w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-left transition-colors';
const iconClass = 'w-5 h-5 transition-transform duration-200 group-hover:scale-110';
const idleClass = 'text-muted hover:bg-tile hover:text-ink';

const Sidebar = ({ open, current, isSuperAdmin, onSelect, onLogout }) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreModules = isSuperAdmin ? [...MORE_MODULES, AUDIT_LOG] : MORE_MODULES;

  const renderItem = (module) => (
    <button
      key={module.key}
      type="button"
      onClick={() => onSelect(module)}
      aria-current={module === current ? 'page' : undefined}
      className={`${itemClass} ${module === current ? 'bg-action text-white shadow-soft' : idleClass}`}
    >
      <Icon name={module.icon} className={iconClass} />
      {module.name}
    </button>
  );

  return (
    <aside
      className={`fixed lg:sticky top-16 bottom-0 left-0 z-40 w-60 lg:h-[calc(100vh-4rem)] flex-shrink-0 bg-card border-r border-line
        flex flex-col justify-between transition-transform duration-200 lg:visible lg:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'
        }`}
    >
      <nav aria-label="Admin sections" className="p-4 space-y-1 overflow-y-auto">
        {MAIN_MODULES.map(renderItem)}
        <div className="pt-3 mt-3 border-t border-line space-y-1">
          <button
            type="button"
            onClick={() => setMoreOpen(!moreOpen)}
            aria-expanded={moreOpen}
            className={`${itemClass} ${idleClass} justify-between`}
          >
            <span className="flex items-center gap-3"><Icon name="menu" className={iconClass} /> More</span>
            <Icon name="chevronDown" className={`w-4 h-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
          </button>
          {moreOpen && moreModules.map(renderItem)}
        </div>
      </nav>

      <div className="p-4 border-t border-line space-y-1">
        <a href="/" target="_blank" rel="noopener noreferrer" className={`${itemClass} ${idleClass}`}>
          <Icon name="external" className={iconClass} />
          View website
        </a>
        <button type="button" onClick={onLogout} className={`${itemClass} text-danger hover:bg-danger/10`}>
          <Icon name="logout" className={iconClass} />
          Log out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
