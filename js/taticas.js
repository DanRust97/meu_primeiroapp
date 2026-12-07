import { Chess } from '../vendor/chess.js';
import { Chessground } from '../vendor/chessground.js';
import { PUZZLES } from '../data/puzzles.js';
import { dados, salvar, formatarTempo, dataCurta } from './store.js';

const TOTAL = PUZZLES.length;

let cg = null;
let jogo = null;
let pz = null;        // posição atual
let ply = 0;          // índice do próximo lance em pz.moves
let errou = false;
let viuSolucao = false;
let resolvido = false;
let inicioPuzzle = null;
let seg = 0;
let ocupado = false;  // animação do adversário em andamento
let autoTimer = null;
let token = 0;       // invalida timeouts de posições anteriores
let montado = false;

const raiz = () => document.getElementById('tela-taticas');

function cicloAtual() {
  const c = dados().taticas.ciclos;
  const ult = c[c.length - 1];
  return ult && !ult.fim ? ult : null;
}

function novoCiclo() {
  const c = dados().taticas.ciclos;
  c.push({ n: c.length + 1, inicio: Date.now(), fim: null, idx: 0, resultados: {} });
  salvar();
}

function estatCiclo(c) {
  const r = Object.values(c.resultados);
  const ok = r.filter((x) => x.ok).length;
  const t = r.reduce((s, x) => s + x.seg, 0);
  return { feitos: r.length, ok, t, pct: r.length ? Math.round((ok / r.length) * 100) : 0 };
}

// ---------- Tabuleiro ----------
function cor(c) { return c === 'w' ? 'white' : 'black'; }

function destinos() {
  const m = new Map();
  for (const mv of jogo.moves({ verbose: true })) {
    if (!m.has(mv.from)) m.set(mv.from, []);
    m.get(mv.from).push(mv.to);
  }
  return m;
}

function sincronizar(ultimo) {
  const vez = cor(jogo.turn());
  const meuLado = cg.state.orientation;
  cg.set({
    fen: jogo.fen(),
    turnColor: vez,
    check: jogo.inCheck() ? vez : false,
    lastMove: ultimo,
    movable: {
      color: meuLado,
      dests: !resolvido && !ocupado && vez === meuLado ? destinos() : new Map(),
    },
  });
}

function jogarUci(uci) {
  const mv = jogo.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return mv;
}

function carregarPuzzle() {
  clearTimeout(autoTimer);
  const c = cicloAtual();
  pz = PUZZLES[c.idx];
  jogo = new Chess(pz.fen);
  ply = 0;
  errou = false;
  viuSolucao = false;
  resolvido = false;
  inicioPuzzle = null;
  seg = 0;
  ocupado = true;
  const meu = ++token;

  // O jogador fica com o lado que NÃO faz o primeiro lance.
  const meuLado = jogo.turn() === 'w' ? 'black' : 'white';
  const config = {
    fen: pz.fen,
    orientation: meuLado,
    turnColor: cor(jogo.turn()),
    coordinates: true,
    lastMove: undefined,
    check: false,
    highlight: { lastMove: true, check: true },
    animation: { enabled: true, duration: 250 },
    premovable: { enabled: false },
    draggable: { enabled: true, showGhost: true },
    drawable: { enabled: true },
    movable: { free: false, color: meuLado, showDests: true, dests: new Map(), events: { after: aoMoverUsuario } },
  };
  if (!cg) cg = Chessground(document.getElementById('tabuleiro'), config);
  else cg.set(config);

  atualizarPainel();
  mensagem(`Você joga de <b>${meuLado === 'white' ? 'brancas' : 'pretas'}</b>. Encontre o melhor lance.`, '');

  setTimeout(() => {
    if (meu !== token) return;
    const u = pz.moves[0];
    jogarUci(u);
    ply = 1;
    ocupado = false;
    sincronizar([u.slice(0, 2), u.slice(2, 4)]);
    inicioPuzzle = performance.now();
  }, 600);
}

function aoMoverUsuario(orig, dest) {
  if (resolvido || ocupado) return;
  const esperado = pz.moves[ply];
  const peca = jogo.get(orig);
  let promo;
  if (peca && peca.type === 'p' && (dest[1] === '8' || dest[1] === '1')) {
    promo = esperado.slice(0, 4) === orig + dest && esperado[4] ? esperado[4] : 'q';
  }
  const uci = orig + dest + (promo || '');

  // Aceita o lance esperado ou qualquer lance que dê xeque-mate.
  const teste = new Chess(jogo.fen());
  const mv = teste.move({ from: orig, to: dest, promotion: promo });
  const certo = mv && (uci === esperado || teste.isCheckmate());

  if (!certo) {
    errou = true;
    mensagem('✖ Não é esse lance. Tente de novo ou veja a solução.', 'erro');
    sincronizar(undefined);
    atualizarBotoes();
    return;
  }

  jogarUci(uci);
  ply += 1;
  if (teste.isCheckmate() || ply >= pz.moves.length) {
    sincronizar([orig, dest]);
    concluir();
    return;
  }
  ocupado = true;
  sincronizar([orig, dest]);
  mensagem('✔ Boa! Continue…', 'ok');
  setTimeout(() => {
    const u = pz.moves[ply];
    jogarUci(u);
    ply += 1;
    ocupado = false;
    sincronizar([u.slice(0, 2), u.slice(2, 4)]);
  }, 450);
}

function verSolucao() {
  if (resolvido || ocupado || inicioPuzzle === null) return;
  viuSolucao = true;
  errou = true;
  ocupado = true;
  const passo = () => {
    if (ply >= pz.moves.length) { ocupado = false; concluir(); return; }
    const u = pz.moves[ply];
    jogarUci(u);
    ply += 1;
    sincronizar([u.slice(0, 2), u.slice(2, 4)]);
    setTimeout(passo, 700);
  };
  passo();
}

function concluir() {
  resolvido = true;
  seg = (performance.now() - inicioPuzzle) / 1000;
  const ok = !errou;
  const c = cicloAtual();
  c.resultados[pz.id] = { ok, seg: Math.round(seg * 10) / 10 };
  salvar();
  sincronizar(cg.state.lastMove);
  const tema = `<span class="etiqueta">${pz.tema}</span>`;
  if (ok) mensagem(`✔ Correto em ${formatarTempo(seg)}! ${tema}`, 'ok');
  else mensagem(`Marcado como erro. ${tema} Revise a posição e siga.`, 'erro');
  atualizarPainel();
  if (ok) autoTimer = setTimeout(proxima, 1100);
}

function proxima() {
  clearTimeout(autoTimer);
  const c = cicloAtual();
  if (!c || !resolvido) return;
  c.idx += 1;
  if (c.idx >= TOTAL) {
    c.fim = Date.now();
    salvar();
    render();
    return;
  }
  salvar();
  carregarPuzzle();
}

// ---------- Painel ----------
function mensagem(html, tipo) {
  const m = raiz().querySelector('#t-msg');
  if (m) { m.innerHTML = html; m.className = `msg ${tipo}`; }
}

function atualizarBotoes() {
  const r = raiz();
  const bs = r.querySelector('#t-sol');
  const bp = r.querySelector('#t-prox');
  if (bs) bs.disabled = resolvido;
  if (bp) bp.disabled = !resolvido;
}

function atualizarPainel() {
  const c = cicloAtual();
  if (!c) return;
  const e = estatCiclo(c);
  const r = raiz();
  r.querySelector('#t-pos').textContent = `${c.idx + 1} / ${TOTAL}`;
  r.querySelector('#t-ok').textContent = `${e.ok} de ${e.feitos}`;
  r.querySelector('#t-tempo-ciclo').textContent = formatarTempo(e.t);
  r.querySelector('#t-barra').style.width = `${(e.feitos / TOTAL) * 100}%`;
  atualizarBotoes();
}

export function tickTaticas() {
  const r = raiz();
  const el = r && r.querySelector('#t-relogio');
  if (!el || inicioPuzzle === null) return;
  el.textContent = formatarTempo(resolvido ? seg : (performance.now() - inicioPuzzle) / 1000);
}

function tabelaCiclos() {
  const ciclos = dados().taticas.ciclos;
  if (!ciclos.length) return '<p class="sutil">Nenhum ciclo ainda.</p>';
  return `<table class="tabela">
    <thead><tr><th>Ciclo</th><th>Início</th><th>Fim</th><th>Feitas</th><th>Acerto</th><th>Tempo total</th><th>Média</th></tr></thead>
    <tbody>${ciclos.map((c) => {
      const e = estatCiclo(c);
      return `<tr><td>${c.n}</td><td>${dataCurta(c.inicio)}</td><td>${c.fim ? dataCurta(c.fim) : 'em andamento'}</td>
        <td>${e.feitos}/${TOTAL}</td><td>${e.pct}%</td><td>${formatarTempo(e.t, true)}</td>
        <td>${e.feitos ? formatarTempo(e.t / e.feitos) : '—'}</td></tr>`;
    }).join('')}</tbody></table>`;
}

const EXPLICACAO = `
  <p>São <b>100 posições fixas</b> e fáceis (garfo, cravada, espeto, peça desprotegida, mate em 1 e mate em 2),
  sempre na mesma ordem. Você resolve todas = 1 ciclo. Depois repete o ciclo, cada vez mais rápido.
  O objetivo é <b>reconhecer os padrões na hora</b>, como numa partida.</p>
  <ul>
    <li>Conta como acerto só se o primeiro lance tentado for o certo.</li>
    <li>Em mates, qualquer lance que dê xeque-mate vale.</li>
    <li>O tema aparece depois de resolver, para não entregar a resposta.</li>
    <li>Seu lugar no ciclo fica salvo: pode parar no fim do bloco de 20 min e continuar na próxima sessão.</li>
  </ul>`;

// Chamado quando a aba Táticas fica visível.
export function mostrar() {
  if (!montado) { render(); return; }
  if (cg) cg.redrawAll();
}

export function render() {
  const r = raiz();
  if (!r) return;
  montado = true;
  const c = cicloAtual();
  const ciclos = dados().taticas.ciclos;

  if (!c) {
    cg = null;
    const ult = ciclos[ciclos.length - 1];
    const resumo = ult ? (() => {
      const e = estatCiclo(ult);
      return `<div class="destaque">Ciclo ${ult.n} concluído: <b>${e.pct}%</b> de acerto em <b>${formatarTempo(e.t, true)}</b>.</div>`;
    })() : '';
    r.innerHTML = `
      <div class="cartao estreito">
        <h2>Treino de táticas — Woodpecker</h2>
        ${resumo}
        ${EXPLICACAO}
        <button id="t-novo" class="primario">Começar ciclo ${ciclos.length + 1}</button>
      </div>
      <div class="cartao estreito"><h2>Seus ciclos</h2>${tabelaCiclos()}</div>`;
    r.querySelector('#t-novo').onclick = () => { novoCiclo(); render(); };
    return;
  }

  r.innerHTML = `
    <div class="grade-taticas">
      <div class="area-tabuleiro"><div id="tabuleiro" class="tabuleiro"></div></div>
      <div class="painel">
        <div class="cartao">
          <div class="painel-cab"><h2>Ciclo ${c.n}</h2><span class="relogio-peq" id="t-relogio">00:00</span></div>
          <div class="barra fina"><div class="barra-cheia" id="t-barra"></div></div>
          <dl class="numeros">
            <div><dt>Posição</dt><dd id="t-pos"></dd></div>
            <div><dt>Acertos</dt><dd id="t-ok"></dd></div>
            <div><dt>Tempo no ciclo</dt><dd id="t-tempo-ciclo"></dd></div>
          </dl>
          <div id="t-msg" class="msg"></div>
          <div class="botoes">
            <button id="t-sol">Ver solução</button>
            <button id="t-prox" class="primario">Próxima →</button>
          </div>
        </div>
        <details class="cartao"><summary>Como funciona</summary>${EXPLICACAO}</details>
        <details class="cartao"><summary>Seus ciclos</summary>${tabelaCiclos()}</details>
      </div>
    </div>`;
  cg = null;
  r.querySelector('#t-sol').onclick = verSolucao;
  r.querySelector('#t-prox').onclick = proxima;
  carregarPuzzle();
}

// Atalho: Enter / seta direita = próxima.
document.addEventListener('keydown', (ev) => {
  if (location.hash !== '#taticas') return;
  if ((ev.key === 'Enter' || ev.key === 'ArrowRight') && resolvido) proxima();
});
