require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());
app.use(express.static(__dirname)); // sirve index.html, script.js, styles.css

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

// Crear tabla si no existe
pool.query(`
  CREATE TABLE IF NOT EXISTS reservas (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL,
    telefono TEXT NOT NULL,
    modelo TEXT NOT NULL,
    fecha TIMESTAMP NOT NULL,
    latitud NUMERIC,
    longitud NUMERIC,
    creado_en TIMESTAMP DEFAULT NOW()
  )
`);

app.post("/reservas", async (req, res) => {
  const { nombre, correo, telefono, modelo, fecha, latitud, longitud } = req.body;

  if (!nombre || !correo || !telefono || !modelo || !fecha) {
    return res.status(400).json({ error: "Faltan campos obligatorios." });
  }

  try {
    await pool.query(
      `INSERT INTO reservas (nombre, correo, telefono, modelo, fecha, latitud, longitud)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [nombre, correo, telefono, modelo, fecha, latitud || null, longitud || null]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al guardar la reserva." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
