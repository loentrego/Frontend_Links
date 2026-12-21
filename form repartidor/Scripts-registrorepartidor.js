// ============ Registro de repartidor ============
//  Mismo diseño y funcionamiento que el registro de comercio.
//  Envía a POST /api/registro/:token:
//  { rol:"repartidor", nombre, documento (cédula de ciudadanía), celular, correo,
//    contacto_emergencia_nombre, contacto_emergencia_celular, usuario, password, acepta_datos }
//  Sin datos de vehículo; la zona la asigna el administrador en el panel.
(() => {
  'use strict';
  const R = window.Registro;
  const $ = (id) => document.getElementById(id);
  const form = $('registroForm'), btn = $('submitBtn'), aviso = $('aviso');

  const avisar = (texto, tono = 'info') => { aviso.textContent = texto; aviso.dataset.tono = tono; aviso.hidden = !texto; };

  // Enlace: si venció o ya se usó, el formulario se bloquea
  R.verificar('repartidor').then((v) => {
    if (!v.ok) { avisar(v.motivo, 'error'); form.querySelectorAll('input, select, button').forEach((el) => (el.disabled = true)); }
    if (v.vence) $('link-info').textContent = `Enlace de un solo uso · vence el ${R.fechaCorta(v.vence)}`;
  });

  R.contrasena('password', 'togglePass', form.querySelector('.meter'));
  $('celular').addEventListener('input', (e) => { e.target.value = R.formatoCelular(e.target.value); });
  $('em-celular').addEventListener('input', (e) => { e.target.value = R.formatoCelular(e.target.value); });
  $('documento').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });
  $('usuario').addEventListener('input', (e) => { e.target.value = e.target.value.toLowerCase().replace(/\s/g, ''); });

  const reglas = {
    nombre: () => R.marcar('nombre', $('nombre').value.trim().split(/\s+/).length < 2),
    documento: () => R.marcar('documento', !/^[0-9]{6,10}$/.test($('documento').value)),
    celular: () => R.marcar('celular', !R.celularOk($('celular').value)),
    correo: () => R.marcar('correo', !R.correoOk($('correo').value)),
    'em-nombre': () => R.marcar('em-nombre', $('em-nombre').value.trim().length < 3),
    'em-celular': () => R.marcar('em-celular', !R.celularOk($('em-celular').value) || R.soloDigitos($('em-celular').value) === R.soloDigitos($('celular').value)),
    usuario: () => R.marcar('usuario', !R.usuarioOk($('usuario').value)),
    password: () => R.marcar('password', $('password').value.length < 8),
    datos: () => R.marcar('datos', !$('datos').checked),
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
      rol: 'repartidor',
      nombre: $('nombre').value.trim().replace(/\s+/g, ' '),
      documento: $('documento').value,
      celular: R.soloDigitos($('celular').value),
      correo: $('correo').value.trim().toLowerCase(),
      contacto_emergencia_nombre: $('em-nombre').value.trim().replace(/\s+/g, ' '),
      contacto_emergencia_celular: R.soloDigitos($('em-celular').value),
      usuario: $('usuario').value.trim(),
      password: $('password').value,
      acepta_datos: true,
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
    $('sum-doc').textContent = `C.C. ${datos.documento}`;
    $('sum-contacto').textContent = `${R.formatoCelular(datos.celular)} · ${datos.correo}`;
    $('sum-emergencia').textContent = `${datos.contacto_emergencia_nombre} · ${R.formatoCelular(datos.contacto_emergencia_celular)}`;
    $('sum-usuario').textContent = datos.usuario;
    form.hidden = true;
    $('successState').hidden = false;
    // El final del registro se celebra en grande: es el comienzo con LoEntrego (sale del botón de crear la cuenta)
    window.Celebra?.fiesta({ desde: btn, kicker: 'Repartidor registrado', titulo: '¡Bienvenido al equipo!', sub: 'Tu cuenta ya está lista. Entra a la app con tu usuario y tu contraseña.', boton: 'Ver mi registro', duracion: 3800 });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
