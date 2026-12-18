# TaskFlow

Gestor de tareas full stack: una API REST en ASP.NET Core con SQLite y un frontend en React con TypeScript que la consume. Lo hice para practicar un flujo completo de React y .NET, con tipos de punta a punta.

**Pruébalo en vivo:** <https://rodx99.github.io/taskflow/>. Es una demo sin servidor: las tareas se guardan en tu navegador.

**In English:** full-stack task manager, built to practice an end-to-end React + .NET setup: an ASP.NET Core REST API with SQLite, documented with Swagger, and a typed React + TypeScript front end. Try the live demo at <https://rodx99.github.io/taskflow/> (no backend: tasks are saved in your browser).

![Tablero de TaskFlow](screenshots/taskflow-board.png)

<details>
<summary>Vista en el celular</summary>

![TaskFlow en el celular](screenshots/taskflow-mobile.png)

</details>

## Qué hace

- Crear, completar y borrar tareas.
- Categoría y prioridad (baja, media, alta) por tarea.
- Fecha límite opcional; las tareas vencidas se marcan en la pantalla.
- Filtrar por categoría y ocultar las completadas.
- Actualización optimista: completar o borrar se ve al instante y se deshace si la API falla.
- La misma forma de tarea viaja tipada por las dos puntas: DTOs en el backend y cliente tipado en el frontend.
- Demo en GitHub Pages: el mismo frontend, compilado en modo demo, guarda las tareas en el navegador (`localStorage`) con los mismos datos de ejemplo, el mismo orden y los mismos límites que la API.

## Tecnologías

React 19 · TypeScript · Vite · ASP.NET Core Web API (.NET 10) · C# · Entity Framework Core · SQLite · OpenAPI y Swagger UI

## Arquitectura

```
taskflow/
├── server/           API en ASP.NET Core
│   ├── Controllers/  TasksController, los endpoints REST
│   ├── Models/       Entidad TaskItem y enum TaskPriority
│   ├── Data/         DbContext de EF Core y datos de ejemplo
│   ├── DTOs/         Formas de pedido y respuesta
│   └── Migrations/   Migraciones de EF Core
└── client/           React + TypeScript (Vite)
    └── src/
        ├── api/        Cliente fetch tipado y el modo demo en el navegador
        ├── components/ TaskForm, TaskCard, FilterBar
        ├── types.ts    Tipos Task y Priority
        └── App.tsx     Estado, filtros y flujo de datos
```

**Diseño de la interfaz:** tema oscuro plano inspirado en Material Design. Superficies sólidas en vez de transparencias, profundidad con sombras de elevación, colores semánticos (éxito, aviso, error) en variables CSS y la tipografía Roboto.

## Requisitos

- [.NET SDK 10](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org/) 22 o más nuevo

## Instalación

**1. Backend**, en <http://localhost:5020>. La primera vez aplica las migraciones y carga datos de ejemplo:

```bash
cd server
dotnet run
```

**2. Frontend**, en <http://localhost:5173>:

```bash
cd client
npm install
npm run dev
```

Abre <http://localhost:5173>: la página trae las tareas de la API al cargar.

El frontend busca la API en `http://localhost:5020/api`. Si la corres en otro lado, define la variable `VITE_API_URL`.

**Demo sin backend:** `npm run build:demo` compila la versión que se publica en GitHub Pages, que guarda las tareas en el navegador en vez de llamar a la API.

## Documentación de la API

Con el backend corriendo en modo desarrollo:

- Swagger: <http://localhost:5020/swagger>
- OpenAPI en JSON: <http://localhost:5020/openapi/v1.json>

![Documentación Swagger](docs/swagger.png)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/tasks` | Lista las tareas (`?category=`, `?isCompleted=`) |
| GET | `/api/tasks/{id}` | Una tarea |
| POST | `/api/tasks` | Crea una tarea |
| PUT | `/api/tasks/{id}` | Reemplaza una tarea |
| PATCH | `/api/tasks/{id}/toggle` | Marca o desmarca como completada |
| DELETE | `/api/tasks/{id}` | Borra una tarea |

## Pruebas

Las del frontend cubren el modo demo (crear, completar, editar y borrar, los límites de la API y qué pasa si los datos guardados están dañados o el navegador bloquea el almacenamiento) y las fechas límite, que se prueban en la hora de Bolivia (UTC−4) para que no se muestren un día antes.

```bash
cd client
npm test
```

Corren en GitHub Actions con cada cambio, antes de publicar la demo.

## Próximos pasos

- Pruebas de integración de la API con `WebApplicationFactory` y xUnit.
- Cuentas de usuario con autenticación JWT.
- Reordenar tareas arrastrándolas.

## Autor

Rodrigo Robles López · [Portafolio](https://rodx99.github.io/Rodx/) · [GitHub](https://github.com/Rodx99)

## Licencia

[MIT](LICENSE)
