-- ÍNDICES

CREATE INDEX idx_usuarios_correo ON usuarios(correo);
CREATE INDEX idx_usuarios_rol ON usuarios(id_rol);
CREATE INDEX idx_usuarios_organizacion ON usuarios(id_organizacion);

CREATE INDEX idx_cursos_organizacion ON cursos(id_organizacion);
CREATE INDEX idx_cursos_instructor ON cursos(id_instructor);
CREATE INDEX idx_cursos_estado ON cursos(estado);

CREATE INDEX idx_modulos_curso ON modulos(id_curso);
CREATE INDEX idx_lecciones_modulo ON lecciones(id_modulo);

CREATE INDEX idx_inscripciones_usuario ON inscripciones(id_usuario);
CREATE INDEX idx_inscripciones_curso ON inscripciones(id_curso);

CREATE INDEX idx_progreso_usuario ON progreso_lecciones(id_usuario);
CREATE INDEX idx_progreso_leccion ON progreso_lecciones(id_leccion);

CREATE INDEX idx_evaluaciones_curso ON evaluaciones(id_curso);
CREATE INDEX idx_preguntas_evaluacion ON preguntas(id_evaluacion);
CREATE INDEX idx_opciones_pregunta ON opciones_respuesta(id_pregunta);

CREATE INDEX idx_intentos_usuario ON intentos_evaluacion(id_usuario);
CREATE INDEX idx_intentos_evaluacion ON intentos_evaluacion(id_evaluacion);

CREATE INDEX idx_bitacora_usuario ON bitacora_actividad(id_usuario);
CREATE INDEX idx_bitacora_fecha ON bitacora_actividad(fecha);