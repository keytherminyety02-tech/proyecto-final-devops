# Proyecto Final DevOps — Lista de Tareas

![CI/CD](https://github.com/keytherminyety02-tech/proyecto-final-devops/actions/workflows/ci.yml/badge.svg)
![Monitoreo](https://github.com/keytherminyety02-tech/proyecto-final-devops/actions/workflows/monitoreo.yml/badge.svg)

**Estudiante:** Keyther Minyety
**Matrícula:** 2025-1998
**Materia:** Electiva 1 — Introducción a DevOps (ITLA)

Este es mi proyecto final. Partí de la plantilla que nos dio el profesor (una lista de tareas en Node.js) y le fui agregando lo que pedía el proyecto: base de datos, más pruebas, análisis de código, la imagen de Docker publicada en ghcr.io, monitoreo y alertas. Aunque el proyecto era en grupo, me tocó hacerlo solo.

## Enlaces

- **Repositorio:** https://github.com/keytherminyety02-tech/proyecto-final-devops
- **Página publicada:** https://keytherminyety02-tech.github.io/proyecto-final-devops/
- **Imagen Docker:** `ghcr.io/keytherminyety02-tech/proyecto-final-devops:latest`
- **Pipeline:** https://github.com/keytherminyety02-tech/proyecto-final-devops/actions

## Qué usé

- **Frontend:** HTML, CSS y JavaScript
- **Backend:** Node.js 24 con Express
- **Base de datos:** SQLite, usando `node:sqlite`, que ya viene con Node 24
- **Pruebas:** Jest y Supertest (unitarias y de integración)
- **Análisis de código:** ESLint
- **Contenedores:** Docker y Docker Compose
- **CI/CD:** GitHub Actions
- **Imagen publicada en:** GitHub Container Registry (ghcr.io)
- **Despliegue del frontend:** GitHub Pages
- **Monitoreo:** endpoints `/health` y `/metrics`, logs en JSON, healthcheck de Docker y un workflow que revisa la app y abre un Issue si algo falla

## Cómo funciona todo junto

```mermaid
flowchart LR
  Yo[Hago git push] --> GH[GitHub]
  GH --> CI[Pipeline CI/CD]
  CI --> L[ESLint]
  CI --> T[Pruebas]
  CI --> D[Build de Docker y prueba de humo]
  D --> R[Imagen en ghcr.io]
  CI --> P[GitHub Pages]
  R --> M[Monitoreo]
  M -->|si falla| I[Issue de alerta]
```

## Para correrlo

```bash
npm install
npm test
npm start
```

Y se abre en http://localhost:3000

Con Docker:

```bash
docker compose up -d --build
npm run monitor
```

## Rutas de la API

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/health` | Dice si la app y la base de datos están bien |
| GET | `/metrics` | Cuántas solicitudes, errores y tareas hay |
| GET | `/api/tareas` | Lista las tareas |
| POST | `/api/tareas` | Crea una tarea (máximo 200 caracteres) |
| PATCH | `/api/tareas/:id` | Marca o desmarca una tarea como hecha |
| DELETE | `/api/tareas/:id` | Borra una tarea |

## Cómo está organizado

```
.github/workflows/
  ci.yml              pipeline principal
  monitoreo.yml       revisa la app cada 6 horas y después de cada despliegue
  prueba-alerta.yml   tumba la app a propósito para probar la alerta
docs/                 documentación
public/index.html     la página
scripts/monitor.js    monitor de salud y alertas
src/app.js            la API
src/db.js             todo lo de la base de datos
src/server.js         arranca y apaga el servidor
tests/unit/           pruebas unitarias
tests/integration/    pruebas de integración
Dockerfile
docker-compose.yml
eslint.config.js
```

## Documentación

- [Guía de instalación](docs/INSTALACION.md)
- [Cómo funciona el pipeline](docs/PIPELINE.md)
- [Manual de operaciones](docs/OPERACIONES.md)
- [Lo que aprendí y los problemas que tuve](docs/LECCIONES.md)