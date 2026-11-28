const produtosExemplo = [
    ['mesa', 500], ['computador', 5000], ['livro', 50], ['hamburguer', 10],
    ['balinha', 2], ['camiseta', 25], ['celular', 1000], ['fone', 75]
];
let connection;
function lerConfiguracao(env = process.env) {
    if (!env.DB_PASSWORD) throw new Error('Defina DB_PASSWORD no ambiente ou no arquivo .env.');
    const port = Number(env.DB_PORT || 3306);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('DB_PORT deve ser uma porta válida.');
    return { host: env.DB_HOST || '127.0.0.1', port, user: env.DB_USER || 'app',
        password: env.DB_PASSWORD, database: env.DB_NAME || 'challenge' };
}
function criarConsultaProdutos(db) {
    return async function buscarProdutoPorId(id) {
        const value = typeof id === 'string' ? id.trim() : id;
        const valido = typeof value === 'number' || (typeof value === 'string' && /^[1-9]\d*$/.test(value));
        const numero = Number(value);
        if (!valido || !Number.isSafeInteger(numero) || numero <= 0)
            return { erro: true, mensagem: 'ID inválido. Forneça um número inteiro maior que zero.' };
        if (!db) return { erro: true, mensagem: 'Conexão com o banco não foi inicializada.' };
        const [rows] = await db.execute('SELECT id, name AS nome, price AS preco FROM products WHERE id = ?', [numero]);
        if (rows.length === 0) return { erro: true, mensagem: `Produto com ID ${numero} não encontrado.` };
        const { id: produtoId, nome, preco } = rows[0];
        // DECIMAL é mantido como string, conforme o retorno padrão do mysql2.
        return { id: produtoId, nome, preco };
    };
}
async function initDatabase() {
    const config = lerConfiguracao();
    const mysql = require('mysql2/promise');
    connection = await mysql.createConnection(config);
    await connection.execute(`CREATE TABLE IF NOT EXISTS products (
        id INT PRIMARY KEY AUTO_INCREMENT, name VARCHAR(100) NOT NULL, price DECIMAL(10,2) NOT NULL
    )`);
    const [rows] = await connection.execute('SELECT COUNT(*) AS total FROM products');
    if (Number(rows[0].total) === 0) {
        for (const produto of produtosExemplo)
            await connection.execute('INSERT INTO products (name, price) VALUES (?, ?)', produto);
    }
}
async function buscarProdutoPorId(id) { return criarConsultaProdutos(connection)(id); }
async function fecharBanco() {
    if (connection) { const atual = connection; connection = undefined; await atual.end(); }
}
async function runApp() {
    try {
        await initDatabase();
        const ids = process.argv[2] === undefined ? [1, 99] : [process.argv[2]];
        for (const id of ids) console.log(JSON.stringify(await buscarProdutoPorId(id), null, 2));
    } finally { await fecharBanco(); }
}
// Importar o módulo não abre conexão, não insere dados e não encerra o processo.
if (require.main === module) {
    runApp().catch(error => { console.error(`Erro: ${error.message}`); process.exitCode = 1; });
}
module.exports = { criarConsultaProdutos, lerConfiguracao, initDatabase, buscarProdutoPorId, fecharBanco };
