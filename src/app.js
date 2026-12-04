// Aplicación web: API de tareas guardadas en SQLite + endpoints de salud y métricas.
const express = require('express');
const path = require('path');
const { crearBaseDeDatos } = require('./db');

const LARGO_MAXIMO_TITULO = 200;

// En pruebas (Jest pone NODE_ENV=test) se usa una base en memoria, limpia en cada prueba.
function archivoPorDefecto() {
  if (process.env.NODE_ENV === 'test') return ':memory:';
  return process.env.DB_FILE || path.join(__dirname, '..', 'data', 'tareas.db');
}

function log(nivel, datos) {
  if (process.env.NODE_ENV !== 'test') {
    console.log(JSON.stringify({ fecha: new Date().toISOString(), nivel, ...datos }));
  }
}

function createApp({ archivoDb = archivoPorDefecto() } = {}) {
  const app = express();
  const db = crearBaseDeDatos(archivoDb);
  app.locals.db = db;

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  const metricas = { solicitudes: 0, errores: 0, inicio: Date.now() };

  // Registro (log) en JSON de cada solicitud: base para el monitoreo.
  app.use((req, res, next) => {
    metricas.solicitudes++;
    const t0 = Date.now();
    res.on('finish', () => {
      if (res.statusCode >= 500) metricas.errores++;
      log(res.statusCode >= 500 ? 'error' : 'info', {
        metodo: req.method, ruta: req.path, estado: res.statusCode, ms: Date.now() - t0
      });
    });
    next();
  });

  app.get('/health', (req, res) => {
    try {
      db.contar(); // comprueba que la base de datos responde
      res.json({ estado: 'ok', baseDeDatos: 'ok' });
    } catch (error) {
      res.status(503).json({ estado: 'error', baseDeDatos: 'sin conexión' });
    }
  });

  app.get('/metrics', (req, res) => res.json({
    solicitudes: metricas.solicitudes,
    errores: metricas.errores,
    tareas: db.contar(),
    segundosActivo: Math.round((Date.now() - metricas.inicio) / 1000)
  }));

  app.get('/api/tareas', (req, res) => res.json(db.listar()));

  app.post('/api/tareas', (req, res) => {
    const titulo = (req.body && typeof req.body.titulo === 'string') ? req.body.titulo.trim() : '';
    if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });
    if (titulo.length > LARGO_MAXIMO_TITULO) {
      return res.status(400).json({ error: `El título no puede pasar de ${LARGO_MAXIMO_TITULO} caracteres` });
    }
    res.status(201).json(db.crear(titulo));
  });

  app.patch('/api/tareas/:id', (req, res) => {
    const tarea = db.alternar(Number(req.params.id));
    if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(tarea);
  });

  app.delete('/api/tareas/:id', (req, res) => {
    const eliminada = db.eliminar(Number(req.params.id));
    if (!eliminada) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.status(204).end();
  });

  // Manejo de errores inesperados: responde 500 y queda registrado en el log como "error".
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    log('error', { mensaje: err.message, ruta: req.path });
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

module.exports = { createApp, LARGO_MAXIMO_TITULO };