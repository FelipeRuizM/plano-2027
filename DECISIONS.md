# DECISIONS.md: Plano 2027

Registro cronológico de toda decisão que resolveu uma ambiguidade ou contradição do brief, ou
que acrescentou uma dependência. Uma entrada por decisão, no formato:

`D-n: pergunta · opções · escolha`

Só se acrescenta: nunca edite uma entrada antiga. Se uma decisão mudar, crie uma nova que a
substitua e diga qual. Em conflito, este arquivo vale mais que o `CLAUDE.md` e o brief.

---

## 2026-12-06: aprovação dos docs

D-1 a D-3 são respostas do dono. D-4 a D-20 foram propostas antes da Fase 0 e aceitas sem
objeção.

D-1: O repo `FelipeRuizM/plano-2027` é público ou privado? · público, com Pages grátis /
privado, que exige GitHub Pro e ainda assim deixa o site aberto na internet (só esconde o
código e o brief) · **público**.

D-2: A `suggestion()` pode comparar semanas de fases diferentes? · (a) literal, com qualquer
semana válida / (b) só semanas válidas que começam dentro da fase atual · **(b)**. Na virada
de fase, a água e o glicogênio fariam a comparação pedir o ajuste errado (ex.: "−150 kcal" na
1ª semana da manutenção).

D-3: O checklist de domingo (9.13) é marcável? · lista fixa (o formato da seção 4 do brief não
guarda marcações) / marcável (campo opcional novo no `DayLog`) · **lista fixa**.

D-4: Quando fazer push? · só nas fases 0 e 5 / no fim de cada fase · **commit direto na
`main` e push no fim de cada fase**, como no `the-data-app-v3`. Cada fase é um deploy e sobe o
`APP_VERSION`: 0.1 na Fase 0, mais 0.1 por fase, 1.0 na Fase 5.

D-5: E as dependências de que React com Vite precisa e que a seção 2 do brief não lista? ·
deixar de fora / incluir · **incluir `@vitejs/plugin-react` (JSX e Fast Refresh),
`@types/react`, `@types/react-dom` e `@types/node` (para o `vite.config.ts`)**, os mesmos do
`the-data-app-v3`. Sem ESLint: o lint é o oxlint.

D-6: Em que idioma ficam os docs (`CLAUDE.md`, `PLAN.md`, `DECISIONS.md`, `README.md`)? ·
inglês, como no `the-data-app-v3` / português, como o brief · **português**.

D-7: `runWalkStep`: a fórmula do brief dá um índice de 0 a 5, mas os testes esperam "etapa 1"
e "etapa 6" · devolver o índice / devolver o índice + 1 · **etapa = índice + 1**, de 1 a 6
como a lista da 9.6.

D-8: `weekInPhase` na Preparação, que não tem data de início, e nas Festas, que têm 19 dias ·
`null` ou contar de outra data; total arredondado para cima ou para baixo · **Preparação
devolve `null`; `total` = dias da fase ÷ 7, arredondado para cima (Festas = 3)**.

D-9: Que data usar no "peso do plano para a semana"? · a segunda-feira / o meio da semana / o
próprio dia · **`planWeight` da segunda-feira da semana**. Os pontos da 9.12 caem em segundas
(menos 31/12).

D-10: O que a `suggestion()` mostra quando ainda não dá para comparar (menos de duas semanas
válidas na fase)? · "Sem dados ainda" / "Juntando dados" · **info "Juntando dados"**, a frase
do Bulk. "Sem dados ainda" fica para quando não existe nenhuma semana válida.

D-11: No Bulk, e se a semana válida de referência estiver a mais de 28 dias (por falta de
pesagens)? · usar o ganho bruto / normalizar para 4 semanas · **normalizar: ganho × 28 ÷ dias
entre as duas semanas**.

D-12: Como gerar o `savedAt` sem usar `toISOString()`? · `toISOString()` mesmo (UTC) /
data-hora local com fuso / milissegundos · **data-hora local com fuso, ex.
`2026-12-06T07:12:03-08:00`, montada no `dates.ts`**.

D-13: Quem escreve o `detail` das sugestões, se o brief só dá os títulos? · deixar vazio /
montar no código · **o código monta com os números da comparação e a ação da 9.12 (ex.: "meio
arroz a menos"); o dono revisa os textos na Fase 4**.

D-14: O Superior é o único treino sem foco na 9.4 · inventar um foco / mostrar só o nome e o
principal · **só o nome e o principal**. O dono passa o texto se quiser um foco.

D-15: A Preparação não tem metas numéricas de kcal e proteína · deixar em branco / mostrar os
textos da 9.1 · **mostrar os textos da 9.1** ("Como hoje, registrando tudo", "Subir aos poucos
até 180 g") no lugar dos números grandes.

D-16: Recalcular as séries na Preparação (1 série a menos) e na semana leve (metade das
séries)? · recalcular / manter as da 9.4 com a nota · **manter as da 9.4 e mostrar a nota**
(metade de 3 séries não dá número inteiro).

D-17: Em que dias aparecem os checkboxes "Treino feito" e "Cardio feito"? · todo dia / só nos
dias com sessão · **treino só em dia de treino; cardio só terça, quinta e sábado**, as 3
sessões do "Cardio 2/3". Os dias de cardio "leve" e "livre" mostram só o texto.

D-18: Até onde vão as setas ‹ › da aba Hoje, e dá para marcar outros dias? · só ontem e
amanhã / sem limite · **sem limite; dias passados podem ser marcados, os futuros são só de
leitura**.

D-19: Mostrar médias com menos de 3 pesagens? · esconder / mostrar com a contagem · **mostrar
com a contagem** (7 dias na aba Hoje, semana atual na aba Progresso). As regras e a linha do
gráfico só usam semanas válidas.

D-20: Título e detalhe do `cardioOf` · título livre / o tipo da sessão · **título = tipo da
sessão ("Zona 2 · 30–40 min", "Corre-anda · etapa 2"); detalhe = o texto da 9.6 sem
mudança**.

## 2026-12-06: Fase 0

D-21: Que versões instalar, se o TypeScript 7 e o Vitest 5 já saíram? · as mais novas / as do
brief e do `the-data-app-v3` · **TypeScript `~6.0.3` (o brief pede ~6) e Vitest 4**, a mesma
major do `the-data-app-v3`. O resto na última versão da mesma major: Vite 8.4, React 19.3,
Tailwind 4.3, oxlint 1.96, Prettier 3.10.
