// Treinar no tabuleiro 3D: Assistir a linha, Treinar (você joga o seu lado) ou Jogar contra o computador.
import { Chess } from '../vendor/chess.js';
import { criar } from './tabuleiro3d.js';
import { LINHAS, GRUPOS, INICIAL, linha } from './linhas.js';
import { dados, salvar } from './store.js';

const raiz = () => document.getElementById('tela-treinar');
let tb = null, montado = false;
let modo = 'treinar', atual = LINHAS[0], jogo = null, ply = 0, sel = null, erros = 0, timer = null, ladoJogo = 'w';
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function abrir(id, modoNovo) {
  if (id && linha(id)) atual = linha(id);
  if (modoNovo) modo = modoNovo;
  location.hash = '#treinar';
  if (montado) iniciar();
}

export function mostrar() {
  if (!montado) render();
  else if (tb) tb.redimensionar();
}

function render() {
  const r = raiz(); if (!r) return; montado = true;
  r.innerHTML = `
  <div class="treino">
    <div class="fig3d" id="fig-treino"><span class="dica-girar">Arraste para girar · toque numa peça e depois na casa</span></div>
    <div class="painel-treino">
      <div class="modos" role="tablist">
        <button data-modo="assistir">Assistir</button><button data-modo="treinar">Treinar</button><button data-modo="jogar">Jogar</button>
      </div>
      <div id="escolha"></div>
      <h2 id="t-nome"></h2>
      <p class="sutil" id="t-lado"></p>
      <ol class="lances" id="t-lances"></ol>
      <div class="msg" id="t-msg"></div>
      <div class="botoes" id="t-botoes"></div>
      <p class="sutil" id="t-extra"></p>
    </div>
  </div>`;
  tb = criar(document.getElementById('fig-treino'));
  if (tb) tb.aoClicar(clicou);
  r.querySelector('.modos').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; modo = b.dataset.modo; iniciar(); });
  r.addEventListener('click', (e) => {
    const l = e.target.closest('[data-linha]'); if (l) { atual = linha(l.dataset.linha); iniciar(); return; }
    const a = e.target.closest('[data-acao]'); if (a) acao(a.dataset.acao);
    const p = e.target.closest('[data-ply]'); if (p && modo === 'assistir') { parar(); irPara(+p.dataset.ply); }
  });
  document.addEventListener('keydown', (e) => {
    if (location.hash !== '#treinar' || modo !== 'assistir') return;
    if (e.key === 'ArrowRight') { parar(); irPara(ply + 1); }
    if (e.key === 'ArrowLeft') { parar(); irPara(ply - 1); }
  });
  iniciar();
}

function escolhaHTML() {
  if (modo === 'jogar') return '';
  return GRUPOS.map((g) => `<div class="grupo"><span>${g}</span>${LINHAS.filter((l) => l.grupo === g)
    .map((l) => `<button class="chip" data-linha="${l.id}" aria-pressed="${l.id === atual.id}">${esc(l.nome)}${dados().treinos[l.id]?.perfeitas ? ' ✓' : ''}</button>`).join('')}</div>`).join('');
}

function iniciar() {
  parar(); sel = null; erros = 0; ply = 0;
  const r = raiz(); if (!r) return;
  r.querySelectorAll('.modos button').forEach((b) => b.setAttribute('aria-selected', b.dataset.modo === modo));
  document.getElementById('escolha').innerHTML = escolhaHTML();
  if (modo === 'jogar') {
    jogo = new Chess(INICIAL);
    document.getElementById('t-nome').textContent = 'Partida contra o computador';
    document.getElementById('t-lado').textContent = `Você joga de ${ladoJogo === 'w' ? 'brancas' : 'pretas'}. Nível iniciante: ele pega peças soltas, então proteja as suas.`;
    document.getElementById('t-extra').textContent = 'Use o roteiro: o que ele ameaça? Minha peça fica desprotegida? Tenho xeque, captura ou ameaça?';
    if (tb) { tb.posicionar(jogo.fen()); tb.vista(ladoJogo === 'b'); tb.destacar([], 'ultimo'); tb.destacar([], 'sel'); }
    botoes(); listaJogo();
    if (ladoJogo === 'b') setTimeout(lanceComputador, 500);
    msg(ladoJogo === 'w' ? 'Sua vez.' : 'O computador começa.');
    return;
  }
  jogo = new Chess(atual.fen);
  document.getElementById('t-nome').textContent = atual.nome;
  document.getElementById('t-lado').textContent = `${atual.grupo} · você joga de ${atual.lado === 'w' ? 'brancas' : 'pretas'}`;
  document.getElementById('t-extra').textContent = atual.extra;
  if (tb) { tb.posicionar(atual.fen); tb.vista(atual.lado === 'b'); tb.destacar([], 'ultimo'); tb.destacar([], 'sel'); tb.destacar([], 'dica'); }
  botoes(); lista();
  if (modo === 'assistir') { msg(atual.ideia); return; }
  const st = dados().treinos[atual.id];
  msg(`Jogue os lances ${atual.lado === 'w' ? 'das brancas' : 'das pretas'}. ${st ? `Treinada ${st.tentativas}x, ${st.perfeitas} sem erro.` : 'Primeira vez: use a Dica se travar.'}`);
  setTimeout(adversario, 350);
}

function botoes() {
  const b = document.getElementById('t-botoes');
  if (modo === 'assistir') b.innerHTML = '<button data-acao="voltar">◀ Voltar</button><button data-acao="tocar" class="primario">Reproduzir</button><button data-acao="avancar">Avançar ▶</button><button data-acao="treinar">Treinar esta linha</button>';
  if (modo === 'treinar') b.innerHTML = '<button data-acao="dica">Dica</button><button data-acao="recomecar">Recomeçar</button><button data-acao="assistir">Ver a linha</button>';
  if (modo === 'jogar') b.innerHTML = '<button data-acao="novo" class="primario">Nova partida</button><button data-acao="desfazer">Desfazer</button><button data-acao="trocar">Trocar de cor</button>';
}

function lista() {
  document.getElementById('t-lances').innerHTML = atual.san.map((s, i) => {
    const visivel = modo === 'assistir' || i < ply;
    return `<li data-ply="${i + 1}" class="${i + 1 === ply ? 'on' : ''}${visivel ? '' : ' oculto'}">${visivel ? esc(s) : '?'}</li>`;
  }).join('');
}
function listaJogo() {
  const h = jogo.history();
  document.getElementById('t-lances').innerHTML = h.map((s, i) => `<li class="${i === h.length - 1 ? 'on' : ''}">${i % 2 === 0 ? `${i / 2 + 1}.` : ''}${esc(s)}</li>`).join('');
}
const msg = (t, tipo = '') => { const m = document.getElementById('t-msg'); m.textContent = t; m.className = `msg ${tipo}`; };

function aplicar(uci) {
  const m = jogo.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
  if (tb) { tb.mover(m); tb.destacar([m.from, m.to], 'ultimo'); }
  return m;
}

// ---- Assistir
function irPara(n) {
  n = Math.max(0, Math.min(atual.lances.length, n));
  jogo = new Chess(atual.fen);
  if (tb) tb.posicionar(atual.fen);
  for (let i = 0; i < n - 1; i++) jogo.move({ from: atual.lances[i].slice(0, 2), to: atual.lances[i].slice(2, 4), promotion: atual.lances[i][4] });
  if (tb) tb.posicionar(jogo.fen());
  if (n > 0) aplicar(atual.lances[n - 1]); else if (tb) tb.destacar([], 'ultimo');
  ply = n; lista();
}
function parar() { clearInterval(timer); timer = null; const b = document.querySelector('[data-acao="tocar"]'); if (b) b.textContent = 'Reproduzir'; }

// ---- Treinar
function adversario() {
  if (modo !== 'treinar') return;
  while (ply < atual.lances.length && jogo.turn() !== atual.lado) { aplicar(atual.lances[ply]); ply++; }
  lista();
  if (ply >= atual.lances.length) concluir();
}
function concluir() {
  const t = dados().treinos[atual.id] || { tentativas: 0, perfeitas: 0, erros: 0 };
  t.tentativas++; t.erros += erros; if (!erros) t.perfeitas++; t.ultimo = Date.now();
  dados().treinos[atual.id] = t; salvar();
  msg(erros ? `Linha completa com ${erros} erro${erros > 1 ? 's' : ''}. Recomece até sair sem erro.` : 'Perfeito, sem nenhum erro! Repita amanhã para fixar.', erros ? '' : 'ok');
  document.getElementById('escolha').innerHTML = escolhaHTML();
}

function clicou(sq) {
  if (modo === 'assistir') return;
  if (modo === 'treinar' && ply >= atual.lances.length) return;
  const vez = jogo.turn();
  const meu = modo === 'treinar' ? atual.lado : ladoJogo;
  if (vez !== meu) return;
  const p = jogo.get(sq);
  if (!sel) {
    if (p && p.color === meu) { sel = sq; marcarSel(); }
    return;
  }
  if (p && p.color === meu) { sel = sq; marcarSel(); return; }
  const de = sel; sel = null; if (tb) { tb.destacar([], 'sel'); tb.destacar([], 'alvo'); }
  if (modo === 'treinar') return tentarLinha(de, sq);
  let m;
  try { m = jogo.move({ from: de, to: sq, promotion: 'q' }); } catch { m = null; }
  if (!m) { msg('Esse lance não é permitido.', 'erro'); return; }
  if (tb) { tb.mover(m); tb.destacar([m.from, m.to], 'ultimo'); }
  listaJogo(); if (!fimDeJogo()) { msg('Pensando…'); setTimeout(lanceComputador, 450); }
}
function marcarSel() {
  if (!tb) return;
  tb.destacar([sel], 'sel');
  tb.destacar(jogo.moves({ square: sel, verbose: true }).map((m) => m.to), 'alvo');
}
function tentarLinha(de, para) {
  const esperado = atual.lances[ply];
  if (de + para === esperado.slice(0, 4)) {
    aplicar(esperado); ply++; lista(); msg('Isso!', 'ok'); if (tb) tb.destacar([], 'dica');
    setTimeout(adversario, 420);
    return;
  }
  let legal = false;
  try { legal = !!new Chess(jogo.fen()).move({ from: de, to: para, promotion: 'q' }); } catch { legal = false; }
  if (legal) erros++;
  msg(legal ? 'Lance possível, mas não é o da linha. Pense na ideia e tente de novo.' : 'Esse lance não é permitido. Tente de novo.', 'erro');
}

// ---- Jogar: computador iniciante (olha 2 lances de material)
function lanceComputador() {
  if (modo !== 'jogar' || jogo.isGameOver()) return;
  const lances = jogo.moves({ verbose: true });
  let melhor = null, nota = -Infinity;
  for (const m of lances) {
    jogo.move(m);
    let pior = 0;
    if (jogo.isCheckmate()) pior = 1000;
    else for (const r of jogo.moves({ verbose: true })) { if (r.captured) pior = Math.min(pior, -VAL[r.captured]); }
    const n = (m.captured ? VAL[m.captured] : 0) + pior + Math.random() * 0.4;
    jogo.undo();
    if (n > nota) { nota = n; melhor = m; }
  }
  const m = jogo.move(melhor);
  if (tb) { tb.mover(m); tb.destacar([m.from, m.to], 'ultimo'); }
  listaJogo(); if (!fimDeJogo()) msg(jogo.inCheck() ? 'Xeque! Sua vez.' : 'Sua vez.', jogo.inCheck() ? 'erro' : '');
}
function fimDeJogo() {
  if (!jogo.isGameOver()) return false;
  if (jogo.isCheckmate()) msg(jogo.turn() === ladoJogo ? 'Xeque-mate. Revise o primeiro erro e anote no Diário.' : 'Xeque-mate! Você venceu.', jogo.turn() === ladoJogo ? 'erro' : 'ok');
  else msg('Empate.');
  return true;
}

function acao(a) {
  if (a === 'avancar') { parar(); irPara(ply + 1); }
  if (a === 'voltar') { parar(); irPara(ply - 1); }
  if (a === 'tocar') {
    if (timer) { parar(); return; }
    if (ply >= atual.lances.length) irPara(0);
    document.querySelector('[data-acao="tocar"]').textContent = 'Pausar';
    timer = setInterval(() => { if (ply >= atual.lances.length) { parar(); return; } irPara(ply + 1); }, 1100);
  }
  if (a === 'treinar') { modo = 'treinar'; iniciar(); }
  if (a === 'assistir') { modo = 'assistir'; iniciar(); }
  if (a === 'recomecar') iniciar();
  if (a === 'dica' && ply < atual.lances.length && tb) { erros++; const e = atual.lances[ply]; tb.destacar([e.slice(0, 2), e.slice(2, 4)], 'dica'); msg('Dica: mova a peça da casa marcada em azul. Conta como erro.'); }
  if (a === 'novo') iniciar();
  if (a === 'trocar') { ladoJogo = ladoJogo === 'w' ? 'b' : 'w'; iniciar(); }
  if (a === 'desfazer' && jogo.history().length) {
    jogo.undo(); if (jogo.turn() !== ladoJogo && jogo.history().length) jogo.undo();
    if (tb) { tb.posicionar(jogo.fen()); tb.destacar([], 'ultimo'); }
    listaJogo(); msg('Lance desfeito. Sua vez.');
  }
}
