# Plano 2027: brief para o Claude Code

> **Leia este arquivo inteiro antes de rodar qualquer comando.** Ele é o brief original do projeto.
> A seção 9 é a fonte de verdade do conteúdo: transcreva números, textos e datas exatamente.
> Não invente, não arredonde e não "melhore" nada dela sem me perguntar.

---

## 0. Como trabalhar

1. **Uma fase por vez**, na ordem da seção 8. No fim de cada fase, rode
   `npm run typecheck && npm run lint && npm test && npm run build`, faça commit
   (conventional commits), me diga o que mudou e **pare até eu dizer "continua"**.
2. **Antes de qualquer código**, crie e me mostre:
   - `CLAUDE.md`: a spec durável, resumida deste brief (stack, regras, design, formato dos dados);
   - `PLAN.md`: as fases da seção 8 com checkboxes;
   - `DECISIONS.md`: vazio, no formato `D-1: pergunta · opções · escolha`.
   Espere meu ok. Este arquivo fica no repo como `CLAUDE_CODE_PROMPT.md` (histórico); em
   conflito, vale `DECISIONS.md` → `CLAUDE.md` → este brief.
3. **Se algo estiver ambíguo ou contraditório, pergunte.** Não escolha calado. Toda decisão
   vai pro `DECISIONS.md`.
4. **Contador de versão:** `src/version.ts` exporta `APP_VERSION` (`major.minor`, começa em
   `0.1`), mostrado no rodapé da aba Progresso. Todo deploy sobe o número no mesmo commit, e
   você me diz o número no relatório. `package.json` fica em `0.0.0`.
5. **Sem dependências novas** além das da seção 2, a menos que o motivo vá pro `DECISIONS.md`.
6. Para eu testar no iPhone durante o desenvolvimento: `npm run dev -- --host` e me passe o
   endereço da rede local. Se tiver Playwright disponível, tire prints em 393 × 852 de cada
   aba no fim das fases 2 a 4.

## 1. O que é

Um app web pessoal, mobile-first, que mostra meu plano de 2027 (dieta, musculação e cardio)
no formato "o que eu faço hoje". Uso no iPhone 15 Pro (393 × 852), na academia e entre as
aulas, adicionado à tela de início. Um usuário só (eu), sem login e sem backend: meus
registros ficam no aparelho.

**Critério de sucesso:** abrir o app e, em 3 segundos, saber o treino, o cardio e a comida do
dia; registrar o peso da manhã com 2 toques.

## 2. Stack (a mesma do meu `the-data-app-v3`)

| Item | Escolha |
| --- | --- |
| Build | Vite 8 + React 19 + TypeScript ~6, strict |
| Estilo | Tailwind CSS v4 via `@tailwindcss/vite`, tokens em `@theme` |
| Fontes | `@fontsource/ibm-plex-sans` (400/500/600) e `@fontsource/ibm-plex-mono` (400/500) |
| Testes | Vitest, ambiente `node` para a lógica |
| Lint e formato | oxlint + Prettier |
| Navegação | 5 abas por hash (`#hoje`, `#semana`, `#dieta`, `#treinos`, `#progresso`), sem biblioteca de rotas |
| Gráficos | SVG desenhado à mão, sem biblioteca |
| Estado | hooks + context, sem biblioteca de estado nem de componentes |
| Hospedagem | GitHub Pages via GitHub Actions; `base: '/plano-2027/'` no `vite.config.ts` |

- `tsconfig.app.json`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noImplicitOverride`, `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`,
  `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, `moduleResolution: "bundler"`,
  `target: "es2023"`, `types: ["vite/client"]`.
- `.prettierrc.json`: `{ "semi": false, "singleQuote": true, "printWidth": 88, "trailingComma": "all" }`.
- `.oxlintrc.json`: plugins `react`, `typescript`, `oxc`; `react/rules-of-hooks: "error"`;
  `react/only-export-components: ["warn", { "allowConstantExport": true }]`.
- Scripts: `dev`, `build` (`tsc -b && vite build`), `preview`, `typecheck` (`tsc -b`),
  `lint` (`oxlint`), `test` (`vitest run`), `format`.
- `.github/workflows/deploy.yml`: push na `main` + `workflow_dispatch`; `concurrency: pages`
  sem cancelar; permissões `contents: read`, `pages: write`, `id-token: write`. Job `build`:
  `actions/checkout@v4`, `actions/setup-node@v4` (Node 22, cache npm), `npm ci`, typecheck,
  lint, test, build, `actions/upload-pages-artifact@v3` com `dist`. Job `deploy`: `needs:
  build`, environment `github-pages`, `actions/deploy-pages@v4`.
- Código (nomes, comentários) em inglês; **todo texto da interface em português do Brasil**.

## 3. Design

Escuro sempre, sem modo claro, na mesma linha do `the-data-app-v3`: fundo quase preto, um
acento saturado, sem cards, separação só por linhas finas.

```css
@theme {
  --color-ground: #0c0c0f;     /* único fundo; não existe camada de card */
  --color-rule: #1e1e24;       /* linhas finas, grade dos gráficos */
  --color-ink-3: #4a4a55;      /* eixos e desabilitado, nunca texto */
  --color-ink-2: #7a7a85;      /* rótulos, metadados */
  --color-ink-1: #b6b6c0;      /* texto corrido */
  --color-ink-0: #f4f4f6;      /* títulos e números grandes */
  --color-accent: #ff5b2e;     /* o único acento: fase atual, aba ativa, média semanal */
  --color-accent-dim: #8c2e17;
  --color-good: #15af53;       /* só o status "Manter" */
}
```

- Rótulos em mono, 11 px, maiúsculas, espaçamento 0,14em, cor ink-2. Números em mono com
  algarismos tabulares, grandes, ink-0. Texto corrido em Plex Sans 16 px, ink-1.
- Raio máximo de 4 px. Sem sombras, gradientes, vidro fosco, emoji ou ícones decorativos.
- Alvos de toque com pelo menos 44 px; inputs com 16 px (senão o iPhone dá zoom); foco
  visível com o acento.
- Barra de abas fixa embaixo, 5 abas só com texto, com `env(safe-area-inset-bottom)`; o topo
  respeita `env(safe-area-inset-top)` (status bar translúcida).
- Funciona de 360 px ao desktop (coluna central de até ~560 px). Nada de rolagem lateral.
- Com `prefers-reduced-motion`, nenhuma animação.

## 4. Dados e persistência

- Tudo que eu registro fica no `localStorage`, acessado **só** por `src/lib/storage.ts`, na
  chave `plano-2027:v1`, sempre dentro de try/catch. Se a gravação falhar, a interface avisa
  "não está salvando neste aparelho".
- Formato:

  ```ts
  type ISODate = string // 'AAAA-MM-DD', data local
  interface WeighIn { date: ISODate; kg: number; waistCm?: number; savedAt: string }
  interface DayLog {
    workout?: boolean
    cardio?: boolean
    steps?: boolean
    meals?: { breakfast?: boolean; lunch?: boolean; snack?: boolean; dinner?: boolean }
  }
  interface AppState { version: 1; weighIns: Record<ISODate, WeighIn>; days: Record<ISODate, DayLog> }
  ```

- Valide tudo que vem do storage ou de uma importação (data válida, peso entre 30 e 250 kg,
  booleanos). Mudou o formato: nova versão + migração. Nunca apague dados antigos.
- **Backup** na aba Progresso: copiar o JSON, baixar `plano-2027-backup-AAAA-MM-DD.json` e
  importar (colar ou escolher arquivo), com confirmação em dois toques antes de substituir.
- Chame `navigator.storage.persist()` no primeiro registro, se existir.
- Na aba Progresso, uma linha curta: no iPhone, o app da tela de início guarda dados separado
  do Safari; use sempre o ícone e faça backup toda semana.

## 5. Datas e regras (lógica pura, toda testada)

- Datas são strings locais `AAAA-MM-DD`, tratadas só por `src/lib/dates.ts`.
  **Nunca use `toISOString()`**: às 17h em Kelowna (UTC−8) ela já devolve o dia seguinte.
  "Hoje" se recalcula quando o app volta ao primeiro plano (`visibilitychange`).
- `src/lib/plan.ts` (nomes sugeridos):
  - `phaseOf(date)`: fase da seção 9.1. Antes da primeira data é Preparação; depois da
    última, Festas.
  - `weekInPhase(date)`: `{ n, total }`, contando do início da fase (semana 1 = 7 primeiros dias).
  - `deloadOf(date)`: a semana leve da seção 9.2, ou `undefined`.
  - `scheduleOf(date)`: treino e tipo de cardio do dia da semana (seção 9.3).
  - `runWalkStep(date)`: só no Corte. `semana = floor((date − 2027-01-04) / 7)`,
    `etapa = min(floor(semana / 2), 5)`, texto da seção 9.6. Fora do Corte, `null`.
  - `cardioOf(date)`: título + detalhe conforme a seção 9.6 e a fase.
  - `planWeight(date)`: interpolação linear dos pontos da seção 9.12. Antes do primeiro,
    `null`; depois do último, o último valor.
- `src/lib/rules.ts`:
  - `weeklyAverages(weighIns)`: média por semana, de segunda a domingo. Uma semana só conta
    com 3 ou mais pesagens.
  - `suggestion(today, weighIns)` devolve `{ tone: 'ok' | 'adjust' | 'info', title, detail }`:
    - Nenhuma semana válida: info "Sem dados ainda".
    - Preparação: info "Calibrando: continue pesando todo dia; o corte começa em 4 jan".
    - Corte, nos 14 primeiros dias: info "Só observe" (o peso cai rápido por água e glicogênio).
    - Corte: `ritmo = (média da semana válida anterior − média da última) ÷ semanas entre elas`.
      Acima de 1,0 kg: adjust "+150 kcal". Abaixo de 0,25 kg em duas comparações seguidas:
      adjust "−150 kcal ou +2 mil passos". Abaixo de 0,25 só na última: info "Confirme na
      próxima semana". Senão: ok "Manter", dizendo se está dentro de 0,4–0,7 kg.
    - Manutenção e Festas: variação semanal acima de +0,5 kg: adjust "−150 kcal"; abaixo de
      −0,5 kg: adjust "+150 kcal"; senão ok "Manter".
    - Bulk: compara a última semana válida com a semana válida de pelo menos 28 dias antes.
      Ganho abaixo de 0,3 kg: adjust "+1 bloco (repita o B ou o C)"; acima de 1,0 kg: adjust
      "−1 bloco"; senão ok "Manter". Sem esse intervalo: info "Juntando dados".
- Números em pt-BR: vírgula decimal, peso com 1 casa.

**Testes obrigatórios (Vitest), no mínimo estes:**

| Chamada | Esperado |
| --- | --- |
| `phaseOf('2026-12-06')` | Preparação |
| `phaseOf('2027-01-04')`, `phaseOf('2027-03-28')` | Corte |
| `phaseOf('2027-03-29')`, `phaseOf('2027-04-25')` | Manutenção |
| `phaseOf('2027-04-26')`, `phaseOf('2027-12-12')` | Bulk limpo |
| `phaseOf('2027-12-13')` | Festas |
| `weekInPhase('2027-01-18')` | `{ n: 3, total: 12 }` |
| `deloadOf('2027-02-17')` | Recesso da UBCO |
| `deloadOf('2027-02-22')` | `undefined` |
| `scheduleOf('2027-01-05')` (terça) | Pull + Zona 2 |
| `runWalkStep('2027-01-07')` | etapa 1 |
| `runWalkStep('2027-03-27')` | etapa 6 |
| `runWalkStep('2027-04-01')` | `null` |
| `planWeight('2026-12-20')` | `null` |
| `planWeight('2027-01-04')` | 78 |
| `planWeight('2027-02-15')` | 75,4 |
| `planWeight('2027-03-29')` | 73 |
| `diffDays('2027-03-13', '2027-03-15')` (horário de verão em 14/03) | 2 |
| `weeklyAverages` com só 2 pesagens numa semana | a semana não conta |
| `suggestion('2027-02-05', …)`, médias 77,0 (sem. 18/01) → 76,8 (25/01) → 76,7 (01/02), 3 pesagens por semana | adjust "−150 kcal ou +2 mil passos" |
| `suggestion('2027-02-05', …)`, médias 77,0 (25/01) → 75,8 (01/02) | adjust "+150 kcal" |
| `suggestion('2027-02-05', …)`, médias 77,0 (25/01) → 76,5 (01/02) | ok "Manter" |

## 6. Telas

### Hoje (aba padrão)
- Topo: "Domingo, 6 de dezembro"; linha da fase no acento ("CORTE · SEMANA 3 DE 12"; na
  Preparação, "PREPARAÇÃO · CORTE COMEÇA EM 4 JAN"); aviso quando for semana leve
  ("SEMANA LEVE · Recesso da UBCO: metade das séries, mesmas cargas").
- Navegação de dia ‹ Hoje › para ver ontem e amanhã; o botão "Hoje" volta.
- **Treino:** nome e foco; exercícios com o nome do Hevy à esquerda e séries × reps em mono à
  direita; aquecimento do dia; na Preparação, a nota de 3–4 treinos e 1 série a menos. Dia
  sem treino mostra "Descanso". Checkbox "Treino feito".
- **Cardio:** `cardioOf(date)` + checkbox "Cardio feito".
- **Comida:** metas da fase em números grandes (kcal e proteína) e as 4 refeições do cardápio
  como checkboxes com o resumo de cada uma; o lanche mostra as opções. Na Manutenção, no Bulk
  e nas Festas, uma linha com os blocos a somar. Domingo e quarta mostram "Dia de meal prep".
- **Passos:** meta da fase + checkbox.
- **Peso:** input numérico (`inputmode="decimal"`, aceita vírgula) e salvar; mostra o valor do
  dia, a média dos últimos 7 dias e o peso do plano para a semana.

### Semana
- Semana de segunda a domingo, com ‹ › para navegar. Para cada dia: treino (ou descanso),
  cardio resumido, meal prep; hoje destacado no acento; treinos e cardios feitos marcados.
- Contagem: "Treinos 3/5 · Cardio 2/3". Aviso de semana leve, se houver.
- No fim, o checklist de domingo (seção 9.13).

### Dieta
- Metas da fase atual em destaque e a tabela das fases (Corte, Manutenção, Bulk) com a atual
  marcada.
- Cardápio, lanches, blocos, ingredientes, hambúrguer, trocas, meal prep e compra, comer fora,
  suplementos e sono, regras práticas (seções 9.7 a 9.11).

### Treinos
- A semana (dia → treino → principal), como fazer as séries, os 5 treinos, cargas de partida,
  progressão, semanas leves com as datas, proteção de cotovelos e lombar, semana apertada
  (seções 9.3 a 9.5).

### Progresso
- Topo: média da semana atual (número grande), peso do plano para a semana e a diferença, e a
  `suggestion()` (cor por tom: ok = good, adjust = accent, info = ink-2).
- **Gráfico SVG** com a largura real do container (ResizeObserver), ~240 px de altura, de
  1 dez 2026 a 31 dez 2027: faixas das fases (Corte e Bulk com fundo `rule`), linha tracejada do
  plano (ink-2), linha da média semanal (accent), pontos das pesagens (accent-dim), linha
  vertical de hoje, rótulos de mês (a cada 2 meses abaixo de 520 px). Vazio: só o plano e
  "Registre seu primeiro peso".
- Registrar: data (padrão hoje), peso e cintura opcional; lista das últimas 14 pesagens com
  apagar (confirmação em dois toques).
- Regras de ajuste, quando encerrar o corte, datas-chave, metas do ano, como medir (seções
  9.12 e 9.13), backup (seção 4) e a versão do app.

## 7. PWA leve

- `public/manifest.webmanifest`: name "Plano 2027", `display: standalone`,
  `start_url: "./#hoje"`, `scope: "./"`, cores `#0c0c0f`, ícones 192 e 512 (um deles
  `maskable`). Mais `apple-touch-icon.png` (180) e `icon.svg`: uma linha no acento que desce e
  depois sobe, sobre o fundo. Gere os PNGs com um script em `scripts/`.
- No `index.html`: `lang="pt-BR"`, `viewport-fit=cover`, `apple-mobile-web-app-capable`,
  `apple-mobile-web-app-status-bar-style=black-translucent`, `theme-color`. Use `%BASE_URL%`
  nos caminhos.
- Sem service worker na v1 (fica no backlog).

## 8. Fases

- [ ] **Fase 0: repo e esqueleto.** Me pergunte se `FelipeRuizM/plano-2027` deve ser
  **público** (GitHub Pages grátis; quem tiver o link vê o plano, com as metas de peso) ou
  **privado** (Pages exige GitHub Pro). Crie com `gh repo create`, faça o scaffold (seção 2),
  os docs (CLAUDE.md, PLAN.md, DECISIONS.md, README.md), o workflow, ative o Pages com origem
  "GitHub Actions" e publique uma tela "Plano 2027 · v0.1" para validar o base path.
- [ ] **Fase 1: conteúdo e lógica.** `src/data/plan.ts` com todo o conteúdo da seção 9,
  tipado e transcrito sem mudanças; `dates.ts`, `plan.ts`, `rules.ts`, `storage.ts`; os testes
  da seção 5.
- [ ] **Fase 2: casca e Hoje.** Tokens, fontes, barra de abas, navegação por hash, a tela Hoje
  completa, checkboxes e peso salvando. Conferir em 393 × 852.
- [ ] **Fase 3: Semana, Treinos e Dieta.**
- [ ] **Fase 4: Progresso.** Gráfico, sugestão, registro e backup.
- [ ] **Fase 5: acabamento.** PWA, ícones, acessibilidade (labels, foco, contraste),
  Lighthouse mobile ≥ 90 em todas as categorias, deploy da 1.0.
- **Backlog (não fazer agora):** service worker offline; importar o CSV do Hevy para mostrar a
  evolução dos básicos; sincronizar com o Firebase do `the-data-app-v3`; lembretes.

---

## 9. Conteúdo do plano (fonte de verdade)

### 9.1 Fases (datas inclusivas)

**Dieta e ritmo**

| Fase | Início | Fim | Calorias | Proteína | Gordura | Carboidrato | Ritmo esperado | Cardápio |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Preparação | — | 2027-01-03 | Como hoje, registrando tudo | Subir aos poucos até 180 g | — | — | Calibrar: pesar todo dia | Testar o cardápio do corte em alguns dias |
| Corte | 2027-01-04 | 2027-03-28 | 2.200 kcal | 180 g | 50–65 g | ~230 g | −0,4 a −0,7 kg por semana | Cardápio base |
| Manutenção | 2027-03-29 | 2027-04-25 | ~2.500 kcal | 170 g | ~70 g | ~300 g | Peso estável (±0,5 kg) | Base + bloco A |
| Bulk limpo | 2027-04-26 | 2027-12-12 | ~2.750 kcal (manutenção + 250) | 160 g ou mais | 70–85 g | ~350 g | +0,3 a +0,7 kg por mês | Base + blocos A, B e C (~2.800 kcal) |
| Festas | 2027-12-13 | 2027-12-31 | ~2.500 kcal | 170 g | ~70 g | ~300 g | Peso estável | Base + bloco A |

**Treino e cardio**

| Fase | Treino | Passos por dia | Zona 2 (terça) |
| --- | --- | --- | --- |
| Preparação | 3–4 treinos por semana com as rotinas novas, 1 série de trabalho a menos por exercício | 7 mil | 20 min |
| Corte | 5 treinos, plano completo | 8–10 mil | 30–40 min |
| Manutenção | 5 treinos | 8 mil | 30 min |
| Bulk limpo | 5 treinos | 8 mil | 30 min |
| Festas | 5 treinos | 8 mil | 30 min |

### 9.2 Semanas leves (deload)

Metade das séries, mesmas cargas (ou 10% a menos), 3–4 reps sobrando.

| De | Até | Motivo |
| --- | --- | --- |
| 2027-02-15 | 2027-02-21 | Recesso da UBCO |
| 2027-04-12 | 2027-04-18 | Primeira semana de provas |
| 2027-06-28 | 2027-07-04 | Depois de 9 semanas de bulk |
| 2027-09-06 | 2027-09-12 | Primeira semana de aulas (data aproximada) |
| 2027-11-08 | 2027-11-14 | Recesso de novembro (data aproximada) |
| 2027-12-13 | 2027-12-19 | Provas de dezembro (data aproximada) |

As aproximadas aparecem com "(data aproximada)" na interface; confirmar quando a UBCO publicar
o calendário 2027/28.

### 9.3 Semana padrão

| Dia | Treino | Cardio | Extra |
| --- | --- | --- | --- |
| Segunda | Push | leve | |
| Terça | Pull | zona 2 | |
| Quarta | Pernas | leve | meal prep |
| Quinta | Superior | corrida | |
| Sexta | Inferior | leve | |
| Sábado | descanso | sábado ao ar livre | |
| Domingo | descanso | livre | meal prep |

### 9.4 Treinos (nome igual ao do Hevy · séries de trabalho × reps)

Séries de aquecimento e feeder não entram na conta.

**Push** · peito, ombro, tríceps · principal: supino inclinado
1. Incline Bench Press (Barbell) · 2 × 6–10
2. Chest Press (Machine) · 2 × 8–12
3. Chest Fly (Machine) · 2 × 10–15
4. Lateral Raise (Cable) · 3 × 10–15
5. Triceps Rope Pushdown · 2 × 10–15
6. Single Arm Triceps Pushdown (Cable) · 2 × 10–15

**Pull** · costas, bíceps · principal: barra fixa
1. Pull Up · 3 × o máximo (meta: 6–10)
2. Lat Pulldown (Cable) · 2 × 8–12
3. Seated Cable Row - V Grip (Cable) · 2 × 8–12
4. Rear Delt Reverse Fly (Machine) · 2 × 12–15
5. Bicep Curl (Dumbbell) · 2 × 8–12
6. Hammer Curl (Cable) · 2 × 10–12

**Pernas** · quadríceps · principal: agachamento
1. Squat (Barbell) · 3 × 6–10
2. Leg Press Horizontal (Machine) · 2 × 10–15
3. Leg Extension (Machine) · 2 × 10–15
4. Seated Leg Curl (Machine) · 3 × 8–12
5. Calf Extension (Machine) · 3 × 10–15
6. Hip Adduction (Machine) · 2 × 12–15 (opcional)

**Superior** · principal: supino reto
1. Bench Press (Barbell) · 3 × 4–6
2. Seated Row (Machine) ou Iso-Lateral Row (Machine) · 3 × 6–10
3. Reverse Grip Lat Pulldown (Cable) · 2 × 8–12
4. Lateral Raise (Dumbbell) · 3 × 10–15
5. Seated Incline Curl (Dumbbell) · 2 × 8–12
6. Triceps Pushdown · 2 × 10–15

**Inferior** · posterior e glúteo · principal: stiff
1. Romanian Deadlift (Barbell) · 3 × 6–10
2. Hip Thrust (Barbell) · 2 × 8–12
3. Leg Press Horizontal (Machine), pés altos na plataforma · 2 × 10–12
4. Seated Leg Curl (Machine) · 2 × 10–15
5. Back Extension (Weighted Hyperextension) · 2 × 10–15
6. Calf Extension (Machine) · 3 × 12–20

Front raise e desenvolvimento ficaram de fora de propósito: os supinos já trabalham a frente
do ombro e isso poupa o cotovelo.

### 9.5 Execução, cargas e cuidados

**Como fazer as séries**
- **Aquecimento:** 5 min de esteira leve + 2–3 séries subindo a carga no principal (ex.: 50% × 8, 70% × 4, 85% × 2).
- **Feeder:** 1 série leve de 6–8 reps antes das séries de trabalho de cada exercício seguinte.
- **Trabalho:** até a falha ou 1 rep antes em máquinas, cabos e halteres.
- **Exceção:** supinos, agachamento e stiff param com 1–2 reps sobrando, pra poupar cotovelos e lombar.
- **Quarta e sexta:** antes do principal, 1–2 voltas do "big 3" do McGill: curl-up, prancha lateral (10 s cada lado) e bird dog.

**Cargas de partida (lb)**

| Exercício | Melhor série recente | Comece com |
| --- | --- | --- |
| Bench Press (Barbell) | 220 × 1, em 27 jul | 155–165 × 4–6 |
| Incline Bench Press (Barbell) | 115 × 9, em 24 nov | 105–115 × 6–10 |
| Squat (Barbell) | 145 × 8, em 10 nov | 135–145 × 6–10 |
| Romanian Deadlift (Barbell) | 132 × 10, em 20 jun | 95–115 × 8–10 |
| Pull Up | peso do corpo × 6, em 3 dez | o máximo com boa forma |
| Lat Pulldown (Cable) | 130 × 10, em 26 nov | 130 × 8–12 |
| Seated Cable Row - V Grip (Cable) | 160 × 10, em 19 nov | 160 × 8–12 |
| Chest Press (Machine) | 160 × 7, em 1 dez | 130–140 × 8–12 |

UBCO e YMCA têm máquinas diferentes: compare cargas de máquina só dentro da mesma academia.

**Progressão**
- **Dupla progressão:** bateu o topo da faixa em todas as séries de trabalho? Suba a carga no treino seguinte (+5 lb nos de tronco, +10 lb nos de perna) e volte pro começo da faixa.
- **Entrada gradual:** até 3 jan, 3–4 treinos por semana com as rotinas novas e 1 série de trabalho a menos por exercício. A partir de 4 jan, o plano completo.
- **No corte:** a meta é manter as cargas. Se a força cair mais de 10% por 2 semanas seguidas, o déficit está grande demais ou o sono está curto.

**Cotovelos e lombar**
- Supinos param antes da falha, com os cotovelos a uns 45° do tronco. Se o cotovelo doer num supino, troque na hora pelo Chest Press (Machine) e siga o treino.
- Stiff e agachamento nunca até a falha; trave o abdômen antes de cada rep. A hiperextensão de sexta fortalece a lombar.
- Dor que desce pra perna, formigamento ou dor que piora durante a série: pare o exercício.
- Leve o plano pro fisioterapeuta.

**Semana apertada**
- Só 3 dias? Faça Push, Pull e Pernas.
- Pouco tempo? Só os 3 primeiros exercícios de cada treino (~35 min). Treino curto vale mais que treino pulado.
- Nunca junte dois treinos no mesmo dia.

### 9.6 Cardio

Regra geral: nada de cardio entre aulas (fico suado). As sessões são terça, quinta e sábado,
de manhã cedo ou à noite, com banho em casa. Zona 2 = conversar em frases completas
(~120–140 bpm).

| Tipo (seção 9.3) | Texto |
| --- | --- |
| leve | Só 10 min de caminhada leve no fim do treino, se quiser. Nada que deixe suado antes da aula. |
| livre | Dia livre: só os passos. |
| zona 2 | Zona 2 · {minutos da fase}: caminhada inclinada na esteira (8–12%, 5–6 km/h) ou caminhada rápida na rua. De manhã cedo ou à noite, com banho em casa. |

**Quinta e sábado ("corrida"), por fase**

| Fase / período | Quinta | Sábado |
| --- | --- | --- |
| Preparação | Caminhada rápida, 20–30 min | Caminhada rápida, 20–30 min |
| Corte | Corre-anda, etapa da semana | Corre-anda, etapa da semana |
| Manutenção | 5 km leves | 5 km leves |
| Bulk, até 30 mai | 5 km leves | 5 km, meta de menos de 30 min até 30 mai |
| Bulk, 31 mai a 30 set | 5 km leves | Corrida longa, subindo ~10% por semana até 10 km (meta: 30 set) |
| Bulk, depois de 30 set | 5 km leves | Corrida longa, 8–10 km |
| Festas | Corrida leve, 5 km | Corrida leve, 5 km |

Quinta acrescenta "De manhã cedo ou à noite."; sábado, "Ao ar livre se der; esteira se tiver gelo."

**Corre-anda** (2 semanas por etapa a partir de 2027-01-04; devagar o bastante pra conseguir
falar; se a etapa estiver fácil, pode pular; se estiver pesada, repita a semana)
1. 8 × (1 min correndo + 1,5 min andando)
2. 6 × (2 min correndo + 1 min andando)
3. 5 × (3 min correndo + 1 min andando)
4. 3 × (6 min correndo + 1 min andando)
5. 2 × (12 min correndo + 1 min andando)
6. 30–35 min sem parar (≈ 5 km)

- **Intervalos:** ficam pra depois dos primeiros 5 km; até lá, o corre-anda já faz esse papel.
- **Metas:** 5 km sem parar até 31 mar; 5 km em menos de 30 min até 30 mai; 10 km até 30 set.
  Com 10 km confortáveis no outono, a meia maratona fica a umas 12 semanas de treino.

**Frio e equipamento**
- No inverno, a esteira da academia resolve zona 2 e corre-anda; só fuja do horário entre aulas.
- Na rua, no frio: 3 camadas (uma que seca rápido, um fleece e um corta-vento), gorro e luvas. Com gelo na calçada, vá pra esteira.
- De abril em diante, a corrida vai pra rua: o Mission Creek Greenway é plano e bom pra isso.
- Se o vestiário da academia tiver chuveiro, um banho rápido também libera cardio entre aulas.

**Cuidados**
- Aumente o volume de corrida aos poucos, cerca de 10% por semana, pra evitar canelite.
- Pare na hora e procure atendimento se sentir dor ou aperto no peito, tontura ou falta de ar fora do normal.

### 9.7 Cardápio do corte (~2.150 kcal · ~195 g de proteína com o whey)

Três refeições grandes + um lanche. Só almoço e jantar são cozinhados, e saem prontos do
meal prep.

**Café da manhã** · 5 min, sem fogão · ~510 kcal · 45 g de proteína
- 2 fatias de pão integral
- 100 g de peito de peru fatiado
- 175 g de iogurte grego natural 0%
- 1 banana ou outra fruta
- 1 colher de chá de margarina light (opcional)

**Almoço** · o pratão · ~860 kcal · 60 g
- 200 g de arroz cozido
- 150 g de feijão (1 concha cheia)
- 200 g de carne moída extra magra (peso cru), ou 150 g da lean, ou 130 g da medium (seção 9.10)
- 200 g de brócolis (congelado serve)
- 1 colher de chá de óleo no preparo

**Lanche** · escolha 1
- Whey isolado (30 g) com água · ~120 kcal · 25 g
- 175 g de iogurte grego 0% + 30 g de granola · ~235 kcal · 21 g
- Chia overnight: 15 g de chia + 250 ml de leite desnatado + meia dose de whey · ~225 kcal · 23 g
- Dia corrido: barrinha Grenade · ~220 kcal · 20 g

Com qualquer opção além do whey, o dia fica em ~2.250–2.270 kcal, ainda dentro da meta.

**Jantar** · air fryer · ~665 kcal · 65 g
- 250 g de peito de frango em cubos (peso cru), com sal, alho, páprica e limão: 200 °C por 12–15 min, virando na metade
- 300 g de batata em cubos (crua) + 1 colher de chá de azeite: 200 °C por ~20 min. Ou 150 g da batata McCain: mesmas ~260 kcal, mas metade da comida no prato
- 150 g de legumes congelados ou salada
- 1 colher de sopa de ketchup

### 9.8 Blocos de calorias (somar ou tirar, em vez de refazer o cardápio)

| Bloco | O que é | kcal |
| --- | --- | --- |
| A · Shake turbinado | whey + 300 ml de leite 1% + 1 banana + 40 g de aveia | +385 |
| B · Mais arroz | +100 g de arroz cozido no almoço | +130 |
| C · Ovos | +2 ovos mexidos no café | +145 |

- **Corte:** cardápio base. Pra descer, tire metade do arroz (−130) ou troque a batata por mais legume (−150).
- **Manutenção e Festas:** base + A (~2.540 kcal), ajustando até o peso estabilizar.
- **Bulk:** base + A + B + C (~2.800 kcal). Repita o B ou o C quando o peso parar de subir por 4 semanas.

### 9.9 Trocas pra não enjoar

| No lugar de | Pode usar |
| --- | --- |
| 250 g de frango (cru) | 250 g de lombo suíno · 300 g de camarão · 2 latas de atum em água · 180 g de frango assado sem pele |
| 200 g de carne moída (crua) | 200 g de alcatra (sirloin) · 200 g de peru moído magro · 250 g de frango |
| 200 g de arroz (cozido) | 330 g de batata crua · 180 g de macarrão cozido · 70 g de aveia · 1 tortilla grande |
| Brócolis | qualquer legume congelado, vagem, salada pronta, pepino e tomate |
| Molhos | mostarda, molho de pimenta, shoyu, salsa, iogurte grego com alho e limão; ketchup até 1 colher de sopa |

### 9.10 Meus ingredientes

| Ingrediente | Como usar |
| --- | --- |
| Carne moída halal da Costco | Veja no rótulo se é lean (até 17% de gordura) ou medium (até 23%). Lean: 150 g crua no lugar dos 200 g da extra magra. Medium: 130 g, escorrendo a gordura da panela; na próxima compra, prefira a lean. |
| Feijão Heinz em molho de tomate | Serve. O molho leva açúcar e sal, então escorra e passe na água. Feijão preto ou carioca em lata, só com água e sal, é um pouco melhor. |
| Batata McCain em cubos | Vem com óleo (7 g de gordura a cada 85 g): 150 g têm as calorias de 300 g de batata crua com 1 colher de chá de azeite. A fresca enche o dobro do prato. |
| Chia | ~5 kcal por grama: 15 g por lanche, em vez de 2 porções. |
| Granola | ~4,5 kcal por grama: até 30 g, pesada. |
| Frutas | Até 2 extras por dia no corte, registradas no app: maçã ~95 kcal, banana ~105 kcal. A maçã mata mais fome por caloria. |

### 9.11 Hambúrguer, meal prep, comer fora, suplementos, sono e regras

**Hambúrguer caseiro** · cabe 2–3x por semana, no lugar do jantar de frango
- 150 g de carne lean crua por hambúrguer, com sal, pimenta e alho. Molde no meal prep e congele separados por papel-manteiga.
- Air fryer a 200 °C por 10–12 min, virando na metade, até 71 °C por dentro.
- Pão integral, 1 fatia de queijo light, alface, tomate, cebola, mostarda e 1 colher de ketchup.
- Com 200 g de batata na air fryer e salada: ~750 kcal e ~40 g de proteína. Nesses dias, use o whey no lanche pra fechar a proteína.

**Meal prep** · domingo e quarta, ~1 hora cada. Cada rodada rende 4 almoços e 4 jantares.
Monte as marmitas pesando na balança; comida pronta dura 3–4 dias na geladeira, o resto vai pro
congelador.
- **Arroz:** 1½ xícara crua (≈ 4 porções de 200 g).
- **Feijão:** 2 latas de 540 ml escorridas e refogadas com alho e cebola, ou uma panela de pressão cheia, congelando o excesso.
- **Carne:** 800 g de carne moída extra magra (ou 600 g da lean) refogada com cebola, alho e tomate.
- **Frango:** 1 kg de peito em cubos, temperado, na air fryer em 2–3 levas (ou forno a 220 °C por 20–25 min).
- **Legumes:** sacos de congelados, direto no micro-ondas na hora (4–5 min).
- **Batata:** corte na hora e leve à air fryer enquanto o frango esquenta.
- **Plano B** pra dia sem marmita: frango assado de mercado sem pele + arroz de micro-ondas + legumes congelados.
- **Compra base da semana:** ~1,8 kg de peito de frango, ~1,4 kg de carne moída extra magra, 700 g de peito de peru, 2 potes de 750 g de iogurte grego 0%, whey isolado, arroz, 4 latas de feijão, saco de batatas, pão integral, bananas, brócolis e legumes congelados, alho, cebola, páprica, limão.

**Comer fora e fim de semana**
- 1 refeição livre por semana no corte e 2 no bulk: uma refeição, não o dia inteiro.
- Doce que aparecer entra na conta do dia, sem culpa e sem compensar no dia seguinte.

**Suplementos**

| Suplemento | Como usar |
| --- | --- |
| Creatina monohidratada | 3–5 g todo dia, inclusive no descanso, em qualquer horário. Ela segura água no músculo e mexe na bioimpedância: não pare antes das medições. |
| Whey isolado | 1–2 doses por dia, quando a comida não fechar a proteína. |
| Multivitamínico | Continue. Confira a vitamina D no rótulo: de outubro a março o sol do Canadá quase não produz vitamina D na pele; pergunte ao médico ou farmacêutico se precisa de mais. |
| Cafeína (opcional) | 1 café antes do treino, longe das 8 horas antes de dormir. |

BCAA, termogênico e pré-treino caro não fazem falta.

**Sono**
- 7–9 horas, com horário parecido todo dia.
- No corte, dormir pouco aumenta a fome e faz perder mais músculo junto com a gordura.

**Regras práticas**
1. Uma porção grande de proteína em toda refeição.
2. Prato grande com pouca caloria por garfada: legume, arroz e batata no lugar de empanado e frito.
3. Cozinhar só 2x por semana; nos outros dias é só montar a marmita.
4. Um dia ruim não muda nada; quem manda é a média da semana.
5. Óleo, margarina, molhos e bebidas com açúcar entram na conta: meça.

### 9.12 Peso, regras de ajuste e metas

**Peso do plano** (média semanal, kg; interpolar entre os pontos)

| Data | kg | | Data | kg |
| --- | --- | --- | --- | --- |
| 2027-01-04 | 78 | | 2027-07-05 | 74,8 |
| 2027-01-18 | 77 | | 2027-08-02 | 75,2 |
| 2027-02-01 | 76,2 | | 2027-09-06 | 75,8 |
| 2027-03-01 | 74,6 | | 2027-10-04 | 76,3 |
| 2027-03-29 | 73 | | 2027-11-01 | 76,8 |
| 2027-04-26 | 73,6 | | 2027-12-13 | 77,5 |
| 2027-05-31 | 74,2 | | 2027-12-31 | 77,5 |

Os números partem da minha estimativa de ~78 kg em dezembro de 2026 (em agosto, a
bioimpedância deu 83,1 kg). O ponto de partida real é a média da primeira semana de janeiro.

**Regras de ajuste** (a cada 2 semanas, comparando médias semanais; nas 2 primeiras semanas do
corte o peso cai mais rápido por água e glicogênio, então não reaja a elas)

| Situação | O que fazer |
| --- | --- |
| Corte: perdendo 0,4–0,7 kg por semana | Manter |
| Corte: menos de 0,25 kg por semana, 2 semanas seguidas | −150 kcal (meio arroz a menos) ou +2 mil passos |
| Corte: mais de 1 kg por semana, depois das 2 primeiras | +150 kcal |
| Corte: fome forte, sono ruim e força caindo | 1 semana em manutenção |
| Bulk: ganhando 0,3–0,7 kg por mês | Manter |
| Bulk: menos de 0,3 kg em 4 semanas | +1 bloco de calorias |
| Bulk: mais de 1 kg em 4 semanas | −1 bloco de calorias |

**Quando encerrar o corte:** em 28 de março, ou antes se a média chegar a ~73 kg (~15% na
balança) com a cintura parada. Se em março ainda estiver longe, faça as 4 semanas de
manutenção mesmo assim e decida depois: mais 4–6 semanas de corte ou bulk.

**Datas-chave**
- **4 jan:** começa o corte; medição completa (peso, gordura, cintura e fotos).
- **28 mar:** fim do corte e medição completa.
- **29 mar–25 abr:** manutenção (cardápio + bloco A) no fim das aulas e nas provas (12–23 abr).
- **26 abr:** começa o bulk (cardápio + blocos A, B e C).
- **13 dez:** fim do bulk, medição completa e festas em manutenção.

**Metas de 2027**
- **Fim do corte (28 mar):** ~73 kg e ~15% de gordura, com as cargas do Hevy mantidas.
- **Fim do ano:** ~77–78 kg e ~16–17% de gordura, com recordes nos básicos.
- **Cardio:** 5 km sem parar até 31 mar e 10 km até 30 set, base pra meia maratona.
- **Dieta no corte:** 2.200 kcal e 180 g de proteína por dia.

### 9.13 Como medir e checklist de domingo

**Como medir**
- **Peso:** todo dia ao acordar, depois do banheiro e antes de comer ou beber. O peso diário oscila 0,5–1,5 kg com água, sal e carboidrato; por isso vale a média da semana.
- **Gordura na balança:** medida junto com o peso, mas compare só a média de um mês com a do outro.
- **Cintura:** fita métrica na altura do umbigo, a cada 2 semanas, de manhã e relaxado. Meta de saúde: abaixo de 90 cm (metade da altura).
- **Fotos:** a cada 4 semanas, mesma luz e mesmos ângulos (frente, lado, costas).
- **Comida:** pese na balança de cozinha e registre no Cronometer (grátis) ou no MacroFactor (pago). Salve as refeições fixas e o registro leva 1 minuto.
- **Força:** cargas e RPE dos básicos no Hevy; marque as séries até a falha como "failure".

**Checklist de domingo** (10 min)
- Média de peso da semana anotada
- Cintura medida (a cada 2 semanas)
- Treinos e cardios da semana conferidos no Hevy
- Média de passos
- Ajuste de calorias, se a tabela pedir
- Compras e meal prep feitos
