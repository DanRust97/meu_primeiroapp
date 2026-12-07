// Linhas de treino no tabuleiro 3D. "lado" = cor que VOCÊ joga. Lances em notação de casas (e2e4).
export const INICIAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const GRUPOS = ['Aberturas', 'Meio de jogo', 'Finais'];

export const LINHAS = [
  { id: 'italiana', grupo: 'Aberturas', nome: 'Italiana', lado: 'w', fen: INICIAL,
    lances: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'c2c3', 'g8f6', 'd2d3'],
    san: ['1.e4', 'e5', '2.Cf3', 'Cc6', '3.Bc4', 'Bc5', '4.c3', 'Cf6', '5.d3'],
    ideia: 'Bispo mirando o f7, roque rápido e depois preparar d4 com o peão de c3.',
    extra: 'Se ele jogar 3...Cf6 (Dois Cavalos): faça 4.d3, roque e desenvolva. Não precisa atacar cedo.' },
  { id: 'siciliana', grupo: 'Aberturas', nome: 'Siciliana Dragão', lado: 'b', fen: INICIAL,
    lances: ['e2e4', 'c7c5', 'g1f3', 'd7d6', 'd2d4', 'c5d4', 'f3d4', 'g8f6', 'b1c3', 'g7g6'],
    san: ['1.e4', 'c5', '2.Cf3', 'd6', '3.d4', 'cxd4', '4.Cxd4', 'Cf6', '5.Cc3', 'g6'],
    ideia: 'Bispo em g7 na diagonal longa, roque pequeno e pressão pela coluna c.',
    extra: '2.c3 → 2...Cf6 · 2.Bc4 → 2...e6 · 2.Cc3 → 2...Cc6, depois g6 e Bg7.' },
  { id: 'gdr', grupo: 'Aberturas', nome: 'Gambito da Dama Recusado', lado: 'b', fen: INICIAL,
    lances: ['d2d4', 'd7d5', 'c2c4', 'e7e6', 'b1c3', 'g8f6', 'c1g5', 'f8e7', 'e2e3', 'e8g8'],
    san: ['1.d4', 'd5', '2.c4', 'e6', '3.Cc3', 'Cf6', '4.Bg5', 'Be7', '5.e3', 'O-O'],
    ideia: 'Segurar o centro com d5 e e6, desenvolver e rocar. Não pegue o peão de c4.',
    extra: 'Se ele não jogar c4 (Sistema Londres): mesmas ideias, d5, e6, Cf6, Be7 e roque.' },
  { id: 'garfo', grupo: 'Meio de jogo', nome: 'Garfo de cavalo', lado: 'w', fen: 'r3k3/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1',
    lances: ['d5c7', 'e8d7', 'c7a8'], san: ['1.Cc7+', 'Rd7', '2.Cxa8'],
    ideia: 'O cavalo dá xeque e ataca a torre ao mesmo tempo. O rei tem que sair, e a torre cai.',
    extra: 'Antes de cada lance: o que ele ameaça? Minha peça fica desprotegida? Tenho xeque, captura ou ameaça?' },
  { id: 'cravada', grupo: 'Meio de jogo', nome: 'Cravada e ataque', lado: 'w', fen: '4k3/7p/2n5/8/3P4/8/8/4KB2 w - - 0 1',
    lances: ['f1b5', 'h7h6', 'd4d5', 'h6h5', 'd5c6'], san: ['1.Bb5', 'h6', '2.d5', 'h5', '3.dxc6+'],
    ideia: 'O bispo crava o cavalo no rei: ele não pode sair. Aí um peão ataca a peça cravada e ganha.',
    extra: 'Peça cravada não foge. Ataque ela de novo, de preferência com uma peça de menor valor.' },
  { id: 'mate-dama', grupo: 'Finais', nome: 'Mate com dama', lado: 'w', fen: '7k/8/6K1/8/8/8/8/1Q6 w - - 0 1',
    lances: ['b1b8'], san: ['1.Db8#'],
    ideia: 'O rei branco tira as casas de fuga e a dama fecha a última fileira.',
    extra: 'Cuidado com o afogamento: sempre deixe uma casa livre para o rei dele até o lance do mate.' },
  { id: 'mate-torre', grupo: 'Finais', nome: 'Mate com torre', lado: 'w', fen: '5k2/8/5K2/8/8/8/8/R7 w - - 0 1',
    lances: ['a1a8'], san: ['1.Ta8#'],
    ideia: 'Rei de frente para o rei dele (oposição) e a torre fecha a última fileira.',
    extra: 'Ordem dos finais: mate com dama, mate com torre, duas torres, rei e peão, peão passado.' },
  { id: 'rei-peao', grupo: 'Finais', nome: 'Rei e peão (oposição)', lado: 'w', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',
    lances: ['e6d6', 'e8d8', 'e5e6', 'd8e8', 'e6e7', 'e8f7', 'd6d7', 'f7f6', 'e7e8q'],
    san: ['1.Rd6', 'Rd8', '2.e6', 'Re8', '3.e7', 'Rf7', '4.Rd7', 'Rf6', '5.e8=D'],
    ideia: 'Com o rei na frente do peão, na 6ª fileira, você ganha: o rei protege a coroação.',
    extra: 'Rei na frente do peão, não atrás. Quem tem a oposição decide o final.' },
];

export const linha = (id) => LINHAS.find((l) => l.id === id);
