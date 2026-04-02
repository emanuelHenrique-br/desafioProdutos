// banco.js
const mysql = require('mysql2/promise');

// Configuração da conexão (valores do docker-compose.yml)
const dbConfig = {
    host: 'localhost',      // porque a porta 3306 está mapeada para o host
    port: 3306,
    user: 'admin',          // conforme docker-compose: MYSQL_USER
    password: 'psw123',     // MYSQL_PASSWORD
    database: 'challenge'   // MYSQL_DATABASE
};

let connection; // será inicializada na função initDatabase()

// Inicializa a conexão e garante que a tabela/products exista
async function initDatabase() {
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Conectado ao MySQL com sucesso!');

        // Cria a tabela se não existir (garantia extra, além do init.sql)
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS products (
                id INT PRIMARY KEY AUTO_INCREMENT,
                name VARCHAR(255) NOT NULL,
                price DECIMAL(10,2) NOT NULL
            )
        `);

        // Verifica se a tabela está vazia e insere dados de exemplo se necessário
        const [rows] = await connection.execute('SELECT COUNT(*) as total FROM products');
        if (rows[0].total === 0) {
            const produtos = [
                ['mesa', 500],
                ['computador', 5000],
                ['livro', 50],
                ['hamburguer', 10],
                ['balinha', 2],
                ['camiseta', 25],
                ['celular', 1000],
                ['fone', 75]
            ];
            for (const [name, price] of produtos) {
                await connection.execute('INSERT INTO products (name, price) VALUES (?, ?)', [name, price]);
            }
            console.log('📦 Dados de exemplo inseridos!');
        }

        return true;
    } catch (err) {
        console.error('❌ Erro ao conectar/inicializar MySQL:', err.message);
        throw err;
    }
}

// Função principal para buscar produto por ID (igual ao SQLite, mas adaptada)
async function buscarProdutoPorId(id) {
    // Validação do ID
    if (!id || isNaN(id) || id <= 0) {
        return {
            erro: true,
            mensagem: 'ID inválido. Forneça um ID válido maior que zero.'
        };
    }

    if (!connection) {
        return {
            erro: true,
            mensagem: 'Conexão com o banco não foi inicializada.'
        };
    }

    try {
        const [rows] = await connection.execute(
            'SELECT id, name AS nome, price AS preco FROM products WHERE id = ?',
            [id]
        );

        if (rows.length === 0) {
            return {
                erro: true,
                mensagem: `❌ Produto com ID ${id} não encontrado.`
            };
        } else {
            const row = rows[0];
            return {
                id: row.id,
                nome: row.nome,
                preco: row.preco
            };
        }
    } catch (err) {
        throw new Error(`Erro na consulta: ${err.message}`);
    }
}

// Função que roda a aplicação via linha de comando ou teste
async function runApp() {
    const [, , argId] = process.argv;

    if (argId) {
        const produto = await buscarProdutoPorId(argId);
        console.log(JSON.stringify(produto, null, 2));
        await connection.end();
        return;
    }

    // Teste rápido sem argumento
    console.log('\n🚀 TESTANDO A FUNÇÃO\n');
    console.log('🔍 Buscando ID 1:');
    const prod1 = await buscarProdutoPorId(1);
    console.log(JSON.stringify(prod1, null, 2));
    console.log('\n🔍 Buscando ID 99:');
    const prod2 = await buscarProdutoPorId(99);
    console.log(JSON.stringify(prod2, null, 2));

    await connection.end();
}

// Inicialização e execução principal
initDatabase()
    .then(() => runApp())
    .catch(err => {
        console.error('Erro fatal:', err);
        if (connection) connection.end();
        process.exit(1);
    });

// Exporta a função para uso em outros módulos (igual ao original)
module.exports = { buscarProdutoPorId };