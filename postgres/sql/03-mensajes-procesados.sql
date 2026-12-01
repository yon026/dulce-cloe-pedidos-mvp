CREATE TABLE IF NOT EXISTS mensajes_procesados (
    instancia VARCHAR(100) NOT NULL,
    mensaje_id VARCHAR(150) NOT NULL,
    telefono VARCHAR(50) NOT NULL,
    fecha_procesamiento TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (instancia, mensaje_id)
);

CREATE INDEX IF NOT EXISTS idx_mensajes_fecha
ON mensajes_procesados(fecha_procesamiento);
