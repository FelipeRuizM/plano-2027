# CLAUDE.md: Plano 2027

**Leia este arquivo inteiro no começo de toda sessão, antes de mexer no código.** É a spec
durável, resumida do brief original (`CLAUDE_CODE_PROMPT.md`). As decisões ficam no
`DECISIONS.md`; as fases e o andamento, no `PLAN.md`.

**Precedência em conflito: `DECISIONS.md` → este arquivo → o brief.** O brief é histórico e
não se edita. Se este arquivo contradisser o `DECISIONS.md`, corrija este arquivo no mesmo
commit.

Referências do tipo "9.1" ou "9.6" apontam para a seção 9 do brief (o conteúdo do plano,
transcrito em `src/data/plan.ts`). "§n" aponta para as seções deste arquivo.

---

## 0. Como trabalhar

1. **Uma fase por vez**, na ordem do `PLAN.md`. No fim de cada fase: rode
   `npm run typecheck && npm run lint && npm test && npm run build`, suba o `APP_VERSION`,
   faça commit (conventional commits) direto na `main` e push, relate o que mudou e a
   versão, e **pare até o "continua"**. Cada fase é um deploy (D-4). Nunca adiante a fase
   seguinte.
2. **Ambíguo ou contraditório: pergunte.** Não escolha calado. Toda decisão vai pro
   `DECISIONS.md`, no formato `D-n: pergunta · opções · escolha`.
3. **O conteúdo do plano não se mexe.** A seção 9 do brief vive em `src/data/plan.ts`, com
   números, textos e datas exatamente como estão. Não invente, não arredonde e não "melhore"
   nada sem perguntar.
4. **Contador de versão.** `src/version.ts` exporta `APP_VERSION` (`major.minor`, começa em
   `0.1`), mostrado no rodapé da aba Progresso. Todo deploy sobe o número no mesmo commit, e
   o relatório diz o número. É a única versão do repo: `package.json` fica em `0.0.0`.
5. **Sem dependências novas** além das da §2, a menos que o motivo vá pro `DECISIONS.md`.
6. **Teste no iPhone:** `npm run dev -- --host` e passe o endereço da rede local. Com
   Playwright disponível, prints em 393 × 852 de cada aba no fim das fases 2 a 4.
7. **Idioma:** código (nomes, comentários) em inglês; todo texto da interface em português
   do Brasil. Docs, relatórios e perguntas também em português (D-6).

---

## 1. O que é

App web pessoal e mobile-first que mostra o plano de 2027 (dieta, musculação e cardio) no
formato "o que eu faço hoje". Uso principal: iPhone 15 Pro (393 × 852), adicionado à tela de
início, na academia e entre as aulas. Um usuário só, sem login e sem backend: os registros
ficam no aparelho.

**Critério de sucesso:** abrir o app e, em 3 segundos, saber o treino, o cardio e a comida do
dia; registrar o peso da manhã com 2 toques.

**Acesso rápido (D-47, D-48):** em toda aba, o que se usa no dia fica aberto no topo e a
referência fica recolhida, a um toque. Uma dobra abre sozinha no dia em que é usada.

---

## 2. Stack

A mesma do `the-data-app-v3` (pasta irmã `../the-data-app-v3`), que serve de referência para
as configs.

| Item           | Escolha                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Build          | Vite 8 + React 19 + TypeScript ~6, strict                                                         |
| Estilo         | Tailwind CSS v4 via `@tailwindcss/vite`, tokens em `@theme`                                       |
| Fontes         | `@fontsource/ibm-plex-sans` (400/500/600) e `@fontsource/ibm-plex-mono` (400/500)                 |
| Testes         | Vitest, ambiente `node` para a lógica                                                             |
| Lint e formato | oxlint + Prettier                                                                                 |
| Navegação      | 5 abas por hash (`#hoje`, `#semana`, `#dieta`, `#treinos`, `#progresso`), sem biblioteca de rotas |
| Gráficos       | SVG desenhado à mão, sem biblioteca                                                               |
| Estado         | hooks + context, sem biblioteca de estado nem de componentes                                      |
| Hospedagem     | GitHub Pages via GitHub Actions; `base: '/plano-2027/'` no `vite.config.ts`                       |

- Repo público `FelipeRuizM/plano-2027` (D-1), no ar em
  https://feliperuizm.github.io/plano-2027/.
- Dependências (D-5, D-21): `react`, `react-dom`, `@fontsource/ibm-plex-sans` e
  `@fontsource/ibm-plex-mono`; de desenvolvimento, `vite`, `@vitejs/plugin-react`,
  `typescript` (`~6.0`, não a 7), `@types/react`, `@types/react-dom`, `@types/node`,
  `tailwindcss`, `@tailwindcss/vite`, `vitest` (4), `oxlint` e `prettier`. Nada além disso
  sem entrada no `DECISIONS.md`.
- `tsconfig.app.json`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noImplicitOverride`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`,
  `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, `moduleResolution: "bundler"`,
  `target: "es2023"`, `types: ["vite/client"]`. Na prática: nada de `enum` nem `namespace`
  (use uniões de strings e `as const`), `import type` para tipos, e todo acesso por índice
  pode ser `undefined`.
- `.prettierrc.json`: `{ "semi": false, "singleQuote": true, "printWidth": 88, "trailingComma": "all" }`.
- `.oxlintrc.json`: plugins `react`, `typescript`, `oxc`; `react/rules-of-hooks: "error"`;
  `react/only-export-components: ["warn", { "allowConstantExport": true }]`.
- Scripts: `dev`, `build` (`tsc -b && vite build`), `preview`, `typecheck` (`tsc -b`),
  `lint` (`oxlint`), `test` (`vitest run`), `format` e `icons` (`node scripts/icons.mjs`, D-44).
- `.github/workflows/deploy.yml`: push na `main` + `workflow_dispatch`; `concurrency: pages`
  sem cancelar; permissões `contents: read`, `pages: write`, `id-token: write`. Job `build`:
  `actions/checkout@v4`, `actions/setup-node@v4` (Node 22, cache npm), `npm ci`, typecheck,
  lint, test, build, `actions/upload-pages-artifact@v3` com `dist`. Job `deploy`:
  `needs: build`, environment `github-pages`, `actions/deploy-pages@v4`. O Pages usa a origem
  "GitHub Actions". Base path errado = página em branco com 404 em todos os assets.

---

## 3. Design

Escuro sempre, sem modo claro, na linha do `the-data-app-v3`: fundo quase preto, um acento
saturado, sem cards, separação só por linhas finas.

```css
@theme {
  --color-ground: #0c0c0f; /* único fundo; não existe camada de card */
  --color-rule: #1e1e24; /* linhas finas, grade dos gráficos */
  --color-ink-3: #4a4a55; /* eixos e desabilitado, nunca texto */
  --color-ink-2: #7a7a85; /* rótulos, metadados */
  --color-ink-1: #b6b6c0; /* texto corrido */
  --color-ink-0: #f4f4f6; /* títulos e números grandes */
  --color-accent: #ff5b2e; /* o único acento: fase atual, aba ativa, média semanal */
  --color-accent-dim: #8c2e17;
  --color-good: #15af53; /* só o status "Manter" */
}
```

- **Rótulos:** mono, 11 px, maiúsculas, espaçamento 0,14em, ink-2.
- **Números:** mono, algarismos tabulares, grandes, ink-0.
- **Texto corrido:** Plex Sans, 16 px, ink-1.
- Raio máximo de 4 px. Sem sombras, gradientes, vidro fosco, emoji ou ícones decorativos.
- Alvos de toque com pelo menos 44 px; inputs com 16 px (senão o iPhone dá zoom); foco
  visível com o acento.
- Barra de abas fixa embaixo: 5 abas só com texto, com `env(safe-area-inset-bottom)`. O topo
  respeita `env(safe-area-inset-top)` (status bar translúcida).
- De 360 px ao desktop, numa coluna central de até ~560 px. Nada de rolagem lateral.
- Com `prefers-reduced-motion`, nenhuma animação.
- **Peças prontas** (`src/components/`): `Label` (o rótulo), `Section` (linha fina, rótulo,
  nota opcional e conteúdo), `Fold` (a dobra: um `<details>` numa linha fina com "+" e "−";
  com `id`, é destino de link; com `open`, abre sozinha; D-48), `MealDetails` (os itens de
  uma refeição com a troca embaixo de cada um, D-47), `Checkbox` (linha de 44 px; marcado
  em ink-0, não no acento), `DoneMark` (o "feito" da aba Semana, também em ink-0), `TabBar`,
  `TabHeader` (título e linha da fase), `Stepper` (‹ Hoje ›), `DeloadNotice`, `Goal` (meta em
  número grande), `StackedTable` (tabela em que cada linha vira um bloco), as listas de
  `lists.tsx`, `BlockList`, `ExerciseList`, `OptionTags`, `Button` (principal no acento,
  secundário com borda, discreto e o segundo toque), `StatRow` (rótulo e número numa linha) e o
  hook `useTwoTaps` (confirmação em dois toques). Os tokens `text-label` (11 px) e
  `text-fig` (o número grande) estão no `@theme`. Além da fase, da aba ativa e da média
  semanal, o acento marca o foco, o botão principal (como no `the-data-app-v3`), os avisos e
  o que vale agora nas abas Dieta e Treinos (fase, semana leve, período da corrida, etapa do
  corre-anda). Um link para uma dobra (D-36) abre a dobra e põe o foco na linha dela.

---

## 4. Dados e persistência

- Tudo que o usuário registra fica no `localStorage`, na chave `plano-2027:v1`, acessado
  **só** por `src/lib/storage.ts` e sempre dentro de try/catch. Se a gravação falhar, a
  interface avisa "não está salvando neste aparelho".
- Formato (v1):

  ```ts
  type ISODate = string // 'AAAA-MM-DD', data local
  interface WeighIn {
    date: ISODate
    kg: number
    waistCm?: number
    savedAt: string
  }
  interface DayLog {
    workout?: boolean
    cardio?: boolean
    steps?: boolean
    meals?: { breakfast?: boolean; lunch?: boolean; snack?: boolean; dinner?: boolean }
  }
  interface AppState {
    version: 1
    weighIns: Record<ISODate, WeighIn>
    days: Record<ISODate, DayLog>
  }
  ```

- `savedAt`: data-hora local com fuso, ex. `2026-12-06T07:12:03-08:00`, montada no
  `dates.ts` (D-12).
- Valide tudo que vem do storage ou de uma importação: data válida, peso entre 30 e 250 kg,
  cintura entre 40 e 200 cm (D-24), booleanos.
- Mudou o formato: nova versão + migração. Nunca apague dados antigos (D-25): texto do
  storage que não pôde ser lido inteiro é copiado para `plano-2027:v1:rescue:<data-hora>`
  antes de ser regravado, e uma importação copia os dados atuais para
  `plano-2027:v1:before-import:<data-hora>`. Se a cópia falhar, nada é gravado. Um backup só
  é aceito inteiro.
- `navigator.storage.persist()` no primeiro registro, se existir.
- **Backup** na aba Progresso: copiar o JSON, baixar `plano-2027-backup-AAAA-MM-DD.json` e
  importar (colar ou escolher arquivo), com confirmação em dois toques antes de substituir.
- Na aba Progresso, uma linha curta: no iPhone, o app da tela de início guarda dados separado
  do Safari; use sempre o ícone e faça backup toda semana.

---

## 5. Datas e regras (lógica pura, toda testada)

**Datas.** Strings locais `AAAA-MM-DD`, tratadas **só** por `src/lib/dates.ts`. **Nunca use
`toISOString()`**: ela trabalha em UTC, e às 17h em Kelowna já devolve o dia seguinte. Conta
de dias não pode quebrar no horário de verão. Os testes rodam em `America/Los_Angeles`, que
tem horário de verão, porque Kelowna está em UTC−7 fixo desde março de 2026 (D-29). "Hoje" se
recalcula quando o app volta ao primeiro plano (`visibilitychange`). Semana = segunda a
domingo. Números em pt-BR, por `src/lib/format.ts`: vírgula decimal, sinal "−", peso com 1
casa e variação com 2 (D-27).

**`src/lib/plan.ts`**

- `phaseOf(date)`: fase da 9.1 (datas inclusivas). Antes da primeira data, Preparação;
  depois da última, Festas.
- `weekInPhase(date)`: `{ n, total }`, contando do início da fase (semana 1 = os 7 primeiros
  dias). Na Preparação e depois de 31/12/2027, `null` (D-8, D-22); `total` arredonda para
  cima (Festas = 3) (D-8).
- `deloadOf(date)`: a semana leve da 9.2, ou `undefined`.
- `scheduleOf(date)`: treino e tipo de cardio do dia da semana (9.3).
- `runWalkStep(date)`: só no Corte. `semana = floor((date − 2027-01-04) / 7)`,
  `etapa = min(floor(semana / 2), 5)`, texto da 9.6. Fora do Corte, `null`. Devolve a etapa
  de 1 a 6, ou seja, o índice + 1 (D-7).
- `cardioOf(date)`: título + detalhe conforme a 9.6 e a fase. Título = tipo da sessão
  ("Zona 2 · 30–40 min", "Corre-anda · etapa 2"); detalhe = o texto da 9.6 sem mudança
  (D-20).
- `planWeight(date)`: interpolação linear dos pontos da 9.12. Antes do primeiro, `null`;
  depois do último, o último valor. O "peso do plano para a semana" é o da segunda-feira
  (D-9).

**`src/lib/rules.ts`**

- `weeklyAverages(weighIns)`: média por semana (segunda a domingo). Uma semana só conta com 3
  ou mais pesagens ("semana válida").
- `suggestion(today, weighIns)` → `{ tone: 'ok' | 'adjust' | 'info', title, detail }`:
  - Nenhuma semana válida: info "Sem dados ainda".
  - Preparação: info "Calibrando: continue pesando todo dia; o corte começa em 4 jan".
  - Corte, nos 14 primeiros dias: info "Só observe" (o peso cai rápido por água e
    glicogênio).
  - Corte: `ritmo = (média da semana válida anterior − média da última) ÷ semanas entre elas`.
    Acima de 1,0 kg: adjust "+150 kcal". Abaixo de 0,25 kg em duas comparações seguidas:
    adjust "−150 kcal ou +2 mil passos". Abaixo de 0,25 só na última: info "Confirme na
    próxima semana". Senão: ok "Manter", dizendo se está dentro de 0,4–0,7 kg.
  - Manutenção e Festas: variação semanal acima de +0,5 kg: adjust "−150 kcal"; abaixo de
    −0,5 kg: adjust "+150 kcal"; senão ok "Manter".
  - Bulk: compara a última semana válida com a semana válida de pelo menos 28 dias antes.
    Ganho abaixo de 0,3 kg: adjust "+1 bloco (repita o B ou o C)"; acima de 1,0 kg: adjust
    "−1 bloco"; senão ok "Manter". Sem esse intervalo: info "Juntando dados".
- As comparações só usam semanas válidas que começam dentro da fase atual (D-2); no Corte,
  só a partir de 18 jan, porque as 2 primeiras semanas são água e glicogênio (D-30). Sem duas
  semanas para comparar: info "Juntando dados"; "Sem dados ainda" só quando não existe
  nenhuma semana válida (D-10).
- No Bulk, se a referência estiver a mais de 28 dias: ganho × 28 ÷ dias entre as semanas
  (D-11).
- O `title` vai até os dois-pontos ou o parêntese das frases acima, e o resto vira o
  `detail`, com maiúscula e ponto final (D-26). O `detail` traz os números da comparação e a
  ação da 9.12 (D-13). Os ritmos são arredondados ao grama antes de comparar (D-27).

**Testes (Vitest, ambiente node):** no mínimo a tabela "Testes obrigatórios" da seção 5 do
brief. Ela é o critério de aceite da lógica. O `src/data/plan.test.ts` reconstrói a seção 9 a
partir do `plan.ts` e compara com o brief nos dois sentidos (D-28): se o conteúdo mudar, o
teste falha.

---

## 6. Telas

Detalhes na seção 6 do brief. Resumo:

- **Hoje** (`#hoje`, aba padrão). Topo: data por extenso ("Domingo, 6 de dezembro", D-23); linha
  da fase no acento ("CORTE · SEMANA 3 DE 12"; na Preparação, "PREPARAÇÃO · CORTE COMEÇA EM
  4 JAN"); aviso de semana leve ("SEMANA LEVE · Recesso da UBCO: metade das séries, mesmas
  cargas"); navegação ‹ Hoje › por qualquer dia, com os passados editáveis e os futuros só
  de leitura (D-18). Fora de hoje, um rótulo diz onde se está ("Ontem", "Há 3 dias",
  "Amanhã · só leitura").
  - **Treino:** nome e foco (o Superior não tem foco, D-14); exercícios com o nome do Hevy à
    esquerda e séries × reps em mono à direita; aquecimento do dia (D-33); na Preparação, a
    nota de 3–4 treinos e 1 série a menos. As séries ficam como na 9.4: Preparação e semana
    leve só ganham a nota (D-16, D-34). Sem treino, "Descanso". Checkbox "Treino feito" só
    em dia de treino (D-17).
  - **Cardio:** `cardioOf(date)` + checkbox "Cardio feito", só terça, quinta e sábado (D-17).
  - **Comida:** metas da fase em números grandes (kcal e proteína; na Preparação, os textos
    da 9.1, D-15); o "Cardápio" da fase (9.1); as 4 refeições como checkboxes com o
    cabeçalho da 9.7 como resumo (D-31); o lanche mostra as opções, e o "+" à direita de
    café, almoço e jantar mostra os itens com as trocas (D-48). Na Manutenção, no Bulk e
    nas Festas, os blocos a somar (D-32). Domingo e quarta: "Dia de meal prep".
  - **Passos:** meta da fase + checkbox "Meta de passos batida".
  - **Peso:** input `inputmode="decimal"` que aceita vírgula, e salvar; mostra o valor do
    dia, a média dos últimos 7 dias (com qualquer número de pesagens e a contagem, D-19) e o
    peso do plano para a semana. Salvar de novo no mesmo dia troca o peso e mantém a
    cintura.
- **Semana** (`#semana`): segunda a domingo, com ‹ Hoje ›. Por dia: treino (ou descanso),
  cardio resumido, meal prep; hoje no acento; treinos e cardios feitos marcados. Contagem
  "Treinos 3/5 · Cardio 2/3": treinos feitos nos 5 dias de treino da 9.3 e cardios feitos nas
  3 sessões, com total 5 em toda fase (D-39); aviso de semana leve; no fim, o checklist de
  domingo (9.13) como lista fixa, sem marcação (D-3), numa dobra aberta só no domingo
  (D-48).
- **Dieta** (`#dieta`), na ordem de D-47: calorias e proteína da fase e o "Cardápio" dela; o
  cardápio da 9.7 com a troca da 9.9 embaixo de cada item que tem uma (`src/lib/diet.ts`) e o
  hambúrguer da 9.11 como dobra no fim do jantar; os blocos da 9.8, com a linha da fase atual
  marcada. Recolhidos: a tabela "Dieta e ritmo" da 9.1 com as 5 fases e a atual marcada
  (D-38), meus ingredientes, meal prep (aberto no domingo e na quarta), comer fora,
  suplementos, sono e regras práticas. O "(veja Meus ingredientes)" do almoço abre a dobra e
  leva até ela (D-36).
- **Treinos** (`#treinos`), na ordem de D-48: os 5 treinos, cada um uma dobra com o dia da
  9.3, o nome e o principal, o de hoje marcado; depois, recolhidos, progressão, cargas de
  partida, como fazer as séries, semanas leves com as datas (a atual marcada), cotovelos e
  lombar, semana apertada, a semana (dia → treino → principal), a tabela "Treino e cardio"
  da 9.1 com a fase atual marcada (D-35) e as partes da 9.6 (D-35), com os minutos de zona 2
  da fase atual e o período da corrida e a etapa do corre-anda atuais marcados.
- **Progresso** (`#progresso`):
  - Topo: média da semana atual (número grande, com a contagem de pesagens, D-19), peso do
    plano para a semana e a diferença, e a `suggestion()` (ok = good, adjust = accent,
    info = ink-2). Ordem da aba e o que entra da 9.12 e da 9.13: D-41.
  - Gráfico SVG com a largura real do container (ResizeObserver), ~240 px de altura, de
    1 dez 2026 a 31 dez 2027: faixas de Corte e Bulk com fundo `rule`, plano tracejado em
    ink-2, média semanal em accent (só semanas válidas, D-19), pesagens em accent-dim, linha
    vertical de hoje, rótulos de mês (a cada 2 meses abaixo de 520 px). Vazio: só o plano e
    "Registre seu primeiro peso". A média fica no meio da semana (D-42). A geometria sai de
    `lib/chart.ts`, pura e testada.
  - Registrar: data (padrão hoje, nunca depois), peso e cintura opcional (em branco mantém a
    do dia, D-43); últimas 14 pesagens com apagar (confirmação em dois toques), numa dobra.
  - Recolhidos (D-48): as últimas pesagens, o backup (§4) e as partes da 9.12 e da 9.13. A
    versão do app no rodapé.

---

## 7. PWA leve

- `public/manifest.webmanifest`: name "Plano 2027", `display: standalone`,
  `start_url: "./#hoje"`, `scope: "./"`, cores `#0c0c0f`, ícones 192 e 512 (um deles
  `maskable`). Mais `apple-touch-icon.png` (180) e `icon.svg`: uma linha no acento que desce e
  depois sobe, sobre o fundo. Os PNGs saem de `scripts/icons.mjs`, sem dependência; o 512
  é "any" e "maskable" ao mesmo tempo (D-44).
- `index.html`: `lang="pt-BR"`, `viewport-fit=cover`, `apple-mobile-web-app-capable` (com o
  `mobile-web-app-capable`, D-46),
  `apple-mobile-web-app-status-bar-style=black-translucent`, `theme-color`; caminhos com
  `%BASE_URL%`.
- Sem service worker na v1 (está no backlog do `PLAN.md`).
- Lighthouse mobile ≥ 90 nas 4 categorias, rodado com `npx` e sem entrar no `package.json`
  (D-45). O título da página diz a aba aberta (D-46).

---

## 8. Mapa dos arquivos

| Arquivo                        | O que é                                                                 |
| ------------------------------ | ----------------------------------------------------------------------- |
| `src/data/plan.ts`             | Conteúdo da seção 9, tipado                                             |
| `src/lib/dates.ts`             | Única porta para datas                                                  |
| `src/lib/plan.ts`              | Fase, semana da fase, deload, agenda, corre-anda, cardio, peso do plano |
| `src/lib/rules.ts`             | Médias semanais e sugestão de ajuste                                    |
| `src/lib/progress.ts`          | Resumo da semana, últimas pesagens, o que um backup contém              |
| `src/lib/chart.ts`             | Geometria do gráfico do Progresso                                       |
| `src/lib/diet.ts`              | Onde cada troca da 9.9 entra no cardápio; a linha da 9.8 de cada fase   |
| `src/lib/storage.ts`           | Única porta para o `localStorage`                                       |
| `src/lib/format.ts`            | Números em pt-BR (D-27); ler o peso digitado                            |
| `src/lib/day.ts`               | Textos montados: linha da fase, aquecimento, notas, blocos, datas       |
| `src/lib/week.ts`              | A contagem de treinos e cardios da aba Semana (D-39)                    |
| `src/lib/records.ts`           | Mudanças puras no `AppState` (marcar, registrar peso)                   |
| `src/lib/tabs.ts`              | As 5 abas e a leitura do hash                                           |
| `src/state/`                   | Context do estado (salva a cada mudança), aba atual e "hoje"            |
| `src/components/`              | Peças de interface (§3)                                                 |
| `src/screens/`                 | Uma pasta ou arquivo por aba                                            |
| `src/data/plan.test.ts`        | Fidelidade do `plan.ts` à seção 9 do brief (D-28)                       |
| `src/version.ts`               | `APP_VERSION`                                                           |
| `scripts/icons.mjs`            | Gera o `icon.svg` e os PNGs (D-44)                                      |
| `public/manifest.webmanifest`  | Manifesto do PWA                                                        |
| `.github/workflows/deploy.yml` | Build e deploy no GitHub Pages                                          |
| `CLAUDE_CODE_PROMPT.md`        | O brief original (histórico, não editar)                                |
