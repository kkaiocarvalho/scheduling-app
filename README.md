# Scheduling App

Aplicação full stack de agendamento com foco em regras reais de disponibilidade, controle de conflitos e gestão operacional.

Projeto desenvolvido para simular um cenário real de negócio, cobrindo desde a experiência do cliente até a administração completa do sistema.

## Visão geral

Este projeto foi construído como MVP de portfólio e cobre o fluxo principal de um sistema de agendamento:

- cadastro e login com JWT
- criação de profissionais e serviços
- consulta de disponibilidade por profissional e duração do serviço
- criação de agendamentos pela área pública
- listagem e cancelamento de agendamentos no dashboard
- métricas rápidas para acompanhamento operacional

## Stack

- Frontend: React 19 + Vite + React Router
- Backend: Bun + Elysia
- Banco de dados: SQLite
- Documentação da API: Swagger em `/docs`

## Galeria

### Agendamento público

![Tela de agendamento](./images/scheduling.png)

### Dashboard administrativo

![Dashboard com métricas, cadastro e lista de agendamentos](./images/dashboard.png)

### Autenticação

| Login                              | Cadastro                                 |
| ---------------------------------- | ---------------------------------------- |
| ![Tela de login](./images/login.png) | ![Tela de cadastro](./images/register.png) |

### Feedback de autenticação

![Validação de credenciais inválidas](./images/validateaccount.png)

## Como funciona

### Área pública

Em `/book`, o cliente escolhe o profissional, o serviço, a data e um horário disponível. Os horários são calculados pelo backend com base em:

- janela de atendimento do profissional
- duração do serviço
- conflitos com agendamentos já existentes

### Área administrativa

Após criar uma conta ou fazer login, o usuário acessa `/dashboard`, onde pode:

- cadastrar profissionais
- cadastrar serviços
- acompanhar métricas
- listar agendamentos
- cancelar atendimentos agendados

## Estrutura do projeto

```text
.
|-- backend/
|   |-- src/
|   |   |-- db/
|   |   |-- routes/
|   |   |-- services/
|   |   `-- utils/
|-- frontend/
|   `-- src/
|       |-- api/
|       |-- components/
|       `-- pages/
`-- images/
```

## Pré-requisitos

- Bun instalado na máquina

Instalação do Bun no Windows PowerShell:

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

## Instalação

Na raiz do projeto:

```bash
bun install
bun run --cwd backend install
bun run --cwd frontend install
```

## Configuração

Crie o arquivo `backend/.env` com o conteúdo abaixo:

```env
PORT=3001
JWT_SECRET=super-secret-key-change-me
```

## Executando o projeto

Na raiz:

```bash
bun run dev
```

Aplicação disponível em:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`
- Swagger: `http://localhost:3001/docs`

## Banco e dados iniciais

- O SQLite é criado automaticamente em `backend/data/app.db`
- O backend inicializa as tabelas no boot
- Se o banco estiver vazio, alguns profissionais e serviços de exemplo são inseridos automaticamente
- A primeira conta registrada pela interface já entra como `admin`

## Scripts úteis

```bash
bun run dev
bun run dev:backend
bun run dev:frontend
```

## Fluxo recomendado para avaliação

1. Acesse `http://localhost:5173/book`
2. Crie uma conta em `/register`
3. Entre no dashboard
4. Cadastre um profissional e um serviço
5. Volte para a tela pública e faça um agendamento
6. Retorne ao dashboard para acompanhar ou cancelar o atendimento

## Próximos passos

Algumas evoluções naturais para o projeto:

- notificações por e-mail ou WhatsApp
- bloqueios por feriados e indisponibilidades
- agenda por unidade ou sala
- múltiplos perfis de acesso
- testes automatizados

## 🤖 Abordagem de desenvolvimento

Este projeto foi desenvolvido com apoio de ferramentas de IA para acelerar a criação de boilerplate e estrutura inicial.

A arquitetura, regras de negócio, validação de fluxos e testes foram conduzidos manualmente, garantindo domínio completo sobre a aplicação e suas decisões técnicas.
