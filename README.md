# FitMeet - Plataforma de Atividades Esportivas

![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react )
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=for-the-badge&logo=typescript )
![Vite](https://img.shields.io/badge/Vite-7.1-purple?style=for-the-badge&logo=vite )
![Java](https://img.shields.io/badge/Java-25-orange?style=for-the-badge&logo=java )
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.0.6-green?style=for-the-badge&logo=springboot )
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?style=for-the-badge&logo=postgresql )
![Docker](https://img.shields.io/badge/Docker-ready-blue?style=for-the-badge&logo=docker )
![JWT](https://img.shields.io/badge/JWT-Auth-black?style=for-the-badge&logo=jsonwebtokens )

> **FitMeet** — Encontre parceiros para atividades esportivas ao ar livre. Plataforma completa com front-end moderno em React e back-end robusto em Spring Boot.

---

## 📋 Sobre o Projeto

O **FitMeet** é uma plataforma que permite o cadastro de usuários e a criação, inscrição e gerenciamento de atividades esportivas. Os usuários podem selecionar interesses, participar de atividades ou criá-las e acompanhar seu progresso com XP, níveis e conquistas.

A arquitetura é dividida em duas camadas:
- **Front-end:** Interface dinâmica e responsiva em React + TypeScript + Vite
- **Back-end:** API REST robusta em Spring Boot com autenticação JWT

---

## 🛠️ Tecnologias Utilizadas

### Front-end
- **React 19** — Framework UI moderna
- **TypeScript 5.6** — Tipagem estática
- **Vite 7.1** — Build tool rápido
- **Tailwind CSS 4** — Utilitários de estilo
- **shadcn/ui** — Componentes de UI prontos
- **Wouter** — Roteamento client-side
- **Axios** — Cliente HTTP
- **Framer Motion** — Animações fluidas
- **Lucide React** — Ícones

### Back-end
- **Java 25** — Linguagem
- **Spring Boot 4.0.6** — Framework
- **Spring Security + JWT** — Autenticação
- **Spring Data JPA + Hibernate** — ORM
- **PostgreSQL 16** — Banco de dados
- **Liquibase** — Versionamento do banco
- **LocalStack (S3)** — Armazenamento de imagens
- **SpringDoc OpenAPI (Swagger)** — Documentação
- **Docker + Docker Compose** — Containerização
- **JUnit 5 + Mockito** — Testes
- **Gradle** — Build tool

---

## 🚀 Como Executar

### Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- [Node.js 22+](https://nodejs.org/ )
- [pnpm 10+](https://pnpm.io/ )
- [Java 25+](https://adoptium.net/ )
- [Docker Desktop](https://www.docker.com/products/docker-desktop/ )
- [Git](https://git-scm.com/ )

---

## 📦 Executando com Docker (Recomendado)

### 1. Clone o repositório

\`\`\`bash
git clone https://github.com/bc-fullstack-07/Samuel-Lacerda-de-Sousa.git
cd Samuel-Lacerda-de-Sousa
\`\`\`

### 2. Suba os containers do back-end

\`\`\`bash
cd Back-end
docker-compose up -d
\`\`\`

Isso irá subir:
- ✅ **PostgreSQL** na porta \`5432\`
- ✅ **LocalStack S3** na porta \`4566\`
- ✅ **API Spring Boot** na porta \`8080\`

### 3. Instale as dependências do front-end

\`\`\`bash
cd ../Front-end
pnpm install
\`\`\`

### 4. Inicie o servidor de desenvolvimento do front-end

\`\`\`bash
pnpm dev
\`\`\`

O front-end estará disponível em: **http://localhost:5173**

---

## 🏃 Executando Localmente (sem Docker para a API )

### Back-end

\`\`\`bash
# Suba apenas o banco e o LocalStack
cd Back-end
docker-compose up postgres localstack -d

# Execute a aplicação
# Mac/Linux
./gradlew bootRun

# Windows
.\\gradlew.bat bootRun
\`\`\`

### Front-end

\`\`\`bash
cd Front-end
pnpm install
pnpm dev
\`\`\`

---

## 🔐 Autenticação

A plataforma utiliza **JWT Bearer Token** para autenticação. O fluxo é:

1. **Cadastro:** Acesse a página de registro e crie uma conta
2. **Login:** Faça login com suas credenciais
3. **Token:** O token JWT é armazenado automaticamente no navegador
4. **Requisições:** Todas as requisições subsequentes incluem o token automaticamente

**Para requisições manuais via Swagger ou cURL:**

\`\`\`bash
# 1. Registre um usuário
curl -X POST http://localhost:8080/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"name":"João","email":"joao@example.com","password":"senha123"}'

# 2. Faça login
curl -X POST http://localhost:8080/auth/sign-in \\
  -H "Content-Type: application/json" \\
  -d '{"email":"joao@example.com","password":"senha123"}'

# 3. Use o token retornado
curl -X GET http://localhost:8080/user \\
  -H "Authorization: Bearer {seu-token}"
\`\`\`

---

## 📡 Endpoints da API

### Autenticação (públicos )
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | \`/auth/register\` | Cadastro de usuário |
| POST | \`/auth/sign-in\` | Login de usuário |

### Usuários (protegidos)
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | \`/user\` | Buscar dados do usuário |
| GET | \`/user/preferences\` | Buscar interesses do usuário |
| POST | \`/user/preferences/define\` | Definir interesses do usuário |
| PUT | \`/user/avatar\` | Editar foto de perfil |
| PUT | \`/user/update\` | Editar dados do usuário |
| DELETE | \`/user/deactivate\` | Desativar conta |

### Atividades (protegidos)
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | \`/activities/types\` | Listar tipos de atividades |
| GET | \`/activities\` | Listar atividades com paginação |
| GET | \`/activities/all\` | Listar todas as atividades |
| GET | \`/activities/user/creator\` | Atividades criadas pelo usuário |
| GET | \`/activities/user/creator/all\` | Todas as atividades criadas |
| GET | \`/activities/user/participant\` | Atividades em que está inscrito |
| GET | \`/activities/user/participant/all\` | Todas as atividades inscritas |
| GET | \`/activities/{id}/participants\` | Participantes de uma atividade |
| POST | \`/activities/new\` | Criar uma atividade |
| POST | \`/activities/{id}/subscribe\` | Inscrever-se em uma atividade |
| PUT | \`/activities/{id}/update\` | Editar uma atividade |
| PUT | \`/activities/{id}/conclude\` | Concluir uma atividade |
| PUT | \`/activities/{id}/approve\` | Aprovar/negar participante |
| PUT | \`/activities/{id}/check-in\` | Fazer check-in |
| DELETE | \`/activities/{id}/unsubscribe\` | Cancelar inscrição |
| DELETE | \`/activities/{id}/delete\` | Excluir atividade |

---

## 🎮 Sistema de XP e Níveis

- A cada **check-in** confirmado, tanto o participante quanto o criador recebem **50 XP**
- A cada **100 XP** acumulados, o usuário sobe **1 nível**
- O progresso é exibido em tempo real no perfil do usuário

---

## 🏆 Conquistas

| Conquista | Critério |
|-----------|----------|
| 🎯 Primeiro Check-in | Confirmou presença em uma atividade pela primeira vez |
| 🏅 Criador de Atividades | Criou uma atividade pela primeira vez |
| ✅ Atividade Concluída | Concluiu uma atividade pela primeira vez |
| ⬆️ Subiu de Nível | Subiu de nível pela primeira vez |
| 📸 Nova Foto | Alterou a foto de perfil pela primeira vez |

---

## 💾 Banco de Dados

### Configuração Padrão

| Propriedade | Valor |
|-------------|-------|
| Host | localhost |
| Porta | 5432 |
| Banco | bootcamp_db |
| Usuário | postgres |
| Senha | postgres |

### Tabelas

\`\`\`
users                  → Usuários da plataforma
activity_types         → Tipos de atividades (Futebol, Basquete, etc.)
activities             → Atividades criadas pelos usuários
activity_addresses     → Endereços (coordenadas GPS) das atividades
activity_participants  → Inscrições dos usuários nas atividades
achievements           → Definição das conquistas
user_achievements      → Conquistas dos usuários
preferences            → Interesses dos usuários
\`\`\`

---

## 🖼️ Armazenamento de Imagens

As imagens são armazenadas no **LocalStack S3** (simulação local da AWS S3).

| Propriedade | Valor |
|-------------|-------|
| Endpoint | http://localhost:4566 |
| Bucket | bootcamp-bucket |
| Region | us-east-1 |
| Access Key | test |
| Secret Key | test |

---

## 📁 Estrutura do Projeto

### Front-end

\`\`\`
client/
├── public/              ← Arquivos estáticos (favicon, robots.txt )
├── src/
│   ├── pages/          ← Componentes de página
│   ├── components/     ← Componentes reutilizáveis
│   ├── contexts/       ← React Context (autenticação, tema)
│   ├── hooks/          ← Custom React hooks
│   ├── lib/            ← Utilitários e helpers
│   ├── App.tsx         ← Roteamento e layout principal
│   ├── main.tsx        ← Entry point React
│   └── index.css       ← Estilos globais
├── package.json
├── vite.config.ts
└── tsconfig.json
\`\`\`

### Back-end

\`\`\`
src/main/java/bootcamp07/api/
├── config/             ← Configurações (Security, Swagger, LocalStack)
├── controller/         ← Controllers REST
├── dto/
│   ├── request/        ← DTOs de entrada
│   └── response/       ← DTOs de saída
├── exception/          ← Tratamento de exceções
├── model/              ← Entidades JPA
├── repository/         ← Interfaces Spring Data
├── security/           ← JWT e filtros de segurança
└── service/            ← Regras de negócio
\`\`\`

---

## ✅ Checklist de Desenvolvimento

### Front-end
- [ ] Páginas de autenticação (Login e Registro)
- [ ] Dashboard com listagem de atividades
- [ ] Página de criação de atividades
- [ ] Página de detalhes da atividade
- [ ] Perfil do usuário com XP, níveis e conquistas
- [ ] Gerenciamento de preferências de interesse
- [ ] Integração com API de upload de avatar
- [ ] Responsividade mobile
- [ ] Testes unitários

### Back-end
- [ ] Endpoints de autenticação
- [ ] Endpoints de usuários
- [ ] Endpoints de atividades
- [ ] Sistema de XP e níveis
- [ ] Sistema de conquistas
- [ ] Testes unitários
- [ ] Documentação Swagger

---

## 🧪 Testes

### Front-end

\`\`\`bash
cd Front-end
pnpm test
\`\`\`

### Back-end

\`\`\`bash
cd Back-end
# Mac/Linux
./gradlew test

# Windows
.\\gradlew.bat test
\`\`\`

---

## 📚 Documentação

### Swagger UI (Back-end)

Acesse a documentação interativa da API em:

\`\`\`
http://localhost:8080/swagger-ui.html
\`\`\`

### API Docs (OpenAPI )

\`\`\`
http://localhost:8080/api-docs
\`\`\`

---

## 🌐 URLs de Acesso

| Serviço | URL |
|---------|-----|
| Front-end | http://localhost:5173 |
| Back-end API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| PostgreSQL | localhost:5432 |
| LocalStack S3 | http://localhost:4566 |

---

## 🎨 Design e Estilo

O front-end utiliza um design moderno e energético com:

- **Paleta de cores:** Gradiente laranja + azul elétrico + verde lima
- **Tipografia:** Poppins (títulos ) + Inter (corpo)
- **Componentes:** shadcn/ui com customizações
- **Animações:** Framer Motion para transições fluidas
- **Responsividade:** Mobile-first com Tailwind CSS

---

## 🤝 Contribuindo

Para contribuir com o projeto:

1. Faça um fork do repositório
2. Crie uma branch para sua feature (\`git checkout -b feature/AmazingFeature\`)
3. Commit suas mudanças (\`git commit -m 'Add some AmazingFeature'\`)
4. Push para a branch (\`git push origin feature/AmazingFeature\`)
5. Abra um Pull Request

---

## 👨‍💻 Autor

**Samuel Lacerda de Sousa**

Desenvolvido durante o **Bootcamp Fullstack 2026 — SysMap Solutions**

---

## 📄 Licença

Este projeto está sob a licença MIT.
