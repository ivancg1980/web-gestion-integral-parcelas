// Cliente del panel para la API propia (api/ en el hosting de IONOS).
// Imita lo poco que usaba el panel de supabase-js, para no reescribir el panel entero.
window.gipApi = (base => {
  const llamar = async (ruta, opciones = {}) => {
    try {
      const r = await fetch(base + ruta, { credentials: 'same-origin', ...opciones });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return { data: null, error: d.error || { message: 'Error ' + r.status } };
      return { data: d, error: null };
    } catch (e) { return { data: null, error: { message: 'Failed to fetch' } }; }
  };
  const json = (metodo, cuerpo) => ({ method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });

  const auth = {
    async getSession() { const { data } = await llamar('?r=sesion'); return { data: { session: data && data.usuario ? { user: data.usuario } : null } }; },
    async signInWithPassword({ email, password }) { return llamar('?r=entrar', json('POST', { email, password })); },
    async signOut() { return llamar('?r=salir', { method: 'POST' }); }
  };

  // from('trabajos') y from('ajustes'): solo las cadenas que usa el panel
  const from = tabla => {
    let accion = 'leer', datos = null, id = null, clave = null;
    const q = {
      select() { return q; }, order() { return q; },
      eq(campo, valor) { if (campo === 'id') id = valor; if (campo === 'clave') clave = valor; return q; },
      update(d) { accion = 'cambiar'; datos = d; return q; },
      insert(d) { accion = 'crear'; datos = d; return q; },
      upsert(d) { accion = 'guardar'; datos = d; clave = d.clave; return q; },
      delete() { accion = 'borrar'; return q; },
      maybeSingle() { return q; },
      then(ok, mal) { return ejecutar().then(ok, mal); }
    };
    const ejecutar = async () => {
      if (tabla === 'ajustes') {
        if (accion === 'leer') return llamar('?r=ajustes&clave=' + encodeURIComponent(clave));
        return llamar('?r=ajustes&clave=' + encodeURIComponent(clave), json('PUT', { valor: datos.valor }));
      }
      const conId = '?r=trabajos&id=' + encodeURIComponent(id || '');
      if (accion === 'leer') return llamar('?r=trabajos&todos=1');
      if (accion === 'crear') return llamar('?r=trabajos', json('POST', datos));
      if (accion === 'cambiar') return llamar(conId, json('PATCH', datos));
      if (accion === 'borrar') return llamar(conId, { method: 'DELETE' });
      return { data: null, error: { message: 'Acción desconocida' } };
    };
    return q;
  };

  // storage.from(...): upload devuelve la ruta pública ya hecha
  const ultimas = new Map();
  const storage = {
    from() {
      return {
        async upload(ruta, file) {
          const fd = new FormData(); fd.append('archivo', file); fd.append('nombre', file.name || ruta.split('/').pop());
          const res = await llamar('?r=subir', { method: 'POST', body: fd });
          if (!res.error) ultimas.set(ruta, res.data.src);
          return res;
        },
        getPublicUrl(ruta) { return { data: { publicUrl: ultimas.get(ruta) || '' } }; },
        async remove(rutas) { return llamar('?r=subir', json('DELETE', { rutas })); }
      };
    }
  };
  return { auth, from, storage };
})(new URL('../../api/', document.currentScript ? document.currentScript.src : location.href).href);
