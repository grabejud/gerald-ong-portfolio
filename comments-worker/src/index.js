const SESSION_SECONDS = 60 * 60 * 12;
const MAX_BODY = 2000;
const MAX_NAME = 80;
const encoder = new TextEncoder();

const DASHBOARD = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Getothechopa comment moderation</title>
<style>
:root{color-scheme:light;--ink:#252521;--muted:#74746e;--line:#deded7;--paper:#f7f7f3;--accent:#24675c;--danger:#a23e32}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 system-ui,sans-serif}main{width:min(900px,calc(100% - 32px));margin:56px auto}h1{font-size:clamp(28px,5vw,42px);line-height:1.1;margin:0 0 8px}p{margin:8px 0}.muted{color:var(--muted)}form.login{display:flex;gap:10px;max-width:560px;margin-top:24px}input,button{font:inherit;border-radius:8px;padding:11px 14px}input{border:1px solid var(--line);background:white;min-width:0;flex:1}button{border:0;background:var(--accent);color:white;cursor:pointer;font-weight:650}button.secondary{background:#e8e8e1;color:var(--ink)}button.danger{background:#f5e5e2;color:var(--danger)}button:focus-visible,input:focus-visible{outline:3px solid #76afa2;outline-offset:2px}.toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:28px 0 16px}.list{display:grid;gap:12px}.comment{background:white;border:1px solid var(--line);border-radius:12px;padding:18px}.comment-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}.comment time,.status{color:var(--muted);font-size:14px}.comment-body{white-space:pre-wrap;overflow-wrap:anywhere;margin:16px 0}.actions{display:flex;gap:8px;flex-wrap:wrap}.error{color:var(--danger);min-height:1.5em}@media(max-width:560px){main{margin:32px auto}.login{flex-direction:column}}
</style></head><body><main><p class="muted">GETOTHECHOPA · PRIVATE MODERATION</p><h1>Visitor comments</h1><p class="muted">New comments stay private until you approve them.</p><section id="login"><form class="login" id="login-form"><label class="sr-only" for="password">Admin password</label><input id="password" type="password" autocomplete="current-password" placeholder="Admin password" required><button>Sign in</button></form></section><section id="app" hidden><div class="toolbar"><p id="summary" class="muted"></p><button class="secondary" id="logout">Sign out</button></div><div id="comments" class="list"></div></section><p id="message" class="error" role="status" aria-live="polite"></p></main><script>
const $=s=>document.querySelector(s),login=$('#login'),app=$('#app'),message=$('#message'),comments=$('#comments');
function esc(text){return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function call(path,options={}){const response=await fetch(path,{credentials:'same-origin',...options,headers:{'content-type':'application/json',...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Request failed.');return data}
async function refresh(){try{const data=await call('/api/admin/comments');login.hidden=true;app.hidden=false;message.textContent='';$('#summary').textContent=data.comments.length+' comments · '+data.comments.filter(c=>c.status==='pending').length+' pending';comments.replaceChildren();if(!data.comments.length){comments.innerHTML='<p class="muted">No comments yet.</p>';return}for(const c of data.comments){const card=document.createElement('article');card.className='comment';card.innerHTML='<div class="comment-head"><strong>'+esc(c.name)+'</strong><span class="status">'+esc(c.status)+' · <time>'+esc(new Date(c.created_at).toLocaleString())+'</time></span></div><p class="comment-body">'+esc(c.body)+'</p><div class="actions">'+(c.status!=='approved'?'<button data-action="approve" data-id="'+esc(c.id)+'">Approve</button>':'')+(c.status!=='rejected'?'<button class="secondary" data-action="reject" data-id="'+esc(c.id)+'">Reject</button>':'')+'<button class="danger" data-action="delete" data-id="'+esc(c.id)+'">Delete</button></div>';comments.append(card)}}catch(e){login.hidden=false;app.hidden=true}}
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();message.textContent='';try{await call('/api/admin/login',{method:'POST',body:JSON.stringify({password:$('#password').value})});$('#password').value='';await refresh()}catch(err){message.textContent=err.message}});
$('#logout').addEventListener('click',async()=>{await call('/api/admin/logout',{method:'POST',body:'{}'});app.hidden=true;login.hidden=false});
comments.addEventListener('click',async e=>{const b=e.target.closest('button[data-action]');if(!b)return;try{if(b.dataset.action==='delete'&&!confirm('Delete this comment permanently?'))return;if(b.dataset.action==='delete')await call('/api/admin/comments/'+encodeURIComponent(b.dataset.id),{method:'DELETE'});else await call('/api/admin/comments/'+encodeURIComponent(b.dataset.id),{method:'PATCH',body:JSON.stringify({status:b.dataset.action==='approve'?'approved':'rejected'})});await refresh()}catch(err){message.textContent=err.message}});refresh();
</script></body></html>`;

function corsHeaders(origin, env) {
  const allowed = env.ALLOWED_ORIGIN || '';
  return origin === allowed ? { 'access-control-allow-origin': allowed, 'access-control-allow-credentials': 'true', 'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS', 'access-control-allow-headers': 'content-type', 'vary': 'Origin' } : {};
}
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
}
function clean(value, max) { return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
function randomId() { return crypto.randomUUID(); }
async function hmac(secret, value) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}
function b64url(bytes) { return btoa(String.fromCharCode(...bytes)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_'); }
function fromB64url(value) { return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4)), c => c.charCodeAt(0)); }
function constantTimeEqual(a, b) { if (a.length !== b.length) return false; let diff = 0; for (let i=0;i<a.length;i++) diff |= a[i] ^ b[i]; return diff === 0; }
async function sessionCookie(env) {
  const payload = b64url(encoder.encode(JSON.stringify({ exp: Math.floor(Date.now()/1000) + SESSION_SECONDS })));
  const sig = b64url(await hmac(env.ADMIN_SESSION_SECRET, payload));
  return `goc_session=${payload}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`;
}
async function authorized(request, env) {
  const token = request.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('goc_session='))?.slice(12);
  if (!token || !env.ADMIN_SESSION_SECRET) return false;
  const [payload, signature] = token.split('.'); if (!payload || !signature) return false;
  try {
    const expected = await hmac(env.ADMIN_SESSION_SECRET, payload);
    if (!constantTimeEqual(expected, fromB64url(signature))) return false;
    return JSON.parse(new TextDecoder().decode(fromB64url(payload))).exp > Math.floor(Date.now()/1000);
  } catch { return false; }
}
async function ipHash(request, env) {
  return b64url(await hmac(env.RATE_LIMIT_SECRET, request.headers.get('CF-Connecting-IP') || 'unknown'));
}
function sameSite(request, env) { return request.headers.get('origin') === (env.ALLOWED_ORIGIN || new URL(request.url).origin); }
function sameWorkerOrigin(request) { return request.headers.get('origin') === new URL(request.url).origin; }
async function bodyJson(request) { try { return await request.json(); } catch { return null; } }

export default {
  async fetch(request, env) {
    const url = new URL(request.url), path = url.pathname, origin = request.headers.get('origin') || '';
    const headers = corsHeaders(origin, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (path === '/moderate' || path === '/moderate/') return new Response(DASHBOARD, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'", 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' } });
    if (path === '/api/comments' && request.method === 'GET') {
      const { results } = await env.DB.prepare("SELECT id, name, body, created_at FROM comments WHERE status = 'approved' ORDER BY created_at DESC LIMIT 100").all();
      return json({ comments: results }, 200, headers);
    }
    if (path === '/api/comments' && request.method === 'POST') {
      if (!sameSite(request, env) && origin !== env.ALLOWED_ORIGIN) return json({ error: 'Request origin is not allowed.' }, 403, headers);
      if (Number(request.headers.get('content-length') || 0) > 6000) return json({ error: 'Comment is too large.' }, 413, headers);
      const data = await bodyJson(request); if (!data) return json({ error: 'Invalid request.' }, 400, headers);
      if (clean(data.website, 200)) return json({ ok: true }, 202, headers); // honeypot
      const name = clean(data.name || 'Anonymous', MAX_NAME) || 'Anonymous', body = clean(data.body, MAX_BODY);
      if (body.length < 2) return json({ error: 'Please write a comment first.' }, 400, headers);
      const started = Number(data.startedAt); if (!Number.isFinite(started) || Date.now() - started < 2500) return json({ error: 'Please take a moment before submitting.' }, 429, headers);
      const ip = await ipHash(request, env);
      const recent = await env.DB.prepare("SELECT COUNT(*) AS count FROM comments WHERE ip_hash = ? AND created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 hour')").bind(ip).first();
      if (recent.count >= 5) return json({ error: 'Please wait before sending another comment.' }, 429, headers);
      await env.DB.prepare('INSERT INTO comments (id, name, body, ip_hash) VALUES (?, ?, ?, ?)').bind(randomId(), name, body, ip).run();
      return json({ ok: true, message: 'Thanks. Your comment is waiting for approval.' }, 201, headers);
    }
    if (path === '/api/admin/login' && request.method === 'POST') {
      if (!sameWorkerOrigin(request)) return json({ error: 'Request origin is not allowed.' }, 403);
      const loginIp = await ipHash(request, env);
      const attempts = await env.DB.prepare("SELECT COUNT(*) AS count FROM admin_login_attempts WHERE ip_hash = ? AND attempted_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-15 minutes')").bind(loginIp).first();
      if (attempts.count >= 8) return json({ error: 'Too many sign-in attempts. Please wait 15 minutes.' }, 429);
      const data = await bodyJson(request);
      if (!data || !env.ADMIN_PASSWORD || !env.ADMIN_SESSION_SECRET || !constantTimeEqual(await hmac(env.ADMIN_SESSION_SECRET, String(data.password || '')), await hmac(env.ADMIN_SESSION_SECRET, env.ADMIN_PASSWORD))) {
        await env.DB.prepare('INSERT INTO admin_login_attempts (ip_hash) VALUES (?)').bind(loginIp).run();
        return json({ error: 'Sign-in failed.' }, 401);
      }
      await env.DB.prepare('DELETE FROM admin_login_attempts WHERE ip_hash = ?').bind(loginIp).run();
      return json({ ok: true }, 200, { 'set-cookie': await sessionCookie(env) });
    }
    if (path === '/api/admin/logout' && request.method === 'POST') return json({ ok: true }, 200, { 'set-cookie': 'goc_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' });
    if (path === '/api/admin/comments' && request.method === 'GET') {
      if (!await authorized(request, env)) return json({ error: 'Sign in to continue.' }, 401);
      const { results } = await env.DB.prepare('SELECT id, name, body, status, created_at FROM comments ORDER BY CASE status WHEN \'pending\' THEN 0 WHEN \'approved\' THEN 1 ELSE 2 END, created_at DESC LIMIT 300').all();
      return json({ comments: results });
    }
    const item = path.match(/^\/api\/admin\/comments\/([0-9a-f-]{36})$/i);
    if (item && ['PATCH','DELETE'].includes(request.method)) {
      if (!sameWorkerOrigin(request)) return json({ error: 'Request origin is not allowed.' }, 403);
      if (!await authorized(request, env)) return json({ error: 'Sign in to continue.' }, 401);
      if (request.method === 'DELETE') { await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(item[1]).run(); return json({ ok: true }); }
      const data = await bodyJson(request); if (!['approved','rejected'].includes(data?.status)) return json({ error: 'Choose approve or reject.' }, 400);
      await env.DB.prepare('UPDATE comments SET status = ?, moderated_at = strftime(\'%Y-%m-%dT%H:%M:%fZ\', \'now\') WHERE id = ?').bind(data.status, item[1]).run(); return json({ ok: true });
    }
    return json({ error: 'Not found.' }, 404, headers);
  }
};

