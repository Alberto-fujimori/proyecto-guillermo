CREATE DATABASE IF NOT EXISTS biblioteca_prestamos
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE biblioteca_prestamos;

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS libros (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT UNSIGNED NOT NULL,
  titulo VARCHAR(160) NOT NULL,
  autor VARCHAR(120) NOT NULL,
  isbn VARCHAR(20) NULL UNIQUE,
  anio SMALLINT UNSIGNED NULL,
  ejemplares SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  disponibles SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  CONSTRAINT fk_libros_categoria FOREIGN KEY (categoria_id)
    REFERENCES categorias(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_libros_disponibles CHECK (disponibles <= ejemplares)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS lectores (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  dni CHAR(8) NOT NULL UNIQUE,
  correo VARCHAR(120) NULL UNIQUE,
  telefono VARCHAR(20) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS prestamos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  libro_id INT UNSIGNED NOT NULL,
  lector_id INT UNSIGNED NOT NULL,
  fecha_prestamo DATE NOT NULL,
  fecha_devolucion DATE NULL,
  estado ENUM('activo', 'devuelto') NOT NULL DEFAULT 'activo',
  CONSTRAINT fk_prestamos_libro FOREIGN KEY (libro_id)
    REFERENCES libros(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_prestamos_lector FOREIGN KEY (lector_id)
    REFERENCES lectores(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT IGNORE INTO categorias (id, nombre, descripcion) VALUES
  (1, 'Literatura', 'Novela, cuento y poesia'),
  (2, 'Ciencia', 'Ciencias naturales y tecnologia');
INSERT IGNORE INTO libros
  (id, categoria_id, titulo, autor, isbn, anio, ejemplares, disponibles) VALUES
  (1, 1, 'Cien anos de soledad', 'Gabriel Garcia Marquez', '9780307474728', 1967, 3, 3),
  (2, 2, 'Breve historia del tiempo', 'Stephen Hawking', '9780553380163', 1988, 2, 2);
INSERT IGNORE INTO lectores (id, nombres, apellidos, dni, correo, telefono) VALUES
  (1, 'Ana', 'Gomez', '12345678', 'ana@example.com', '900111222'),
  (2, 'Luis', 'Perez', '87654321', 'luis@example.com', '900333444');
