import React, { useState } from 'react';
import useAsync from '../../../hooks/useAsync';
import { adminRequest } from '../adminStore';

const loadPage = (page) => adminRequest(`/admin/audit-logs?page=${page}`);
const ACTIONS = { create: 'Added', update: 'Updated', delete: 'Deleted' };
const buttonClass = 'px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 disabled:opacity-40';

const AuditLog = () => {
  const [page, setPage] = useState(1);
  const { loading, error, data } = useAsync(loadPage, page);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-gray-100">
        <h2 className="text-2xl font-black text-secondary tracking-tight">Activity Log</h2>
        <p className="text-gray-500 text-sm mt-1">Who added, updated or deleted content, newest first.</p>
      </div>

      {loading && <p role="status" className="p-12 text-center text-sm text-gray-500">Loading...</p>}
      {error && <p role="alert" className="p-12 text-center text-sm text-red-600">{error.message}</p>}
      {data && data.total === 0 && <p className="p-12 text-center text-sm text-gray-500">Nothing has been changed yet.</p>}
      {data && data.total > 0 && (
        <>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  {['When', 'Who', 'Action', 'Module', 'Record'].map((heading) => (
                    <th key={heading} scope="col" className="px-4 py-3">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.items.map((item) => (
                  <tr key={item._id}>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500">{new Date(item.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3">{item.adminEmail}</td>
                    <td className="px-4 py-3 font-semibold">{ACTIONS[item.action]}</td>
                    <td className="px-4 py-3">{item.module}</td>
                    <td className="px-4 py-3" title={item.recordId}>{item.recordTitle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-center gap-3 text-xs text-gray-500">
            <button type="button" className={buttonClass} disabled={page === 1} onClick={() => setPage(page - 1)}>Newer</button>
            <span>Page {page} of {pages}</span>
            <button type="button" className={buttonClass} disabled={page >= pages} onClick={() => setPage(page + 1)}>Older</button>
          </div>
        </>
      )}
    </div>
  );
};

export default AuditLog;
