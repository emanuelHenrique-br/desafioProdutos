# Consulta de produtos — Node.js + MySQL

[![Node CI](https://github.com/emanuelHenrique-br/desafioProdutos/actions/workflows/ci.yml/badge.svg)](https://github.com/emanuelHenrique-br/desafioProdutos/actions/workflows/ci.yml)

Aplicação de terminal que busca um produto pelo identificador, valida a entrada e retorna JSON. O banco pode ser iniciado com Docker Compose; a consulta usa parâmetros SQL, sem concatenar a entrada do usuário.

## Tecnologias e organização

- Node.js 22 ou superior, CommonJS e `mysql2/promise`.
- MySQL 8 em container, com oito produtos de exemplo.
- Testes unitários com o runner nativo do Node e teste de integração com MySQL real.

```text
banco.js                 configuração, consulta e entrada do terminal
init.sql                 produtos de desenvolvimento
docker-compose.yaml      banco local e verificação de disponibilidade
.env.example             modelo de configuração
test/                    testes unitários e de integração
```

## Executar do zero

Requisitos: Node.js 22+, npm e Docker com Compose em funcionamento.

```bash
git clone https://github.com/emanuelHenrique-br/desafioProdutos.git
cd desafioProdutos
npm ci
```

Copie `.env.example` para `.env` e substitua as duas senhas de exemplo. O `.env` é ignorado pelo Git.

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# Linux/macOS
cp .env.example .env
```

Depois de editar o arquivo:

```bash
npm run db:up
npm start -- 1
```

Resultado esperado com o banco inicial:

```json
{ "id": 1, "nome": "mesa", "preco": "500.00" }
```

O preço permanece como string decimal, conforme o retorno padrão do driver MySQL. Sem argumento, a aplicação demonstra as consultas pelos IDs 1 e 99. Um ID inexistente ou inválido retorna um objeto com `erro: true` e mensagem; uma falha de conexão encerra o processo com código diferente de zero.

## Testar

```bash
npm test
npm run test:integration
```

O primeiro comando não precisa de banco nem de `.env`: cobre validação, consulta parametrizada, ausência de produto e erros de conexão. O segundo exige que `npm run db:up` já tenha concluído. Importar `banco.js` não inicia conexão ou execução automaticamente.

O GitHub Actions executa os testes unitários e de integração com MySQL em Node.js 22 e 24 a cada push e pull request.

## Configuração

| Variável | Uso |
| --- | --- |
| `DB_HOST` | Endereço do banco, padrão `127.0.0.1`. |
| `DB_PORT` | Porta publicada, padrão `3306`. |
| `DB_NAME` | Banco, padrão `challenge`. |
| `DB_USER` | Usuário da aplicação, padrão `app`. |
| `DB_PASSWORD` | Senha obrigatória para a aplicação e o container. |
| `MYSQL_ROOT_PASSWORD` | Senha administrativa do container; não é usada pela aplicação. |

Se a porta 3306 já estiver ocupada, altere `DB_PORT` no `.env`. O container publica apenas em `127.0.0.1`. O SQL inicial é executado na criação do volume; mudar as variáveis não altera credenciais de um volume já existente.

```bash
npm run db:down
```

Esse comando para o banco e mantém o volume. Não há API HTTP nem interface web neste exercício. A inicialização via código também cria a tabela e os exemplos se estiver vazia; use somente um processo de inicialização por vez. A remoção do SQLite desta versão reflete o uso efetivo de MySQL.

Autor: [Emanuel Henrique](https://github.com/emanuelHenrique-br).
