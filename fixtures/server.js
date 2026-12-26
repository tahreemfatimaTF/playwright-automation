// Small, original QA practice fixture. This is NOT the public Herokuapp site.
// Implements the same test contracts for reliable offline demonstrations.
const http = require('node:http');
const crypto = require('node:crypto');
const { valid } = require('./credentials');
function createServer() {
  const sessions = new Set();
  const flash = new Map();
  function cookie(req, name) {
    return (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith(name + '='))?.slice(name.length + 1);
  }
  function getSession(req) { const id = cookie(req, 'qa_session'); return sessions.has(id) ? id : null; }
  function redirect(res, location, message, kind = 'error', session = null, clear = false) {
    const token = crypto.randomUUID();
    flash.set(token, { message, kind });
    const cookies = ['qa_flash=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=60'];
    if (session) cookies.push('qa_session=' + session + '; Path=/; HttpOnly; SameSite=Lax');
    if (clear) cookies.push('qa_session=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax');
    res.writeHead(303, { Location: location, 'Set-Cookie': cookies, 'Cache-Control': 'no-store' });
    res.end();
  }
  function render(req, res, content) {
    const token = cookie(req, 'qa_flash');
    const notification = flash.get(token);
    if (token) flash.delete(token);
    const banner = notification ? '<div id="flash" class="flash ' + notification.kind + '" role="status">' + notification.message + '</div>' : '';
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
      ...(token ? { 'Set-Cookie': 'qa_flash=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax' } : {}) });
    res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>QA Practice Lab</title>
    <style>
    *{box-sizing:border-box}body{margin:0;font:16px system-ui,sans-serif;color:#163043;background:#eff5f6}header{background:#163043;color:white;padding:20px 6%;display:flex;justify-content:space-between;align-items:center}header strong{font-size:20px}header small{color:#bbd6da}nav{display:flex;gap:16px;flex-wrap:wrap;padding:14px 6%;background:white;border-bottom:1px solid #d6e2e4}a{color:#08685f}main{max-width:760px;background:white;padding:32px;margin:36px auto;border-radius:16px;border:1px solid #d6e2e4}h2,h3,h4{margin-top:0}h4{font-size:24px}label{display:block;margin:14px 0 5px}input:not([type=checkbox]){width:100%;max-width:380px;padding:10px;border:1px solid #9db2b7;border-radius:6px;display:block}input:disabled{background:#e0e6e6}button,.btn{background:#08685f;color:white;border:0;border-radius:6px;padding:10px 16px;font-weight:bold;cursor:pointer;display:inline-block;text-decoration:none;margin-top:12px}button:disabled{opacity:.5;cursor:wait}.flash{padding:12px;border-radius:8px;margin-bottom:16px}.success{background:#d5f1db;color:#155025}.error{background:#fce1e0;color:#8d2323}form{margin:16px 0}section{border-bottom:1px solid #ddd;padding:12px 0}p{line-height:1.5}small{font-size:13px}</style>
    </head><body><header><strong>QA Practice Lab</strong><small>Local controlled test fixture</small></header><nav><a href="/login">Login</a><a href="/dynamic_controls">Dynamic controls</a><a href="/checkboxes">Checkboxes</a></nav><main>${banner}${content}</main></body></html>`);
  }
  return http.createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    if (req.method === 'POST' && pathname === '/authenticate') {
      let body = '';
      for await (const chunk of req) { body += chunk; if (body.length > 4096) { res.writeHead(413); res.end(); return; } }
      const data = new URLSearchParams(body);
      if (data.get('username') !== valid.username) return redirect(res, '/login', 'Your username is invalid!');
      if (data.get('password') !== valid.password) return redirect(res, '/login', 'Your password is invalid!');
      const session = crypto.randomUUID();
      sessions.add(session);
      return redirect(res, '/secure', 'You logged into a secure area!', 'success', session);
    }
    if (pathname === '/secure') {
      if (!getSession(req)) return redirect(res, '/login', 'You must login to view the secure area!');
      return render(req, res, '<h2>Secure Area</h2><p>Your demo session is authenticated.</p><a class="btn" href="/logout">Logout</a>');
    }
    if (pathname === '/logout') {
      const id = getSession(req);
      if (id) sessions.delete(id);
      return redirect(res, '/login', 'You logged out of the secure area!', 'success', null, true);
    }
    if (pathname === '/login' || pathname === '/') return render(req, res, '<h2>Login Page</h2><p>Practice authentication with public demo credentials.</p><form method="post" action="/authenticate"><label for="username">Username</label><input id="username" name="username" type="text"><label for="password">Password</label><input id="password" name="password" type="password"><button type="submit">Login</button></form>');
    if (pathname === '/checkboxes') return render(req, res, '<h3>Checkboxes</h3><label><input type="checkbox"> First preference</label><label><input type="checkbox" checked> Second preference</label>');
    if (pathname === '/dynamic_controls') return render(req, res, `<h4>Dynamic Controls</h4><p>Practice waiting for UI state changes.</p>
      <section><form id="checkbox-example"><div id="checkbox"><label><input type="checkbox"> Test checkbox</label></div><button type="button">Remove</button><div id="loading" hidden>Updating…</div><p id="message" role="status"></p></form></section>
      <section><form id="input-example"><label for="dynamic-input">Dynamic input</label><input id="dynamic-input" disabled><button type="button">Enable</button><p id="input-message" role="status"></p></form></section>
      <script>
      const form=document.getElementById('checkbox-example'), button=form.querySelector('button'), loading=form.querySelector('#loading'), message=form.querySelector('#message');
      let exists=true; button.onclick=()=>{button.disabled=true;loading.hidden=false;message.textContent='';setTimeout(()=>{if(exists){form.querySelector('#checkbox').remove();message.textContent="It's gone!";button.textContent='Add'}else{const box=document.createElement('div');box.id='checkbox';box.innerHTML='<label><input type="checkbox"> Test checkbox</label>';form.insertBefore(box,button);message.textContent="It's back!";button.textContent='Remove'}exists=!exists;loading.hidden=true;button.disabled=false},400)};
      const input=document.getElementById('dynamic-input'), toggle=document.querySelector('#input-example button');toggle.onclick=()=>{toggle.disabled=true;setTimeout(()=>{input.disabled=!input.disabled;toggle.textContent=input.disabled?'Enable':'Disable';document.getElementById('input-message').textContent=input.disabled?"It's disabled!":"It's enabled!";toggle.disabled=false},400)};
      </script>`);
    res.writeHead(404); res.end('Not found');
  });
}
if (require.main === module) {
  const port = Number(process.env.QA_PORT || 4173);
  createServer().listen(port, '127.0.0.1', () => console.log('Local QA Practice Lab: http://127.0.0.1:' + port));
}
module.exports = { createServer };
