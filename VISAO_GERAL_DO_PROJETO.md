# Mente em Ação — visão geral do projeto

> Documento vivo do produto e da implementação. Atualize esta página quando uma tela, regra de negócio, rota, modelo de dados ou configuração importante mudar. O conteúdo abaixo descreve o que está implementado no repositório no momento em que foi revisado; ideias futuras aparecem separadas do estado atual.

## 1. O que é o app

**Mente em Ação** é um aplicativo de atividades curtas voltadas a bem-estar, raciocínio e criatividade. A pessoa entra pelo início, escolhe uma das três trilhas no painel e percorre desafios sequenciais. O app também permite criar conta, autenticar com e-mail/senha ou Google e recuperar senha.

As três trilhas atuais são:

- **Terapêutico:** pausas de autocuidado, respiração, atenção ao corpo e reflexão.
- **Lógico:** perguntas e enigmas de raciocínio.
- **Lúdico:** atividades leves de imaginação, expressão e memória.

O front-end funciona como app móvel Expo/React Native e também tem configuração web. O backend é uma API Express que persiste contas e resultados em PostgreSQL.

## 2. Estrutura do repositório

```text
mente-em-acao/
├── mente-em-jogo-front-end/
│   └── mente-em-acao/          # Expo, React Native, Expo Router
│       ├── app/                # Rotas/telas
│       ├── components/         # Componentes reutilizáveis
│       ├── config/api.ts       # URL base do backend
│       ├── assets/             # Imagens, ícones e fontes
│       └── scripts/android.ps1 # Inicialização Android com cache Gradle local
├── mente-em-jogo-backend/
│   └── src/
│       ├── app.js              # Express, CORS, middlewares e rotas
│       ├── server.js           # Banco, sincronização e inicialização HTTP
│       ├── routes/             # Rotas HTTP
│       ├── controllers/        # Regras das requisições
│       ├── models/             # Modelos Sequelize
│       ├── middlewares/        # Autenticação JWT
│       ├── config/             # PostgreSQL e upload
│       └── services/           # Serviços, incluindo envio de e-mail
└── VISAO_GERAL_DO_PROJETO.md   # Este documento
```

## 3. Telas e navegação

As rotas são arquivos em `mente-em-jogo-front-end/mente-em-acao/app/`, gerenciadas pelo Expo Router. O layout raiz esconde o cabeçalho padrão, usa `SafeAreaProvider` e configura a barra de status.

| Rota | Arquivo | Responsabilidade |
|---|---|---|
| `/` | `app/index.tsx` | Abertura/boas-vindas e acesso para começar. |
| `/dashboard` | `app/dashboard.tsx` | Saudação, energia, cards das três trilhas, acesso ao login e saída da conta. Visitantes podem chegar ao painel sem autenticar. |
| `/login` | `app/login.tsx` | Login por e-mail e senha e opção de autenticação Google. |
| `/cadastro` | `app/cadastro.tsx` | Criação de conta, com nome, e-mail e senha; a API também aceita foto de perfil. |
| `/esqueci-senha` | `app/esqueci-senha.tsx` | Solicitação de link de redefinição por e-mail. |
| `/redefinir-senha` | `app/redefinir-senha.tsx` | Definição de nova senha a partir do token recebido no link. |
| `/terapeutico` | `app/terapeutico.tsx` | Sequência de práticas terapêuticas; algumas incluem temporizador e ciclos de respiração. |
| `/logico` | `app/logico.tsx` | Desafios de raciocínio, resposta, progressão, pontuação e tela final. |
| `/ludico` | `app/ludico.tsx` | Atividades lúdicas sequenciais, confirmação de conclusão, energia e tela final. |
| `/modal` | `app/modal.tsx` | Rota modal registrada pelo layout; verificar seu conteúdo antes de atribuir um fluxo de produto. |

### Fluxos principais

```text
Início → Dashboard → Terapêutico / Lógico / Lúdico → conclusão → Dashboard
                         └→ Login → Cadastro
                                  └→ Esqueci senha → Redefinir senha
```

Login Google é iniciado pela tela de login e validado na API. O dashboard consulta os dados da conta quando existe sessão local e tenta sincronizar a energia com o backend.

## 4. Experiência visual atual

- A interface usa paletas próprias para as trilhas e mantém cartões e botões com cantos arredondados, bordas coloridas e sombras.
- Os botões principais usam `expo-linear-gradient`.
- As telas Terapêutica, Lógica e Lúdica têm fundo em gradiente vertical: branco no início, cor principal da trilha no meio e branco no final.
- O app usa áreas seguras com `react-native-safe-area-context`; elementos devem respeitar status bar, navegação do sistema e telas menores.
- As telas Lógica e Lúdica usam animações de entrada/transição com `Animated`. Transformações devem receber valores numéricos ou percentuais, e as animações devem ser interrompidas corretamente no cleanup.
- A tela inicial e o dashboard têm apresentação visual própria; manter consistência de paleta e legibilidade ao adicionar componentes.
- A marca usa a logo Mente em Ação em um componente reutilizável com cantos arredondados e tamanhos responsivos: maior na abertura e no dashboard, compacta nas telas de conta e atividades.
- A logo completa é usada como ícone do app e favicon. O ícone adaptativo Android usa um recorte central da marca para preservar legibilidade; a splash screen usa a versão completa com cantos arredondados e fundo creme.

## 5. Front-end: tecnologias e estado

- Expo SDK 54, React 19, React Native 0.81 e TypeScript.
- Navegação por arquivos com Expo Router 6.
- `expo-linear-gradient` para fundos e botões.
- `react-native-safe-area-context` para áreas seguras.
- `@react-native-async-storage/async-storage` para dados da sessão no dispositivo.
- `@react-native-google-signin/google-signin` para autenticação Google.
- `react-native-reanimated` e `react-native-worklets` estão instalados; telas também usam a API `Animated` do React Native.

### Sessão local

O código usa as chaves do AsyncStorage:

- `@token_jwt`: token JWT;
- `@conta_usuario`: dados básicos da conta em JSON;
- `@is_logged`: indicador local de sessão;
- `@energia_usuario`: chave removida no logout; confirmar seu uso antes de depender dela.

O logout remove token e dados locais. Ao concluir atividades, as telas atualizam os pontos/energia persistidos no perfil local quando há uma conta. O acesso visitante é apresentado no dashboard; gravação de resultados no backend depende de token.

### URL da API

`config/api.ts` usa `http://localhost:3000` no web local. Nos demais casos, lê `EXPO_PUBLIC_API_URL` e, se ausente, usa um IP privado de fallback. Para dispositivo físico, configure a variável com o IP LAN acessível do computador que executa o backend. O arquivo `.env.example` é a referência de nomes das variáveis públicas do front-end; não copie segredos reais para este documento.

## 6. Trilhas e regras visíveis no código

Os desafios estão definidos localmente nos arquivos das telas; não são carregados de uma API de catálogo.

### Terapêutico

Contém práticas como hidratação consciente, respiração, relaxamento, alongamento, atenção plena, gratidão e reflexão. A tela pode mostrar instruções, controlar temporizador/fases respiratórias, permitir concluir ou pular e avançar até o encerramento. O registro enviado inclui nome do exercício, duração e observação quando aplicável. A API aceita nível de estresse autorreferido e observação.

### Lógico

Contém desafios com formatos diversos (sequências, cálculos, charadas, padrões e problemas). A tela contabiliza questões, acertos e erros, mostra feedback/recompensa e conclusão. Ao enviar resultado autenticado, o payload inclui nível, tempo, questões respondidas, acertos, erros e pontuação.

### Lúdico

Contém atividades como desenho no ar, palavras inventadas, mímica, música, movimento e imaginação. A pessoa confirma a realização ou pode pular; ao concluir, a tela mostra recompensa/energia. O backend registra esse resultado no modelo de memória, com nível, tempo, tentativas, acertos, erros e pontuação (o nome do endpoint/modelo atual é `memoria`, embora o conteúdo da tela seja lúdico).

> Valores de energia, quantidade e conteúdo de desafios são regras do front-end e podem mudar. Ao alterar a pontuação, alinhe a regra visual/local com o valor calculado e persistido pelo backend.

## 7. Backend e API

### Tecnologias

- Node.js CommonJS, Express 5 e Sequelize 6.
- PostgreSQL via `pg`.
- JWT (`jsonwebtoken`) e hash de senha (`bcryptjs`).
- Login Google verificado com `google-auth-library`.
- Envio de e-mail com Nodemailer.
- Upload de foto com Multer, servido pela pasta `uploads`.

O servidor carrega `mente-em-jogo-backend/.env`, sincroniza modelos com Sequelize e inicia em `0.0.0.0`, na porta `PORT` ou `3000`. O `sequelize.sync({ force: false })` preserva tabelas e dados; a inicialização também aplica alterações de colunas/índices de conta Google e recuperação de senha.

### Rotas atuais

| Método | Rota | Autenticação | Uso |
|---|---|---|---|
| `POST` | `/usuarios` | Não | Cadastro; aceita upload opcional de foto. |
| `POST` | `/usuarios/login` | Não | Login por e-mail e senha. |
| `POST` | `/usuarios/google` | Não | Login Google (rota de usuário). |
| `POST` | `/auth/login` | Não | Login por e-mail/senha (rota registrada). |
| `POST` | `/auth/google` | Não | Login Google usado pelo front-end. |
| `POST` | `/usuarios/solicitar-redefinicao-senha` | Não | Solicita e-mail de redefinição. |
| `POST` | `/usuarios/redefinir-senha` | Não | Redefine senha usando token. |
| `GET` | `/usuarios` | JWT | Lista usuários. |
| `GET` | `/usuarios/:id` | JWT | Consulta usuário por ID. |
| `PUT` | `/usuarios/:id` | JWT | Atualiza dados e/ou foto. |
| `DELETE` | `/usuarios/:id` | JWT | Remove usuário. |
| `POST` | `/desafios/memoria` | JWT | Salva resultado lúdico/memória e soma pontos ao usuário. |
| `POST` | `/desafios/raciocinio` | JWT | Salva resultado lógico e soma pontos. |
| `POST` | `/desafios/terapeutico` | JWT | Salva prática terapêutica e soma pontos. |
| `POST` | `/desafios/sessao` | JWT | Registra uma sessão geral. |
| `GET` | `/desafios/historico/:usuario_id` | JWT | Retorna resultados de memória, raciocínio, terapia e sessões do ID informado. |

As rotas de desafio usam middleware JWT. Para endpoints protegidos, o front-end envia `Authorization: Bearer <token>`. A política CORS do `app.js` aceita origens HTTP locais/rede privada na porta 8081 e requisições nativas sem cabeçalho `Origin`.

### Modelos principais

| Modelo/tabela | Dados principais |
|---|---|
| `Usuario` / `Tb_Usuario` | Nome, e-mail, hash de senha, foto, tipo de usuário, pontos/energia, ID Google e campos temporários para redefinição. |
| `DesafioMemoria` / `desafios_memoria` | Usuário, nível, duração, tentativas, acertos, erros e pontuação. |
| `DesafioRaciocinio` / `desafios_raciocinio` | Usuário, nível, duração, questões respondidas, acertos, erros e pontuação. |
| `DesafioTerapeutico` / `desafios_terapeuticos` | Usuário, exercício, duração, nível de estresse opcional, observação e conclusão. |
| `SessaoExercicio` / `sessoes_exercicio` | Usuário, início/fim e total de cards executados. |

## 8. Configuração e execução local

### Front-end

Na pasta `mente-em-jogo-front-end/mente-em-acao`:

```powershell
npm install
npm start
```

Comandos disponíveis no `package.json`:

- `npm start`: inicia Expo;
- `npm run android`: usa `scripts/android.ps1` e configura `GRADLE_USER_HOME` para o diretório `.g` na raiz do workspace antes de executar `expo run:android`;
- `npm run ios`: executa `expo run:ios`;
- `npm run web`: inicia para web;
- `npm run lint`: lint Expo.

O projeto Android está em `mente-em-jogo-front-end/mente-em-acao/android`. A configuração Expo usa `newArchEnabled: true`, Expo Updates, identificador Android `com.gregoriosud.menteemacao` e nome de exibição `Mente em Ação`. Após mudanças no ícone/splash, é necessário gerar um novo build nativo para vê-las no dispositivo.

### Backend

Na pasta `mente-em-jogo-backend`:

```powershell
npm install
npm run dev
```

O arquivo `.env` do backend precisa conter as variáveis de conexão PostgreSQL `DB_NAME`, `DB_USER`, `DB_PASS` e `DB_HOST`; `DB_PORT` e `PORT` também podem ser configuradas. Configure ainda as variáveis de JWT, e-mail e Google exigidas pela implementação. Não coloque credenciais reais no Git ou neste Markdown.

### Google OAuth e redefinição de senha

O app precisa de clientes OAuth configurados para as plataformas usadas. O `app.json` ainda tem um placeholder explícito para o scheme iOS; configure-o antes de depender do login Google nessa plataforma. O backend precisa do cliente/credenciais compatíveis para validar tokens. A recuperação depende de configuração de e-mail no servidor e de um link de retorno válido para o app/web.

## 9. Variáveis de ambiente

Consulte `.env.example` do front-end e a configuração do backend para os nomes efetivamente usados. Em termos gerais:

- Front-end: `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` e `GOOGLE_IOS_URL_SCHEME`.
- Backend: conexão do PostgreSQL (`DB_NAME`, `DB_USER`, `DB_PASS`, `DB_HOST`, opcionalmente `DB_PORT`), `PORT`, segredo JWT e configurações OAuth/e-mail.

Variáveis `EXPO_PUBLIC_*` são incorporadas ao bundle do app e não devem conter segredos privados. Nunca documente valores reais de `.env`.

## 10. Testes e verificação

- Backend tem testes Node nativos em `mente-em-jogo-backend/test/`, executáveis com `npm test` dentro da pasta do backend.
- Front-end tem scripts de lint (`npm run lint`) e TypeScript (`npx tsc --noEmit`), embora o segundo não apareça como script nomeado no `package.json`.
- A existência de um teste ou comando não garante que tenha sido executado nesta revisão. Validação em emulador/aparelho deve ser registrada com dispositivo, fluxo testado e resultado.

## 11. Estado atual e pontos de atenção

- As três atividades e seu catálogo estão no front-end; não há rota de catálogo remoto.
- Histórico é fornecido pela API, mas não foi identificada uma tela de histórico entre as rotas listadas.
- Visitantes conseguem chegar ao painel; os resultados persistidos e pontos de conta dependem de autenticação. Confirme a experiência desejada para progresso de visitantes antes de ampliar esse fluxo.
- A tela lúdica envia seus resultados para a rota chamada `memoria`; alinhar nomenclatura é uma possível evolução técnica.
- As rotas duplicam login em `/auth` e `/usuarios`; manter ou consolidar deve considerar compatibilidade do app.
- O middleware JWT possui valor padrão de segredo no código quando `JWT_SECRET` não está definido. Em ambiente publicado, defina um segredo forte por variável e evite depender desse fallback.
- O endpoint de histórico recebe `usuario_id` na URL; confirme autorização para garantir que uma conta só leia os dados permitidos.
- Sincronização Sequelize com alterações SQL durante a inicialização funciona como estratégia atual de schema; migrações versionadas podem dar mais controle em produção.
- O CORS está restrito a HTTP na porta 8081 para web/rede privada. Se a topologia de desenvolvimento ou implantação mudar, revise a política sem abrir origens indiscriminadamente.
- Uploads em `/uploads` são servidos publicamente; não armazene ali conteúdo que precise de controle de acesso.
- O esquema iOS OAuth contém placeholder e precisa de configuração específica.

Esses itens descrevem pontos encontrados para orientar evolução; não significam que todos sejam defeitos no uso local atual.

## 12. Diretrizes para evoluir este documento

Quando uma mudança for feita, revisar as seções afetadas:

1. **Nova tela ou mudança de navegação:** atualizar a tabela e o fluxo da seção 3.
2. **Nova atividade ou regra de pontos:** atualizar a seção 6 e verificar persistência no backend.
3. **Nova rota ou mudança de payload:** atualizar a tabela da seção 7 e conferir autenticação.
4. **Novo modelo/coluna:** atualizar a seção de dados e registrar como o schema evolui.
5. **Nova variável ou comando:** atualizar as seções 8 e 9 sem incluir valores secretos.
6. **Mudança visual ou acessibilidade:** registrar padrões atualizados na seção 4.
7. **Validação executada:** registrar comando/ambiente e resultado na seção 10; não marcar validações que não foram feitas.

Manter a documentação objetiva: distinguir sempre **implementado**, **em andamento** e **planejado**.
