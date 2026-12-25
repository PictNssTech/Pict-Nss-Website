import React from 'react';
import { PageMessage } from '../components/Message';

const NotFound = () => (
  <PageMessage
    title="Page Not Found"
    text="Oops! The page you're looking for doesn't exist. It might have been moved or deleted."
    link={{ label: 'Back to Home', to: '/' }}
  />
);

export default NotFound;
