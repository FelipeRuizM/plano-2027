# Plano 2027

App web pessoal que mostra o plano de 2027 (dieta, musculação e cardio) no formato "o que
eu faço hoje". Feito para o iPhone, adicionado à tela de início. Não tem login nem backend:
os registros ficam no aparelho.

No ar: https://feliperuizm.github.io/plano-2027/

## Rodar

```sh
npm install
npm run dev              # http://localhost:5173/plano-2027/
npm run dev -- --host    # para abrir no celular pela rede local
```

Antes de cada commit: `npm run typecheck && npm run lint && npm test && npm run build`.
Os ícones de `public/` saem de `npm run icons`.
Cada push na `main` publica no GitHub Pages.

## Documentos

- `CLAUDE.md`: a spec do projeto
- `PLAN.md`: as fases e o andamento
- `DECISIONS.md`: as decisões tomadas pelo caminho
- `CLAUDE_CODE_PROMPT.md`: o brief original
