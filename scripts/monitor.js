// Monitor: revisa /health y /metrics cada cierto tiempo, guarda un log y muestra ALERTAS.
// Uso: npm run monitor          (continuo)
//      npm run monitor -- --una-vez   (un solo chequeo, termina con código 1 si hay alerta)
const fs = require('fs');
const path = require('path');

const URL_BASE = process.env.MONITOR_URL || 'http://localhost:3000';
const INTERVALO_MS = Number(process.env.MONITOR_INTERVALO || 10) * 1000;
const UMBRAL_MS = Number(process.env.MONITOR_UMBRAL_MS || 500);
const UNA_VEZ = process.argv.includes('--una-vez');
const ARCHIVO_LOG = path.join(__dirname, '..', 'logs', 'monitor.log');

fs.mkdirSync(path.dirname(ARCHIVO_LOG), { recursive: true });
let erroresPrevios = 0;

function registrar(nivel, mensaje, datos = {}) {
  const linea = JSON.stringify({ fecha: new Date().toISOString(), nivel, mensaje, ...datos });
  console.log(nivel === 'alerta' ? `ALERTA >> ${linea}` : linea);
  fs.appendFileSync(ARCHIVO_LOG, linea + '\n');
}

async function revisar() {
  const alertas = [];
  try {
    const t0 = Date.now();
    const salud = await fetch(`${URL_BASE}/health`, { signal: AbortSignal.timeout(5000) });
    const ms = Date.now() - t0;
    if (!salud.ok) alertas.push(`/health respondió ${salud.status}`);
    if (ms > UMBRAL_MS) alertas.push(`/health tardó ${ms} ms (umbral ${UMBRAL_MS} ms)`);

    const respuesta = await fetch(`${URL_BASE}/metrics`, { signal: AbortSignal.timeout(5000) });
    const metricas = await respuesta.json();
    if (metricas.errores > erroresPrevios) {
      alertas.push(`la app registró ${metricas.errores - erroresPrevios} error(es) 5xx nuevos`);
    }
    erroresPrevios = metricas.errores;
    registrar('info', 'chequeo', { msHealth: ms, ...metricas });
  } catch (error) {
    alertas.push(`la app no responde (${error.message})`);
  }
  alertas.forEach((alerta) => registrar('alerta', alerta));
  return alertas.length === 0;
}

async function main() {
  registrar('info', `monitoreando ${URL_BASE}`, { intervaloSeg: INTERVALO_MS / 1000, umbralMs: UMBRAL_MS });
  if (UNA_VEZ) {
    const ok = await revisar();
    process.exitCode = ok ? 0 : 1;
    return;
  }
  await revisar();
  setInterval(revisar, INTERVALO_MS);
}

main();