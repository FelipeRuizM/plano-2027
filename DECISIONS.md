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

## 2026-12-06: Fase 1

D-22 a D-30 foram tomadas durante a Fase 1 e valem até o dono objetar.

D-22: `weekInPhase` depois de 31/12/2027, quando o plano acaba · continuar contando as
Festas / `null` · **`null`**, como na Preparação: não existe "semana 4 de 3".

D-23: Que nome de dia usar na data por extenso · "Segunda-feira, 7 de dezembro" / os nomes da
9.3 · **os nomes da 9.3** ("Segunda, 7 de dezembro"), na forma do exemplo do brief ("Domingo,
6 de dezembro").

D-24: Faixa válida da cintura (o brief só limita o peso) · sem limite / 40–200 cm ·
**40–200 cm**, na lógica do peso (30–250 kg): barra erro de digitação sem barrar medida real.

D-25: Como cumprir "nunca apague dados antigos" ao ler o storage e ao importar · descartar o
que não for válido / copiar antes · **copiar antes. Texto do storage que não pôde ser lido
inteiro vai para `plano-2027:v1:rescue:<data-hora>` antes de ser regravado; uma importação
copia os dados atuais para `plano-2027:v1:before-import:<data-hora>`. Se a cópia falhar, nada
é gravado e a interface avisa que não está salvando.** Um backup só é aceito inteiro: um item
inválido recusa o arquivo, com o motivo.

D-26: Como dividir as frases da `suggestion()` em `title` e `detail` · a frase inteira no
título / título até os dois-pontos ou o parêntese · **título até os dois-pontos ou o
parêntese; o resto vira o detalhe, com maiúscula e ponto final** ("Calibrando" + "Continue
pesando todo dia; o corte começa em 4 jan.").

D-27: Casas decimais e arredondamento · **peso com 1 casa, variação com 2 ("perdendo 0,50 kg
por semana"), sinal de menos "−" como no brief. Os ritmos são arredondados ao grama antes de
comparar com os limites**, para que um erro de ponto flutuante (0,2499999 no lugar de 0,25)
não mude a sugestão.

D-28: Como provar que a seção 9 foi "transcrita sem mudanças" · revisão a olho / teste ·
**teste: o `src/data/plan.test.ts` reconstrói a seção 9 a partir do `plan.ts`, bloco a bloco
e na ordem, e compara com o brief; outro teste confere que todo texto do `plan.ts` está no
brief.** Ficam de fora os cabeçalhos das tabelas (rótulos de coluna) e a frase "As aproximadas
aparecem com…", que é instrução para quem programa. "Quinta acrescenta…" é conferida pela
montagem dos dois textos. Uma diferença aprovada entra na lista de exceções do teste, citando
a decisão.

D-29: Em que fuso rodam os testes · o da máquina / `America/Vancouver` /
`America/Los_Angeles` · **`America/Los_Angeles`: UTC−8 no inverno e horário de verão em
14/03/2027, o que o brief supõe para Kelowna.** O tzdata 2026b (o do Node 24) põe
`America/Vancouver` em UTC−7 fixo desde 8 de março de 2026, então o fuso de Kelowna não testa
mais o horário de verão. O app não depende disso: usa a hora local do aparelho. Rodando a
suíte em UTC−7 fixo e em UTC+13 com horário de verão, só falham os testes que fixam um offset.

D-30: As 2 primeiras semanas do corte entram nas comparações da `suggestion()`? · sim, depois
do 14º dia (a §5 do brief ao pé da letra) / não (a 9.12: "não reaja a elas"; "+150 kcal" só
"depois das 2 primeiras") · **não: no corte, as comparações só usam semanas que começam a
partir de 18 jan.** Ao pé da letra, em 18 e 19/01 o app compararia a semana 1 com a 2, que é
perda de água, e poderia pedir "+150 kcal". O primeiro caso de teste do brief começa
justamente em 18/01. Até haver duas semanas válidas, a sugestão é "Juntando dados".

## 2026-12-06: Fase 2

D-31 a D-34 são leituras da seção 6 do brief feitas na tela Hoje e valem até o dono objetar.

D-31: O que é "o resumo de cada uma" das refeições na aba Hoje? · os itens da 9.7 / o
cabeçalho de cada refeição na 9.7 · **o cabeçalho** ("5 min, sem fogão · ~510 kcal · 45 g de
proteína"), para a comida do dia caber numa olhada; os itens ficam na aba Dieta. O lanche, cujo
cabeçalho é só "escolha 1", mostra as opções, como pede o brief.

D-32: O que é "uma linha com os blocos a somar" na Manutenção, no Bulk e nas Festas? · o texto
"Cardápio" da 9.1 / os blocos da 9.8 · **os dois. O "Cardápio" da fase (9.1) aparece em toda
fase, acima das refeições ("Cardápio base", "Base + bloco A", "Testar o cardápio do corte em
alguns dias"). Na Manutenção, no Bulk e nas Festas vêm também os blocos da fase, como na 9.8 (A;
A, B e C), cada um com o que é e as kcal.**

D-33: O que entra no "aquecimento do dia"? · só o "Aquecimento" da 9.5 / todos os itens de "Como
fazer as séries" · **o "Aquecimento" em todo dia de treino e o "Quarta e sexta" (o big 3 do
McGill) na quarta e na sexta.** Feeder, trabalho e exceção ficam na aba Treinos.

D-34: Que nota acompanha as séries na Preparação e na semana leve (D-16)? · **Preparação: o
texto "Treino" da fase na 9.1 ("3–4 treinos por semana com as rotinas novas, 1 série de
trabalho a menos por exercício"). Semana leve: a regra inteira da 9.2 ("Metade das séries,
mesmas cargas (ou 10% a menos), 3–4 reps sobrando."), além do aviso curto do topo, que segue o
exemplo da seção 6 do brief.**

## 2026-12-06: Fase 3

D-35 e D-36 foram propostas no relatório da Fase 2 e aceitas com o "continua". D-37 a D-39 são
leituras da seção 6 do brief feitas nas abas Semana, Treinos e Dieta e valem até o dono objetar.

D-35: Em que aba ficam a 9.6 (Cardio) e a tabela "Treino e cardio" da 9.1, que a seção 6 do
brief não põe em nenhuma? · Treinos / Dieta / só aos pedaços na aba Hoje · **Treinos: a tabela
no topo, com a fase atual marcada, e a 9.6 inteira numa seção "Cardio" no fim da aba, depois da
9.5.** Ali, o "{minutos da fase}" do texto da zona 2 sai com os minutos da fase atual, como no
`cardioOf` (D-20); a tabela do topo dá os minutos de cada fase.

D-36: O almoço da 9.7 diz "(seção 9.10)", mas o app não numera as seções · manter / trocar ·
**trocar só esse trecho por "(veja Meus ingredientes)", com link para a seção na aba Dieta.** O
teste de fidelidade (D-28) tem a exceção, citando esta decisão.

D-37: Em que ordem ficam as seções das abas Dieta e Treinos, se a lista da seção 6 do brief não
segue a ordem da seção 9? · a da seção 9 / a da seção 6 · **a da seção 6.** Dieta: cardápio
(com o lanche), blocos, ingredientes, hambúrguer, trocas, meal prep e compra, comer fora,
suplementos, sono e regras práticas. Treinos: a semana, como fazer as séries, os 5 treinos,
cargas de partida, progressão, semanas leves, cotovelos e lombar e semana apertada.

D-38: A tabela das fases da aba Dieta tem só Corte, Manutenção e Bulk, como diz a seção 6 do
brief, ou as 5 linhas da 9.1? · 3 / 5 · **as 5**, para que a fase atual esteja sempre marcada,
também na Preparação e nas Festas. No celular, cada fase vira um bloco com as colunas da 9.1
como rótulos.

D-39: Como contar "Treinos 3/5 · Cardio 2/3" na aba Semana? · **treinos feitos nos 5 dias de
treino da 9.3 e cardios feitos nas 3 sessões (terça, quinta e sábado, D-17). O total é 5 em
toda fase, inclusive na Preparação, que pede 3–4 treinos.** Marcações em outros dias, que só
chegam por importação, não contam.

## 2026-12-06: Fases 4 e 5

O dono pediu as fases 4 e 5 de uma vez ("you can continue and finish phase 4 and 5 all at
once"). D-41 a D-46 são leituras do brief feitas sem parar para perguntar e valem até o dono
objetar.

D-40: As fases 4 e 5 juntas mudam o "uma fase por vez, parar até o continua"? · parar entre
elas / seguir · **seguir sem parar, mas cada fase ainda tem seu commit, seu deploy e sua
versão (v0.5 e v1.0, D-4); um relatório só, no fim.**

D-41: O que da 9.12 e da 9.13 entra na aba Progresso, e em que ordem? · só os itens que a
seção 6 do brief cita / a 9.12 inteira · **a ordem da seção 6 do brief (como em D-37): esta
semana, gráfico, registrar, últimas pesagens; depois a 9.12 inteira, começando pelo "Peso do
plano" (os 14 pontos e a nota, que a seção 6 não cita), com "Quando encerrar o corte" junto
das regras de ajuste, como na 9.12; datas-chave, metas, "Como medir" e backup.** O checklist
de domingo fica só na Semana (D-3).

D-42: Onde o gráfico põe a média de uma semana, e como liga as semanas? · na segunda / no meio
da semana · **no meio da semana (o meio da quinta), porque a média é de segunda a domingo; a
linha liga só semanas válidas seguidas, e uma semana válida sozinha vira um ponto.** A
semana de 30 nov a 6 dez entra no gráfico, que começa em 1 dez. A faixa de kg vai de 0,5 kg
abaixo a 0,5 kg acima do que aparece, com uma linha por kg (por 2 kg acima de 8 kg de faixa).

D-43: Como registrar no Progresso? · **data só até hoje; peso obrigatório; cintura em branco
mantém a que o dia já tinha, como na aba Hoje; um dia que já tem pesagem tem o peso trocado,
e o formulário avisa antes.** A confirmação em dois toques (apagar e importar) expira em 5 s.
Sem área de transferência (http na rede local), "Copiar" mostra o JSON para copiar à mão.

D-44: Que ícones o manifesto lista, e como gerar os PNGs sem dependência nova? · um maskable
separado / o mesmo desenho · **192 e 512 como "any", e o mesmo 512 também como "maskable":
a linha fica dentro do círculo de 40% que um ícone maskable preserva, e o fundo vai até a
borda.** `scripts/icons.mjs` (`npm run icons`) escreve o `icon.svg` e desenha os PNGs com o
`zlib` do Node, a partir da mesma linha. Os arquivos gerados entram no repo.

D-45: Como rodar o Lighthouse sem dependência nova? · instalar como devDependency / rodar com
`npx` · **`npx -y lighthouse@13.7.0` na hora, fora do `package.json`, contra o `vite preview`
e contra o site no ar, no Edge sem janela (não há Chrome na máquina).** Mobile, as 4
categorias (a de PWA saiu do Lighthouse na versão 12).

D-46: O que mais entra em acessibilidade, além de labels, foco e contraste? · **o título da
página diz a aba aberta ("Semana · Plano 2027"); as setas ‹ › anunciam o dia ou a semana
para leitores de tela; o ‹ Hoje › é um grupo, não mais um `nav`.** No `index.html`, o
`mobile-web-app-capable` vai junto do `apple-mobile-web-app-capable`, que o Chrome dá como
obsoleto sozinho.

## 2026-12-07: acesso rápido (v1.1)

O dono pediu: "vamos dar uma limpada na tela de dieta. eu quero que o menu e suas
substituicoes sejam a principal informacao a ser mostrada. o app todo tem que sentir como se
fosse um acesso rapido as informacoes que eu necessito". As escolhas em negrito de D-47 e a
de aplicar em todas as abas são respostas dele; os detalhes de D-48 são leituras feitas sem
parar para perguntar e valem até o dono objetar. Nada do conteúdo da seção 9 mudou: só onde
cada parte aparece. D-47 e D-48 substituem a ordem de D-37 (Dieta e Treinos) e a de D-41
(Progresso).

D-47: Na aba Dieta, onde ficam as trocas da 9.9, e o que fazer com o resto da aba? · trocas
embaixo de cada item / num bloco logo após o cardápio; o resto aberto abaixo do cardápio /
recolhido · **trocas embaixo de cada item, e o resto recolhido, abrindo num toque.** Cada
linha da 9.9 vai sob o item da 9.7 que ela substitui (`src/lib/diet.ts`, testado): frango e
ketchup (Molhos) no jantar; carne moída, arroz e brócolis no almoço. A linha mostra o "Pode
usar" sem mudança, depois do rótulo "Troca"; a tabela "Trocas pra não enjoar" deixa de
existir à parte, porque todo o seu conteúdo está no cardápio. O hambúrguer da 9.11 ("no
lugar do jantar de frango") vira uma dobra no fim do jantar. Ordem da aba: metas da fase (só
calorias e proteína, mais o "Cardápio" da fase); o cardápio; os blocos da 9.8, abertos
porque mudam o cardápio conforme a fase, com a linha da fase atual no acento; e recolhidos
a tabela "Dieta e ritmo" (onde ficam gordura, carboidrato e ritmo), meus ingredientes, meal
prep, comer fora, suplementos, sono e regras práticas. O link "Meus ingredientes" do almoço
(D-36) abre a dobra antes de levar até ela.

D-48: Como levar o mesmo "acesso rápido" às outras abas? · só a Dieta agora / Dieta e Treinos
/ **todas as abas agora**. A regra: o que se usa no dia fica aberto no topo; a referência vai
para dobras (`Fold`, um `<details>` nativo, numa linha de pelo menos 44 px com "+" e "−"), e
uma dobra abre sozinha no dia em que é usada: meal prep no domingo e na quarta, o checklist
no domingo. Uma nota longa demais para a linha (corre-anda, regras de ajuste) aparece ao
abrir. Por aba:

- **Hoje:** igual, mas café, almoço e jantar ganham um "+" à direita, que mostra os itens e as
  trocas ali mesmo (o lanche já mostra as opções). Ali o "(veja Meus ingredientes)" fica sem
  link, porque a seção está em outra aba.
- **Semana:** igual; o checklist de domingo vira dobra, aberta no domingo.
- **Treinos:** os 5 treinos no topo, cada um uma dobra com o dia da 9.3, o nome e o
  principal; o de hoje marcado no acento ("Terça · hoje"), mas fechado, porque o Hoje já o
  mostra. Depois, recolhidos e nesta ordem, o que se usa na academia primeiro: progressão,
  cargas de partida, como fazer as séries, semanas leves, cotovelos e lombar, semana
  apertada, semana padrão, "Treino e cardio" e as partes da 9.6.
- **Progresso:** esta semana, o gráfico e o registro ficam abertos; recolhidos, as últimas
  pesagens, o backup (que é semanal, por isso antes da 9.12) e as partes da 9.12 e da 9.13.
