import * as contador from './contador.js';
import * as taticas from './taticas.js';

const TITULOS = {
  temas: 'Temas — em breve',
  diario: 'Diário de erros — em breve',
  evolucao: 'Painel de evolução — em breve',
};

function rota() {
  const r = (location.hash || '#contador').slice(1);
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('ativo', a.dataset.rota === r));
  document.querySelectorAll('.tela').forEach((t) => t.classList.remove('visivel'));
  if (r === 'taticas') {
    document.getElementById('tela-taticas').classList.add('visivel');
    taticas.mostrar();
  } else if (TITULOS[r]) {
    document.getElementById('embreve-titulo').textContent = TITULOS[r];
    document.getElementById('tela-embreve').classList.add('visivel');
  } else {
    document.getElementById('tela-contador').classList.add('visivel');
    contador.render();
  }
  atualizarMini();
}

function atualizarMini() {
  const el = document.getElementById('mini-timer');
  const m = contador.resumoMini();
  const naTelaContador = !location.hash || location.hash === '#contador';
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
