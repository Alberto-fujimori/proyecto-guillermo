USE biblioteca_prestamos;
DELIMITER //

CREATE OR REPLACE PROCEDURE sp_listar_categorias()
BEGIN SELECT id, nombre, descripcion FROM categorias ORDER BY nombre; END//
CREATE OR REPLACE PROCEDURE sp_obtener_categoria(IN p_id INT UNSIGNED)
BEGIN SELECT id, nombre, descripcion FROM categorias WHERE id = p_id; END//
CREATE OR REPLACE PROCEDURE sp_crear_categoria(IN p_nombre VARCHAR(80), IN p_descripcion VARCHAR(255))
BEGIN INSERT INTO categorias(nombre, descripcion) VALUES(p_nombre, p_descripcion); SELECT LAST_INSERT_ID() AS id; END//
CREATE OR REPLACE PROCEDURE sp_actualizar_categoria(IN p_id INT UNSIGNED, IN p_nombre VARCHAR(80), IN p_descripcion VARCHAR(255))
BEGIN UPDATE categorias SET nombre=p_nombre, descripcion=p_descripcion WHERE id=p_id; SELECT ROW_COUNT() AS affected; END//
CREATE OR REPLACE PROCEDURE sp_eliminar_categoria(IN p_id INT UNSIGNED)
BEGIN DELETE FROM categorias WHERE id=p_id; SELECT ROW_COUNT() AS affected; END//

CREATE OR REPLACE PROCEDURE sp_listar_libros()
BEGIN
  SELECT l.id, l.categoria_id, c.nombre AS categoria, l.titulo, l.autor, l.isbn,
         l.anio, l.ejemplares, l.disponibles
  FROM libros l JOIN categorias c ON c.id=l.categoria_id ORDER BY l.titulo;
END//
CREATE OR REPLACE PROCEDURE sp_obtener_libro(IN p_id INT UNSIGNED)
BEGIN
  SELECT l.id, l.categoria_id, c.nombre AS categoria, l.titulo, l.autor, l.isbn,
         l.anio, l.ejemplares, l.disponibles
  FROM libros l JOIN categorias c ON c.id=l.categoria_id WHERE l.id=p_id;
END//
CREATE OR REPLACE PROCEDURE sp_crear_libro(IN p_categoria_id INT UNSIGNED, IN p_titulo VARCHAR(160), IN p_autor VARCHAR(120), IN p_isbn VARCHAR(20), IN p_anio SMALLINT UNSIGNED, IN p_ejemplares SMALLINT UNSIGNED)
BEGIN
  INSERT INTO libros(categoria_id,titulo,autor,isbn,anio,ejemplares,disponibles)
  VALUES(p_categoria_id,p_titulo,p_autor,p_isbn,p_anio,p_ejemplares,p_ejemplares);
  SELECT LAST_INSERT_ID() AS id;
END//
CREATE OR REPLACE PROCEDURE sp_actualizar_libro(IN p_id INT UNSIGNED, IN p_categoria_id INT UNSIGNED, IN p_titulo VARCHAR(160), IN p_autor VARCHAR(120), IN p_isbn VARCHAR(20), IN p_anio SMALLINT UNSIGNED, IN p_ejemplares SMALLINT UNSIGNED)
BEGIN
  DECLARE v_prestados INT UNSIGNED;
  DECLARE v_affected INT DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  SELECT ejemplares-disponibles INTO v_prestados FROM libros WHERE id=p_id FOR UPDATE;
  IF v_prestados IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Libro no encontrado'; END IF;
  IF p_ejemplares < v_prestados THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='No se pueden reducir los ejemplares por debajo de los prestamos activos'; END IF;
  UPDATE libros SET categoria_id=p_categoria_id,titulo=p_titulo,autor=p_autor,isbn=p_isbn,
    anio=p_anio,ejemplares=p_ejemplares,disponibles=p_ejemplares-v_prestados WHERE id=p_id;
  SET v_affected=ROW_COUNT();
  COMMIT;
  SELECT v_affected AS affected;
END//
CREATE OR REPLACE PROCEDURE sp_eliminar_libro(IN p_id INT UNSIGNED)
BEGIN DELETE FROM libros WHERE id=p_id; SELECT ROW_COUNT() AS affected; END//

CREATE OR REPLACE PROCEDURE sp_listar_lectores()
BEGIN SELECT id,nombres,apellidos,dni,correo,telefono FROM lectores ORDER BY apellidos,nombres; END//
CREATE OR REPLACE PROCEDURE sp_obtener_lector(IN p_id INT UNSIGNED)
BEGIN SELECT id,nombres,apellidos,dni,correo,telefono FROM lectores WHERE id=p_id; END//
CREATE OR REPLACE PROCEDURE sp_crear_lector(IN p_nombres VARCHAR(100), IN p_apellidos VARCHAR(100), IN p_dni CHAR(8), IN p_correo VARCHAR(120), IN p_telefono VARCHAR(20))
BEGIN INSERT INTO lectores(nombres,apellidos,dni,correo,telefono) VALUES(p_nombres,p_apellidos,p_dni,p_correo,p_telefono); SELECT LAST_INSERT_ID() AS id; END//
CREATE OR REPLACE PROCEDURE sp_actualizar_lector(IN p_id INT UNSIGNED, IN p_nombres VARCHAR(100), IN p_apellidos VARCHAR(100), IN p_dni CHAR(8), IN p_correo VARCHAR(120), IN p_telefono VARCHAR(20))
BEGIN UPDATE lectores SET nombres=p_nombres,apellidos=p_apellidos,dni=p_dni,correo=p_correo,telefono=p_telefono WHERE id=p_id; SELECT ROW_COUNT() AS affected; END//
CREATE OR REPLACE PROCEDURE sp_eliminar_lector(IN p_id INT UNSIGNED)
BEGIN DELETE FROM lectores WHERE id=p_id; SELECT ROW_COUNT() AS affected; END//

CREATE OR REPLACE PROCEDURE sp_listar_prestamos()
BEGIN
  SELECT p.id,p.libro_id,p.lector_id,l.titulo AS libro,
    CONCAT(r.nombres,' ',r.apellidos) AS lector,p.fecha_prestamo,p.fecha_devolucion,p.estado
  FROM prestamos p JOIN libros l ON l.id=p.libro_id JOIN lectores r ON r.id=p.lector_id
  ORDER BY p.fecha_prestamo DESC,p.id DESC;
END//
CREATE OR REPLACE PROCEDURE sp_obtener_prestamo(IN p_id INT UNSIGNED)
BEGIN
  SELECT p.id,p.libro_id,p.lector_id,l.titulo AS libro,
    CONCAT(r.nombres,' ',r.apellidos) AS lector,p.fecha_prestamo,p.fecha_devolucion,p.estado
  FROM prestamos p JOIN libros l ON l.id=p.libro_id JOIN lectores r ON r.id=p.lector_id WHERE p.id=p_id;
END//
CREATE OR REPLACE PROCEDURE sp_crear_prestamo(IN p_libro_id INT UNSIGNED, IN p_lector_id INT UNSIGNED, IN p_fecha_prestamo DATE, IN p_fecha_devolucion DATE, IN p_estado VARCHAR(10))
BEGIN
  DECLARE v_disponibles INT UNSIGNED;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  SELECT disponibles INTO v_disponibles FROM libros WHERE id=p_libro_id FOR UPDATE;
  IF v_disponibles IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Libro no encontrado'; END IF;
  IF p_estado='activo' AND v_disponibles=0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='No hay ejemplares disponibles'; END IF;
  IF p_estado='activo' THEN UPDATE libros SET disponibles=disponibles-1 WHERE id=p_libro_id; END IF;
  INSERT INTO prestamos(libro_id,lector_id,fecha_prestamo,fecha_devolucion,estado)
    VALUES(p_libro_id,p_lector_id,p_fecha_prestamo,p_fecha_devolucion,p_estado);
  COMMIT;
  SELECT LAST_INSERT_ID() AS id;
END//
CREATE OR REPLACE PROCEDURE sp_actualizar_prestamo(IN p_id INT UNSIGNED, IN p_fecha_prestamo DATE, IN p_fecha_devolucion DATE, IN p_estado VARCHAR(10))
BEGIN
  DECLARE v_libro_id INT UNSIGNED;
  DECLARE v_estado VARCHAR(10);
  DECLARE v_disponibles INT UNSIGNED;
  DECLARE v_affected INT DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  SELECT libro_id,estado INTO v_libro_id,v_estado FROM prestamos WHERE id=p_id FOR UPDATE;
  IF v_libro_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Prestamo no encontrado'; END IF;
  IF v_estado='activo' AND p_estado='devuelto' THEN
    UPDATE libros SET disponibles=disponibles+1 WHERE id=v_libro_id;
  ELSEIF v_estado='devuelto' AND p_estado='activo' THEN
    SELECT disponibles INTO v_disponibles FROM libros WHERE id=v_libro_id FOR UPDATE;
    IF v_disponibles=0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='No hay ejemplares disponibles'; END IF;
    UPDATE libros SET disponibles=disponibles-1 WHERE id=v_libro_id;
  END IF;
  UPDATE prestamos SET fecha_prestamo=p_fecha_prestamo,fecha_devolucion=p_fecha_devolucion,estado=p_estado WHERE id=p_id;
  SET v_affected=ROW_COUNT();
  COMMIT;
  SELECT v_affected AS affected;
END//
CREATE OR REPLACE PROCEDURE sp_eliminar_prestamo(IN p_id INT UNSIGNED)
BEGIN
  DECLARE v_libro_id INT UNSIGNED;
  DECLARE v_estado VARCHAR(10);
  DECLARE v_affected INT DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  SELECT libro_id,estado INTO v_libro_id,v_estado FROM prestamos WHERE id=p_id FOR UPDATE;
  IF v_libro_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Prestamo no encontrado'; END IF;
  IF v_estado='activo' THEN UPDATE libros SET disponibles=disponibles+1 WHERE id=v_libro_id; END IF;
  DELETE FROM prestamos WHERE id=p_id;
  SET v_affected=ROW_COUNT();
  COMMIT;
  SELECT v_affected AS affected;
END//

CREATE OR REPLACE PROCEDURE sp_resumen_biblioteca()
BEGIN
  SELECT (SELECT COUNT(*) FROM libros) AS total_libros,
         (SELECT COUNT(*) FROM lectores) AS total_lectores,
         (SELECT COUNT(*) FROM categorias) AS total_categorias,
         (SELECT COUNT(*) FROM prestamos WHERE estado='activo') AS prestamos_activos;
END//
DELIMITER ;
