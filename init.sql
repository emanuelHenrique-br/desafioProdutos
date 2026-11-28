-- O banco e o usuário são criados pelo entrypoint da imagem MySQL.
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL
);
INSERT INTO products (name, price) VALUES
('mesa', 500), ('computador', 5000), ('livro', 50), ('hamburguer', 10),
('balinha', 2), ('camiseta', 25), ('celular', 1000), ('fone', 75);
