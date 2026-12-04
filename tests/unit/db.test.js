// Pruebas unitarias: prueban la capa de datos (db.js) sola, sin servidor HTTP.
const { crearBaseDeDatos } = require('../../src/db');

describe('Capa de datos (SQLite)', () => {
  let db;
  beforeEach(() => { db = crearBaseDeDatos(':memory:'); });
  afterEach(() => { db.cerrar(); });

  test('empieza sin tareas', () => {
    expect(db.listar()).toEqual([]);
    expect(db.contar()).toBe(0);
  });

  test('crear guarda la tarea y la devuelve sin completar', () => {
    const tarea = db.crear('Configurar pipeline');
    expect(tarea).toEqual({ id: 1, titulo: 'Configurar pipeline', completada: false });
    expect(db.contar()).toBe(1);
  });

  test('alternar cambia completada de false a true y de vuelta', () => {
    const { id } = db.crear('Escribir pruebas');
    expect(db.alternar(id).completada).toBe(true);
    expect(db.alternar(id).completada).toBe(false);
  });

  test('alternar una tarea que no existe devuelve null', () => {
    expect(db.alternar(99)).toBeNull();
  });

  test('eliminar borra la tarea', () => {
    const { id } = db.crear('Borrar esto');
    expect(db.eliminar(id)).toBe(true);
    expect(db.obtener(id)).toBeNull();
    expect(db.eliminar(id)).toBe(false);
  });
});