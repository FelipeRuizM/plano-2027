# PLAN.md: Plano 2027

As fases da seção 8 do brief, em ordem. A spec está no `CLAUDE.md`; as decisões, no
`DECISIONS.md`.

**Fim de cada fase:** `npm run typecheck && npm run lint && npm test && npm run build` →
subir o `APP_VERSION` se houver deploy → commit (conventional commits) → relatório com o que
mudou e a versão → **parar até o "continua"**.

**Status (2026-12-07):** v1.1 no ar em https://feliperuizm.github.io/plano-2027/. As fases
0 a 5 estão concluídas (as fases 4 e 5 vieram num pedido só, D-40); depois da 1.0, o app
virou "acesso rápido" (D-47, D-48). O que resta é o backlog.

---

- [x] **Antes de tudo:** `CLAUDE.md`, `PLAN.md` e `DECISIONS.md` aprovados

- [x] **Fase 0: repo e esqueleto** (v0.1)
  - [x] Perguntar se `FelipeRuizM/plano-2027` é público (Pages grátis) ou privado (Pages exige GitHub Pro): público (D-1)
  - [x] Criar o repo com `gh repo create`
  - [x] Scaffold da §2 do `CLAUDE.md`: Vite 8 + React 19 + TS ~6, Tailwind v4, fontes, Vitest, oxlint, Prettier, tsconfigs e scripts
  - [x] Docs no repo: `CLAUDE.md`, `PLAN.md`, `DECISIONS.md`, `README.md` e o brief como `CLAUDE_CODE_PROMPT.md`
  - [x] `.github/workflows/deploy.yml`
  - [x] Pages com origem "GitHub Actions"
  - [x] Publicar a tela "Plano 2027 · v0.1" e validar o base path

- [x] **Fase 1: conteúdo e lógica** (v0.2)
  - [x] `src/data/plan.ts`: todo o conteúdo da seção 9, tipado e transcrito sem mudanças
  - [x] Teste de fidelidade da seção 9 (D-28)
  - [x] `src/lib/dates.ts` e `src/lib/format.ts`
  - [x] `src/lib/plan.ts`
  - [x] `src/lib/rules.ts`
  - [x] `src/lib/storage.ts`
  - [x] Testes da seção 5 do brief (no mínimo)

- [x] **Fase 2: casca e Hoje** (v0.3)
  - [x] Tokens e fontes
  - [x] Barra de abas e navegação por hash
  - [x] Tela Hoje completa
  - [x] Checkboxes e peso salvando
  - [x] Conferir em 393 × 852 (prints de cada aba, com o Edge sem janela: o Playwright não está instalado)

- [x] **Fase 3: Semana, Treinos e Dieta** (v0.4)
  - [x] Respostas da Fase 1: em que aba ficam a 9.6 (cardio) e a tabela "Treino e cardio" da
        9.1 (Treinos, D-35); o que fazer com o "(seção 9.10)" do almoço (link para "Meus
        ingredientes", D-36)
  - [x] Semana
  - [x] Treinos
  - [x] Dieta
  - [x] Prints em 393 × 852 (Edge sem janela, como na Fase 2)

- [x] **Fase 4: Progresso** (v0.5)
  - [x] Topo: média da semana, peso do plano, diferença e sugestão
  - [x] Gráfico SVG
  - [x] Registro e lista das últimas 14 pesagens
  - [x] Backup: copiar, baixar e importar
  - [x] Prints em 393 × 852 (Edge sem janela, como nas fases 2 e 3)

- [x] **Fase 5: acabamento** (v1.0)
  - [x] PWA: manifest, tags `<meta>` do `index.html` (o `viewport-fit=cover` já entrou na Fase 2, com a barra de abas), `icon.svg` e PNGs gerados por `scripts/icons.mjs` (D-44)
  - [x] Acessibilidade: labels, foco, contraste, título por aba e anúncio das setas (D-46)
  - [x] Lighthouse mobile ≥ 90 em todas as categorias (D-45)
  - [x] Deploy da 1.0

- [x] **Depois da 1.0: acesso rápido** (v1.1)
  - [x] Dieta: cardápio com as trocas embaixo de cada item; o resto recolhido (D-47)
  - [x] Hoje, Semana, Treinos e Progresso: o do dia aberto, a referência recolhida (D-48)

---

## Backlog (não fazer agora)

- [ ] Service worker offline
- [ ] Importar o CSV do Hevy para mostrar a evolução dos básicos
- [ ] Sincronizar com o Firebase do `the-data-app-v3`
- [ ] Lembretes
