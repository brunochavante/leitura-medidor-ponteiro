'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'leitura-medidor-ponteiro-v2.3.html'), 'utf8');

// Sintaxe de todos os scripts embutidos.
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
assert(scripts.length >= 2, 'scripts embutidos não encontrados');
scripts.forEach((s) => new Function(s));

// Offline: nenhum recurso externo.
assert(!/<script[^>]+src=/i.test(html), 'script externo encontrado');
assert(!/<link[^>]+href=/i.test(html), 'folha externa encontrada');
assert(!/https?:\/\//i.test(html), 'URL externa encontrada');

// Interação desktop/celular.
assert(/addEventListener\('wheel'[\s\S]*?\{passive:false\}\)/.test(html), 'wheel com passive:false ausente');
assert(html.includes("addEventListener('pointerdown'"), 'pointerdown ausente');
assert(html.includes("addEventListener('pointermove'"), 'pointermove ausente');
assert(html.includes('touch-action:none'), 'touch-action none ausente');
assert(html.includes('id="modoMover"') && html.includes('id="modoMarcar"'), 'modos de interação ausentes');
assert(html.includes('id="zmais"') && html.includes('id="zmenos"') && html.includes('id="zpc"'), 'botões/indicador de zoom ausentes');
assert(html.includes('foto-pinca') && html.includes('mascara-pinca'), 'pinça foto/máscara ausente');

// Autoria, versão e regras preservadas.
assert(html.includes('Bruno Eugênio Teixeira dos Santos Chavante'), 'autoria removida');
assert(html.includes('versão 2.3') && html.includes('Versão 2.3'), 'versão 2.3 ausente');
assert(html.includes('inconclusivo'), 'estado inconclusivo removido');
assert(!html.includes('gerado por IA'), 'texto proibido pelo padrão Bruno');

// Cálculo guiado pela máscara: dois caminhos explícitos e zero sincronizado.
assert(html.includes('id="lm"') && html.includes('Ler pela imagem na máscara'), 'botão imagem na máscara ausente');
assert(html.includes('id="lms"') && html.includes('Calcular só pela máscara'), 'botão só máscara ausente');
assert(html.includes('id="md"') && html.includes('linha laranja'), 'linha indicadora do ponteiro ausente');
assert(html.includes('function calcularSoMascara()'), 'calcularSoMascara ausente');
assert(html.includes('function reaplicarMascara('), 'reaplicarMascara ausente');
assert(/d\.z=d\.mg\|\|0/.test(html), 'zero não sincroniza com rotação da máscara');
assert(html.includes("origem='mascara-manual'") && html.includes("origem='mascara-imagem'"),
  'origens da máscara ausentes');
assert(html.includes('Foto ruim'), 'instrução de foto ruim ausente');

console.log('OK: sintaxe, offline, interação, máscara guiada, autoria e versão conferidos.');
