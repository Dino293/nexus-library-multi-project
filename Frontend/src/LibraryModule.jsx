import { useEffect, useState } from 'react';
import { ArrowLeft, BookPlus, BookOpenCheck, RotateCcw } from 'lucide-react';
import { apiRequest } from './api';

export default function LibraryModule({ project, user, onBack }) {
  const [books, setBooks] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [bookForm, setBookForm] = useState({
    code: '',
    title: '',
    author: '',
    category: 'Umum',
    stock: 1,
  });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const canManage = ['super_admin', 'admin_project', 'staff'].includes(user.role);

  async function loadData() {
    try {
      const [bRes, rRes] = await Promise.all([
        apiRequest(`library/books&project_id=${project.id}`),
        apiRequest(`library/borrowings&project_id=${project.id}`),
      ]);
      setBooks(bRes.books || []);
      setBorrowings(rRes.borrowings || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, [project.id]);

  async function handleAddBook(e) {
    e.preventDefault();
    setNotice('');
    setError('');
    try {
      const res = await apiRequest('library/books', 'POST', {
        ...bookForm,
        project_id: project.id,
        stock: Number(bookForm.stock),
      });
      setNotice(res.message);
      setBookForm({ code: '', title: '', author: '', category: 'Umum', stock: 1 });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleBorrow(bookId) {
    setNotice('');
    setError('');
    try {
      const res = await apiRequest('library/borrow', 'POST', {
        project_id: project.id,
        book_id: bookId,
      });
      setNotice(res.message);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReturn(borrowingId) {
    setNotice('');
    setError('');
    try {
      const res = await apiRequest('library/return', 'POST', {
        borrowing_id: borrowingId,
      });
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
        <span className="text-xs px-3 py-1 rounded-full bg-blue-50 text-blue-700 font-medium">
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
          onSubmit={handleAddBook}
          className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <BookPlus className="w-5 h-5 text-blue-600" />
            Tambah Buku Baru
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              required
              placeholder="Kode (BK-004)"
              value={bookForm.code}
              onChange={(e) => setBookForm({ ...bookForm, code: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Judul Buku"
              value={bookForm.title}
              onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Penulis"
              value={bookForm.author}
              onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              placeholder="Kategori"
              value={bookForm.category}
              onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                value={bookForm.stock}
                onChange={(e) => setBookForm({ ...bookForm, stock: e.target.value })}
                className="w-20 px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium px-3 cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 font-semibold text-slate-900">
          Daftar Koleksi Buku ({books.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-6 py-3">Kode</th>
                <th className="px-6 py-3">Judul</th>
                <th className="px-6 py-3">Penulis</th>
                <th className="px-6 py-3">Kategori</th>
                <th className="px-6 py-3">Stok</th>
                <th className="px-6 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {books.map((book) => (
                <tr key={book.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-mono text-xs text-slate-500">{book.code}</td>
                  <td className="px-6 py-3 font-medium text-slate-900">{book.title}</td>
                  <td className="px-6 py-3 text-slate-600">{book.author}</td>
                  <td className="px-6 py-3 text-slate-600">{book.category}</td>
                  <td className="px-6 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        Number(book.stock) > 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {book.stock} tersedia
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <button
                      disabled={Number(book.stock) <= 0}
                      onClick={() => handleBorrow(book.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <BookOpenCheck className="w-3.5 h-3.5" />
                      Pinjam
                    </button>
                  </td>
                </tr>
              ))}
              {books.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    Belum ada buku di proyek ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 font-semibold text-slate-900">
          Riwayat Peminjaman &amp; Denda ({borrowings.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-6 py-3">Buku</th>
                <th className="px-6 py-3">Peminjam</th>
                <th className="px-6 py-3">Tgl Pinjam</th>
                <th className="px-6 py-3">Batas Kembali</th>
                <th className="px-6 py-3">Denda</th>
                <th className="px-6 py-3">Status / Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {borrowings.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-3 font-medium text-slate-900">{item.book_title}</td>
                  <td className="px-6 py-3 text-slate-600">{item.borrower_name}</td>
                  <td className="px-6 py-3 text-slate-600">{item.borrow_date}</td>
                  <td className="px-6 py-3 text-slate-600">{item.due_date}</td>
                  <td className="px-6 py-3 font-medium text-slate-900">
                    Rp{Number(item.fine_amount).toLocaleString('id-ID')}
                  </td>
                  <td className="px-6 py-3">
                    {item.status === 'borrowed' ? (
                      <button
                        onClick={() => handleReturn(item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500 text-white hover:bg-amber-600 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Kembalikan
                      </button>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                        Dikembalikan ({item.return_date})
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {borrowings.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    Belum ada riwayat peminjaman.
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
