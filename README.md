# VIP Test Drive — Scuderia Booking

Formulario de reserva de experiencias en pista para superdeportivos. Frontend responsivo conectado a una base de datos PostgreSQL en Neon mediante un servidor Node.js.

## Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js + Express
- **Base de datos:** PostgreSQL (Neon serverless)

## Estructura

```
vip-test-drive/
├── index.html        # Formulario principal
├── styles.css        # Estilos responsivos (320px → 1024px)
├── script.js         # Lógica del formulario, localStorage y geolocalización
├── server.js         # Servidor Express + conexión a Neon
├── package.json
└── .env              # Variables de entorno (no se sube a Git)
```

## Instalación

```bash
npm install
```

## Configuración

Crear un archivo `.env` en la raíz del proyecto:

```
DATABASE_URL=postgresql://usuario:contraseña@host/neondb?sslmode=require
```

## Uso

```bash
npm start
```

Abrí `http://localhost:3000` en el navegador.

## Funcionalidades

- Guardado de borrador automático con `localStorage`
- Detección de ubicación con la API de Geolocalización del navegador
- Validación de campos en el cliente
- Envío de reservas a base de datos PostgreSQL (Neon)
