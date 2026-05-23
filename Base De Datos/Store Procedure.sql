-- PROCEDIMIENTOS ALMACENADOS

DELIMITER $$

CREATE PROCEDURE sp_obtener_usuario_login(
    IN p_correo VARCHAR(150)
)
BEGIN
    SELECT
        u.id_usuario,
        u.id_organizacion,
        o.nombre AS organizacion,
        u.id_rol,
        r.nombre AS rol,
        u.nombres,
        u.apellidos,
        u.correo,
        u.password_hash,
        u.estado
    FROM usuarios u
    INNER JOIN roles r ON u.id_rol = r.id_rol
    INNER JOIN organizaciones o ON u.id_organizacion = o.id_organizacion
    WHERE u.correo = p_correo
    LIMIT 1;
END$$

CREATE PROCEDURE sp_actualizar_ultimo_login(
    IN p_id_usuario INT
)
BEGIN
    UPDATE usuarios
    SET ultimo_login = NOW()
    WHERE id_usuario = p_id_usuario;

    INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
    VALUES(p_id_usuario, 'usuarios', 'LOGIN', 'El usuario inició sesión en el sistema.');
END$$

CREATE PROCEDURE sp_crear_usuario(
    IN p_id_organizacion INT,
    IN p_id_rol INT,
    IN p_nombres VARCHAR(100),
    IN p_apellidos VARCHAR(100),
    IN p_correo VARCHAR(150),
    IN p_password_hash VARCHAR(255),
    IN p_telefono VARCHAR(30)
)
BEGIN
    INSERT INTO usuarios (
        id_organizacion,
        id_rol,
        nombres,
        apellidos,
        correo,
        password_hash,
        telefono
    )
    VALUES (
        p_id_organizacion,
        p_id_rol,
        p_nombres,
        p_apellidos,
        p_correo,
        p_password_hash,
        p_telefono
    );

    INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
    VALUES(LAST_INSERT_ID(), 'usuarios', 'INSERT', 'Se creó un nuevo usuario.');
END$$

CREATE PROCEDURE sp_crear_curso(
    IN p_id_organizacion INT,
    IN p_id_instructor INT,
    IN p_titulo VARCHAR(150),
    IN p_descripcion TEXT,
    IN p_categoria VARCHAR(100),
    IN p_nivel VARCHAR(20)
)
BEGIN
    INSERT INTO cursos (
        id_organizacion,
        id_instructor,
        titulo,
        descripcion,
        categoria,
        nivel
    )
    VALUES (
        p_id_organizacion,
        p_id_instructor,
        p_titulo,
        p_descripcion,
        p_categoria,
        p_nivel
    );

    INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
    VALUES(p_id_instructor, 'cursos', 'INSERT', CONCAT('Se creó el curso: ', p_titulo));
END$$

CREATE PROCEDURE sp_publicar_curso(
    IN p_id_curso INT,
    IN p_id_usuario INT
)
BEGIN
    DECLARE total_modulos INT;
    DECLARE total_lecciones INT;

    SELECT COUNT(*) INTO total_modulos
    FROM modulos
    WHERE id_curso = p_id_curso
      AND estado = 'ACTIVO';

    SELECT COUNT(l.id_leccion) INTO total_lecciones
    FROM lecciones l
    INNER JOIN modulos m ON l.id_modulo = m.id_modulo
    WHERE m.id_curso = p_id_curso
      AND l.estado = 'ACTIVA';

    IF total_modulos = 0 OR total_lecciones = 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'No se puede publicar el curso porque no tiene módulos o lecciones activas.';
    ELSE
        UPDATE cursos
        SET estado = 'PUBLICADO',
            fecha_publicacion = NOW()
        WHERE id_curso = p_id_curso;

        INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
        VALUES(p_id_usuario, 'cursos', 'UPDATE', 'Se publicó un curso.');
    END IF;
END$$

CREATE PROCEDURE sp_inscribir_estudiante(
    IN p_id_usuario INT,
    IN p_id_curso INT
)
BEGIN
    INSERT INTO inscripciones (
        id_usuario,
        id_curso
    )
    VALUES (
        p_id_usuario,
        p_id_curso
    );

    INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
    VALUES(p_id_usuario, 'inscripciones', 'INSERT', 'El estudiante fue inscrito a un curso.');
END$$

CREATE PROCEDURE sp_marcar_leccion_completada(
    IN p_id_usuario INT,
    IN p_id_leccion INT
)
BEGIN
    DECLARE v_id_curso INT;
    DECLARE v_progreso DECIMAL(5,2);

    SELECT m.id_curso
    INTO v_id_curso
    FROM lecciones l
    INNER JOIN modulos m ON l.id_modulo = m.id_modulo
    WHERE l.id_leccion = p_id_leccion;

    INSERT INTO progreso_lecciones (
        id_usuario,
        id_leccion,
        completado,
        fecha_completado
    )
    VALUES (
        p_id_usuario,
        p_id_leccion,
        TRUE,
        NOW()
    )
    ON DUPLICATE KEY UPDATE
        completado = TRUE,
        fecha_completado = NOW();

    SET v_progreso = fn_porcentaje_progreso(p_id_usuario, v_id_curso);

    UPDATE inscripciones
    SET progreso_porcentaje = v_progreso,
        estado = CASE 
                    WHEN v_progreso >= 100 THEN 'FINALIZADA'
                    ELSE estado
                 END,
        fecha_finalizacion = CASE
                    WHEN v_progreso >= 100 THEN NOW()
                    ELSE fecha_finalizacion
                 END
    WHERE id_usuario = p_id_usuario
      AND id_curso = v_id_curso;

    INSERT INTO bitacora_actividad(id_usuario, tabla_afectada, accion, descripcion)
    VALUES(p_id_usuario, 'progreso_lecciones', 'UPDATE', 'El estudiante completó una lección.');
END$$

CREATE PROCEDURE sp_iniciar_intento_evaluacion(
    IN p_id_usuario INT,
    IN p_id_evaluacion INT
)
BEGIN
    INSERT INTO intentos_evaluacion (
        id_usuario,
        id_evaluacion
    )
    VALUES (
        p_id_usuario,
        p_id_evaluacion
    );

    SELECT LAST_INSERT_ID() AS id_intento;
END$$

CREATE PROCEDURE sp_guardar_respuesta(
    IN p_id_intento INT,
    IN p_id_pregunta INT,
    IN p_id_opcion INT
)
BEGIN
    DECLARE v_es_correcta BOOLEAN;
    DECLARE v_puntos DECIMAL(5,2);

    SELECT es_correcta
    INTO v_es_correcta
    FROM opciones_respuesta
    WHERE id_opcion = p_id_opcion
      AND id_pregunta = p_id_pregunta;

    SELECT puntos
    INTO v_puntos
    FROM preguntas
    WHERE id_pregunta = p_id_pregunta;

    INSERT INTO respuestas_estudiante (
        id_intento,
        id_pregunta,
        id_opcion,
        es_correcta,
        puntos_obtenidos
    )
    VALUES (
        p_id_intento,
        p_id_pregunta,
        p_id_opcion,
        v_es_correcta,
        CASE WHEN v_es_correcta = TRUE THEN v_puntos ELSE 0 END
    );
END$$

CREATE PROCEDURE sp_finalizar_intento_evaluacion(
    IN p_id_intento INT
)
BEGIN
    DECLARE v_total_puntos DECIMAL(10,2);
    DECLARE v_puntos_obtenidos DECIMAL(10,2);
    DECLARE v_nota DECIMAL(5,2);
    DECLARE v_nota_minima DECIMAL(5,2);

    SELECT SUM(p.puntos)
    INTO v_total_puntos
    FROM preguntas p
    INNER JOIN intentos_evaluacion ie ON p.id_evaluacion = ie.id_evaluacion
    WHERE ie.id_intento = p_id_intento;

    SELECT SUM(puntos_obtenidos)
    INTO v_puntos_obtenidos
    FROM respuestas_estudiante
    WHERE id_intento = p_id_intento;

    SELECT e.nota_minima
    INTO v_nota_minima
    FROM intentos_evaluacion ie
    INNER JOIN evaluaciones e ON ie.id_evaluacion = e.id_evaluacion
    WHERE ie.id_intento = p_id_intento;

    IF v_total_puntos IS NULL OR v_total_puntos = 0 THEN
        SET v_nota = 0;
    ELSE
        SET v_nota = (IFNULL(v_puntos_obtenidos, 0) / v_total_puntos) * 100;
    END IF;

    UPDATE intentos_evaluacion
    SET nota_obtenida = v_nota,
        aprobado = CASE WHEN v_nota >= v_nota_minima THEN TRUE ELSE FALSE END,
        estado = 'FINALIZADO',
        fecha_fin = NOW()
    WHERE id_intento = p_id_intento;
END$$

DELIMITER ;