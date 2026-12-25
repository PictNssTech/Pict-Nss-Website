import React from 'react';
import Icon from '../../../components/Icon';

const Toast = ({ message, type }) => (
  <div
    role={type === 'error' ? 'alert' : 'status'}
    className={`animate-rise !mt-0 fixed top-20 right-4 left-4 sm:left-auto sm:max-w-sm z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-semibold text-white flex items-center gap-3 ${
      type === 'error' ? 'bg-red-600' : 'bg-action'
    }`}
  >
    <Icon name={type === 'error' ? 'alert' : 'checkCircle'} />
    <span className="min-w-0 break-words">{message}</span>
  </div>
);

export default Toast;
