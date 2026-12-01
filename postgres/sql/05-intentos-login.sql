CREATE TABLE IF NOT EXISTS intentos_login (
    ip VARCHAR(64) PRIMARY KEY,

    intentos INTEGER NOT NULL DEFAULT 1,

    inicio_ventana TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    CHECK (intentos > 0)
);
