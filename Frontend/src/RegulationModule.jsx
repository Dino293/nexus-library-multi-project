import { useEffect, useState } from 'react';
import { ArrowLeft, FilePlus, Search, Trash2, FileText } from 'lucide-react';
import { apiRequest } from './api';

export default function RegulationModule({ project, user, onBack }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [form, setForm] = useState({
    reg_number: '',
    year: new Date().getFullYear(),
    category: 'Peminjaman',
    title: '',
    summary: '',
  });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const canManage = ['super_admin', 'admin_project', 'staff'].includes(user.role);
  const canDelete = ['super_admin', 'admin_project'].includes(user.role);

  async function loadData() {
    try {
      const res = await apiRequest(`regulations&project_id=${project.id}`);
      setItems(res.regulations || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, [project.id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setNotice('');
    setError('');
    try {
      const res = await apiRequest('regulations', 'POST', {
        ...form,
        project_id: project.id,
        year: Number(form.year),
      });
      setNotice(res.message);
      setForm({ ...form, reg_number: '', title: '', summary: '' });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setNotice('');
    setError('');
    try {
      const res = await apiRequest('regulations', 'DELETE', { id });
      setNotice(res.message);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const categories = ['Semua', ...new Set(items.map((i) => i.category))];
  const filtered = items.filter((i) => {
    const matchCategory = categoryFilter === 'Semua' || i.category === categoryFilter;
    const q = search.toLowerCase();
    const matchSearch =
      i.title.toLowerCase().includes(q) ||
      i.reg_number.toLowerCase().includes(q) ||
      (i.summary || '').toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Semua Proyek
        </button>
        <span className="text-xs px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">
          /projects/{project.slug}
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-900">{project.name}</h2>
        <p className="text-sm text-slate-500 mt-1">{project.description}</p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
          {error}
        </div>
      )}
      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">
          {notice}
        </div>
      )}

      {canManage && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <FilePlus className="w-5 h-5 text-blue-600" />
            Tambah Peraturan / SOP Baru
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              required
              placeholder="Nomor (contoh: SOP-004/PERPUS)"
              value={form.reg_number}
              onChange={(e) => setForm({ ...form, reg_number: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Kategori (Peminjaman / Tata Tertib)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="number"
              min="2000"
              max="2100"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <input
            required
            placeholder="Judul Peraturan / SOP"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <textarea
            rows="2"
            placeholder="Ringkasan isi peraturan..."
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium px-5 py-2 cursor-pointer"
          >
            Simpan Peraturan
          </button>
        </form>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            placeholder="Cari nomor, judul, atau isi peraturan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl mt-0.5">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-slate-500">{item.reg_number}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                    {item.category}
                  </span>
                  <span className="text-xs text-slate-400">{item.year}</span>
                </div>
                <h3 className="font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{item.summary}</p>
              </div>
            </div>
            {canDelete && (
              <button
                onClick={() => handleDelete(item.id)}
                className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                title="Hapus peraturan"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
            Tidak ada peraturan yang cocok.
          </div>
        )}
      </div>
    </div>
  );
}
