import { useEffect, useState } from 'react';
import { BookOpen, FolderPlus, LogOut, ArrowRight, Power } from 'lucide-react';
import { apiRequest } from './api';
import LibraryModule from './LibraryModule';
import FinanceModule from './FinanceModule';
import RegulationModule from './RegulationModule';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    module_type: 'library',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadProjects() {
    try {
      const res = await apiRequest('projects');
      setProjects(res.projects || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    apiRequest('auth/me')
      .then((res) => {
        setUser(res.user);
        return loadProjects();
      })
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (mode === 'register') {
        const res = await apiRequest('auth/register', 'POST', form);
        setMessage(`${res.message} Role kamu: ${res.role}. Silakan login.`);
        setMode('login');
        setForm({ name: '', email: form.email, password: '' });
      } else {
        const res = await apiRequest('auth/login', 'POST', {
          email: form.email,
          password: form.password,
        });
        setUser(res.user);
        await loadProjects();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await apiRequest('projects', 'POST', newProject);
      setMessage(res.message);
      setNewProject({ name: '', description: '', module_type: 'library' });
      loadProjects();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleProject(project) {
    const nextStatus = project.status === 'active' ? 'inactive' : 'active';
    await apiRequest('projects/status', 'PUT', { id: project.id, status: nextStatus });
    loadProjects();
  }

  async function handleLogout() {
    await apiRequest('auth/logout', 'POST');
    setUser(null);
    setActiveProject(null);
    setProjects([]);
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600">
        Memuat NEXUS Library...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-blue-600 text-white rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">NEXUS Library</h1>
              <p className="text-xs text-slate-500">Sistem Perpustakaan Terpadu</p>
            </div>
          </div>

          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            {mode === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm border border-emerald-100">
              {message}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: Indra"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@email.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimal 6 karakter"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm cursor-pointer"
            >
              {mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-5">
            {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
                setMessage('');
              }}
              className="text-blue-600 font-medium hover:underline cursor-pointer"
            >
              {mode === 'login' ? 'Daftar' : 'Masuk'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 text-white rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">NEXUS Library</h1>
              <p className="text-xs text-slate-500">Multi-Project Library Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-900">{user.name}</p>
              <p className="text-xs text-blue-600 font-medium">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {activeProject ? (
          activeProject.module_type === 'finance' ? (
            <FinanceModule
              project={activeProject}
              user={user}
              onBack={() => setActiveProject(null)}
            />
          ) : activeProject.module_type === 'library' ? (
            <LibraryModule
              project={activeProject}
              user={user}
              onBack={() => setActiveProject(null)}
            />
                      ) : activeProject.module_type === 'regulation' ? (
            <RegulationModule
              project={activeProject}
              user={user}
              onBack={() => setActiveProject(null)}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <h2 className="text-xl font-bold text-slate-900">{activeProject.name}</h2>
              <p className="text-sm text-slate-500">
                Modul <strong>{activeProject.module_type}</strong> masih disiapkan untuk tahap berikutnya.
              </p>
              <button
                onClick={() => setActiveProject(null)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium cursor-pointer"
              >
                Kembali ke Daftar Proyek
              </button>
            </div>
          )
        ) : (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Daftar Proyek Anak</h2>
              <p className="text-sm text-slate-500 mt-1">
                Pilih modul perpustakaan yang ingin dibuka.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
                {error}
              </div>
            )}
            {message && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">
                {message}
              </div>
            )}

            {user.role === 'super_admin' && (
              <form
                onSubmit={handleCreateProject}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
              >
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <FolderPlus className="w-5 h-5 text-blue-600" />
                  Buat Proyek Anak Baru (Super Admin)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input
                    required
                    placeholder="Nama proyek (misal: Keuangan & Denda)"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <input
                    placeholder="Deskripsi singkat"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <select
                    value={newProject.module_type}
                    onChange={(e) => setNewProject({ ...newProject, module_type: e.target.value })}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="library">Katalog &amp; Peminjaman Buku</option>
                    <option value="finance">Keuangan &amp; Denda</option>
                    <option value="regulation">Peraturan &amp; SOP</option>
                    <option value="event">Event &amp; Peserta Literasi</option>
                  </select>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium px-4 py-2 cursor-pointer"
                  >
                    + Tambah Proyek
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-medium uppercase">
                        {proj.module_type}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          proj.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {proj.status === 'active' ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{proj.name}</h3>
                    <p className="text-sm text-slate-500 mt-1">{proj.description}</p>
                    <p className="text-xs text-slate-400 mt-3 font-mono">/projects/{proj.slug}</p>
                  </div>

                  <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => setActiveProject(proj)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 rounded-lg cursor-pointer"
                    >
                      Buka Proyek
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    {user.role === 'super_admin' && (
                      <button
                        onClick={() => handleToggleProject(proj)}
                        title="Aktif/Nonaktifkan proyek"
                        className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
