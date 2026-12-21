// ============ Registro de administrador ============
//  Mismo diseño y funcionamiento que los registros de comercio y repartidor.
//  El enlace lo genera el panel de sistema (cuenta técnica), sirve una vez y vence en 24 h.
//  Envía a POST /api/registro/:token:
//  { rol:"admin", nombre, celular, correo, usuario, password, acepta_datos, acepta_reserva }
(() => {
  'use strict';
  const R = window.Registro;
  const $ = (id) => document.getElementById(id);
  const form = $('registroForm'), btn = $('submitBtn'), aviso = $('aviso');

  const avisar = (texto, tono = 'info') => { aviso.textContent = texto; aviso.dataset.tono = tono; aviso.hidden = !texto; };

  // Enlace: si venció, ya se usó o es de otro tipo, el formulario se bloquea
  R.verificar('admin').then((v) => {
    if (!v.ok) { avisar(v.motivo, 'error'); form.querySelectorAll('input, select, button').forEach((el) => (el.disabled = true)); }
    if (v.vence) $('link-info').textContent = `Enlace de un solo uso · vence el ${R.fechaCorta(v.vence)}`;
  });

  R.contrasena('password', 'togglePass', form.querySelector('.meter'));
  $('celular').addEventListener('input', (e) => { e.target.value = R.formatoCelular(e.target.value); });
  $('usuario').addEventListener('input', (e) => { e.target.value = e.target.value.toLowerCase().replace(/\s/g, ''); });

  // Al administrador se le pide una contraseña más fuerte: 10 caracteres con letras y números
  const claveOk = (p) => p.length >= 10 && /[A-Za-z]/.test(p) && /\d/.test(p);
  const reglas = {
    nombre: () => R.marcar('nombre', $('nombre').value.trim().split(/\s+/).length < 2),
    celular: () => R.marcar('celular', !R.celularOk($('celular').value)),
    correo: () => R.marcar('correo', !R.correoOk($('correo').value)),
    usuario: () => R.marcar('usuario', !R.usuarioOk($('usuario').value)),
    password: () => R.marcar('password', !claveOk($('password').value)),
    datos: () => R.marcar('datos', !$('datos').checked),
    reserva: () => R.marcar('reserva', !$('reserva').checked),
  };
  Object.keys(reglas).forEach((id) => {
    const el = $(id);
    el.addEventListener('blur', () => { if (el.value) reglas[id](); });
    el.addEventListener('input', () => { if (el.classList.contains('invalid')) reglas[id](); });
    el.addEventListener('change', () => { if (el.type === 'checkbox') reglas[id](); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = Object.values(reglas).map((f) => f()).every(Boolean);
    if (!ok) { form.querySelector('.invalid')?.focus(); return; }

    const datos = {
      rol: 'admin',
      nombre: $('nombre').value.trim().replace(/\s+/g, ' '),
      celular: R.soloDigitos($('celular').value),
      correo: $('correo').value.trim().toLowerCase(),
      usuario: $('usuario').value.trim(),
      password: $('password').value,
      acepta_datos: true,
      acepta_reserva: true,
    };

    btn.disabled = true; btn.querySelector('span').textContent = 'Creando cuenta…';
    const r = await R.enviar(datos);
    if (!r.ok) {
      Object.entries(r.campos || {}).forEach(([id, txt]) => R.marcar(id, true, txt));
      avisar(r.mensaje, 'error');
      btn.disabled = false; btn.querySelector('span').textContent = 'Crear mi cuenta';
      form.querySelector('.invalid')?.focus();
      return;
    }

    $('sum-nombre').textContent = datos.nombre;
    $('sum-contacto').textContent = `${R.formatoCelular(datos.celular)} · ${datos.correo}`;
    $('sum-usuario').textContent = datos.usuario;
    form.hidden = true;
    $('successState').hidden = false;
    // El final del registro se celebra en grande: es el comienzo con LoEntrego (sale del botón de crear la cuenta)
    window.Celebra?.fiesta({ desde: btn, kicker: 'Administrador registrado', titulo: '¡Cuenta de administrador lista!', sub: 'Ya puedes entrar al panel con tu usuario y tu contraseña.', boton: 'Ver mi registro', duracion: 3800 });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
