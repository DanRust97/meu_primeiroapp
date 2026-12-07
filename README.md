# Xadrez em 20 horas

App web simples (em português) para treinar xadrez pelo método das 20 horas.

## O que já funciona

- **Contador das 20 horas**: sessões de 1 hora com cronômetro por bloco
  (20 min táticas · 15 min tema · 20 min partida · 5 min revisão), aviso sonoro ao fim de cada
  bloco, histórico de sessões e barra de progresso até 20 h.
- **Táticas estilo Woodpecker**: 100 posições fixas e fáceis (20 garfos, 15 cravadas, 15 espetos,
  20 peças desprotegidas, 15 mates em 1, 15 mates em 2), sempre na mesma ordem, repetidas em ciclos.
  Registra acerto e tempo de cada posição e de cada ciclo.

Em breve: temas, diário de erros e painel de evolução.

## Como rodar

Não precisa instalar nada. Na pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois abra http://localhost:8000. Os dados ficam salvos no navegador (localStorage).

## Créditos

- Regras: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2)
- Tabuleiro: [chessground](https://github.com/lichess-org/chessground) (GPL-3.0)
- Posições: [banco de puzzles do Lichess](https://database.lichess.org/#puzzles) (CC0),
  com rating entre 590 e 880 — todas conferidas com o chess.js.
