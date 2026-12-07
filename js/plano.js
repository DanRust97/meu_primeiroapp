// Plano das 20 sessões, ligado às linhas de treino do 3D.
export const SESSOES = [
  ['Peça desprotegida, mate em 1', 'Abertura: Italiana', 'italiana'],
  ['Peça desprotegida, mate em 1', 'Final: mate com dama', 'mate-dama'],
  ['Garfo, mate em 1', 'Meio de jogo: garfo', 'garfo'],
  ['Garfo, mate em 1', 'Abertura: Siciliana Dragão', 'siciliana'],
  ['Garfo, peça desprotegida', 'Final: mate com torre', 'mate-torre'],
  ['Cravada, mate em 2', 'Abertura: Gambito da Dama', 'gdr'],
  ['Cravada, mate em 2', 'Meio de jogo: cravada', 'cravada'],
  ['Espeto, mate em 2', 'Aula: ataque duplo (Chess.com)', null],
  ['Espeto, cravada', 'Revisar as 3 aberturas', 'italiana'],
  ['Cravada, espeto, mate em 2', 'Final: rei e peão (oposição)', 'rei-peao'],
  ['Descoberto, ataque duplo', 'Aula: melhorar a pior peça', null],
  ['Descoberto, garfo', 'Abertura: onde saí do roteiro', 'siciliana'],
  ['Desvio, sobrecarga', 'Final: peão passado', 'rei-peao'],
  ['Desvio, sobrecarga', 'Aula: trocas', null],
  ['Todos os temas', 'Final: rei ativo', 'rei-peao'],
  ['Só os que errei', 'Italiana: linhas difíceis', 'italiana'],
  ['Só os que errei', 'Final: revisar os mates', 'mate-torre'],
  ['Erro mais comum', 'Aula à escolha', null],
  ['Erro mais comum', 'Revisar as 3 aberturas', 'gdr'],
  ['Todos os temas', 'Final: rei e peão', 'rei-peao'],
];

export const TIPOS_ERRO = [
  ['peca', 'Peça entregue', 'deixei uma peça sem proteção'],
  ['ameaca', 'Não vi a ameaça', 'ignorei o que o lance dele atacava'],
  ['tatica', 'Tática perdida', 'tinha garfo, cravada ou mate'],
  ['abertura', 'Abertura', 'saí do roteiro e fiquei pior'],
  ['final', 'Final', 'estava ganhando e não converti'],
];
