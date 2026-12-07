# Instruções para o Claude — meu_primeiroapp

- Responda sempre em português. Daniel é leigo em tecnologia: explique passo a passo.
- App estático publicado no GitHub Pages a partir do ramo `main` (abre direto pelo `index.html`).
- Para mudanças de visual, use as skills deste repositório:
  - `visual-3d-profissional` (regras de design e 3D com Three.js; o visual nunca muda o funcionamento)
  - `ui-ux-pro-max` (busca estilos, paletas e fontes: `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<consulta>" --design-system`)
  - `impeccable` (acabamento: polish, layout, typeset, critique). O lançador binário dela não foi instalado; siga o caminho "Launcher unavailable" do SKILL.md e leia as referências direto.
- Estrutura: `index.html` + `js/main.js` (rotas por #). Telas: Início (capa + painel), Treinar (tabuleiro 3D: assistir, treinar a linha, jogar contra o computador), Plano (20 sessões), Táticas (chessground), Contador, Evolução, Diário, Backup.
- 3D em `js/tabuleiro3d.js` (Three.js r128 pelo cdnjs). Linhas de treino em `js/linhas.js` (validar com chess.js antes de salvar). Plano em `js/plano.js`. Progresso em `js/store.js` (localStorage).
- `plano.html` só redireciona para `index.html#treinar`.
