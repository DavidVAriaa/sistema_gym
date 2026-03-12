const { getDb } = require('./connection');

function initSchema() {
  const db = getDb();

  db.serialize(() => {
    // 1. Usuarios
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      rol TEXT CHECK( rol IN ('admin', 'empleado') ) NOT NULL DEFAULT 'empleado',
      estado TEXT CHECK( estado IN ('activo', 'inactivo') ) NOT NULL DEFAULT 'activo'
    )`);

    // 2. Clientes
    db.run(`CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      cedula TEXT UNIQUE NOT NULL,
      telefono TEXT,
      direccion TEXT,
      sexo TEXT CHECK( sexo IN ('M', 'F', 'Otro') ),
      fecha_nacimiento TEXT,
      fecha_registro TEXT NOT NULL,
      estado TEXT CHECK( estado IN ('activo', 'inactivo') ) NOT NULL DEFAULT 'activo'
    )`);

    // 3. Contacto Emergencia
    db.run(`CREATE TABLE IF NOT EXISTS contacto_emergencia (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_cliente INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      telefono TEXT,
      parentesco TEXT,
      FOREIGN KEY(id_cliente) REFERENCES clientes(id) ON DELETE CASCADE
    )`);

    // 4. Informacion Medica
    db.run(`CREATE TABLE IF NOT EXISTS informacion_medica (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_cliente INTEGER NOT NULL,
      lesiones TEXT,
      enfermedades TEXT,
      alergias TEXT,
      medicamentos TEXT,
      observaciones TEXT,
      FOREIGN KEY(id_cliente) REFERENCES clientes(id) ON DELETE CASCADE
    )`);

    // 5. Biometrico y Accesos
    db.run(`CREATE TABLE IF NOT EXISTS accesos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_cliente INTEGER NOT NULL,
      biometrico_id TEXT,
      fecha TEXT NOT NULL,
      hora TEXT NOT NULL,
      FOREIGN KEY(id_cliente) REFERENCES clientes(id) ON DELETE CASCADE
    )`);

    // Tabla para Pase libre (accesos sin membresía / manuales)
    db.run(`CREATE TABLE IF NOT EXISTS pase_libre (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      motivo TEXT NOT NULL,
      nombre_invitado TEXT,
      autorizado_por TEXT,
      fecha TEXT NOT NULL,
      hora TEXT NOT NULL
    )`);

    // 6. Membresias
    db.run(`CREATE TABLE IF NOT EXISTS membresias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_cliente INTEGER NOT NULL,
      tipo TEXT CHECK( tipo IN ('diaria', 'semanal', 'quincenal', 'mensual') ) NOT NULL,
      fecha_inicio TEXT NOT NULL,
      fecha_fin TEXT NOT NULL,
      precio REAL NOT NULL,
      estado TEXT CHECK( estado IN ('activa', 'vencida') ) DEFAULT 'activa',
      FOREIGN KEY(id_cliente) REFERENCES clientes(id) ON DELETE CASCADE
    )`);

    // 7. Productos
    db.run(`CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      precio REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      estado TEXT CHECK( estado IN ('activo', 'inactivo') ) NOT NULL DEFAULT 'activo'
    )`);

    // 8. Ventas
    db.run(`CREATE TABLE IF NOT EXISTS ventas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha TEXT NOT NULL,
      total REAL NOT NULL
    )`);

    // 9. Detalle Venta
    db.run(`CREATE TABLE IF NOT EXISTS detalle_venta (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_venta INTEGER NOT NULL,
      id_producto INTEGER NOT NULL,
      cantidad INTEGER NOT NULL,
      precio REAL NOT NULL,
      FOREIGN KEY(id_venta) REFERENCES ventas(id) ON DELETE CASCADE,
      FOREIGN KEY(id_producto) REFERENCES productos(id)
    )`);

    // 10. Entrenadores
    db.run(`CREATE TABLE IF NOT EXISTS entrenadores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      telefono TEXT,
      porcentaje REAL NOT NULL DEFAULT 0
    )`);

    // 11. Pagos Entrenador
    db.run(`CREATE TABLE IF NOT EXISTS pagos_entrenador (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      id_entrenador INTEGER NOT NULL,
      id_cliente INTEGER NOT NULL,
      monto REAL NOT NULL,
      fecha TEXT NOT NULL,
      FOREIGN KEY(id_entrenador) REFERENCES entrenadores(id) ON DELETE CASCADE,
      FOREIGN KEY(id_cliente) REFERENCES clientes(id)
    )`);

    // 12. Cuadre Mensual
    db.run(`CREATE TABLE IF NOT EXISTS cuadre_mensual (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mes INTEGER NOT NULL,
      año INTEGER NOT NULL,
      total_ventas REAL DEFAULT 0,
      total_membresias REAL DEFAULT 0,
      total_productos REAL DEFAULT 0,
      total_entrenadores REAL DEFAULT 0,
      balance REAL DEFAULT 0
    )`);

    // 13. Cuadre Diario
    db.run(`CREATE TABLE IF NOT EXISTS cuadre_diario (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha TEXT NOT NULL UNIQUE,
      total_ventas REAL DEFAULT 0,
      total_membresias REAL DEFAULT 0,
      total_productos REAL DEFAULT 0,
      total_entrenadores REAL DEFAULT 0,
      balance REAL DEFAULT 0
    )`);

    // 14. Seed Admin User if not exists
    db.get("SELECT COUNT(*) as count FROM usuarios WHERE usuario = 'admin'", [], (err, row) => {
      if (err) {
        console.error("Error checking for admin user", err);
      } else if (row.count === 0) {
        // En un entorno real deberíamos hashear el password. Por ahora lo dejamos en texto plano.
        // Se aplicará hashing en el módulo de usuarios.
        db.run("INSERT INTO usuarios (usuario, password, rol) VALUES ('admin', 'admin123', 'admin')");
        console.log("Admin user seeded.");
      }
    });

  });
}

module.exports = {
  initSchema
};
