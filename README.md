# VIP Test Drive 

Proyecto de reserva de pruebas en pista para superdeportivos. Incluye un sitio frontend responsivo y un servidor Node.js que almacena las reservas en una base de datos SQLite local.

## Descripción

Esta aplicación permite a usuarios completar un formulario de reserva VIP para una prueba de manejo en pista. El frontend valida los datos, guarda borradores en `localStorage`, detecta la ubicación del usuario y envía el formulario a un servidor Express.

## Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js + Express
- **Base de datos:** SQLite local con `better-sqlite3`

## Requisitos

- Node.js 18+ instalado
- Acceso a terminal/PowerShell
- Navegador moderno para probar la interfaz y la geolocalización

## Instalación

Desde la raíz del proyecto:

```bash
npm install
```

## Estructura del proyecto

```
vip-test-drive/
├── index.html        # Página principal del formulario
├── styles.css        # Estilos responsivos y layout
├── script.js         # Validación, localStorage y geolocalización
├── server.js         # Servidor Express y base de datos SQLite
├── package.json
├── reservas.db       # SQLite generado automáticamente al iniciar el servidor
├── .env              # Variables de entorno opcionales
└── README.md
```

## Configuración opcional

Si deseas personalizar el puerto o la ruta de la base de datos, crea un archivo `.env` en la raíz con estas variables:

```env
PORT=3000
DB_PATH=reservas.db
```

Si no configuras `.env`, el servidor usará:

- `PORT=3000`
- `DB_PATH=reservas.db`

## Uso local

Inicia el servidor con:

```bash
npm start
```

Luego abre en el navegador:

```bash
http://localhost:3000
```

## Endpoints disponibles

- `GET /reservas`
  - Devuelve todas las reservas guardadas en la base de datos.
- `POST /reservas`
  - Recibe una nueva reserva desde el frontend y la guarda en SQLite.

## Funcionalidades clave

- Guardado de borrador automático con `localStorage`
- Validación de correo y fecha en el cliente
- Detección de ubicación con la API de Geolocalización
- Envío de datos a un servidor Express
- Registro de reservas en una base de datos SQLite local

## Notas importantes

- `reservas.db` se crea automáticamente cuando el servidor arranca.
- Si vas a subir este proyecto a un repositorio, considera agregar `reservas.db` y `.env` a `.gitignore`.
- El formulario no requiere conexión a PostgreSQL; el backend actual usa SQLite.

## Mejora rápida

Si quieres, puedo ayudarte a agregar un `.gitignore` y dejar el proyecto listo para GitHub con los archivos adecuados ignorados.
