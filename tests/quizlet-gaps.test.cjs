'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const E = require(path.join(root, 'engine.js'));

test('toTSV produces 2-column Quizlet TSV without tabs/newlines in fields', () => {
  const tsv = E.toTSV([
    { front: 'a\tb\nc', back: ' x\ty ' },
    { front: 'two', back: 'hai' },
  ]);
  assert.equal(tsv, 'a b c\tx y\ntwo\thai');
});

test('manifest is installable and wired into index/sw', () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.display, 'standalone');
  assert.ok(m.icons.some(i => i.sizes === '512x512'));
  assert.ok(m.icons.some(i => i.sizes === '192x192'));
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /rel="manifest"/);
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(sw, /manifest\.webmanifest/);
  const version = html.match(/src="app\.js\?v=(\d+)"/)[1];
  assert.ok(sw.includes(`recall-desk-shell-v${version}'`));
  for(const [,asset] of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css)\?v=\d+)"/g)){
    assert.ok(sw.includes(`'./${asset}'`),`Missing offline asset: ${asset}`);
  }
});

test('the Anki reader and its worker dependencies are available offline', () => {
  const read = file => fs.readFileSync(path.join(root, file), 'utf8');
  const importer = read('anki-import.js');
  const workerURL = importer.match(/new Worker\('(\.\/anki-worker\.js\?v=\d+)'\)/)[1];
  const sw = read('sw.js');
  assert.ok(sw.includes(`'${workerURL}'`));
  assert.ok(fs.statSync(path.join(root, workerURL.split('?')[0])).size > 0);
  for(const asset of ['vendor/sql-wasm.js', 'vendor/sql-wasm.wasm', 'vendor/fflate.js', 'vendor/fzstd-0.1.1.js']){
    assert.ok(sw.includes(`'./${asset}'`),`Missing offline worker dependency: ${asset}`);
    assert.ok(fs.statSync(path.join(root, asset)).size > 0);
  }
});
