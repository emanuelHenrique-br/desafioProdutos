const { test } = require('node:test');
const assert = require('node:assert/strict');
const { criarConsultaProdutos, lerConfiguracao } = require('../banco');
test('consulta parametrizada retorna o produto e preserva DECIMAL', async () => {
    const calls = [];
    const buscar = criarConsultaProdutos({ execute: async (...args) => {
        calls.push(args); return [[{ id: 1, nome: 'mesa', preco: '500.00' }]];
    } });
    assert.deepEqual(await buscar('1'), { id: 1, nome: 'mesa', preco: '500.00' });
    assert.ok(calls[0][0].includes('WHERE id = ?'));
    assert.deepEqual(calls[0][1], [1]);
});
test('entradas inválidas não consultam o banco', async () => {
    const buscar = criarConsultaProdutos({ execute: async () => { throw new Error('Não deveria consultar'); } });
    for (const id of [0, -1, 1.2, '', '1 OR 1=1', '1.5', null, undefined, true, [], Infinity, Number.MAX_SAFE_INTEGER + 1])
        assert.equal((await buscar(id)).erro, true, String(id));
});
test('produto inexistente retorna erro de domínio', async () => {
    const buscar = criarConsultaProdutos({ execute: async () => [[]] });
    assert.deepEqual(await buscar(99), { erro: true, mensagem: 'Produto com ID 99 não encontrado.' });
});
test('conexão ausente e falha de consulta são situações distintas', async () => {
    assert.equal((await criarConsultaProdutos(undefined)(1)).erro, true);
    await assert.rejects(criarConsultaProdutos({ execute: async () => { throw new Error('offline'); } })(1), /offline/);
});
test('configuração exige senha e valida porta', () => {
    assert.throws(() => lerConfiguracao({}), /DB_PASSWORD/);
    assert.throws(() => lerConfiguracao({ DB_PASSWORD: 'teste', DB_PORT: '0' }), /DB_PORT/);
    assert.equal(lerConfiguracao({ DB_PASSWORD: 'teste', DB_PORT: '3307' }).port, 3307);
});
