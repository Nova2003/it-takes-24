import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const html = read('dist/it-takes-24.html').toString();

function embedded(name) {
  const prefix = 'const ' + name + '=';
  const index = html.indexOf(prefix);
  assert(index >= 0, 'Missing ' + name);
  const end = html.indexOf(';', index);
  return JSON.parse(html.slice(index + prefix.length, end));
}

test('the release has no external resource references or debug entry point', () => {
  assert.match(html, /<title>it takes 24<\/title>/);
  assert.doesNotMatch(html, /\/\*(ASSETS|STYLE|CODE)\*\/|LICENSE_HERE|window\.game=/);
  assert.doesNotMatch(html, /<(?:script|link|img|audio|video)\b[^>]*(?:src|href)=["'](?!data:)|@import\s/i);
  assert(html.includes(read('node_modules/three/LICENSE').toString()));
});

test('all nine rigs and their animations round-trip through the HTML', () => {
  const pack = embedded('PACK');
  const clips = {
    captain: ['Command', 'Watch'],
    cody: ['Idle', 'Buckle', 'Vault', 'Reload', 'Scramble'],
    cutie: ['Fear', 'Pilot', 'Point', 'Dodge', 'Plush'],
    duke: ['Breach', 'Bubbles', 'Dart', 'Vortex', 'Sink'],
    heli: ['Spin', 'Wind', 'BreakAway'],
    may: ['Idle', 'Jump', 'Roll', 'Fly', 'Start'],
    nailong: ['Cackle', 'Glare', 'Charge', 'Breath', 'Tumble'],
    rocket: ['DoorOpen', 'Trail'],
    rose: ['Idle', 'Hug', 'Hold']
  };
  const ids = Object.keys(clips);
  assert.deepEqual(Object.keys(pack).sort(), ids);
  for (const name of ids) {
    const data = gunzipSync(Buffer.from(pack[name], 'base64'));
    assert(data.equals(read('glb/' + name + '.glb')), name);
    assert.equal(data.toString('ascii', 0, 4), 'glTF');
    assert.equal(data.readUInt32LE(4), 2);
    assert.equal(data.readUInt32LE(8), data.length);
    assert.equal(data.toString('ascii', 16, 20), 'JSON');
    const doc = JSON.parse(data.toString('utf8', 20, 20 + data.readUInt32LE(12)));
    assert(doc.skins?.length && doc.animations?.length, name);
    for (const required of clips[name]) {
      assert(doc.animations.some(action => action.name === required), name + ' / ' + required);
    }
    assert(![...doc.buffers, ...(doc.images ?? [])].some(asset => asset.uri), name);
    assert(doc.meshes.every(mesh => mesh.primitives.every(p => 'COLOR_0' in p.attributes)), name);
  }
});

test('sound cuts and curved cup artwork are embedded in full', () => {
  const recordings = embedded('RECORDS');
  assert.deepEqual(Object.keys(recordings).sort(), ['amaterasu','bellow','chuckle','tempest']);
  for (const [id, encoded] of Object.entries(recordings)) {
    assert(Buffer.from(encoded, 'base64').equals(read('materials/' + id + '.mp3')), id);
  }
  const paths = [...read('materials/Siren.svg').toString().matchAll(/<path class="st[01]" d="([^"]+)"/g)]
    .map(match => match[1].replace(/\s+/g, ' '));
  assert.equal(paths.length, 2);
  assert.deepEqual(embedded('SIREN'), paths);
});
