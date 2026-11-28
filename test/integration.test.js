const { test } = require('node:test');
const assert = require('node:assert/strict');
const { initDatabase, buscarProdutoPorId, fecharBanco } = require('../banco');
test('MySQL real: inicialização, produto existente e produto ausente', async () => {
    try {
        await initDatabase();
        const produto = await buscarProdutoPorId(1);
        assert.equal(produto.id, 1);
        assert.equal(typeof produto.nome, 'string');
        assert.ok(Number(produto.preco) > 0);
        assert.equal((await buscarProdutoPorId(2147483647)).erro, true);
    } finally { await fecharBanco(); }
});
