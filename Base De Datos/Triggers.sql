-- TRIGGERS

DELIMITER $$

CREATE TRIGGER trg_validar_instructor_curso
BEFORE INSERT ON cursos
FOR EACH ROW
BEGIN
    DECLARE v_rol VARCHAR(50);

    SELECT r.nombre
    INTO v_rol
    FROM usuarios u
    INNER JOIN roles r ON u.id_rol = r.id_rol
    WHERE u.id_usuario = NEW.id_instructor;

    IF v_rol NOT IN ('INSTRUCTOR', 'ADMINISTRADOR') THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'El usuario asignado como instructor debe tener rol INSTRUCTOR o ADMINISTRADOR.';
    END IF;
END$$

CREATE TRIGGER trg_validar_inscripcion_estudiante
BEFORE INSERT ON inscripciones
FOR EACH ROW
BEGIN
    DECLARE v_rol VARCHAR(50);
    DECLARE v_estado_curso VARCHAR(20);

    SELECT r.nombre
    INTO v_rol
    FROM usuarios u
    INNER JOIN roles r ON u.id_rol = r.id_rol
    WHERE u.id_usuario = NEW.id_usuario;

    SELECT estado
    INTO v_estado_curso
    FROM cursos
    WHERE id_curso = NEW.id_curso;

    IF v_rol <> 'ESTUDIANTE' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Solo usuarios con rol ESTUDIANTE pueden inscribirse a cursos.';
    END IF;

    IF v_estado_curso <> 'PUBLICADO' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'No se puede inscribir al estudiante porque el curso no está publicado.';
    END IF;
END$$

CREATE TRIGGER trg_validar_respuesta_correcta
BEFORE INSERT ON opciones_respuesta
FOR EACH ROW
BEGIN
    DECLARE v_total_correctas INT;

    IF NEW.es_correcta = TRUE THEN
        SELECT COUNT(*)
        INTO v_total_correctas
        FROM opciones_respuesta
        WHERE id_pregunta = NEW.id_pregunta
          AND es_correcta = TRUE;

        IF v_total_correctas >= 1 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Cada pregunta solo puede tener una respuesta correcta.';
        END IF;
    END IF;
END$$

CREATE TRIGGER trg_bitacora_creacion_curso
AFTER INSERT ON cursos
FOR EACH ROW
BEGIN
    INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
    VALUES(NEW.id_instructor, 'cursos', 'INSERT', CONCAT('Se registró el curso: ', NEW.titulo));
END$$

CREATE TRIGGER trg_bitacora_actualizacion_curso
AFTER UPDATE ON cursos
FOR EACH ROW
BEGIN
    INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
    VALUES(NEW.id_instructor, 'cursos', 'UPDATE', CONCAT('Se actualizó el curso: ', NEW.titulo));
END$$

CREATE TRIGGER trg_bitacora_creacion_usuario
AFTER INSERT ON usuarios
FOR EACH ROW
BEGIN
    INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
    VALUES(NEW.id_usuario, 'usuarios', 'INSERT', 'Se registró un nuevo usuario en el sistema.');
END$$

DELIMITER ;
