// Helper para llamar a la API con cookies y JSON
async function api(url, opts = {}) {
  const { method = 'GET', body } = opts;
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    let msg = 'Error';
    try {
      const data = await res.json();
      msg = data.error || data.message || msg;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}
