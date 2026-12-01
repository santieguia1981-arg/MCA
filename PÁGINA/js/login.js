// login.js - MCA
(function() {
  if (!window.MCA_CLOUD) { console.error('MCA_CLOUD no cargado'); return; }

  let btn = document.getElementById('mca-login-btn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'mca-login-btn';
    btn.textContent = 'Ingresar';
    btn.style.cssText = 'padding:8px 16px; border-radius:999px; border:1px solid #ccc; background:white; cursor:pointer; font-weight:600;';
    const header = document.querySelector('header') || document.body;
    header.appendChild(btn);
  }

  // Fuera de la portada las secciones exigen sesión: al cerrarla se vuelve a la portada
  const esPortada = /(^|\/)(index\.html)?$/i.test(location.pathname);

  // Con la sesión ya iniciada, el botón muestra el nombre desde el primer momento, sin esperar a Supabase
  function nombreLocal() {
    try {
      const id = new URL((window.MCA_CONFIG || {}).SUPABASE_URL).hostname.split('.')[0];
      const s = JSON.parse(localStorage.getItem('sb-' + id + '-auth-token'));
      return s && s.user && s.user.email ? s.user.email.split('@')[0] : '';
    } catch (e) { return ''; }
  }
  const nombre0 = nombreLocal();
  if (nombre0) btn.textContent = nombre0;

  let modal = document.getElementById('mca-login-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'mca-login-modal';
    modal.style.cssText = 'display:none; position:fixed; inset:0; background:rgba(0,0,0,0.5); z-index:9999; align-items:center; justify-content:center;';
    modal.innerHTML = `
      <div style="background:var(--bg,#fff); color:var(--ink,#111); border:1px solid var(--line-2,#ddd); border-radius:20px; padding:24px; width:90%; max-width:400px; position:relative;">
        <button id="mca-close" aria-label="Cerrar" style="position:absolute; top:12px; right:12px; background:none; border:none; color:var(--ink,#111); font-size:20px; cursor:pointer;">×</button>
        <div id="mca-modal-content"></div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#mca-close').onclick = () => modal.style.display = 'none';
    modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
  }

  const content = modal.querySelector('#mca-modal-content');

  function renderLogin() {
    content.innerHTML = `
      <h2 style="text-align:center; margin:0 0 8px; color:var(--ink-strong,#111);">Ingresá a MCA</h2>
      <p style="text-align:center; color:var(--muted,#666); margin:0 0 16px;">Ingresá con tu email y contraseña.</p>
      <input id="mca-email" type="email" placeholder="Email" style="width:100%; padding:12px; border-radius:12px; border:1px solid var(--line-2,#ddd); background:var(--input-bg,#fff); color:var(--ink,#111); margin-bottom:12px; box-sizing:border-box;">
      <input id="mca-pass" type="password" placeholder="Contraseña" style="width:100%; padding:12px; border-radius:12px; border:1px solid var(--line-2,#ddd); background:var(--input-bg,#fff); color:var(--ink,#111); margin-bottom:12px; box-sizing:border-box;">
      <p id="mca-pass-hint" style="display:none; margin:-4px 0 12px; padding:8px 12px; border-radius:10px; background:var(--block-bg,#f4f4f5); color:var(--ink-2,#444); border:1px solid var(--line,#e4e4e7); font-size:13px; text-align:left;">La contraseña debe tener <strong>al menos 8 caracteres</strong>, con <strong>mayúsculas, minúsculas y números</strong>.</p>
      <button id="mca-submit" style="width:100%; padding:12px; border-radius:12px; border:none; background:var(--ink-strong,#111); color:var(--bg,#fff); font-weight:600; cursor:pointer;">Ingresar</button>
      <div style="text-align:center; margin-top:12px;">
        <a href="#" id="mca-forgot" style="color:var(--muted,#666); font-size:14px;">Olvidé mi contraseña</a>
      </div>
      <div style="text-align:center; margin-top:8px;">
        <span style="color:var(--muted,#666); font-size:14px;">¿No tenés cuenta? </span>
        <a href="#" id="mca-register" style="font-weight:600; color:var(--acc-2,#047857);">Registrate</a>
      </div>
      <p id="mca-msg" style="text-align:center; margin-top:12px; font-size:14px;"></p>
    `;

    const email = content.querySelector('#mca-email');
    const pass = content.querySelector('#mca-pass');
    const submit = content.querySelector('#mca-submit');
    const msg = content.querySelector('#mca-msg');
    const reg = content.querySelector('#mca-register');
    const forgot = content.querySelector('#mca-forgot');
    const hint = content.querySelector('#mca-pass-hint');
    // Mismos requisitos que Supabase (Authentication > Providers > Email): 8 caracteres, minúsculas, mayúsculas y números.
    // Si se cambian allá, cambiarlos también acá, en el cartel y en reset-password.html.
    const MIN_PASS = 8;
    const MSG_PASS = 'La contraseña debe tener al menos ' + MIN_PASS + ' caracteres, con mayúsculas, minúsculas y números';
    function passValida(p) { return p.length >= MIN_PASS && /[a-z]/.test(p) && /[A-Z]/.test(p) && /[0-9]/.test(p); }
    let modo = 'login';

    // Supabase devuelve los errores en inglés: se traducen los más comunes
    function traducir(m) {
      m = String(m || '');
      if (/invalid login credentials/i.test(m)) return 'Email o contraseña incorrectos';
      if (/already registered|already been registered/i.test(m)) return 'Ese email ya tiene una cuenta. Probá ingresar';
      if (/email not confirmed/i.test(m)) return 'Confirmá tu email antes de ingresar (revisá tu correo)';
      if (/at least \d+ characters|weak password|at least one character of each/i.test(m)) return MSG_PASS;
      return m || 'Error';
    }

    reg.onclick = (e) => {
      e.preventDefault();
      modo = modo === 'login' ? 'register' : 'login';
      submit.textContent = modo === 'login' ? 'Ingresar' : 'Crear cuenta';
      reg.textContent = modo === 'login' ? 'Registrate' : 'Ingresá';
      hint.style.display = modo === 'register' ? 'block' : 'none';
      msg.textContent = '';
    };

    forgot.onclick = async (e) => {
      e.preventDefault();
      if (!email.value) { msg.textContent = 'Poné tu email primero'; msg.style.color = 'red'; return; }
      msg.textContent = 'Enviando...'; msg.style.color = 'var(--muted,#666)';
      try {
        await window.MCA_CLOUD.recuperarPassword(email.value);
        msg.textContent = 'Te mandamos un email para recuperar la contraseña';
        msg.style.color = 'green';
      } catch (err) {
        msg.textContent = err.message || 'Error al enviar';
        msg.style.color = 'red';
      }
    };

    submit.onclick = async () => {
      if (modo === 'register' && !passValida(pass.value)) {
        msg.textContent = MSG_PASS; msg.style.color = 'red';
        return;
      }
      msg.textContent = 'Cargando...'; msg.style.color = 'var(--muted,#666)';
      try {
        if (modo === 'login') {
          const r = await window.MCA_CLOUD.ingresarConPassword(email.value, pass.value);
          if (r && r.error) throw r.error;
          msg.textContent = '¡Listo!'; msg.style.color = 'green';
          setTimeout(() => modal.style.display = 'none', 800);
        } else {
          const r = await window.MCA_CLOUD.registrarConPassword(email.value, pass.value);
          if (r && r.error) throw r.error;
          msg.textContent = '¡Cuenta creada! Ya podés ingresar'; msg.style.color = 'green';
          modo = 'login'; submit.textContent = 'Ingresar'; reg.textContent = 'Registrate';
          hint.style.display = 'none';
        }
      } catch (err) {
        msg.textContent = traducir(err.message);
        msg.style.color = 'red';
      }
    };
  }

  function renderLoggedIn(user) {
    content.innerHTML = `
      <h2 style="text-align:center; margin:0 0 8px; color:var(--ink-strong,#111);">Hola 👋</h2>
      <p id="mca-user-email" style="text-align:center; color:var(--muted,#666); margin:0 0 16px;"></p>
      <button id="mca-logout" style="width:100%; padding:12px; border-radius:12px; border:none; background:#e11; color:white; font-weight:600; cursor:pointer;">Cerrar sesión</button>
      <p id="mca-msg" style="text-align:center; margin-top:12px; font-size:14px;"></p>
    `;
    // textContent (no HTML): el correo nunca se interpreta como código
    content.querySelector('#mca-user-email').textContent = user.email || '';
    content.querySelector('#mca-logout').onclick = async () => {
      try { await window.MCA_CLOUD.salir(); } catch (e) {}
      modal.style.display = 'none';
      if (!esPortada) location.href = 'index.HTML';
    };
  }

  async function pintar() {
  try {
    const res = await window.MCA_CLOUD.getSession();
    const session = res?.data?.session;
    const user = session?.user || window.MCA_CLOUD.usuario();
    if (user) {
      btn.textContent = user.email.split('@')[0];
      btn.onclick = () => { renderLoggedIn(user); modal.style.display = 'flex'; };
    } else {
      btn.textContent = 'Ingresar';
      btn.onclick = () => { renderLogin(); modal.style.display = 'flex'; };
    }
  } catch (e) {
    btn.textContent = 'Ingresar';
    btn.onclick = () => { renderLogin(); modal.style.display = 'flex'; };
  }
}
  if (window.MCA_CLOUD.onChange) {
    window.MCA_CLOUD.onChange(() => pintar());
  }
  pintar();
})();
