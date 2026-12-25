import React from 'react';
import Icon from '../../../components/Icon';

export const Spinner = () => (
  <span className="w-8 h-8 rounded-full border-2 border-tile border-t-heading animate-spin" />
);

export const Loading = () => (
  <div role="status" className="p-12 flex flex-col items-center gap-4 text-sm text-muted"><Spinner /> Loading...</div>
);

// Shown in place of the records: an empty list, or a problem
const Notice = ({ icon, title, text, role, children }) => (
  <div role={role} className="animate-rise bg-card rounded-xl p-12 flex flex-col items-center text-center border border-line">
    <span className="w-16 h-16 mb-4 flex items-center justify-center rounded-full bg-tile text-heading">
      <Icon name={icon} className="w-8 h-8" />
    </span>
    <p className="font-semibold">{title}</p>
    {text && <p className="text-muted text-sm mt-1">{text}</p>}
    {children}
  </div>
);

export default Notice;
