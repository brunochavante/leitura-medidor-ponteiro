'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'leitura-medidor-ponteiro-v2.3.html'), 'utf8');
const inicio = html.indexOf('/*INICIO-LOGICA-PURA*/');
const fim = html.indexOf('/*FIM-LOGICA-PURA*/');
assert(inicio >= 0 && fim > inicio, 'bloco de lógica pura não encontrado');
const pura = new Function(html.slice(inicio, fim) +
  ';return {fracaoPonteiro,zoomAncora,difAngPuro,analisarRadialCinza,normalizarGraus,fracaoMascara,pontoMascara,leituraSoMascara};')();

// Zoom ancorado: o ponto sob o cursor permanece sob o cursor.
{
  const destino = pura.zoomAncora({ x: 120, y: 80 }, 200, 140, 1, 2.5);
  assert.strictEqual((120 + 200) * 2.5 - 200, destino.x + 0); // mesma fórmula, valor esperado
  const mundoAntes = (120 + 200) / 1;
  const mundoDepois = (destino.x + 200) / 2.5;
  assert(Math.abs(mundoAntes - mundoDepois) < 1e-9, 'zoom deve manter o ponto sob o cursor');
}

// Fração/dígito: entre dois números vale o menor; sentido anti-horário inverte.
{
  const c = { x: 100, y: 100 };
  const ponta = (graus) => ({ x: c.x + Math.sin(graus * Math.PI / 180) * 60, y: c.y - Math.cos(graus * Math.PI / 180) * 60 });
  assert(Math.abs(pura.fracaoPonteiro(c, ponta(0), true, 0) - 0) < 1e-9);
  assert.strictEqual(Math.floor(pura.fracaoPonteiro(c, ponta(3.7 * 36), true, 0)), 3);
  assert.strictEqual(Math.floor(pura.fracaoPonteiro(c, ponta(-3.7 * 36), false, 0)), 3);
  assert.strictEqual(pura.fracaoPonteiro(c, c, true, 0), null);
}

// Medidor sintético em tons de cinza: anel, traços, cubo central e ponteiro.
function medidorSintetico({ anguloGraus, centro = { x: 120, y: 120 }, raio = 82, ruido = 0, reflexo = false, ponteiros = null }) {
  const n = 240;
  const v = new Float32Array(n * n);
  let semente = 42;
  const aleatorio = () => { semente = (semente * 1103515245 + 12345) % 2147483648; return semente / 2147483648; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let tom = 232 - Math.round(18 * x / n); // iluminação desigual
    const dx = x - centro.x, dy = y - centro.y, r = Math.hypot(dx, dy);
    if (Math.abs(r - raio) < 2.5) tom = 40; // anel do mostrador
    for (let t = 0; t < 10; t++) { // traços dos números
      const a = t * Math.PI / 5;
      const tx = centro.x + Math.sin(a) * raio * 0.86, ty = centro.y - Math.cos(a) * raio * 0.86;
      if (Math.hypot(x - tx, y - ty) < 5) tom = 55;
    }
    const lista = ponteiros || [anguloGraus];
    for (const graus of lista) {
      const a = graus * Math.PI / 180;
      const ux = Math.sin(a), uy = -Math.cos(a);
      const proj = dx * ux + dy * uy;
      const perp = Math.abs(dx * uy - dy * ux);
      if (proj > -16 && proj < raio * 0.92 && perp < 2.6) tom = 25; // ponteiro
    }
    if (r < raio * 0.2) tom = 35; // cubo/eixo
    if (reflexo && x > centro.x + 18 && x < centro.x + 70 && y > centro.y - 78 && y < centro.y - 30) {
      tom = Math.min(255, tom + 150); // reflexo simulado apaga parte do mostrador
    }
    if (ruido) tom += Math.round((aleatorio() - 0.5) * 2 * ruido);
    v[y * n + x] = Math.max(0, Math.min(255, tom));
  }
  return { v, n };
}

function conferirLeitura(opcoes, L, centroMascara) {
  const { v, n } = medidorSintetico(opcoes);
  const r = pura.analisarRadialCinza(v, n, centroMascara || opcoes.centro || { x: 120, y: 120 }, L);
  assert(r, `sem leitura para ângulo ${opcoes.anguloGraus}`);
  const esperado = opcoes.anguloGraus * Math.PI / 180;
  const erro = pura.difAngPuro(r.a, esperado);
  assert(erro < 0.14, `ângulo ${opcoes.anguloGraus}: erro ${(erro * 180 / Math.PI).toFixed(1)}°`);
  assert(r.q >= 0.35 && r.q <= 1, 'confiança fora do intervalo');
  return r;
}

// Ângulos conhecidos, escalas e centro da máscara deslocado.
for (const graus of [10, 74, 133, 205, 288, 342]) conferirLeitura({ anguloGraus: graus }, 58);
conferirLeitura({ anguloGraus: 96, raio: 64 }, 46);
conferirLeitura({ anguloGraus: 250, raio: 96 }, 68);
conferirLeitura({ anguloGraus: 160 }, 58, { x: 128, y: 113 }); // máscara fora do centro
conferirLeitura({ anguloGraus: 30, ruido: 14 }, 58);
conferirLeitura({ anguloGraus: 190, reflexo: true }, 58);

// Sem ponteiro legível ou com dois ponteiros opostos: inconclusivo, sem inventar.
{
  const branco = new Float32Array(240 * 240).fill(240);
  assert.strictEqual(pura.analisarRadialCinza(branco, 240, { x: 120, y: 120 }, 58), null);
  const { v, n } = medidorSintetico({ anguloGraus: 40, ponteiros: [40, 220] });
  const r = pura.analisarRadialCinza(v, n, { x: 120, y: 120 }, 58);
  assert(r === null || r.q < 0.8, 'ambiguidade não pode virar leitura confiante');
}

// Cálculo guiado pela máscara: girar a máscara muda o zero e, portanto, o dígito,
// mesmo com a direção absoluta do ponteiro na foto parada.
{
  const centro = { x: 200, y: 180 };
  // Ponteiro apontando para 3,7 com zero no topo (horário).
  let r = pura.leituraSoMascara(centro, 80, 0, true, 3.7 * 36);
  assert(Math.abs(r.fracao - 3.7) < 1e-9 && r.digito === 3 && r.z === 0);
  // Mesma direção na foto, máscara girada +36°: o zero anda um número, leitura vira 2,7.
  r = pura.leituraSoMascara(centro, 80, 36, true, 3.7 * 36);
  assert(Math.abs(r.fracao - 2.7) < 1e-9 && r.digito === 2 && r.z === 36,
    'girar a máscara deve mudar o zero/cálculo');
  // Máscara girada -18° (foto inclinada): direção 3,7*36-18 lê 3,7.
  r = pura.leituraSoMascara(centro, 80, -18, true, 3.7 * 36 - 18);
  assert(Math.abs(r.fracao - 3.7) < 1e-9 && r.digito === 3);
  // Anti-horário: direção espelhada em relação ao zero da máscara.
  r = pura.leituraSoMascara(centro, 80, 20, false, 20 - 6.2 * 36);
  assert(Math.abs(r.fracao - 6.2) < 1e-9 && r.digito === 6);
  // Centro da máscara é a referência: mover o centro move c/t sem mudar a fração.
  const r2 = pura.leituraSoMascara({ x: 260, y: 90 }, 50, 20, false, 20 - 6.2 * 36);
  assert(Math.abs(r2.fracao - r.fracao) < 1e-9 && r2.c.x === 260 && r2.c.y === 90);
  assert(Math.abs(Math.hypot(r2.t.x - r2.c.x, r2.t.y - r2.c.y) - 50) < 1e-9);
  // Consistência com fracaoPonteiro usando z = rotação da máscara.
  assert(Math.abs(pura.fracaoPonteiro(r.c, r.t, false, r.z) - r.fracao) < 1e-9);
}

// Só pela máscara funciona sem imagem detectável: fundo branco/ruído não lê pela
// imagem, mas a geometria da máscara calcula nos dois sentidos.
{
  const branco = new Float32Array(240 * 240).fill(240);
  assert.strictEqual(pura.analisarRadialCinza(branco, 240, { x: 120, y: 120 }, 58), null);
  let semente = 7; const ruido = new Float32Array(240 * 240);
  for (let i = 0; i < ruido.length; i++) {
    semente = (semente * 1103515245 + 12345) % 2147483648;
    ruido[i] = 200 + (semente / 2147483648) * 40; // ruído claro, sem ponteiro
  }
  assert.strictEqual(pura.analisarRadialCinza(ruido, 240, { x: 120, y: 120 }, 58), null);
  for (const [cw, posicao] of [[true, 0.4], [true, 5.9], [false, 8.3], [false, 1.1]]) {
    const rotacao = 24; // máscara alinhada a foto inclinada
    const direcao = rotacao + (cw ? 1 : -1) * posicao * 36;
    const r = pura.leituraSoMascara({ x: 120, y: 120 }, 70, rotacao, cw, direcao);
    assert(Math.abs(r.fracao - posicao) < 1e-9, `só máscara cw=${cw} posição ${posicao}`);
    assert.strictEqual(r.digito, Math.floor(posicao) % 10);
  }
}

// Caminho por imagem respeita o zero da máscara: ponteiro detectado em ângulo
// absoluto conhecido, lido contra máscara girada, não contra o topo da foto.
{
  const rotacao = 30, posicao = 4.6; // horário
  const anguloFoto = rotacao + posicao * 36;
  const { v, n } = medidorSintetico({ anguloGraus: anguloFoto });
  const det = pura.analisarRadialCinza(v, n, { x: 120, y: 120 }, 58);
  assert(det, 'detecção sintética falhou');
  const direcaoDetectada = pura.normalizarGraus(det.a * 180 / Math.PI);
  const f = pura.fracaoMascara(direcaoDetectada, rotacao, true);
  assert(Math.abs(f - posicao) < 0.15, `imagem com zero da máscara: esperado ~${posicao}, veio ${f}`);
  // Se ignorasse a máscara (zero no topo), leria ~5,43: dígito errado.
  assert(Math.abs(pura.fracaoMascara(direcaoDetectada, 0, true) - posicao) > 0.5);
}

console.log('OK: zoom ancorado, fração/dígito, leitura radial sintética e cálculo guiado pela máscara passaram.');
