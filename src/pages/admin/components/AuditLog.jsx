import React, { useState } from 'react';
import Icon, { IconTile } from '../../../components/Icon';
import useAsync from '../../../hooks/useAsync';
import { adminRequest } from '../adminStore';
import Notice, { Loading } from './Notice';

const loadPage = (page) => adminRequest(`/admin/audit-logs?page=${page}`);
const ACTIONS = {
  create: { text: 'Added', icon: 'plus', color: 'text-good' },
  update: { text: 'Updated', icon: 'edit', color: 'text-heading' },
  delete: { text: 'Deleted', icon: 'trash', color: 'text-danger' }
};
const buttonClass = 'btn bg-card border border-line text-ink';

const Action = ({ name }) => {
  const { text, icon, color } = ACTIONS[name];
  return <span className={`flex items-center gap-1.5 ${color}`}><Icon name={icon} className="w-4 h-4" /> {text}</span>;
};

const AuditLog = () => {
  const [page, setPage] = useState(1);
  const { loading, error, data } = useAsync(loadPage, page);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-5">
      <div className="bg-card rounded-xl p-5 sm:p-6 border border-line flex items-center gap-4">
        <IconTile name="clock" />
        <div>
          <h2 className="text-2xl text-heading">Activity Log</h2>
          <p className="text-muted text-sm mt-1">Who added, updated or deleted content, newest first.</p>
        </div>
      </div>

      {loading && <Loading />}
      {error && <Notice role="alert" icon="alert" title="Could not load the log" text={error.message} />}
      {data && data.total === 0 && <Notice icon="clock" title="Nothing has been changed yet." />}
      {data && data.total > 0 && (
        <>
          <div className="bg-card rounded-xl border border-line overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-band text-xs text-muted uppercase">
                <tr>
                  {['When', 'Who', 'Action', 'Module', 'Record'].map((heading) => (
                    <th key={heading} scope="col" className="px-4 py-3">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((item) => (
                  <tr key={item._id} className="transition-colors hover:bg-band">
                    <td className="px-4 py-3 whitespace-nowrap text-muted">{new Date(item.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3">{item.adminEmail}</td>
                    <td className="px-4 py-3 font-semibold"><Action name={item.action} /></td>
                    <td className="px-4 py-3">{item.module}</td>
                    <td className="px-4 py-3" title={item.recordId}>{item.recordTitle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-center gap-3 text-xs text-muted">
            <button type="button" className={buttonClass} disabled={page === 1} onClick={() => setPage(page - 1)}>
              <Icon name="chevronLeft" className="w-4 h-4" /> Newer
            </button>
            <span>Page {page} of {pages}</span>
            <button type="button" className={buttonClass} disabled={page >= pages} onClick={() => setPage(page + 1)}>
              Older <Icon name="chevronRight" className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AuditLog;
