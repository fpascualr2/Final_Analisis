-- VISTAS

CREATE VIEW vw_usuarios_detalle AS
SELECT
    u.id_usuario,
    o.nombre AS organizacion,
    r.nombre AS rol,
    u.nombres,
    u.apellidos,
    CONCAT(u.nombres, ' ', u.apellidos) AS nombre_completo,
    u.correo,
    u.telefono,
    u.estado,
    u.ultimo_login,
    u.fecha_creacion
FROM usuarios u
INNER JOIN organizaciones o ON u.id_organizacion = o.id_organizacion
INNER JOIN roles r ON u.id_rol = r.id_rol;

CREATE VIEW vw_cursos_detalle AS
SELECT
    c.id_curso,
    o.nombre AS organizacion,
    c.titulo,
    c.descripcion,
    c.categoria,
    c.nivel,
    c.estado,
    CONCAT(u.nombres, ' ', u.apellidos) AS instructor,
    COUNT(DISTINCT i.id_usuario) AS total_estudiantes,
    COUNT(DISTINCT m.id_modulo) AS total_modulos,
    COUNT(DISTINCT l.id_leccion) AS total_lecciones,
    c.fecha_creacion,
    c.fecha_publicacion
FROM cursos c
INNER JOIN organizaciones o ON c.id_organizacion = o.id_organizacion
INNER JOIN usuarios u ON c.id_instructor = u.id_usuario
LEFT JOIN inscripciones i ON c.id_curso = i.id_curso
LEFT JOIN modulos m ON c.id_curso = m.id_curso
LEFT JOIN lecciones l ON m.id_modulo = l.id_modulo
GROUP BY
    c.id_curso,
    o.nombre,
    c.titulo,
    c.descripcion,
    c.categoria,
    c.nivel,
    c.estado,
    instructor,
    c.fecha_creacion,
    c.fecha_publicacion;

CREATE VIEW vw_progreso_estudiantes AS
SELECT
    i.id_inscripcion,
    u.id_usuario,
    CONCAT(u.nombres, ' ', u.apellidos) AS estudiante,
    c.id_curso,
    c.titulo AS curso,
    i.estado AS estado_inscripcion,
    i.progreso_porcentaje,
    i.fecha_inscripcion,
    i.fecha_finalizacion
FROM inscripciones i
INNER JOIN usuarios u ON i.id_usuario = u.id_usuario
INNER JOIN cursos c ON i.id_curso = c.id_curso;

CREATE VIEW vw_resultados_evaluaciones AS
SELECT
    ie.id_intento,
    u.id_usuario,
    CONCAT(u.nombres, ' ', u.apellidos) AS estudiante,
    c.titulo AS curso,
    e.titulo AS evaluacion,
    ie.nota_obtenida,
    ie.aprobado,
    ie.estado,
    ie.fecha_inicio,
    ie.fecha_fin
FROM intentos_evaluacion ie
INNER JOIN usuarios u ON ie.id_usuario = u.id_usuario
INNER JOIN evaluaciones e ON ie.id_evaluacion = e.id_evaluacion
INNER JOIN cursos c ON e.id_curso = c.id_curso;

CREATE VIEW vw_dashboard_admin AS
SELECT
    (SELECT COUNT(*) FROM usuarios) AS total_usuarios,
    (SELECT COUNT(*) FROM cursos) AS total_cursos,
    (SELECT COUNT(*) FROM inscripciones WHERE estado = 'ACTIVA') AS total_inscripciones_activas,
    (SELECT COUNT(*) FROM evaluaciones) AS total_evaluaciones,
    (SELECT COUNT(*) FROM intentos_evaluacion WHERE aprobado = TRUE) AS total_evaluaciones_aprobadas;
