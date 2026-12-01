const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const page = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const fallback = fs.readFileSync(path.join(__dirname, '../404.html'), 'utf8');
const script = page.match(/<script>([\s\S]+?)<\/script>/)[1];
const apex = 'https://profiprofit.com';
const preview = 'https://classroom.profiprofit.com/';
const safe = [
  ['', '/'],
  ['?section=dashboard', '/dashboard'],
  ['?section=students', '/students'],
  ['?section=materials', '/materials']
];
const stopped = [
  '#student=fake-invitation',
  '#access_token=fake&refresh_token=fake&type=recovery',
  '?code=fake',
  '?error=access_denied',
  '?token=fake',
  '?student=fake',
  '?section=materials&code=fake',
  '?section=materials&section=students',
  '?section=__proto__',
  '?section=https%3A%2F%2Fexample.invalid',
  '?next=https%3A%2F%2Fexample.invalid',
  '?live=fake',
  '?builder=pronunciation',
  '?section=materials#student=fake'
];

function run(url, framed = false) {
  const calls = [];
  const nodes = {
    message: { textContent: '' },
    destination: { href: apex + '/', rel: 'noreferrer' }
  };
  const window = { location: { href: url, replace(value) { calls.push(value); } } };
  window.self = window;
  window.top = framed ? {} : window;
  vm.runInNewContext(script, { URL, window, document: { getElementById: id => nodes[id] } });
  return { calls, nodes };
}

for (const [suffix, target] of safe) {
  test('maps known route ' + suffix, () => {
    const { calls, nodes } = run(preview + suffix);
    assert.deepEqual(calls, [apex + target]);
    assert.equal(nodes.destination.href, apex + target);
  });
}

for (const suffix of stopped) {
  test('does not forward ' + suffix, () => {
    const { calls, nodes } = run(preview + suffix);
    assert.deepEqual(calls, []);
    assert.equal(nodes.destination.href, apex + '/');
    assert.doesNotMatch(nodes.message.textContent, /fake|example\.invalid/);
  });
}

test('supports the final root and index paths', () => {
  for (const base of ['https://classroom.profiprofit.com/', 'https://classroom.profiprofit.com/index.html']) {
    assert.deepEqual(run(base + '?section=materials').calls, [apex + '/materials']);
  }
});

test('unknown paths remain manual', () => {
  assert.deepEqual(run('https://classroom.profiprofit.com/unknown').calls, []);
});

test('never automatically navigates a frame', () => {
  const { calls, nodes } = run(preview + '?section=students', true);
  assert.deepEqual(calls, []);
  assert.equal(nodes.destination.target, '_blank');
  assert.match(nodes.destination.rel, /noopener/);
});

test('manual navigation suppresses the referrer', () => {
  assert.match(page, /<meta name="referrer" content="no-referrer">/);
  assert.match(page, /rel="noreferrer"/);
});

test('Pages fallback uses the same redirect policy', () => {
  assert.equal(page, fallback);
});

for (const [from, to] of Object.entries({
  '/dashboard': '/dashboard', '/calendar': '/dashboard', '/students': '/students',
  '/materials': '/materials', '/settings': '/settings'
})) {
  test('maps a direct path ' + from, () => {
    assert.deepEqual(run(new URL(from, preview).href).calls, [apex + to]);
  });
}

test('direct routes with legacy credentials remain manual', () => {
  assert.deepEqual(run(new URL('/materials?token=fake', preview).href).calls, []);
  assert.deepEqual(run(new URL('/materials#access_token=fake', preview).href).calls, []);
});

test('legacy iframe endpoint remains manual', () => {
  assert.deepEqual(run(new URL('/classroom.html?widget=22', preview).href).calls, []);
});
