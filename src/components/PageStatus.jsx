import React from 'react';

// Full-page message shown while content loads, or when it could not be loaded
const PageStatus = ({ error }) => (
  <div className="min-h-screen bg-softGrey pt-24 pb-16 flex items-center justify-center">
    <div className="text-center px-4" role={error ? 'alert' : 'status'}>
      {error ? (
        <>
          <h1 className="text-2xl font-bold text-textDark mb-2">This page could not be loaded</h1>
          <p className="text-gray-600 mb-6">{error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-secondary text-white font-semibold rounded-xl hover:bg-secondary/90 transition-all duration-200"
          >
            Try Again
          </button>
        </>
      ) : (
        <p className="text-gray-600">Loading...</p>
      )}
    </div>
  </div>
);

export default PageStatus;
