import { useEffect, useState } from 'react';
import { ArrowLeft, PlusCircle, Trash2, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { apiRequest } from './api';

export default function FinanceModule({ project, user, onBack }) {
  const [summary, setSummary] = useState({ total_income: 0, total_expense: 0, balance: 0 });
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    type: 'income',
    category: 'Denda Buku',
    description: '',
    amount: '',
    transaction_date: new Date().toISOString().slice(0, 10),
  });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const canManage = ['super_admin', 'admin_project', 'staff'].includes(user.role);
  const canDelete = ['super_admin', 'admin_project'].includes(user.role);

  const rupiah = (n) => `Rp${Number(n || 0).toLocaleString('id-ID')}`;

  async function loadData() {
    try {
      const res = await apiRequest(`finance/transactions&project_id=${project.id}`);
      setSummary(res.summary || { total_income: 0, total_expense: 0, balance: 0 });
      setTransactions(res.transactions || []);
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
      const res = await apiRequest('finance/transactions', 'POST', {
        ...form,
        project_id: project.id,
        amount: Number(form.amount),
      });
      setNotice(res.message);
      setForm({ ...form, description: '', amount: '' });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setNotice('');
    setError('');
    try {
      const res = await apiRequest('finance/transactions', 'DELETE', { id });
      setNotice(res.message);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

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
        <span className="text-xs px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
          /projects/{project.slug}
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-900">{project.name}</h2>
        <p className="text-sm text-slate-500 mt-1">{project.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Pemasukan</p>
            <p className="text-lg font-bold text-emerald-700">{rupiah(summary.total_income)}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Pengeluaran</p>
            <p className="text-lg font-bold text-red-700">{rupiah(summary.total_expense)}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Saldo Kas Saat Ini</p>
            <p className="text-lg font-bold text-blue-700">{rupiah(summary.balance)}</p>
          </div>
        </div>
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
            <PlusCircle className="w-5 h-5 text-blue-600" />
            Catat Transaksi Baru
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
            <input
              required
              placeholder="Kategori (Denda / Donasi)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Keterangan"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="number"
              min="1"
              required
              placeholder="Nominal (Rp)"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium px-4 py-2 cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 font-semibold text-slate-900">
          Riwayat Transaksi ({transactions.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-6 py-3">Tanggal</th>
                <th className="px-6 py-3">Jenis</th>
                <th className="px-6 py-3">Kategori</th>
                <th className="px-6 py-3">Keterangan</th>
                <th className="px-6 py-3">Nominal</th>
                {canDelete && <th className="px-6 py-3">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 text-slate-600">{t.transaction_date}</td>
                  <td className="px-6 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        t.type === 'income'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-600">{t.category}</td>
                  <td className="px-6 py-3 font-medium text-slate-900">{t.description}</td>
                  <td
                    className={`px-6 py-3 font-semibold ${
                      t.type === 'income' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'} {rupiah(t.amount)}
                  </td>
                  {canDelete && (
                    <td className="px-6 py-3">
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        title="Hapus transaksi"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={canDelete ? 6 : 5} className="px-6 py-8 text-center text-slate-400">
                    Belum ada transaksi keuangan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
