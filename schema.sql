
-- Crear base de datos y tablas
CREATE DATABASE IF NOT EXISTS citas_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE citas_app;

-- Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  correo VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('cliente','admin') NOT NULL DEFAULT 'cliente',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Disponibilidad de slots (fecha/hora)
CREATE TABLE IF NOT EXISTS disponibilidad (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  estado ENUM('libre','ocupado') NOT NULL DEFAULT 'libre',
  UNIQUE KEY uniq_fecha_hora (fecha, hora)
);

-- Citas
CREATE TABLE IF NOT EXISTS citas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  disponibilidad_id INT NOT NULL,
  estado ENUM('pendiente','cancelada','completada') NOT NULL DEFAULT 'pendiente',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (disponibilidad_id) REFERENCES disponibilidad(id) ON DELETE RESTRICT
);
