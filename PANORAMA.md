# Panorama técnico do DevFlow

Este documento registra a arquitetura, as funcionalidades implementadas e as decisões técnicas do DevFlow. Serve como material de estudo e referência para a continuidade do desenvolvimento.

## 1. Visão geral

O DevFlow é uma aplicação web para organização de projetos e tarefas, voltada a desenvolvedores e freelancers.

A aplicação permite:
- Cadastrar usuários.
- Realizar login e logout.
- Manter sessões autenticadas.
- Criar, consultar, editar e excluir projetos.
- Criar, consultar, editar e excluir tarefas.
- Isolar os dados de cada usuário.
- Validar a relação entre os prazos de projetos e tarefas.

## 2. Tecnologias

- Next.js 16 e React 19.
- TypeScript.
- Tailwind CSS 4.
- PostgreSQL 17.
- Prisma ORM 8 (CLI 8.0.0-rc.40 e pacotes PostgreSQL 8.0.0-rc.28), utilizando a API de contratos.
- Zod 4 para validação.
- Argon2id para hash de senhas.
- jose para assinatura e verificação de JWT.
- Docker Compose.
- `node:test` para testes automatizados.

O Prisma está em versão release candidate. A aplicação utiliza contratos tipados e a API `db.orm`, não a API tradicional do Prisma Client.

## 3. Arquitetura

O projeto separa responsabilidades em camadas:

| Camada | Responsabilidade |
|---|---|
| `app/` | Páginas, componentes e Route Handlers do Next.js |
| `src/usuarios/` | Cadastro, login, senha e tratamento seguro de erros |
| `src/sessao/` | Criação, leitura e validação das sessões |
| `src/projetos/` | Regras de negócio e persistência de projetos |
| `src/tarefas/` | Regras de negócio e persistência de tarefas |
| `src/validations/` | Esquemas e validações com Zod |
| `src/prisma/` | Contrato, tipos gerados e conexão com PostgreSQL |
| `tests/` | Testes automatizados |

Os handlers de negócio recebem dependências, facilitando testes sem exigir uma conexão real com o banco em todos os cenários.

## 4. Banco de dados

O contrato em `src/prisma/contract.prisma` define os modelos principais.

### Usuario

- `id`: identificador único.
- `nome`: nome do usuário.
- `email`: endereço único.
- `senha`: hash da senha.
- `createdAt`: data de criação.
- `projetos`: relação com os projetos pertencentes ao usuário.

### Projeto

- `id`: identificador único.
- `nome`: nome do projeto.
- `descrição`: descrição.
- `prazo`: prazo opcional.
- `createdAt`: data de criação.
- `userId`: usuário proprietário.
- `tasks`: tarefas relacionadas.

### Task

- `id`: identificador único.
- `nome`: nome da tarefa.
- `descrição`: descrição.
- `prazo`: prazo opcional.
- `status`: estado da tarefa.
- `projetoId`: projeto ao qual pertence.
- `createdAt`: data de criação.

O enum `Status` possui os valores:
- `pendente`
- `em_andamento`
- `concluida`
- `atrasada`

A relação entre tarefa e projeto possui exclusão em cascata. Portanto, excluir um projeto também exclui suas tarefas.

Os arquivos `contract.json` e `contract.d.ts` são artefatos derivados do contrato. A definição do modelo deve ser alterada em `contract.prisma`.

## 5. Conexão e migrations

A configuração `prisma.config.ts` aponta para `src/prisma/contract.prisma` e utiliza `DATABASE_URL`.

O arquivo `src/prisma/db.ts` cria o cliente PostgreSQL compartilhado a partir do contrato.

As migrations e seus snapshots ficam em:
- `migrations/app/`
- `migrations/snapshots/`

O PostgreSQL é executado localmente por Docker Compose. A porta publicada no host é `5433`, enquanto o serviço utiliza a porta interna `5432`.

## 6. Cadastro e autenticação

### Cadastro

O endpoint `POST /api/usuarios` recebe os dados de cadastro.

O esquema `criarUsuarioSchema` valida e normaliza os campos:
- Nome com espaços externos removidos.
- Email normalizado para letras minúsculas.
- Senha com tamanho entre 8 e 128 caracteres.

A senha é transformada em hash com Argon2id antes de ser armazenada. A resposta pública não inclui o hash.

Respostas principais:
- `201`: usuário criado.
- `400`: JSON inválido ou dados inválidos.
- `409`: email já cadastrado.
- `500`: erro inesperado.

### Login

O endpoint `POST /api/login` valida as credenciais e verifica a senha com Argon2id.

A resposta não revela se o email existe ou se a senha está incorreta. Quando o usuário não existe, uma verificação com hash falso ajuda a reduzir diferenças de tempo na resposta.

### Sessões

A sessão utiliza JWT assinado com HS256 por meio da biblioteca `jose`.

O token:
- Identifica o usuário pelo campo `sub`.
- Possui validade de sete dias.
- É armazenado em cookie `HttpOnly`.
- Utiliza `SameSite=Lax` e `Path=/`.
- Recebe a flag `Secure` em produção.

A cada requisição autenticada, o sistema valida o token e consulta o usuário no banco. Assim, uma conta excluída deixa de ser reconhecida mesmo que ainda exista um token válido.

O logout remove o cookie do navegador.

## 7. Projetos e tarefas

### Projetos

As operações de projeto exigem usuário autenticado.

O sistema permite:
- Listar projetos do usuário.
- Criar projetos.
- Consultar um projeto.
- Atualizar projetos.
- Excluir projetos.

As consultas e alterações consideram o identificador do usuário autenticado. Um usuário não pode acessar ou alterar projetos de outra conta.

### Tarefas

As tarefas pertencem a um projeto.

O sistema permite:
- Listar tarefas de um projeto.
- Criar tarefas.
- Atualizar tarefas.
- Excluir tarefas.

Antes de operar sobre uma tarefa, o serviço verifica se o projeto relacionado pertence ao usuário autenticado.

### Regras de prazo

- Um projeto pode não possuir prazo.
- Uma tarefa pode não possuir prazo.
- Uma tarefa com prazo não pode ultrapassar o prazo do projeto.
- Um projeto sem prazo não aceita tarefas com prazo.
- O prazo de um projeto não pode ser alterado para uma data incompatível com os prazos das tarefas existentes.

Essas regras são verificadas pela camada de serviços, antes da persistência.

## 8. Rotas da aplicação

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/api/usuarios` | Cadastro |
| POST | `/api/login` | Login |
| POST | `/api/logout` | Logout |
| GET | `/api/projetos` | Listar projetos |
| POST | `/api/projetos` | Criar projeto |
| GET | `/api/projetos/[id]` | Consultar projeto |
| PUT | `/api/projetos/[id]` | Atualizar projeto |
| DELETE | `/api/projetos/[id]` | Excluir projeto |
| GET | `/api/projetos/[id]/tarefas` | Listar tarefas |
| POST | `/api/projetos/[id]/tarefas` | Criar tarefa |
| PUT | `/api/tarefas/[id]` | Atualizar tarefa |
| DELETE | `/api/tarefas/[id]` | Excluir tarefa |
| GET | `/api/db-check` | Diagnóstico da conexão com o banco |

As operações de projetos e tarefas exigem autenticação. O cadastro e o login são públicos.

## 9. Testes e verificações

O script `npm test` executa oito arquivos de teste:

- `cadastro-usuario.test.ts`
- `cadastro-ui.test.ts`
- `sessao.test.ts`
- `login.test.ts`
- `prazo.test.ts`
- `projetos.test.ts`
- `tarefas.test.ts`
- `api-cliente.test.ts`

O relatório de execução registrado durante o desenvolvimento indicou 69 testes aprovados.

Os testes de serviços utilizam dependências falsas para verificar regras de negócio e isolamento entre usuários. Os testes de integração manual também foram executados contra PostgreSQL real, conforme o relatório de validação.

Outras verificações utilizadas:
```bash
npx next typegen
npx tsc --noEmit
npm run lint
npm run build
```

## 10. Limitações conhecidas

- Não há recuperação de senha.
- Não há limitação de tentativas de login.
- Não há mecanismo individual de revogação de JWT antes do vencimento.
- O endpoint `/api/db-check` é público e deve ser protegido ou removido antes de uma implantação pública.
- O cadastro informa quando um email já está em uso.
- As verificações de prazo e a gravação não são uma operação atômica; requisições concorrentes podem exigir proteção adicional.
- A interface ainda precisa de validação manual completa em navegador.
- A aplicação ainda está em desenvolvimento.

## 11. Próximos passos

1. Realizar testes completos da interface em navegador.
2. Avaliar proteção contra CSRF e limitação de tentativas de login.
3. Definir uma estratégia de revogação de sessões.
4. Proteger ou remover a rota de diagnóstico do banco.
5. Avaliar a atualização do Prisma quando houver uma versão estável adequada.
6. Melhorar a experiência visual e a usabilidade do painel.
7. Preparar a aplicação para implantação.

