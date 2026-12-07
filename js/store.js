// Persistência simples em localStorage.
const CHAVE = 'xadrez20h.v1';

const PADRAO = () => ({
  totalSeg: 0,          // segundos de treino contados (meta: 20 h)
  sessoes: [],          // sessões encerradas: {n, inicio, fim, seg, completa, blocos:[seg,...]}
  atual: null,          // sessão em andamento
  taticas: { ciclos: [] }, // ciclos Woodpecker: {n, inicio, fim, idx, resultados:{id:{ok,seg}}}
  treinos: {},          // linhas treinadas no 3D: {id:{tentativas, perfeitas, erros, ultimo}}
  temasFeitos: [],      // índices das 20 sessões do plano marcadas como feitas
  medidas: {},          // evolução: {'0':{taticas,rating,pecas}, '5':{...}}
  diario: []            // erros de partida: {ts, abertura, lance, tipo, certo}
});

let estado = carregar();

function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return PADRAO();
    return Object.assign(PADRAO(), JSON.parse(bruto));
  } catch {
    return PADRAO();
  }
}

export function dados() { return estado; }

export function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* navegador sem armazenamento */ }
}

export function formatarTempo(seg, comHoras = false) {
  seg = Math.max(0, Math.round(seg));
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = seg % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  if (h > 0 || comHoras) return `${h}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

export function formatarHoras(seg) {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  return `${h}h ${String(m).padStart(2, '0')}min`;
}

export function dataCurta(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export function substituir(novo) {
  estado = Object.assign(PADRAO(), novo || {});
  salvar();
}

export function zerar() {
  estado = PADRAO();
  salvar();
}
