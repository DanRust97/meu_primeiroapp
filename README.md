# Xadrez em 20 horas

App web em português para treinar xadrez pelo método das 20 horas (Josh Kaufman), com um tabuleiro 3D realista no centro de tudo.

## O que o app tem

- **Início (capa)**: o tabuleiro 3D joga uma abertura curta até o xeque-mate e depois vira menu. Toque numa peça e ela faz um lance e leva você à seção: peão → Plano, cavalo → Táticas, bispo → Aberturas de brancas, dama → Defesas de pretas, torre → Finais, rei → Jogar. Abaixo fica o painel com a próxima sessão, as linhas dominadas, as táticas, o erro mais comum e o contador das 20 horas.
- **Treinar (3D)**:
  - *Assistir*: a linha passa lance a lance.
  - *Treinar*: você joga o seu lado tocando na peça e depois na casa. O adversário responde sozinho, tem dica e o app guarda quantas vezes você fez a linha sem erro.
  - *Jogar*: partida completa contra um computador iniciante.
  - Linhas: Italiana, Italiana contra os Dois Cavalos, Alapin contra a Siciliana, Siciliana Dragão, Gambito da Dama Recusado, contra o Sistema Londres, garfo, cravada, mate com dama, mate com torre e rei e peão.
- **Plano**: as 20 sessões num tabuleiro, cada uma ligada ao treino no 3D.
- **Táticas estilo Woodpecker**: 100 posições fixas e fáceis, repetidas em ciclos, com acerto e tempo.
- **Contador**: sessões de 1 hora com cronômetro por bloco (20 min táticas · 15 min tema · 20 min partida · 5 min revisão).
- **Evolução**: medições a cada 5 sessões, acerto por ciclo de táticas e linhas treinadas.
- **Diário de erros**: anote o primeiro erro de cada partida nos 5 tipos (peça entregue, não vi a ameaça, tática perdida, abertura, final).
- **Backup**: baixe e restaure todo o progresso. Os dados ficam salvos só no navegador.

## Como criar e publicar um app sozinho

1. **Criar o repositório**: github.com → botão "+" → "New repository". Nome sem espaços, marque "Public" e "Add a README" → "Create repository".
2. **Pedir o app no Claude Code (web)**: escolha o repositório e cole o pedido, por exemplo:
   > Crie um app web simples em português para [o que você quer]. Use bibliotecas prontas de qualidade. Use a skill visual-3d-profissional para o visual. Comece pela função principal. Rode e me mostre antes de seguir.
3. **Aprovar as mudanças**: no GitHub, aba "Pull requests" → abra o pedido → aba "Conversa" → "Mesclar pull request" → "Confirmar mesclagem".
4. **Colocar no ar (só na primeira vez)**: "Configurações" → "Pages" → Ramo "principal" (main), pasta "/ (raiz)" → "Salvar". Espere 1 a 2 minutos.
5. **Abrir e compartilhar**: na mesma tela "Pages", clique em "Visitar site" e copie o endereço.

Para mudar algo depois: peça no Claude Code no mesmo repositório e repita o passo 3. O site se atualiza sozinho.

## Como rodar no computador

Na pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois abra http://localhost:8000.

## Skills de design deste repositório

Em `.claude/skills`: `visual-3d-profissional`, `ui-ux-pro-max` e `impeccable`. O Claude Code usa essas skills quando você pede mudanças de visual (veja o `CLAUDE.md`).

## Créditos

- Regras: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2)
- Tabuleiro 2D das táticas: [chessground](https://github.com/lichess-org/chessground) (GPL-3.0)
- Tabuleiro 3D: [Three.js](https://threejs.org) (MIT)
- Posições de táticas: [banco de puzzles do Lichess](https://database.lichess.org/#puzzles) (CC0), com rating entre 590 e 880, todas conferidas com o chess.js
- Skills: [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) e [Impeccable](https://github.com/pbakaus/impeccable)
