// Telas: Início (capa + painel), Plano (20 sessões), Evolução, Diário de erros e Backup.
import { criar } from './tabuleiro3d.js';
import { LINHAS } from './linhas.js';
import { SESSOES, TIPOS_ERRO } from './plano.js';
import { dados, salvar, substituir, zerar, formatarHoras, dataCurta } from './store.js';
import { abrir as abrirTreino } from './treinar.js';
import { Chess } from '../vendor/chess.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const META = 20 * 3600;

function acertoCiclo(c) {
  const r = Object.values(c.resultados || {});
  return r.length ? Math.round((100 * r.filter((x) => x.ok).length) / r.length) : null;
}
function erroMaisComum() {
  const n = {}; dados().diario.forEach((e) => { n[e.tipo] = (n[e.tipo] || 0) + 1; });
  const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
  return top ? TIPOS_ERRO.find((t) => t[0] === top[0]) : null;
}
const proxima = () => SESSOES.findIndex((_, i) => !dados().temasFeitos.includes(i));

// ---------- Início ----------
let capaJogo = new Chess();
let introRodando = false, introTimer = null;
const INTRO = ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#']; // mate do pastor: o "vídeo" da capa
function pararIntro() { introRodando = false; clearTimeout(introTimer); }
function posicaoMenu() { capaJogo = new Chess(); if (tbCapa) { tbCapa.posicionar(capaJogo.fen()); tbCapa.destacar([], 'ultimo'); } }
function introducao() {
  posicaoMenu();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  introRodando = true; let i = 0;
  const passo = () => {
    if (!introRodando) return;
    if (i < INTRO.length) {
      const m = capaJogo.move(INTRO[i++]); tbCapa.mover(m); tbCapa.destacar([m.from, m.to], 'ultimo');
      if (capaJogo.isCheckmate()) $('capa-dica').textContent = 'Xeque-mate em 4 lances. Agora é sua vez: toque numa peça.';
      introTimer = setTimeout(passo, i < INTRO.length ? 900 : 2600);
    } else { introRodando = false; posicaoMenu(); $('capa-dica').textContent = 'Toque numa peça: ela joga e leva você para a seção.'; }
  };
  introTimer = setTimeout(passo, 900);
}
let tbCapa = null;
// Tabuleiro como menu: cada peça leva a uma parte do app.
const MENU = {
  p: ['♟', 'Peão', 'Plano das 20 sessões', () => { location.hash = '#plano'; }],
  n: ['♞', 'Cavalo', 'Táticas', () => { location.hash = '#taticas'; }],
  b: ['♝', 'Bispo', 'Aberturas de brancas', () => abrirTreino('italiana', 'treinar')],
  q: ['♛', 'Dama', 'Defesas de pretas', () => abrirTreino('siciliana', 'treinar')],
  r: ['♜', 'Torre', 'Finais e xeque-mate', () => abrirTreino('mate-torre', 'treinar')],
  k: ['♚', 'Rei', 'Jogar uma partida', () => abrirTreino(null, 'jogar')],
};
export function inicio() {
  const el = $('tela-inicio'); const d = dados();
  const horas = d.totalSeg / 3600;
  const pct = Math.min(100, (d.totalSeg / META) * 100);
  const ciclos = d.taticas.ciclos.filter((c) => c.fim);
  const ultAcerto = ciclos.length ? acertoCiclo(ciclos[ciclos.length - 1]) : null;
  const perfeitas = LINHAS.filter((l) => d.treinos[l.id]?.perfeitas).length;
  const px = proxima(); const sx = SESSOES[px];
  const erro = erroMaisComum();
  if (!el.dataset.montado) {
    el.dataset.montado = '1';
    el.innerHTML = `
    <section class="capa">
      <div class="capa-menu">
        <div class="capa-fig" id="fig-capa"><span class="dica-girar" id="capa-dica">Assista à abertura ou toque numa peça para entrar</span></div>
        <div class="legenda">${Object.entries(MENU).map(([k, m]) => `<button class="chip" data-menu="${k}"><span class="ic">${m[0]}</span>${m[2]}</button>`).join('')}</div>
      </div>
      <div class="capa-texto">
        <h1>Aprenda xadrez em 20 horas</h1>
        <blockquote>“Pela minha experiência, bastam cerca de vinte horas de prática para sair de não saber absolutamente nada a ter um desempenho notavelmente bom.”
          <cite>Josh Kaufman, <i>The First 20 Hours</i> (tradução livre)</cite></blockquote>
        <p>Do jeito certo: prática deliberada, um pedaço de cada vez, com revisão dos erros.</p>
        <div class="botoes"><a class="botao primario" href="#treinar">Começar a treinar</a><a class="botao" href="#plano">Ver o plano</a></div>
      </div>
    </section>
    <h2 class="titulo-sec">Seu painel</h2>
    <div class="painel" id="painel"></div>`;
    tbCapa = criar($('fig-capa'), { girar: true });
    if (tbCapa) {
      introducao();
      tbCapa.aoClicar((sq) => {
        if (introRodando) pararIntro();
        const pc = tbCapa.peca(sq); if (!pc || !MENU[pc.tipo]) return;
        tbCapa.girarSozinho(false);
        // a peça "joga": faz um lance de verdade e depois leva para a seção
        const fen = capaJogo.fen().split(' '); fen[1] = pc.cor; fen[3] = '-';
        let lance = null;
        try { const g = new Chess(fen.join(' ')); const ls = g.moves({ square: sq, verbose: true }); lance = ls[Math.floor(Math.random() * ls.length)]; } catch { lance = null; }
        if (lance) { tbCapa.mover(lance); tbCapa.destacar([lance.from, lance.to], 'sel'); } else tbCapa.destacar([sq], 'sel');
        $('capa-dica').textContent = `${MENU[pc.tipo][1]} → ${MENU[pc.tipo][2]}`;
        setTimeout(() => { tbCapa.destacar([], 'sel'); MENU[pc.tipo][3](); }, 650);
      });
    }
    el.addEventListener('click', (e) => { const mn = e.target.closest('[data-menu]'); if (mn) { MENU[mn.dataset.menu][3](); return; } const t = e.target.closest('[data-treino]'); if (t) { e.preventDefault(); abrirTreino(t.dataset.treino, 'treinar'); } });
  }
  if (el.dataset.montado && tbCapa && !introRodando) posicaoMenu();
  $('painel').innerHTML = `
    <a class="card" ${sx && sx[2] ? `data-treino="${sx[2]}" href="#treinar"` : 'href="#plano"'}>
      <span class="card-rot">Próxima sessão</span>
      <b>${px < 0 ? 'Plano completo!' : `Sessão ${px + 1}`}</b>
      <span>${sx ? `${esc(sx[0])} · ${esc(sx[1])}` : 'Faça as medições finais na Evolução.'}</span>
      <em>${sx && sx[2] ? 'Treinar no 3D →' : 'Abrir o plano →'}</em></a>
    <a class="card" href="#treinar"><span class="card-rot">Linhas dominadas</span><b>${perfeitas} de ${LINHAS.length}</b>
      <span>Sem erro pelo menos uma vez no tabuleiro 3D.</span><em>Treinar →</em></a>
    <a class="card" href="#taticas"><span class="card-rot">Táticas</span><b>${ultAcerto == null ? '—' : `${ultAcerto}%`}</b>
      <span>${ciclos.length ? `Acerto no ciclo ${ciclos.length} do Woodpecker.` : 'Nenhum ciclo concluído ainda.'}</span><em>Resolver →</em></a>
    <a class="card" href="#diario"><span class="card-rot">Erro mais comum</span><b>${erro ? esc(erro[1]) : '—'}</b>
      <span>${erro ? 'Esse vira o tema das táticas da semana.' : 'Anote o primeiro erro de cada partida.'}</span><em>Diário →</em></a>
    <a class="card largo" href="#contador"><span class="card-rot">Contador das 20 horas</span>
      <b>${formatarHoras(d.totalSeg)} <small>de 20h</small></b>
      <span class="barra-capa"><i style="width:${pct.toFixed(1)}%"></i></span>
      <span>${d.sessoes.length} ${d.sessoes.length === 1 ? 'sessão' : 'sessões'} registradas · faltam ${Math.max(0, 20 - horas).toFixed(1).replace('.', ',')} h</span>
      <em>Abrir o contador →</em></a>`;
}

// ---------- Plano ----------
export function plano() {
  const el = $('tela-plano'); const feitos = dados().temasFeitos;
  el.innerHTML = `
    <div class="cab-sec"><h1>As 20 sessões</h1>
      <p class="sutil">${feitos.length} de 20 feitas. Toque numa casa quando terminar a sessão. Nas casas "medir", anote os números na Evolução.</p></div>
    <div class="grade-plano">${SESSOES.map((s, i) => `
      <div class="casa${(Math.floor(i / 5) + (i % 5)) % 2 ? ' esc' : ''}${feitos.includes(i) ? ' feita' : ''}">
        <button class="casa-marca" data-i="${i}" aria-pressed="${feitos.includes(i)}"><span class="n">${i + 1}</span>${(i + 1) % 5 === 0 ? '<span class="medir">medir</span>' : ''}</button>
        <span>${esc(s[0])}</span><span class="t">${esc(s[1])}</span>
        ${s[2] ? `<a href="#treinar" data-treino="${s[2]}" class="ir">Treinar no 3D</a>` : '<a href="https://www.chess.com/lessons" target="_blank" rel="noopener" class="ir">Aula no Chess.com</a>'}
      </div>`).join('')}</div>
    <div class="cartao"><h2>Cada sessão de 1 hora</h2>
      <div class="hora"><div style="flex:20;background:#e0a83e"><b>20 min</b>Táticas</div><div style="flex:15;background:#f1e6d0"><b>15 min</b>Tema</div><div style="flex:20;background:#9cc9a8"><b>20 min</b>Partida</div><div style="flex:5;background:#ff9a85"><b>5</b>Rev.</div></div>
      <p class="sutil">Sempre nesta ordem. Só partidas de 15+10 durante as 20 horas: nada de blitz. Use o Contador para cronometrar os blocos.</p></div>`;
  el.onclick = (e) => {
    const b = e.target.closest('.casa-marca');
    if (b) { const i = +b.dataset.i; const f = dados().temasFeitos; dados().temasFeitos = f.includes(i) ? f.filter((x) => x !== i) : [...f, i]; salvar(); plano(); return; }
    const t = e.target.closest('[data-treino]'); if (t) { e.preventDefault(); abrirTreino(t.dataset.treino, 'treinar'); }
  };
}

// ---------- Evolução ----------
export function evolucao() {
  const el = $('tela-evolucao'); const d = dados();
  const ciclos = d.taticas.ciclos.filter((c) => c.fim).map((c) => ({ n: c.n, pct: acertoCiclo(c) }));
  const momentos = [['0', 'Hora 0'], ['5', 'Depois da sessão 5'], ['10', 'Depois da sessão 10'], ['15', 'Depois da sessão 15'], ['20', 'Depois da sessão 20']];
  const v = (k, c) => esc(d.medidas[k]?.[c] ?? '');
  el.innerHTML = `
    <div class="cab-sec"><h1>Sua evolução</h1><p class="sutil">Anote os 3 números na hora 0 e a cada 5 sessões. Fica salvo neste aparelho (faça Backup).</p></div>
    <div class="grade-2">
      <div class="cartao"><h2>Medições</h2><div class="rolagem"><table class="tabela medidas">
        <thead><tr><th>Momento</th><th>Táticas %</th><th>Rating 10 min</th><th>Peças entregues</th></tr></thead>
        <tbody>${momentos.map(([k, n]) => `<tr><td>${n}</td>${['taticas', 'rating', 'pecas'].map((c) => `<td><input inputmode="decimal" data-k="${k}" data-c="${c}" value="${v(k, c)}" aria-label="${n}: ${c}"></td>`).join('')}</tr>`).join('')}</tbody>
      </table></div></div>
      <div class="cartao"><h2>Táticas por ciclo</h2>${ciclos.length ? `<div class="barras">${ciclos.map((c) => `<div class="barra-linha"><span>Ciclo ${c.n}</span><span class="trilho"><i style="width:${c.pct}%"></i></span><b>${c.pct}%</b></div>`).join('')}</div>` : '<p class="sutil">Termine um ciclo no treino de Táticas para ver a curva aqui.</p>'}</div>
    </div>
    <div class="cartao"><h2>Linhas no tabuleiro 3D</h2><div class="barras">${LINHAS.map((l) => { const t = d.treinos[l.id]; const p = t ? Math.round((100 * t.perfeitas) / t.tentativas) : 0; return `<div class="barra-linha"><span>${esc(l.nome)}</span><span class="trilho"><i style="width:${p}%"></i></span><b>${t ? `${t.perfeitas}/${t.tentativas}` : '—'}</b></div>`; }).join('')}</div>
      <p class="sutil">Número de vezes sem erro / tentativas.</p></div>`;
  el.oninput = (e) => { const i = e.target.closest('input[data-k]'); if (!i) return; const k = i.dataset.k; d.medidas[k] = d.medidas[k] || {}; d.medidas[k][i.dataset.c] = i.value.trim(); salvar(); };
}

// ---------- Diário ----------
export function diario() {
  const el = $('tela-diario'); const d = dados();
  const cont = {}; d.diario.forEach((e) => { cont[e.tipo] = (cont[e.tipo] || 0) + 1; });
  const max = Math.max(1, ...Object.values(cont));
  el.innerHTML = `
    <div class="cab-sec"><h1>Diário de erros</h1><p class="sutil">Depois de cada partida: abra a Revisão no Chess.com, ache o primeiro erro grave e anote aqui em uma linha.</p></div>
    <div class="grade-2">
      <form class="cartao" id="f-erro"><h2>Novo erro</h2>
        <label>Abertura<input id="e-ab" placeholder="Ex.: Italiana" autocomplete="off"></label>
        <label>Lance<input id="e-lance" placeholder="Ex.: 12.Cxe5" autocomplete="off"></label>
        <label>Tipo<select id="e-tipo">${TIPOS_ERRO.map((t) => `<option value="${t[0]}">${t[1]} — ${t[2]}</option>`).join('')}</select></label>
        <label>O que eu devia ter feito<input id="e-certo" placeholder="Ex.: proteger o cavalo com d3" autocomplete="off"></label>
        <div class="botoes"><button class="primario" type="submit">Salvar erro</button></div></form>
      <div class="cartao"><h2>Os 5 tipos</h2><div class="barras">${TIPOS_ERRO.map((t) => `<div class="barra-linha"><span>${t[1]}</span><span class="trilho"><i style="width:${((cont[t[0]] || 0) / max) * 100}%"></i></span><b>${cont[t[0]] || 0}</b></div>`).join('')}</div>
        <p class="sutil">O tipo mais frequente vira o tema das táticas na semana seguinte.</p></div>
    </div>
    <div class="cartao"><h2>Erros anotados (${d.diario.length})</h2>${d.diario.length ? `<div class="rolagem"><table class="tabela"><thead><tr><th>Data</th><th>Abertura</th><th>Lance</th><th>Tipo</th><th>O que fazer</th><th></th></tr></thead><tbody>
      ${d.diario.slice().reverse().map((e) => `<tr><td>${dataCurta(e.ts)}</td><td>${esc(e.abertura)}</td><td>${esc(e.lance)}</td><td>${esc(TIPOS_ERRO.find((t) => t[0] === e.tipo)?.[1])}</td><td>${esc(e.certo)}</td><td><button class="mini" data-apagar="${e.ts}" aria-label="Apagar">✕</button></td></tr>`).join('')}
      </tbody></table></div>` : '<p class="sutil">Nenhum erro anotado ainda.</p>'}</div>`;
  $('f-erro').onsubmit = (e) => {
    e.preventDefault();
    d.diario.push({ ts: Date.now(), abertura: $('e-ab').value.trim(), lance: $('e-lance').value.trim(), tipo: $('e-tipo').value, certo: $('e-certo').value.trim() });
    salvar(); diario();
  };
  el.onclick = (e) => { const b = e.target.closest('[data-apagar]'); if (!b) return; d.diario = d.diario.filter((x) => String(x.ts) !== b.dataset.apagar); salvar(); diario(); };
}

// ---------- Backup ----------
export function backup() {
  const el = $('tela-backup');
  el.innerHTML = `
    <div class="cab-sec"><h1>Backup</h1><p class="sutil">Seu progresso fica salvo só neste navegador. Baixe uma cópia de vez em quando, ou para passar para outro aparelho.</p></div>
    <div class="grade-2">
      <div class="cartao"><h2>Baixar cópia</h2><p class="sutil">Gera um arquivo com horas, sessões, táticas, treinos, medições e diário.</p>
        <div class="botoes"><button class="primario" id="b-baixar">Baixar backup</button></div></div>
      <div class="cartao"><h2>Restaurar</h2><p class="sutil">Escolha um arquivo de backup. Ele substitui o progresso atual.</p>
        <input type="file" id="b-arquivo" accept="application/json,.json"><p class="msg" id="b-msg"></p></div>
    </div>
    <div class="cartao"><h2>Começar do zero</h2><p class="sutil">Apaga todo o progresso deste navegador.</p>
      <div class="botoes"><button class="perigo" id="b-zerar">Apagar tudo</button></div></div>`;
  $('b-baixar').onclick = () => {
    const blob = new Blob([JSON.stringify(dados(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `xadrez-20h-backup-${new Date().toLocaleDateString('pt-BR').split('/').reverse().join('-')}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('b-arquivo').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (typeof j !== 'object' || !('totalSeg' in j)) throw new Error(); substituir(j); $('b-msg').textContent = 'Backup restaurado. Recarregando…'; $('b-msg').className = 'msg ok'; setTimeout(() => location.reload(), 900); } catch { $('b-msg').textContent = 'Esse arquivo não é um backup deste app.'; $('b-msg').className = 'msg erro'; }
  };
  let conf = false;
  $('b-zerar').onclick = (e) => {
    if (!conf) { conf = true; e.target.textContent = 'Toque de novo para confirmar'; setTimeout(() => { conf = false; e.target.textContent = 'Apagar tudo'; }, 4000); return; }
    zerar(); location.hash = '#inicio'; location.reload();
  };
}
