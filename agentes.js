// Botón "🤖 Agente" de todas las herramientas: muestra un texto corto para pegarle a un agente de IA
// (Claude, Antigravity…) al empezar un chat. El agente no puede pasar el login del portal, pero no lo
// necesita: entra a la base con su conector de Supabase y lee la guía completa de la tabla public.leeme.
// Acá va solo lo mínimo para que la encuentre; las reglas de verdad viven en esa tabla.
//
// Uso:  const { abrirAgente } = await import('/agentes.js');  abrirAgente(email, 'el roadmap');

const PROYECTO = 'Time Tracker';
const REF = 'toxjxdbpmonzejdkcabt';

export function textoParaAgente(email, herramienta) {
  return [
    'Vas a ayudarme con los datos de Bros Fight Fire (roadmap de producción y base de props 3D).',
    ...(herramienta ? [`Hoy vamos a trabajar sobre todo con ${herramienta}.`] : []),
    `Están en Supabase: usá el conector de Supabase, proyecto "${PROYECTO}" (id ${REF}).`,
    '',
    'Antes de hacer cualquier cosa, leé la guía y seguila al pie de la letra:',
    "  select texto from public.leeme where tema = 'agentes';",
    '',
    `Te hablo yo: ${email}. Firmá cada cambio como "<tu nombre> (agente, pedido de ${email})", como explica la guía.`,
    'Cuando la hayas leído, decime en una línea que estás listo y esperá mi pedido.',
  ].join('\n');
}

const ESTILO = `
  #dlg-agente { max-width: 620px; width: calc(100% - 32px); padding: 0; border: 1px solid #8884; border-radius: 12px;
    background: #fff; color: #1c2330; font: 14px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  #dlg-agente::backdrop { background: #0008; }
  #dlg-agente .cuerpo { display: flex; flex-direction: column; gap: 12px; padding: 20px; }
  #dlg-agente h2 { margin: 0; font-size: 18px; }
  #dlg-agente p { margin: 0; color: #5f6b7d; }
  #dlg-agente pre { margin: 0; padding: 12px; border-radius: 8px; background: #f1f3f6; border: 1px solid #dfe3ea;
    white-space: pre-wrap; font: 12.5px/1.5 ui-monospace, Consolas, monospace; max-height: 50vh; overflow: auto; }
  #dlg-agente .botones { display: flex; gap: 8px; justify-content: flex-end; }
  #dlg-agente button { font: inherit; padding: 7px 14px; border-radius: 8px; border: 1px solid #dfe3ea;
    background: #fff; color: inherit; cursor: pointer; }
  #dlg-agente button.copiar { background: #2563eb; border-color: #2563eb; color: #fff; font-weight: 600; }
  #dlg-agente details { color: #5f6b7d; font-size: 13px; }
  #dlg-agente summary { cursor: pointer; }
  #dlg-agente ol { margin: 6px 0 0; padding-left: 20px; }
  @media (prefers-color-scheme: dark) {
    #dlg-agente { background: #171b22; color: #e6e9ef; }
    #dlg-agente p, #dlg-agente details { color: #9aa4b4; }
    #dlg-agente pre { background: #0f1217; border-color: #2a313c; }
    #dlg-agente button { background: #171b22; border-color: #2a313c; }
    #dlg-agente button.copiar { background: #4f8cff; border-color: #4f8cff; }
  }
`;

/** Abre (o crea la primera vez) el diálogo con el texto para copiar. */
export function abrirAgente(email, herramienta) {
  let dlg = document.getElementById('dlg-agente');
  if (!dlg) {
    const estilo = document.createElement('style');
    estilo.textContent = ESTILO;
    document.head.append(estilo);
    dlg = document.createElement('dialog');
    dlg.id = 'dlg-agente';
    dlg.innerHTML = `
      <div class="cuerpo">
        <h2>🤖 Pedírselo a un agente</h2>
        <p>Copiá esto y pegalo al empezar un chat nuevo con tu agente. Después pedile lo que quieras
          ("agregá la semana de vacaciones de Jesse", "sumá esta silla a Black Friday").</p>
        <pre></pre>
        <details>
          <summary>Primera vez: qué necesita tu agente</summary>
          <ol>
            <li>Ser miembro de la organización de Supabase del equipo (te invita un admin, rol Developer).</li>
            <li>Tener agregado el conector de Supabase, iniciado con esa cuenta.</li>
            <li>Para subir imágenes: que pueda correr comandos en una terminal (Claude Code, Antigravity…).</li>
          </ol>
        </details>
        <div class="botones">
          <button type="button" class="cerrar">Cerrar</button>
          <button type="button" class="copiar">Copiar</button>
        </div>
      </div>`;
    document.body.append(dlg);
    dlg.querySelector('.cerrar').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelector('.copiar').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      try {
        await navigator.clipboard.writeText(dlg.querySelector('pre').textContent);
        b.textContent = '✓ Copiado';
      } catch (err) {
        console.error(err);
        b.textContent = 'No se pudo: seleccioná el texto y copialo';
      }
      setTimeout(() => { b.textContent = 'Copiar'; }, 2500);
    });
  }
  dlg.querySelector('pre').textContent = textoParaAgente(email, herramienta);
  dlg.showModal();
}
