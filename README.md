# DevFlow

Sistema de organização de projetos e tarefas
para desenvolvedores e freelancers, visa trazer a 
possibilidade de uma melhor organização para a 
rotina de projeto de um dev.


## Tecnologias

- Next.js
- React
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma
- Docker

## Status

Versão funcional, com:

- cadastro, login e logout (sessão em cookie assinado; limite de tentativas contra força bruta);
- projetos com progresso (tarefas concluídas / total) e contagem de tarefas vencidas;
- tarefas em quadro Kanban ou lista, com status, prazo, filtros e ordenação;
- regras de prazo (tarefa dentro do prazo do projeto; projeto sem prazo, tarefa sem prazo);
- isolamento total entre usuários;
- perfil: editar nome e trocar senha (a troca desconecta os outros dispositivos);
- tema claro e escuro, interface em português, inglês, espanhol e alemão.

## Como rodar

Pré-requisitos: Node.js 22 ou superior e Docker.

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie um arquivo `.env` na raiz (ele não vai para o Git):

   ```env
   POSTGRES_USER=devflow
   POSTGRES_PASSWORD=troque-esta-senha
   POSTGRES_DB=devflow
   DATABASE_URL="postgresql://devflow:troque-esta-senha@127.0.0.1:5433/devflow"
   SESSION_SECRET=cole-aqui-o-valor-gerado-abaixo
   ```

   `DATABASE_URL` precisa usar o mesmo usuário, senha e nome do banco acima.
   `SESSION_SECRET` assina o cookie de login e precisa ter pelo menos 32 caracteres.
   Para gerar um valor seguro:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

3. Suba o banco de dados (PostgreSQL em Docker, porta 5433):

   ```bash
   docker compose up -d
   ```

4. Crie as tabelas aplicando as migrations:

   ```bash
   npx prisma db migrate
   ```

5. Inicie o projeto e abra http://localhost:3000:

   ```bash
   npm run dev
   ```

## Testes e verificações

```bash
npm test                # testes automatizados (não precisam de banco)
npx next typegen && npx tsc --noEmit   # checagem de tipos
npm run lint            # lint (os arquivos gerados do Prisma em src/prisma podem gerar avisos)
npm run build           # compilação de produção
```
