/* Prüfungen aus tests.html auf der Kommandozeile ausführen. Aufruf: node tests-node.js
   Liest den Testcode aus tests.html, stellt eine minimale DOM-Attrappe bereit und zählt ✓/✗. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const lies = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const html = lies('tests.html');
const skripte = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!skripte.length) throw new Error('Kein Testskript in tests.html gefunden');
const el = { insertAdjacentHTML() {}, appendChild() {}, style: {}, innerHTML: '', textContent: '' };
const ctx = { console, document: { getElementById: () => el, createElement: () => ({ style: {}, appendChild() {} }), body: el, title: '' },
  navigator: {}, localStorage: { getItem: () => null, setItem() {} }, Blob: function () {}, URL: { createObjectURL: () => '' } };
ctx.window = ctx; ctx.self = ctx; vm.createContext(ctx);
['core.js', 'beispiele.js'].forEach(f => vm.runInContext(lies(f), ctx, { filename: f }));
skripte.forEach((s, i) => vm.runInContext(s, ctx, { filename: 'tests.html#' + (i + 1) }));
const P = ctx.PROTOKOLL;
if (!P) throw new Error('Testprotokoll fehlt (window.PROTOKOLL)');
P.eintraege.filter(e => !e.ok).forEach(e => console.log(`✗ ${e.gruppe}: ${e.groesse}\n    soll: ${e.soll}\n     ist: ${e.ist}`));
console.log(`${P.total - P.failed} bestanden, ${P.failed} fehlgeschlagen`);
process.exitCode = P.failed || !P.total ? 1 : 0;
