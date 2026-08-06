require("dotenv").config();
const express = require("express");
const Database = require("better-sqlite3");

const app = express();
const puerto = process.env.PORT || 3000;
const databasePath = process.env.DB_PATH || "reservas.db";

// Crear o abrir la base de datos local
const db = new Database(databasePath);

// Crear la tabla si todavía no existe
db.prepare(`
  CREATE TABLE IF NOT EXISTS reservas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL,
    telefono TEXT NOT NULL,
    modelo TEXT NOT NULL,
    piloto TEXT NOT NULL,
    autodromo TEXT NOT NULL,
    fecha TEXT NOT NULL,
    latitud REAL,
    longitud REAL,
    creado_en TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).run();

app.use(express.json());

// Permite acceder a index.html, script.js y styles.css
app.use(express.static(__dirname));

// Recibir y guardar una reserva
app.post("/reservas", (req, res) => {
  const {
    nombre,
    correo,
    telefono,
    modelo,
    piloto,
    autodromo,
    fecha,
    latitud,
    longitud
  } = req.body;

  if (
    !nombre ||
    !correo ||
    !telefono ||
    !modelo ||
    !piloto ||
    !autodromo ||
    !fecha
  ) {
    return res.status(400).json({
      error: "Faltan campos obligatorios."
    });
  }

  try {
    const insertar = db.prepare(`
      INSERT INTO reservas (
        nombre,
        correo,
        telefono,
        modelo,
        piloto,
        autodromo,
        fecha,
        latitud,
        longitud
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const resultado = insertar.run(
      nombre,
      correo,
      telefono,
      modelo,
      piloto,
      autodromo,
      fecha,
      latitud || null,
      longitud || null
    );

    res.json({
      ok: true,
      id: resultado.lastInsertRowid
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Error al guardar la reserva."
    });
  }
});

// Consultar las reservas guardadas
app.get("/reservas", (req, res) => {
  const reservas = db
    .prepare("SELECT * FROM reservas ORDER BY id DESC")
    .all();

  res.json(reservas);
});

app.listen(puerto, () => {
  console.log(`Servidor en http://localhost:${puerto}`);
});
