import React, { useCallback, useEffect, useState } from 'react';
import { Download, Search, X } from 'lucide-react';
import api from '../../utils/api';

type Customer = {
  id: string; name: string; email: string; phone: string; company: string;
  accountType: string; emailVerified: boolean; createdAt: string | null;
  trips: number; favoritesCount: number; passengersCount: number;
  favorites?: { id: string; label: string; address: string }[];
  passengers?: { id: string; name: string; email: string; phone: string }[];
  eaEmails?: string[];
};
const COLUMNS: { key: string; label: string }[] = [
  { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' }, { key: 'company', label: 'Company' },
  { key: 'accountType', label: 'Type' }, { key: 'verified', label: 'Verified' },
  { key: 'createdAt', label: 'Created' }, { key: 'trips', label: 'Trips' },
];
const fmtDate = (v: string | null) => (v ? new Date(v).toLocaleDateString() : '—');

export default function AdminCustomers() {
  const [rows, setRows] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [accountType, setAccountType] = useState('');
  const [verified, setVerified] = useState('');
  const [sort, setSort] = useState('createdAt');
  const [dir, setDir] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<Customer | null>(null);
  const limit = 25;
  const params = useCallback(() => ({ search, accountType, verified, sort, dir }), [search, accountType, verified, sort, dir]);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true); setError('');
      try {
        const { data } = await api.get('/admin/customers', { params: { ...params(), page, limit } });
        setRows(data.customers || []); setTotal(data.total || 0);
      } catch (e: any) {
        setError(e?.response?.status === 403 ? 'SUPERADMIN access required.' : 'Failed to load customers.');
        setRows([]); setTotal(0);
      } finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [params, page]);

  const toggleSort = (key: string) => {
    if (sort === key) setDir(dir === 'asc' ? 'desc' : 'asc');
    else { setSort(key); setDir('asc'); }
    setPage(1);
  };
  const openDetail = async (id: string) => {
    try { const { data } = await api.get(`/admin/customers/${id}`); setDetail(data.customer); }
    catch { setError('Failed to load customer detail.'); }
  };
  const exportCsv = async () => {
    try {
      const res = await api.get('/admin/customers/export.csv', { params: params(), responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const a = document.createElement('a'); a.href = url; a.download = 'customers.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch { setError('Failed to export customers.'); }
  };
  const pages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="p-4 sm:p-6 text-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div><h1 className="text-2xl font-semibold">Customers</h1>
        <p className="text-sm text-gray-500">{total} registered customer{total === 1 ? '' : 's'}</p></div>
        <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded bg-black px-4 py-2 text-sm text-white hover:bg-gray-800">
          <Download size={16} /> Export CSV</button>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        <label className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search name, email, phone, or company" aria-label="Search customers"
            className="w-full rounded border border-gray-300 py-2 pl-9 pr-3 text-sm" /></label>
        <select value={accountType} aria-label="Account type" onChange={(e) => { setAccountType(e.target.value); setPage(1); }} className="rounded border border-gray-300 px-3 py-2 text-sm">
          <option value="">All types</option><option value="personal">Personal</option><option value="corporate">Corporate</option></select>
        <select value={verified} aria-label="Verified" onChange={(e) => { setVerified(e.target.value); setPage(1); }} className="rounded border border-gray-300 px-3 py-2 text-sm">
          <option value="">Verified: all</option><option value="true">Verified</option><option value="false">Unverified</option></select>
      </div>
      {error && <div role="alert" className="mb-4 rounded bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div className="overflow-x-auto rounded border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600"><tr>
            {COLUMNS.map((c) => (
              <th key={c.key} className="px-4 py-3 font-medium">
                <button onClick={() => toggleSort(c.key)} aria-label={`Sort by ${c.label}`} className="hover:text-black">
                  {c.label}{sort === c.key ? (dir === 'asc' ? ' ↑' : ' ↓') : ''}</button></th>))}
            <th className="px-4 py-3" /></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">Loading…</td></tr>
            : rows.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No customers found.</td></tr>
            : rows.map((r) => (
              <tr key={r.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.name || '—'}</td>
                <td className="px-4 py-3">{r.email}</td><td className="px-4 py-3">{r.phone || '—'}</td>
                <td className="px-4 py-3">{r.company || '—'}</td>
                <td className="px-4 py-3 capitalize">{r.accountType}</td>
                <td className="px-4 py-3">{r.emailVerified ? <span className="rounded bg-green-100 px-2 py-0.5 text-green-800">Verified</span> : <span className="rounded bg-gray-100 px-2 py-0.5 text-gray-600">No</span>}</td>
                <td className="px-4 py-3 whitespace-nowrap">{fmtDate(r.createdAt)}</td>
                <td className="px-4 py-3">{r.trips}</td>
                <td className="px-4 py-3"><button onClick={() => openDetail(r.id)} className="text-blue-700 hover:underline">View</button></td>
              </tr>))}
          </tbody></table></div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-gray-500">Page {page} of {pages}</span>
        <div className="flex gap-2">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1 disabled:opacity-40">Previous</button>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
        </div></div>
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Customer detail">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded bg-white p-6">
            <div className="flex items-start justify-between">
              <div><h2 className="text-xl font-semibold">{detail.name || 'Customer'}</h2>
              <p className="text-sm text-gray-500">{detail.email}{detail.phone ? ` · ${detail.phone}` : ''}</p></div>
              <button onClick={() => setDetail(null)} aria-label="Close detail"><X size={20} /></button></div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-gray-500">Company</dt><dd>{detail.company || '—'}</dd></div>
              <div><dt className="text-gray-500">Type</dt><dd className="capitalize">{detail.accountType}</dd></div>
              <div><dt className="text-gray-500">Verified</dt><dd>{detail.emailVerified ? 'Yes' : 'No'}</dd></div>
              <div><dt className="text-gray-500">Created</dt><dd>{fmtDate(detail.createdAt)}</dd></div>
              <div><dt className="text-gray-500">Trips</dt><dd>{detail.trips}</dd></div>
            </dl>
            <h3 className="mt-6 font-medium">Favorite places ({detail.favorites?.length || 0})</h3>
            {detail.favorites?.length ? <ul className="mt-2 space-y-1 text-sm">{detail.favorites.map((f, i) => <li key={f.id || i}><span className="font-medium">{f.label || 'Place'}:</span> {f.address}</li>)}</ul>
              : <p className="mt-1 text-sm text-gray-500">None saved.</p>}
            <h3 className="mt-6 font-medium">Saved passengers ({detail.passengers?.length || 0})</h3>
            {detail.passengers?.length ? <ul className="mt-2 space-y-1 text-sm">{detail.passengers.map((p, i) => <li key={p.id || i}>{p.name}{p.email ? ` · ${p.email}` : ''}{p.phone ? ` · ${p.phone}` : ''}</li>)}</ul>
              : <p className="mt-1 text-sm text-gray-500">None saved.</p>}
            {!!detail.eaEmails?.length && <><h3 className="mt-6 font-medium">EA emails</h3><p className="mt-1 text-sm">{detail.eaEmails.join(', ')}</p></>}
          </div></div>)}
    </div>
  );
}
