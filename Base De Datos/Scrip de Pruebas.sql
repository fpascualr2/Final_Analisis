INSERT INTO organizaciones (nombre, descripcion, correo_contacto, telefono)
VALUES 
('InnovaJKSoft', 'Organización principal para la administración de EDUCA+', 'contacto@innovajksoft.com', '0000-0000');

INSERT INTO roles (nombre, descripcion)
VALUES
('ADMINISTRADOR', 'Usuario con acceso total al sistema'),
('INSTRUCTOR', 'Usuario encargado de crear cursos, módulos, lecciones y evaluaciones'),
('ESTUDIANTE', 'Usuario que accede a cursos, realiza evaluaciones y visualiza su progreso'),
('SUPERVISOR', 'Usuario encargado de revisar reportes y métricas académicas');

-- Usuario administrador inicial.
-- La contraseña debe guardarse encriptada desde FastAPI.
-- Este hash es solo de ejemplo.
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
    1,
    1,
    'Administrador',
    'General',
    'admin@educaplus.com',
    '$2b$12$4pDtF6UhZHVP8X9HHf.3nOfpRubeIsXtEJ/2JYDRSdvQBn3hPduUq',
    '0000-0000'
);