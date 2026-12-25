import React from 'react';
import Icon from './Icon';
import useTheme from '../hooks/useTheme';

const ThemeButton = ({ className }) => {
  const { dark, toggle } = useTheme();

  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} className={className}>
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  );
};

export default ThemeButton;
