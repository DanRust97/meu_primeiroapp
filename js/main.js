import * as contador from './contador.js';
import * as taticas from './taticas.js';
import * as treinar from './treinar.js';
import * as telas from './telas.js';

const ROTAS = {
  inicio: () => telas.inicio(),
  treinar: () => treinar.mostrar(),
  plano: () => telas.plano(),
  taticas: () => taticas.mostrar(),
  contador: () => contador.render(),
  evolucao: () => telas.evolucao(),
  diario: () => telas.diario(),
  backup: () => telas.backup(),
};

function rota() {
  let r = (location.hash || '#inicio').slice(1);
  if (!ROTAS[r]) r = 'inicio';
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('ativo', a.dataset.rota === r));
  document.querySelectorAll('.tela').forEach((t) => t.classList.remove('visivel'));
  document.getElementById(`tela-${r}`).classList.add('visivel');
  ROTAS[r]();
  window.scrollTo(0, 0);
  atualizarMini();
}

function atualizarMini() {
  const el = document.getElementById('mini-timer');
  const m = contador.resumoMini();
  const naTelaContador = location.hash === '#contador';
  if (!m || naTelaContador) { el.hidden = true; return; }
  if (!el.firstChild) {
    el.innerHTML = '<span></span><button></button>';
    el.querySelector('button').onclick = () => { contador.alternarPeloTopo(); atualizarMini(); };
  }
  el.hidden = false;
  el.style.setProperty('--cor', m.cor);
  el.querySelector('span').textContent = m.texto;
  const b = el.querySelector('button');
  b.textContent = m.rodando ? '❚❚' : '▶';
  b.title = m.rodando ? 'Pausar' : 'Continuar';
}

contador.onMudanca(() => { contador.atualizarRelogio(); atualizarMini(); });

setInterval(() => {
  contador.tick();
  taticas.tickTaticas();
}, 250);

window.addEventListener('hashchange', rota);
rota();
