-- FUNCIONES

DELIMITER $$

CREATE FUNCTION fn_total_lecciones_curso(p_id_curso INT)
RETURNS INT
DETERMINISTIC
BEGIN
    DECLARE total INT;

    SELECT COUNT(l.id_leccion)
    INTO total
    FROM lecciones l
    INNER JOIN modulos m ON l.id_modulo = m.id_modulo
    WHERE m.id_curso = p_id_curso
      AND l.estado = 'ACTIVA'
      AND m.estado = 'ACTIVO';

    RETURN IFNULL(total, 0);
END$$

CREATE FUNCTION fn_lecciones_completadas(p_id_usuario INT, p_id_curso INT)
RETURNS INT
DETERMINISTIC
BEGIN
    DECLARE total INT;

    SELECT COUNT(pl.id_progreso)
    INTO total
    FROM progreso_lecciones pl
    INNER JOIN lecciones l ON pl.id_leccion = l.id_leccion
    INNER JOIN modulos m ON l.id_modulo = m.id_modulo
    WHERE pl.id_usuario = p_id_usuario
      AND m.id_curso = p_id_curso
      AND pl.completado = TRUE;

    RETURN IFNULL(total, 0);
END$$

CREATE FUNCTION fn_porcentaje_progreso(p_id_usuario INT, p_id_curso INT)
RETURNS DECIMAL(5,2)
DETERMINISTIC
BEGIN
    DECLARE total_lecciones INT;
    DECLARE completadas INT;
    DECLARE porcentaje DECIMAL(5,2);

    SET total_lecciones = fn_total_lecciones_curso(p_id_curso);
    SET completadas = fn_lecciones_completadas(p_id_usuario, p_id_curso);

    IF total_lecciones = 0 THEN
        SET porcentaje = 0.00;
    ELSE
        SET porcentaje = (completadas / total_lecciones) * 100;
    END IF;

    RETURN porcentaje;
END$$

DELIMITER ;
