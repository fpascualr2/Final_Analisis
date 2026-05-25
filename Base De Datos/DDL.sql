CREATE USER 'educa_admin'@'localhost' IDENTIFIED BY 'EducaAdmin2026*';
GRANT ALL PRIVILEGES ON *.* TO 'educa_admin'@'localhost' WITH GRANT OPTION;
FLUSH PRIVILEGES;

DROP DATABASE IF EXISTS Final_Analisis;
CREATE DATABASE Final_Analisis
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE Final_Analisis;

CREATE TABLE organizaciones (
    id_organizacion INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    correo_contacto VARCHAR(150),
    telefono VARCHAR(30),
    estado ENUM('ACTIVA', 'INACTIVA') DEFAULT 'ACTIVA',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE roles (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    id_organizacion INT NOT NULL,
    id_rol INT NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(30),
    estado ENUM('ACTIVO', 'INACTIVO', 'BLOQUEADO', 'DADO_BAJA') DEFAULT 'ACTIVO',
    ultimo_login DATETIME NULL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_usuarios_organizacion
        FOREIGN KEY (id_organizacion) REFERENCES organizaciones(id_organizacion),

    CONSTRAINT fk_usuarios_rol
        FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
);
USE Final_Analisis;

CREATE TABLE cursos (
    id_curso INT AUTO_INCREMENT PRIMARY KEY,
    id_organizacion INT NOT NULL,
    id_instructor INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(100),
    nivel ENUM('BASICO', 'INTERMEDIO', 'AVANZADO') DEFAULT 'BASICO',
	estado ENUM('BORRADOR', 'PUBLICADO', 'INACTIVO', 'DADO_BAJA') DEFAULT 'BORRADOR',
    fecha_publicacion DATETIME NULL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_cursos_organizacion
        FOREIGN KEY (id_organizacion) REFERENCES organizaciones(id_organizacion),

    CONSTRAINT fk_cursos_instructor
        FOREIGN KEY (id_instructor) REFERENCES usuarios(id_usuario)
);

CREATE TABLE modulos (
    id_modulo INT AUTO_INCREMENT PRIMARY KEY,
    id_curso INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    orden INT NOT NULL DEFAULT 1,
    estado ENUM('ACTIVO', 'INACTIVO') DEFAULT 'ACTIVO',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_modulos_curso
        FOREIGN KEY (id_curso) REFERENCES cursos(id_curso)
        ON DELETE CASCADE
);

CREATE TABLE lecciones (
    id_leccion INT AUTO_INCREMENT PRIMARY KEY,
    id_modulo INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    tipo_contenido ENUM('TEXTO', 'VIDEO', 'PDF', 'ENLACE') DEFAULT 'TEXTO',
    contenido TEXT,
    url_recurso VARCHAR(500),
    orden INT NOT NULL DEFAULT 1,
    duracion_minutos INT DEFAULT 0,
    estado ENUM('ACTIVA', 'INACTIVA') DEFAULT 'ACTIVA',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_lecciones_modulo
        FOREIGN KEY (id_modulo) REFERENCES modulos(id_modulo)
        ON DELETE CASCADE
);

CREATE TABLE inscripciones (
    id_inscripcion INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_curso INT NOT NULL,
    estado ENUM('ACTIVA', 'FINALIZADA', 'CANCELADA') DEFAULT 'ACTIVA',
    progreso_porcentaje DECIMAL(5,2) DEFAULT 0.00,
    fecha_inscripcion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_finalizacion DATETIME NULL,

    CONSTRAINT fk_inscripciones_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),

    CONSTRAINT fk_inscripciones_curso
        FOREIGN KEY (id_curso) REFERENCES cursos(id_curso),

    CONSTRAINT uq_inscripcion UNIQUE (id_usuario, id_curso)
);

CREATE TABLE progreso_lecciones (
    id_progreso INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_leccion INT NOT NULL,
    completado BOOLEAN DEFAULT FALSE,
    fecha_completado DATETIME NULL,

    CONSTRAINT fk_progreso_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),

    CONSTRAINT fk_progreso_leccion
        FOREIGN KEY (id_leccion) REFERENCES lecciones(id_leccion)
        ON DELETE CASCADE,

    CONSTRAINT uq_progreso_usuario_leccion UNIQUE (id_usuario, id_leccion)
);

CREATE TABLE password_reset_tokens (
    id_token INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    usado BOOLEAN DEFAULT FALSE,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_expiracion DATETIME NOT NULL,

    CONSTRAINT fk_reset_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
);
-- EVALUACIONES

CREATE TABLE evaluaciones (
    id_evaluacion INT AUTO_INCREMENT PRIMARY KEY,
    id_curso INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    nota_minima DECIMAL(5,2) DEFAULT 61.00,
    tiempo_limite_minutos INT DEFAULT 30,
    estado ENUM('BORRADOR', 'PUBLICADA', 'INACTIVA') DEFAULT 'BORRADOR',
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_evaluaciones_curso
        FOREIGN KEY (id_curso) REFERENCES cursos(id_curso)
        ON DELETE CASCADE
);

CREATE TABLE preguntas (
    id_pregunta INT AUTO_INCREMENT PRIMARY KEY,
    id_evaluacion INT NOT NULL,
    texto_pregunta TEXT NOT NULL,
    tipo ENUM('OPCION_MULTIPLE', 'VERDADERO_FALSO') DEFAULT 'OPCION_MULTIPLE',
    puntos DECIMAL(5,2) DEFAULT 1.00,
    orden INT DEFAULT 1,
    estado ENUM('ACTIVA', 'INACTIVA') DEFAULT 'ACTIVA',

    CONSTRAINT fk_preguntas_evaluacion
        FOREIGN KEY (id_evaluacion) REFERENCES evaluaciones(id_evaluacion)
        ON DELETE CASCADE
);

CREATE TABLE opciones_respuesta (
    id_opcion INT AUTO_INCREMENT PRIMARY KEY,
    id_pregunta INT NOT NULL,
    texto_opcion TEXT NOT NULL,
    es_correcta BOOLEAN DEFAULT FALSE,

    CONSTRAINT fk_opciones_pregunta
        FOREIGN KEY (id_pregunta) REFERENCES preguntas(id_pregunta)
        ON DELETE CASCADE
);

CREATE TABLE intentos_evaluacion (
    id_intento INT AUTO_INCREMENT PRIMARY KEY,
    id_evaluacion INT NOT NULL,
    id_usuario INT NOT NULL,
    fecha_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_fin DATETIME NULL,
    nota_obtenida DECIMAL(5,2) DEFAULT 0.00,
    estado ENUM('EN_PROCESO', 'FINALIZADO') DEFAULT 'EN_PROCESO',
    aprobado BOOLEAN DEFAULT FALSE,

    CONSTRAINT fk_intentos_evaluacion
        FOREIGN KEY (id_evaluacion) REFERENCES evaluaciones(id_evaluacion),

    CONSTRAINT fk_intentos_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

CREATE TABLE respuestas_estudiante (
    id_respuesta INT AUTO_INCREMENT PRIMARY KEY,
    id_intento INT NOT NULL,
    id_pregunta INT NOT NULL,
    id_opcion INT NOT NULL,
    es_correcta BOOLEAN DEFAULT FALSE,
    puntos_obtenidos DECIMAL(5,2) DEFAULT 0.00,

    CONSTRAINT fk_respuestas_intento
        FOREIGN KEY (id_intento) REFERENCES intentos_evaluacion(id_intento)
        ON DELETE CASCADE,

    CONSTRAINT fk_respuestas_pregunta
        FOREIGN KEY (id_pregunta) REFERENCES preguntas(id_pregunta),

    CONSTRAINT fk_respuestas_opcion
        FOREIGN KEY (id_opcion) REFERENCES opciones_respuesta(id_opcion)
);

-- TABLAS DE SEGURIDAD Y AUDITORÍA

CREATE TABLE refresh_tokens (
    id_token INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_expiracion DATETIME NOT NULL,
    revocado BOOLEAN DEFAULT FALSE,

    CONSTRAINT fk_refresh_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
        ON DELETE CASCADE
);

CREATE TABLE bitacora_actividad (
    id_bitacora INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NULL,
    tabla_afectada VARCHAR(100),
    accion VARCHAR(50),
    descripcion TEXT,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_bitacora_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

