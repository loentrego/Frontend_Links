// ============ Registro de comercio ============
//  Envía a POST /api/registro/:token:
//  { rol:"comercio", nombre, tipo, direccion, municipio, celular, correo, usuario, password, acepta_datos }
(() => {
  'use strict';
  const R = window.Registro;
  const $ = (id) => document.getElementById(id);
  const form = $('registroForm'), btn = $('submitBtn'), aviso = $('aviso');
  // Municipios: en el dominio real son las áreas activas de la base (las de GitHub Pages son solo de ejemplo)
  const nombreMunicipio = () => form.querySelector('input[name="municipio"]:checked')?.nextElementSibling?.textContent || '';
  if (!R.demo) {
    fetch('/api/publico/info?sitio=app').then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d || !Array.isArray(d.areas) || !d.areas.length) return;
      const seg = form.querySelector('[aria-labelledby="lbl-municipio"]');
      seg.innerHTML = '';
      d.areas.forEach((a, i) => {
        const l = document.createElement('label'), inp = document.createElement('input'), sp = document.createElement('span');
        inp.type = 'radio'; inp.name = 'municipio'; inp.value = a.nombre; inp.checked = i === 0; sp.textContent = a.nombre;
        l.append(inp, sp); seg.append(l);
      });
    }).catch(() => {});
  }
  const TIPOS = { comercio: 'Tienda o local', ecommerce: 'Tienda en línea', sector_publico: 'Entidad pública' };

  const avisar = (texto, tono = 'info') => { aviso.textContent = texto; aviso.dataset.tono = tono; aviso.hidden = !texto; };

  // Enlace: vigente, vencido o modo demostración
  R.verificar('comercio').then((v) => {
    if (!v.ok) { avisar(v.motivo, 'error'); form.querySelectorAll('input, button').forEach((el) => (el.disabled = true)); }
    if (v.vence) $('link-info').textContent = `Enlace de un solo uso · vence el ${R.fechaCorta(v.vence)}`;
  });

  R.contrasena('password', 'togglePass', form.querySelector('.meter'));
  $('celular').addEventListener('input', (e) => { e.target.value = R.formatoCelular(e.target.value); });
  $('usuario').addEventListener('input', (e) => { e.target.value = e.target.value.toLowerCase().replace(/\s/g, ''); });

  const reglas = {
    nombre: () => R.marcar('nombre', $('nombre').value.trim().length < 2),
    direccion: () => R.marcar('direccion', $('direccion').value.trim().length < 5),
    celular: () => R.marcar('celular', !R.celularOk($('celular').value)),
    correo: () => R.marcar('correo', !R.correoOk($('correo').value)),
    usuario: () => R.marcar('usuario', !R.usuarioOk($('usuario').value)),
    password: () => R.marcar('password', $('password').value.length < 8),
    datos: () => R.marcar('datos', !$('datos').checked),
  };
  // Se valida al salir de cada campo y se limpia al corregir
  Object.keys(reglas).forEach((id) => {
    const el = $(id);
    el.addEventListener('blur', () => { if (el.value || el.type === 'checkbox') reglas[id](); });
    el.addEventListener('input', () => { if (el.classList.contains('invalid')) reglas[id](); });
    el.addEventListener('change', () => { if (el.type === 'checkbox') reglas[id](); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = Object.values(reglas).map((f) => f()).every(Boolean);
    if (!ok) { form.querySelector('.invalid')?.focus(); return; }

    const datos = {
      rol: 'comercio',
      nombre: $('nombre').value.trim(),
      tipo: form.tipo.value,
      direccion: $('direccion').value.trim(),
      municipio: nombreMunicipio(),
      celular: R.soloDigitos($('celular').value),
      correo: $('correo').value.trim().toLowerCase(),
      usuario: $('usuario').value.trim(),
      password: $('password').value,
      acepta_datos: true,
    };

    btn.disabled = true; btn.querySelector('span').textContent = 'Ubicando la dirección…';
    const r = await R.enviar(datos);
    if (!r.ok) {
      Object.entries(r.campos || {}).forEach(([id, txt]) => R.marcar(id, true, txt));
      avisar(r.mensaje, 'error');
      btn.disabled = false; btn.querySelector('span').textContent = 'Crear cuenta de comercio';
      form.querySelector('.invalid')?.focus();
      return;
    }

    $('sum-nombre').textContent = datos.nombre;
    $('sum-tipo').textContent = TIPOS[datos.tipo];
    $('sum-direccion').textContent = `${datos.direccion} · ${datos.municipio}`;
    $('sum-contacto').textContent = `${R.formatoCelular(datos.celular)} · ${datos.correo}`;
    $('sum-usuario').textContent = datos.usuario;
    form.hidden = true;
    $('successState').hidden = false;
    // El final del registro se celebra en grande: es el comienzo con LoEntrego (sale del botón de crear la cuenta)
    window.Celebra?.fiesta({ desde: btn, kicker: 'Comercio registrado', titulo: '¡Bienvenido a LoEntrego!', sub: 'Tu comercio ya está activo. Entra a la app y crea tu primer pedido.', boton: 'Ver mi registro', duracion: 3800 });
    $('successState').querySelector('h2').focus?.();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
