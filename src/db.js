// Capa de datos: guarda las tareas en SQLite usando el módulo incorporado de Node (node:sqlite).
// No necesita instalar librerías ni compilar nada.
const fs = require('fs');
const path = require('path');

// getBuiltinModule carga el módulo directamente desde Node (también funciona dentro de Jest).
const { DatabaseSync } = process.getBuiltinModule('node:sqlite');

function crearBaseDeDatos(archivo = ':memory:') {
  // Si es un archivo real, se asegura de que la carpeta exista (ej. data/).
  if (archivo !== ':memory:') {
    fs.mkdirSync(path.dirname(archivo), { recursive: true });
  }

  const db = new DatabaseSync(archivo);

  db.exec(`
    CREATE TABLE IF NOT EXISTS tareas (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo     TEXT    NOT NULL,
      completada INTEGER NOT NULL DEFAULT 0,
      creada_en  TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Convierte una fila de SQLite al formato que devuelve la API.
  const aTarea = (fila) => fila
    ? { id: Number(fila.id), titulo: fila.titulo, completada: fila.completada === 1 }
    : null;

  const sql = {
    listar:   db.prepare('SELECT * FROM tareas ORDER BY id'),
    obtener:  db.prepare('SELECT * FROM tareas WHERE id = ?'),
    crear:    db.prepare('INSERT INTO tareas (titulo) VALUES (?)'),
    alternar: db.prepare('UPDATE tareas SET completada = 1 - completada WHERE id = ?'),
    eliminar: db.prepare('DELETE FROM tareas WHERE id = ?'),
    contar:   db.prepare('SELECT COUNT(*) AS total FROM tareas')
  };

  return {
    listar() {
      return sql.listar.all().map(aTarea);
    },
    obtener(id) {
      return aTarea(sql.obtener.get(id));
    },
    crear(titulo) {
      const resultado = sql.crear.run(titulo);
      return this.obtener(Number(resultado.lastInsertRowid));
    },
    alternar(id) {
      const resultado = sql.alternar.run(id);
      return resultado.changes > 0 ? this.obtener(id) : null;
    },
    eliminar(id) {
      return sql.eliminar.run(id).changes > 0;
    },
    contar() {
      return Number(sql.contar.get().total);
    },
    cerrar() {
      db.close();
    }
  };
}

module.exports = { crearBaseDeDatos };