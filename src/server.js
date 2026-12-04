const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;
const app = createApp();

const servidor = app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

// Apagado ordenado: Docker envía SIGTERM al detener el contenedor.
function apagar(senal) {
  console.log(`Recibido ${senal}, cerrando servidor...`);
  servidor.close(() => {
    app.locals.db.cerrar();
    process.exit(0);
  });
}

process.on('SIGTERM', () => apagar('SIGTERM'));
process.on('SIGINT', () => apagar('SIGINT'));