import React from 'react';
import { PageMessage } from './Message';

// Shown while a page loads, or when its content could not be loaded
const PageStatus = ({ error }) =>
  error ? (
    <PageMessage role="alert" icon="alert" title="This page could not be loaded" text={error.message}>
      <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-7">Try Again</button>
    </PageMessage>
  ) : (
    <div role="status" className="min-h-[80vh] flex flex-col items-center justify-center gap-4 text-muted">
      <span className="w-8 h-8 rounded-full border-2 border-tile border-t-heading animate-spin" />
      Loading...
    </div>
  );

export default PageStatus;
