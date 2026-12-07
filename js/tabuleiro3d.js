// Tabuleiro 3D realista (Three.js r128, carregado no index.html como THREE global).
// Uso: const tb = criar(elemento, { preta: false, girar: false });
//      tb.posicionar(fen) · tb.mover(lanceDoChessJs) · tb.destacar(['e4'], 'dica') · tb.aoClicar(casa => ...)

const F = 'abcdefgh';
const pos = (sq) => [F.indexOf(sq[0]) - 3.5, 3.5 - (+sq[1] - 1)];
const CORES = { ultimo: 0xe0a83e, sel: 0x7fd0a0, dica: 0x6fb7ff, erro: 0xff6b55, alvo: 0x7fd0a0 };

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function woodTex(T, c1, c2, linhas, anel) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const x = cv.getContext('2d');
  x.fillStyle = c1; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < linhas; i++) {
    const y = rnd() * 256;
    x.strokeStyle = c2; x.globalAlpha = 0.06 + rnd() * 0.18; x.lineWidth = 0.6 + rnd() * 2.2;
    x.beginPath();
    for (let k = 0; k <= 256; k += 8) {
      const yy = y + Math.sin(k / (30 + anel * rnd()) + i) * (2 + rnd() * 2);
      k ? x.lineTo(k, yy) : x.moveTo(k, yy);
    }
    x.stroke();
  }
  x.globalAlpha = 1;
  const t = new T.CanvasTexture(cv);
  if (T.sRGBEncoding) t.encoding = T.sRGBEncoding;
  t.anisotropy = 4;
  return t;
}

function fabricaPecas(T) {
  const P = T.MeshPhysicalMaterial || T.MeshStandardMaterial;
  const mat = {
    w: new P({ color: 0xd8bf8e, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.35, map: woodTex(T, '#e2cb9b', '#9c7a45', 26, 40) }),
    b: new P({ color: 0x241710, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, map: woodTex(T, '#3a2618', '#120a06', 26, 40) }),
    feltro: new T.MeshStandardMaterial({ color: 0x123a2c, roughness: 1 }),
  };
  const smooth = (p) => new T.SplineCurve(p.map((a) => new T.Vector2(a[0], a[1]))).getPoints(80);
  const base = [[0, 0], [0.35, 0], [0.36, 0.04], [0.34, 0.08], [0.28, 0.11], [0.25, 0.14]];
  const cache = {};
  const perfil = {
    p: [[0.2, 0.18], [0.13, 0.3], [0.1, 0.42], [0.19, 0.45], [0.2, 0.47], [0.12, 0.5], [0, 0.51]],
    r: [[0.22, 0.2], [0.19, 0.4], [0.2, 0.56], [0.26, 0.6], [0.27, 0.66], [0.26, 0.8], [0.18, 0.8], [0.17, 0.74], [0, 0.74]],
    b: [[0.2, 0.2], [0.13, 0.36], [0.1, 0.56], [0.2, 0.6], [0.21, 0.63], [0.1, 0.66], [0, 0.67]],
    q: [[0.22, 0.2], [0.15, 0.4], [0.12, 0.68], [0.24, 0.72], [0.25, 0.76], [0.16, 0.8], [0.22, 0.92], [0.29, 1.0], [0, 1.0]],
    k: [[0.23, 0.2], [0.15, 0.42], [0.13, 0.76], [0.26, 0.8], [0.27, 0.84], [0.17, 0.88], [0.22, 1.0], [0.24, 1.05], [0, 1.06]],
    n: [[0.22, 0.2], [0.2, 0.28], [0, 0.3]],
  };
  const geo = (tipo) => cache[tipo] || (cache[tipo] = new T.LatheGeometry(smooth(base.concat(perfil[tipo])), 64));
  let cabeca = null;
  function geoCabeca() {
    if (cabeca) return cabeca;
    const pts = [[-0.2, 0.28], [0.19, 0.28], [0.15, 0.4], [0.08, 0.5], [0.14, 0.56], [0.26, 0.6], [0.33, 0.66], [0.32, 0.73], [0.24, 0.78], [0.12, 0.83], [0.06, 0.93], [0, 0.87], [-0.06, 0.9], [-0.13, 0.84], [-0.2, 0.72], [-0.24, 0.56], [-0.22, 0.4]];
    const sh = new T.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    sh.lineTo(pts[1][0], pts[1][1]);
    sh.splineThru(pts.slice(2).concat([pts[0]]).map((q) => new T.Vector2(q[0], q[1])));
    cabeca = new T.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 6, curveSegments: 24 });
    cabeca.translate(0, 0, -0.11);
    return cabeca;
  }
  return function peca(tipo, cor) {
    const m = mat[cor];
    const g = new T.Group();
    const add = (me) => { me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
    const bola = (r, y, sy = 1) => { const b = add(new T.Mesh(new T.SphereGeometry(r, 40, 28), m)); b.position.y = y; b.scale.y = sy; };
    const f = new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 0.012, 48), mat.feltro);
    f.position.y = 0.006; g.add(f);
    add(new T.Mesh(geo(tipo), m));
    if (tipo === 'p') bola(0.145, 0.63);
    if (tipo === 'b') { bola(0.15, 0.84, 1.38); bola(0.05, 1.07); }
    if (tipo === 'q') {
      bola(0.075, 1.06);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const s = add(new T.Mesh(new T.SphereGeometry(0.035, 16, 12), m));
        s.position.set(Math.cos(a) * 0.26, 1.01, Math.sin(a) * 0.26);
      }
    }
    if (tipo === 'k') {
      const v = add(new T.Mesh(new T.BoxGeometry(0.07, 0.28, 0.07), m)); v.position.y = 1.2;
      const h = add(new T.Mesh(new T.BoxGeometry(0.22, 0.07, 0.07), m)); h.position.y = 1.24;
    }
    if (tipo === 'n') {
      const c = add(new T.Mesh(geoCabeca(), m));
      c.rotation.y = cor === 'w' ? Math.PI / 2 - 0.75 : -Math.PI / 2 - 0.75;
    }
    return g;
  };
}

export function criar(el, opcoes = {}) {
  const T = window.THREE;
  if (!T) {
    el.innerHTML = '<p class="sem3d">O tabuleiro 3D não carregou. Confira a internet e recarregue a página.</p>';
    return null;
  }
  let ren;
  try { ren = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch {
    el.innerHTML = '<p class="sem3d">Este navegador não abriu o 3D. O resto do app funciona normalmente.</p>';
    return null;
  }
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  if (T.sRGBEncoding) ren.outputEncoding = T.sRGBEncoding;
  if (T.ACESFilmicToneMapping) { ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 0.98; }
  el.prepend(ren.domElement);

  const cena = new T.Scene();
  if (T.PMREMGenerator) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#3a3226'); g.addColorStop(0.5, '#1c2a22'); g.addColorStop(1, '#0a120e');
    x.fillStyle = g; x.fillRect(0, 0, 512, 256);
    [[90, 70, 70, '#fff1d6'], [300, 60, 50, '#ffe2b0'], [430, 90, 40, '#cfe0ff']].forEach(([cx, cy, r, c]) => {
      const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    });
    const tex = new T.CanvasTexture(cv); tex.mapping = T.EquirectangularReflectionMapping; if (T.sRGBEncoding) tex.encoding = T.sRGBEncoding;
    const pm = new T.PMREMGenerator(ren); cena.environment = pm.fromEquirectangular(tex).texture; pm.dispose();
  }
  const cam = new T.PerspectiveCamera(34, 1, 0.1, 100);
  cena.add(new T.HemisphereLight(0xfff0d8, 0x0a1a14, 0.55));
  const sol = new T.DirectionalLight(0xffe2b8, 1.9);
  sol.position.set(-6, 12, 5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  cena.add(sol);
  const contra = new T.DirectionalLight(0x9fc4ff, 0.55); contra.position.set(6, 5, -8); cena.add(contra);

  const mesa = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.35 }));
  mesa.rotation.x = -Math.PI / 2; mesa.position.y = -0.42; mesa.receiveShadow = true; cena.add(mesa);

  const tab = new T.Group(); cena.add(tab);
  const P = T.MeshPhysicalMaterial || T.MeshStandardMaterial;
  const moldura = new T.Mesh(new T.BoxGeometry(9.4, 0.4, 9.4), new P({ map: woodTex(T, '#4a2c18', '#1c0f07', 60, 25), roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25 }));
  moldura.position.y = -0.22; moldura.castShadow = true; moldura.receiveShadow = true; tab.add(moldura);
  const filete = new T.Mesh(new T.BoxGeometry(8.2, 0.02, 8.2), new T.MeshStandardMaterial({ color: 0xb8893c, roughness: 0.3, metalness: 0.4 }));
  filete.position.y = -0.015; tab.add(filete);
  const mk = (t) => new P({ map: t, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3 });
  const CL = [0, 1, 2].map(() => mk(woodTex(T, '#c49a5e', '#7f5628', 44, 30)));
  const ES = [0, 1, 2].map(() => mk(woodTex(T, '#5e3a20', '#24130a', 40, 30)));
  const casas = [];
  for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
    const clara = (f + r) % 2 === 1;
    const s = new T.Mesh(new T.BoxGeometry(0.995, 0.05, 0.995), (clara ? CL : ES)[(f * 3 + r) % 3]);
    s.rotation.y = clara ? 0 : Math.PI / 2;
    s.position.set(f - 3.5, -0.02, 3.5 - r); s.receiveShadow = true;
    s.userData.sq = F[f] + (r + 1);
    tab.add(s); casas.push(s);
  }
  const marcas = [];
  const corMat = {};
  Object.entries(CORES).forEach(([k, c]) => { corMat[k] = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.45 }); });
  function marca(i) {
    if (!marcas[i]) {
      const m = new T.Mesh(new T.PlaneGeometry(0.96, 0.96), corMat.ultimo);
      m.rotation.x = -Math.PI / 2; m.position.y = 0.008; tab.add(m); marcas[i] = m;
    }
    return marcas[i];
  }

  const novaPeca = fabricaPecas(T);
  let pecas = {}; // casa -> {mesh, tipo, cor}
  let anims = [];
  let yaw = opcoes.preta ? Math.PI : 0, yawAlvo = yaw;
  let girar = !!opcoes.girar;
  let clique = null;
  let realces = {};

  function limpar() { Object.values(pecas).forEach((p) => tab.remove(p.mesh)); pecas = {}; anims = []; }
  function colocar(sq, tipo, cor) {
    const mesh = novaPeca(tipo, cor);
    const [x, z] = pos(sq); mesh.position.set(x, 0, z);
    tab.add(mesh); pecas[sq] = { mesh, tipo, cor };
  }
  function posicionar(fen) {
    limpar();
    const linhas = fen.split(' ')[0].split('/');
    linhas.forEach((ln, i) => {
      let f = 0;
      for (const ch of ln) {
        if (/\d/.test(ch)) { f += +ch; continue; }
        colocar(F[f] + (8 - i), ch.toLowerCase(), ch === ch.toUpperCase() ? 'w' : 'b');
        f++;
      }
    });
  }
  function anima(mesh, para) {
    const [x, z] = pos(para);
    anims.push({ mesh, fx: mesh.position.x, fz: mesh.position.z, x, z, t0: performance.now() });
  }
  function mover(m) {
    const p = pecas[m.from]; if (!p) return;
    if (m.flags && m.flags.includes('e')) { const cap = m.to[0] + m.from[1]; if (pecas[cap]) { tab.remove(pecas[cap].mesh); delete pecas[cap]; } }
    if (pecas[m.to]) { tab.remove(pecas[m.to].mesh); delete pecas[m.to]; }
    delete pecas[m.from]; pecas[m.to] = p; anima(p.mesh, m.to);
    if (m.flags && (m.flags.includes('k') || m.flags.includes('q'))) {
      const r = m.from[1]; const de = (m.flags.includes('k') ? 'h' : 'a') + r; const pa = (m.flags.includes('k') ? 'f' : 'd') + r;
      const t = pecas[de]; if (t) { delete pecas[de]; pecas[pa] = t; anima(t.mesh, pa); }
    }
    if (m.promotion) {
      setTimeout(() => { if (pecas[m.to]) { tab.remove(pecas[m.to].mesh); delete pecas[m.to]; colocar(m.to, m.promotion, p.cor); } }, 480);
    }
  }
  function destacar(lista, tipo = 'ultimo') {
    realces[tipo] = lista || [];
    const todas = Object.entries(realces).flatMap(([t, l]) => l.map((sq) => [t, sq]));
    marcas.forEach((m) => { m.visible = false; });
    todas.forEach(([t, sq], i) => { const m = marca(i); m.material = corMat[t] || corMat.ultimo; const [x, z] = pos(sq); m.position.x = x; m.position.z = z; m.visible = true; });
  }

  // girar com o dedo; toque curto = clique numa casa
  const ray = new T.Raycaster(); const v2 = new T.Vector2();
  let arr = null, x0 = 0, andou = 0;
  const c = ren.domElement;
  c.addEventListener('pointerdown', (e) => { arr = e.clientX; x0 = e.clientX; andou = 0; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', (e) => { if (arr == null) return; andou = Math.max(andou, Math.abs(e.clientX - x0)); if (andou > 6) { yawAlvo += (e.clientX - arr) * 0.008; girar = false; } arr = e.clientX; });
  c.addEventListener('pointerup', (e) => {
    const foiClique = andou <= 6; arr = null;
    if (!foiClique || !clique) return;
    const r = c.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    const alvos = casas.concat(Object.values(pecas).map((p) => p.mesh));
    const hit = ray.intersectObjects(alvos, true)[0];
    if (!hit) return;
    let o = hit.object; while (o && !o.userData.sq && o.parent && o.parent !== tab) o = o.parent;
    let sq = o && o.userData.sq;
    if (!sq) { const ent = Object.entries(pecas).find(([, p]) => p.mesh === o); sq = ent && ent[0]; }
    if (sq) clique(sq);
  });

  function tamanho() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    ren.setSize(w, h, false); cam.aspect = w / h;
    const ar = w / h; const d = ar < 1 ? 16 : ar < 1.4 ? 13.8 : 12.6;
    cam.position.set(0, d * 0.92, d * 0.5); cam.lookAt(0, -0.4, 0.25); cam.updateProjectionMatrix();
  }
  new ResizeObserver(tamanho).observe(el); tamanho();
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(agora) {
    requestAnimationFrame(loop);
    if (!el.offsetParent) return; // tela escondida: não desenha
    if (girar && !reduz) yawAlvo += 0.0025;
    yaw += (yawAlvo - yaw) * 0.12; tab.rotation.y = yaw;
    anims = anims.filter((a) => {
      const k = reduz ? 1 : Math.min(1, (agora - a.t0) / 450);
      const e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
      a.mesh.position.x = a.fx + (a.x - a.fx) * e; a.mesh.position.z = a.fz + (a.z - a.fz) * e; a.mesh.position.y = Math.sin(Math.PI * k) * 0.6;
      return k < 1;
    });
    ren.render(cena, cam);
  }
  requestAnimationFrame(loop);

  return {
    posicionar, mover, destacar,
    peca(sq) { const p = pecas[sq]; return p ? { tipo: p.tipo, cor: p.cor } : null; },
    aoClicar(fn) { clique = fn; },
    vista(preta) { const alvo = preta ? Math.PI : 0; const voltas = Math.round((yawAlvo - alvo) / (2 * Math.PI)); yawAlvo = alvo + voltas * 2 * Math.PI; girar = false; },
    girarSozinho(v) { girar = v; },
    redimensionar: tamanho,
  };
}
