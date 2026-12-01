
INSERT INTO productos (nombre) VALUES
    ('Alfajorcitos'),
    ('Medialunas'),
    ('Budín de limón'),
    ('Budín de naranja'),
    ('Budín marmolado'),
    ('Budín de chocolate'),
    ('Bandeja matera'),
    ('Tarta de frutillas'),
    ('Pancitos de leche MIXTO'),
    ('Pancitos de leche DDL'),
    ('Pancitos de leche CREMA');

INSERT INTO presentaciones
    (producto_id, nombre, cantidad, precio)
SELECT
    p.id,
    v.presentacion,
    v.cantidad,
    v.precio
FROM (
    VALUES
    ('Alfajorcitos', 'Media docena', 6, 4000),
    ('Alfajorcitos', 'Docena', 12, 6000),

    ('Medialunas', 'Media docena', 6, 4800),
    ('Medialunas', 'Docena', 12, 8000),

    ('Budín de limón', 'Unidad', 1, 3500),
    ('Budín de naranja', 'Unidad', 1, 3500),
    ('Budín marmolado', 'Unidad', 1, 3500),
    ('Budín de chocolate', 'Unidad', 1, 3500),

    ('Bandeja matera', 'Unidad', 1, 5300),
    ('Tarta de frutillas', 'Unidad', 1, 25000),

    ('Pancitos de leche MIXTO', 'Media docena', 6, 4500),
    ('Pancitos de leche MIXTO', 'Docena', 12, 8000),

    ('Pancitos de leche DDL', 'Media docena', 6, 5000),
    ('Pancitos de leche DDL', 'Docena', 12, 8500),

    ('Pancitos de leche CREMA', 'Media docena', 6, 4500),
    ('Pancitos de leche CREMA', 'Docena', 12, 8000)

) AS v(producto, presentacion, cantidad, precio)
JOIN productos p ON p.nombre = v.producto;

