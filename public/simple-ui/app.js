/* Minimal helper for the static simple-ui */
async function getJson(url, opts) {
  const res = await fetch(url, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || res.statusText || 'Request failed');
  return data;
}

async function postJson(url, body) {
  return getJson(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}
async function patchJson(url, body) {
  return getJson(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}
async function delJson(url, body) {
  return getJson(url, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

async function getCsrf() {
  try {
    const data = await getJson('/api/auth/csrf');
    return data?.csrfToken || '';
  } catch (e) {
    console.warn('CSRF fetch failed', e);
    return '';
  }
}

async function getMe() {
  try {
    const data = await getJson('/api/me');
    return data.user || null;
  } catch (e) {
    return null;
  }
}

// Expose globally for inline scripts
window.getJson = getJson;
window.postJson = postJson;
window.patchJson = patchJson;
window.delJson = delJson;
window.getCsrf = getCsrf;
window.getMe = getMe;
