import { dados, salvar, formatarTempo, formatarHoras, dataCurta } from './store.js';

export const META_SEG = 20 * 3600;

export const BLOCOS = [
  { nome: 'Táticas', min: 20, cor: '#4f8a5b',
    texto: 'Faça o treino de táticas (método Woodpecker).', link: '#taticas', linkTexto: 'Abrir táticas →' },
  { nome: 'Tema do dia', min: 15, cor: '#3d6fa8',
    texto: 'Estude o tema da vez: meio de jogo, finais básicos ou aberturas por princípios.' },
  { nome: 'Partida', min: 20, cor: '#a8693d',
    texto: 'Jogue uma partida de 10 minutos no Chess.com. Antes de cada lance: o que ele ameaça? Minhas peças estão protegidas?' },
  { nome: 'Revisão', min: 5, cor: '#7a4fa8',
    texto: 'Revise a partida e encontre o primeiro erro. Anote o lance e o tipo do erro.' },
];

let ultimoTick = null;
let ultimoSalvar = 0;
let aoMudar = () => {};

export function onMudanca(fn) { aoMudar = fn; }

function novaSessao() {
  const d = dados();
  d.atual = {
    n: d.sessoes.length + 1,
    inicio: Date.now(),
    bloco: 0,
    segBlocos: BLOCOS.map(() => 0),
    rodando: false,
  };
}

function restante(a) {
  return BLOCOS[a.bloco].min * 60 - a.segBlocos[a.bloco];
}

// Chamado várias vezes por segundo pelo main.js.
export function tick() {
  const a = dados().atual;
  if (!a || !a.rodando) { ultimoTick = null; return; }
  const agora = performance.now();
  if (ultimoTick === null) { ultimoTick = agora; return; }
  // Limita a 60 s para não contar tempo de computador suspenso.
  const delta = Math.min((agora - ultimoTick) / 1000, 60);
  ultimoTick = agora;
  const limite = BLOCOS[a.bloco].min * 60;
  const usado = Math.min(delta, limite - a.segBlocos[a.bloco]);
  a.segBlocos[a.bloco] += usado;
  dados().totalSeg += usado;
  if (a.segBlocos[a.bloco] >= limite) {
    a.rodando = false;
    ultimoTick = null;
    fimDoBloco(a);
    salvar();
  } else if (agora - ultimoSalvar > 5000) {
    ultimoSalvar = agora;
    salvar();
  }
  aoMudar();
}

function fimDoBloco(a) {
  bip();
  const nome = BLOCOS[a.bloco].nome;
  if ('Notification' in window && Notification.permission === 'granted') {
    try { new Notification('Bloco concluído', { body: `${nome} terminou.` }); } catch {}
  }
  if (a.bloco === BLOCOS.length - 1) {
    encerrarSessao(true);
  } else {
    a.bloco += 1;
  }
  aoMudar();
  render();
}

function bip() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.2);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.22);
    });
  } catch {}
}

function encerrarSessao(completa) {
  const d = dados();
  const a = d.atual;
  if (!a) return;
  const seg = a.segBlocos.reduce((x, y) => x + y, 0);
  if (seg >= 1) {
    d.sessoes.push({ n: a.n, inicio: a.inicio, fim: Date.now(), seg, completa, blocos: a.segBlocos.slice() });
  }
  d.atual = null;
  ultimoTick = null;
  salvar();
}

function alternar() {
  const d = dados();
  if (!d.atual) novaSessao();
  d.atual.rodando = !d.atual.rodando;
  ultimoTick = null;
  if (d.atual.rodando && 'Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
  salvar();
  aoMudar();
  render();
}

function pularBloco() {
  const a = dados().atual;
  if (!a) return;
  a.rodando = false;
  ultimoTick = null;
  if (a.bloco === BLOCOS.length - 1) encerrarSessao(true);
  else a.bloco += 1;
  salvar();
  aoMudar();
  render();
}

// Confirmação em dois cliques (confirm() não funciona em todo lugar).
let confirmando = null;
function encerrar(ev) {
  if (!dados().atual) return;
  const bt = ev.currentTarget;
  if (!confirmando) {
    bt.textContent = 'Clique de novo para encerrar';
    confirmando = setTimeout(() => { confirmando = null; bt.textContent = 'Encerrar sessão'; }, 4000);
    return;
  }
  clearTimeout(confirmando);
  confirmando = null;
  encerrarSessao(false);
  aoMudar();
  render();
}

// Texto curto para o mini cronômetro do topo.
export function resumoMini() {
  const a = dados().atual;
  if (!a) return null;
  const b = BLOCOS[a.bloco];
  return { texto: `${b.nome} · ${formatarTempo(restante(a))}`, rodando: a.rodando, cor: b.cor };
}

export function alternarPeloTopo() { alternar(); }

// ---------- Interface ----------
const el = () => document.getElementById('tela-contador');

export function render() {
  const raiz = el();
  if (!raiz) return;
  const d = dados();
  const a = d.atual;
  const pct = Math.min(100, (d.totalSeg / META_SEG) * 100);
  const nSessao = a ? a.n : d.sessoes.length + 1;
  const blocoIdx = a ? a.bloco : 0;
  const b = BLOCOS[blocoIdx];

  raiz.innerHTML = `
    <div class="grade-contador">
      <div class="cartao">
        <h2>Progresso das 20 horas</h2>
        <div class="total-grande"><span id="c-total">${formatarHoras(d.totalSeg)}</span> <small>de 20h</small></div>
        <div class="barra"><div class="barra-cheia" id="c-barra" style="width:${pct}%"></div>
          ${[5, 10, 15].map((h) => `<div class="marco" style="left:${h * 5}%"><span>${h}h</span></div>`).join('')}
        </div>
        <p class="sutil">Sessões concluídas: <b>${d.sessoes.filter((s) => s.completa).length}</b> de 20 ·
          A cada 5 horas, confira o painel de evolução.</p>
      </div>

      <div class="cartao sessao">
        <div class="sessao-cab">
          <h2>Sessão ${nSessao}</h2>
          <span class="sutil">${a ? 'em andamento' : 'pronta para começar'}</span>
        </div>
        <ol class="blocos">
          ${BLOCOS.map((bl, i) => {
            const feito = a ? a.segBlocos[i] : 0;
            const est = !a ? '' : i < a.bloco ? 'feito' : i === a.bloco ? 'atual' : '';
            return `<li class="${est}" style="--cor:${bl.cor}">
              <span class="bl-nome">${bl.nome}</span>
              <span class="bl-min">${bl.min} min</span>
              <span class="bl-prog"><span style="width:${(feito / (bl.min * 60)) * 100}%"></span></span>
            </li>`;
          }).join('')}
        </ol>

        <div class="relogio" style="--cor:${b.cor}">
          <div class="relogio-nome">${b.nome}</div>
          <div class="relogio-tempo" id="c-relogio">${formatarTempo(a ? restante(a) : b.min * 60)}</div>
          <div class="relogio-texto">${b.texto}${b.link ? ` <a href="${b.link}">${b.linkTexto}</a>` : ''}</div>
        </div>

        <div class="botoes">
          <button id="c-play" class="primario">${a && a.rodando ? 'Pausar' : a ? 'Continuar' : 'Começar sessão'}</button>
          <button id="c-pular" ${a ? '' : 'disabled'}>Próximo bloco</button>
          <button id="c-fim" class="perigo" ${a ? '' : 'disabled'}>Encerrar sessão</button>
        </div>
      </div>

      <div class="cartao">
        <h2>Histórico de sessões</h2>
        ${d.sessoes.length === 0 ? '<p class="sutil">Nenhuma sessão ainda.</p>' : `
        <table class="tabela">
          <thead><tr><th>#</th><th>Data</th><th>Tempo</th><th>Situação</th></tr></thead>
          <tbody>
            ${d.sessoes.slice().reverse().map((s) => `
              <tr><td>${s.n}</td><td>${dataCurta(s.inicio)}</td><td>${formatarTempo(s.seg)}</td>
              <td>${s.completa ? '✔ completa' : 'parcial'}</td></tr>`).join('')}
          </tbody>
        </table>`}
      </div>
    </div>`;

  raiz.querySelector('#c-play').onclick = alternar;
  raiz.querySelector('#c-pular').onclick = pularBloco;
  raiz.querySelector('#c-fim').onclick = encerrar;
}

// Atualização leve (sem redesenhar tudo) a cada tick.
export function atualizarRelogio() {
  const raiz = el();
  if (!raiz || !raiz.querySelector('#c-relogio')) return;
  const d = dados();
  const a = d.atual;
  if (!a) return;
  raiz.querySelector('#c-relogio').textContent = formatarTempo(restante(a));
  raiz.querySelector('#c-total').textContent = formatarHoras(d.totalSeg);
  raiz.querySelector('#c-barra').style.width = `${Math.min(100, (d.totalSeg / META_SEG) * 100)}%`;
  const li = raiz.querySelectorAll('.blocos li')[a.bloco];
  if (li) li.querySelector('.bl-prog span').style.width = `${(a.segBlocos[a.bloco] / (BLOCOS[a.bloco].min * 60)) * 100}%`;
}
