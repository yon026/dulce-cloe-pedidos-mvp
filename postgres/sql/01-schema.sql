
-- 1. Catálogo de productos
CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL UNIQUE,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

-- 2. Presentaciones comerciales
CREATE TABLE presentaciones (
    id SERIAL PRIMARY KEY,
    producto_id INTEGER NOT NULL
        REFERENCES productos(id) ON DELETE RESTRICT,
    nombre VARCHAR(50) NOT NULL,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    precio NUMERIC(12,2) NOT NULL CHECK (precio >= 0),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (producto_id, nombre)
);

-- 3. Pedidos
CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    cliente VARCHAR(150) NOT NULL,
    fecha_registro TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fecha_entrega DATE NOT NULL,
    total NUMERIC(12,2) NOT NULL CHECK (total >= 0),
    sena NUMERIC(12,2) NOT NULL DEFAULT 0,
    saldo NUMERIC(12,2)
        GENERATED ALWAYS AS (total - sena) STORED,
    estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    fecha_entregado TIMESTAMPTZ,
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (sena >= 0 AND sena <= total),
    CHECK (estado IN ('pendiente', 'entregado')),
    CHECK (
        (estado = 'pendiente' AND fecha_entregado IS NULL)
        OR
        (estado = 'entregado' AND fecha_entregado IS NOT NULL)
    )
);

-- 4. Detalles de cada pedido
CREATE TABLE pedido_detalles (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER NOT NULL
        REFERENCES pedidos(id) ON DELETE CASCADE,
    presentacion_id INTEGER NOT NULL
        REFERENCES presentaciones(id) ON DELETE RESTRICT,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    precio_presentacion NUMERIC(12,2) NOT NULL
        CHECK (precio_presentacion >= 0),
    subtotal NUMERIC(12,2)
        GENERATED ALWAYS AS (
            cantidad * precio_presentacion
        ) STORED,
    UNIQUE (pedido_id, presentacion_id)
);

-- 5. Estado de las conversaciones de WhatsApp
CREATE TABLE conversaciones (
    telefono VARCHAR(50) PRIMARY KEY,
    estado_actual VARCHAR(50) NOT NULL DEFAULT 'menu',
    datos_temporales JSONB NOT NULL DEFAULT '{}'::JSONB,
    fecha_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Usuarios de la aplicación web
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

-- Índices para búsquedas y filtros
CREATE INDEX idx_pedidos_estado_fecha
    ON pedidos(estado, fecha_entrega);

CREATE INDEX idx_pedidos_fecha_registro
    ON pedidos(fecha_registro);

CREATE INDEX idx_presentaciones_producto
    ON presentaciones(producto_id);

