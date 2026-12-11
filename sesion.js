// Sesión compartida de todas las herramientas de bff.elissirgames.com (portal, roadmap, props).
// Login con Google vía Supabase; entra quien esté en la tabla public.miembros.
// Las herramientas lo importan desde la raíz del sitio:  await import('/sesion.js')
//
// La clave de acá es la "publishable" de Supabase: es pública a propósito (va en el navegador).
// Lo que protege los datos son los permisos de la base (RLS: solo miembros leen y escriben).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export const SUPABASE_URL = 'https://toxjxdbpmonzejdkcabt.supabase.co';
const CLAVE_PUBLICA = 'sb_publishable_56xhxWo5aqu5Wwirhl9YHA_ah2jthil';

export const supabase = createClient(SUPABASE_URL, CLAVE_PUBLICA, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
});

/** Manda a la pared del portal; después de entrar, vuelve a esta misma pantalla. */
export function irAPared() {
  location.replace(`/?volver=${encodeURIComponent(location.pathname + location.search + location.hash)}`);
}

/** Sesión actual de un miembro, o null (sin sesión o fuera de la lista). */
export async function sesionDeMiembro() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  const { data: esMiembro, error } = await supabase.rpc('es_miembro');
  if (error) throw new Error(`No se pudo comprobar el acceso: ${error.message}`);
  return esMiembro ? { session, email: session.user.email } : null;
}

/** Para las herramientas: devuelve { session, email } o manda a la pared (y no vuelve). */
export async function exigirSesion() {
  const s = await sesionDeMiembro();
  if (s) return s;
  irAPared();
  return new Promise(() => {}); // la página se va: que no siga cargando nada
}

export function entrarConGoogle(volver) {
  const destino = new URL('/', location.origin);
  if (volver) destino.searchParams.set('volver', volver);
  return supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: destino.href } });
}

export async function salir() {
  await supabase.auth.signOut();
  location.replace('/');
}
