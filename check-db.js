const Database = require('better-sqlite3');
const db = new Database('reservas.db');

const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
console.log('\n=== TABLAS ===');
tables.forEach(t => {
  console.log(`\nTabla: ${t.name}`);
  const rows = db.prepare(`SELECT * FROM "${t.name}" ORDER BY rowid`).all();
  if (rows.length === 0) {
    console.log('  (sin registros)');
  } else {
    console.table(rows);
  }
});

db.close();
