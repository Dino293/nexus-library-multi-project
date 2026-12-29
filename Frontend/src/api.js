const API_BASE = 'http://localhost:8000/index.php';

export async function apiRequest(route, method = 'GET', body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // Wajib agar cookie login PHP tersimpan
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}?route=${route}`, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Terjadi kesalahan.');
  }
  return data;
}
