CREATE TABLE IF NOT EXISTS sesiones (
    id BIGSERIAL PRIMARY KEY,

    usuario_id INTEGER NOT NULL
        REFERENCES usuarios(id)
        ON DELETE CASCADE,

    token_hash CHAR(64) NOT NULL UNIQUE,

    fecha_creacion TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    fecha_expiracion TIMESTAMPTZ NOT NULL,

    fecha_ultimo_acceso TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    CHECK (fecha_expiracion > fecha_creacion)
);

CREATE INDEX IF NOT EXISTS idx_sesiones_usuario
ON sesiones(usuario_id);

CREATE INDEX IF NOT EXISTS idx_sesiones_expiracion
ON sesiones(fecha_expiracion);
