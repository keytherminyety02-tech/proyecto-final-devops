// Pruebas de integración: prueban la API HTTP completa (Express + SQLite) con Supertest.
const request = require('supertest');
const { createApp, LARGO_MAXIMO_TITULO } = require('../../src/app');

describe('API de tareas', () => {
  let app;
  beforeEach(() => { app = createApp({ archivoDb: ':memory:' }); });
  afterEach(() => { app.locals.db.cerrar(); });

  test('GET /health responde ok con la base de datos conectada', async () => {
    const r = await request(app).get('/health');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ estado: 'ok', baseDeDatos: 'ok' });
  });

  test('POST /api/tareas crea una tarea', async () => {
    const r = await request(app).post('/api/tareas').send({ titulo: 'Configurar pipeline' });
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ id: 1, titulo: 'Configurar pipeline', completada: false });
  });

  test('POST /api/tareas sin título devuelve 400', async () => {
    const r = await request(app).post('/api/tareas').send({});
    expect(r.status).toBe(400);
  });

  test('POST /api/tareas con título demasiado largo devuelve 400', async () => {
    const r = await request(app).post('/api/tareas').send({ titulo: 'x'.repeat(LARGO_MAXIMO_TITULO + 1) });
    expect(r.status).toBe(400);
  });

  test('GET /api/tareas lista las tareas guardadas', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Uno' });
    await request(app).post('/api/tareas').send({ titulo: 'Dos' });
    const r = await request(app).get('/api/tareas');
    expect(r.status).toBe(200);
    expect(r.body.map(t => t.titulo)).toEqual(['Uno', 'Dos']);
  });

  test('PATCH /api/tareas/:id alterna completada', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Escribir pruebas' });
    const r = await request(app).patch('/api/tareas/1');
    expect(r.status).toBe(200);
    expect(r.body.completada).toBe(true);
  });

  test('PATCH de una tarea inexistente devuelve 404', async () => {
    const r = await request(app).patch('/api/tareas/99');
    expect(r.status).toBe(404);
  });

  test('DELETE /api/tareas/:id elimina la tarea', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Temporal' });
    const r = await request(app).delete('/api/tareas/1');
    expect(r.status).toBe(204);
    const lista = await request(app).get('/api/tareas');
    expect(lista.body).toEqual([]);
  });

  test('DELETE de una tarea inexistente devuelve 404', async () => {
    const r = await request(app).delete('/api/tareas/99');
    expect(r.status).toBe(404);
  });

  test('GET /metrics cuenta solicitudes y tareas', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Medir' });
    const r = await request(app).get('/metrics');
    expect(r.body.tareas).toBe(1);
    expect(r.body.solicitudes).toBeGreaterThanOrEqual(2);
    expect(r.body.errores).toBe(0);
  });
});