import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import usePageTitle from '../hooks/usePageTitle';

const layout = 'px-4 flex flex-col items-center justify-center text-center';

// Short notice for an empty list
const Message = ({ icon = 'search', title, text, link, role, className = 'py-14', heading: Heading = 'h2', children }) => (
  <div role={role} className={`${layout} ${className}`}>
    <span className="w-20 h-20 mb-6 flex items-center justify-center rounded-full bg-tile text-heading">
      <Icon name={icon} className="w-10 h-10" />
    </span>
    <Heading className="text-3xl text-heading">{title}</Heading>
    {text && <p className="mt-3 text-muted max-w-md">{text}</p>}
    {link && <Link to={link.to} className="btn-primary mt-7">{link.label}</Link>}
    {children}
  </div>
);

// The same notice as a whole page
export const PageMessage = (props) => {
  usePageTitle(props.title);
  return <Message {...props} heading="h1" className="min-h-[65vh] py-16" />;
};

export default Message;
