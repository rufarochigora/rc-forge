// node --test tests/   (from the project root)
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFields, validateFiles } from '../src/utils/uploadValidation.js';
import { describeResult } from '../src/utils/describeResult.js';
import { SERVICES, UPLOAD_LIMITS } from '../src/config/engineering.js';

const MB = 1024 * 1024;
const f = (name, size = 1000) => ({ name, size });
const valid = {
  name: 'Tendai', whatsapp: '+263 77 123 4567', email: '', projectTitle: 'Robot', description: 'A robot that follows a line on the floor.',
  requestedDate: '', quantity: '1', consent: true,
};

test('accepts the supported model, drawing and image formats', () => {
  ['a.stl', 'a.3mf', 'a.OBJ', 'a.step', 'a.stp', 'a.pdf', 'a.jpg', 'a.jpeg', 'a.png'].forEach((n) =>
    assert.equal(validateFiles([f(n)], SERVICES.standard).ok, true, n));
});
test('rejects unsupported types, empty files and oversize files, per file', () => {
  const r = validateFiles([f('x.exe'), f('e.stl', 0), f('big.stl', 21 * MB), f('ok.stl')], SERVICES.standard);
  assert.equal(r.ok, false);
  assert.equal(Object.keys(r.perFile).length, 3);
});
test('enforces total size and file count', () => {
  assert.match(validateFiles([f('a.stl', 16 * MB), f('b.stl', 16 * MB)], SERVICES.standard).errors[0], /30 MB/);
  const many = Array.from({ length: UPLOAD_LIMITS.maxFiles + 1 }, (_, i) => f(`p${i}.stl`));
  assert.match(validateFiles(many, SERVICES.standard).errors[0], /up to 8 files/);
});
test('3D printing requires a model file; the other services do not require files', () => {
  assert.equal(validateFiles([], SERVICES.printing).ok, false);
  assert.equal(validateFiles([f('d.pdf')], SERVICES.printing).ok, false);
  assert.equal(validateFiles([f('part.3mf')], SERVICES.printing).ok, true);
  assert.equal(validateFiles([], SERVICES.standard).ok, true);
  assert.equal(validateFiles([], SERVICES.premium).ok, true);
});
test('tells the customer whether files will be attached or sent as restricted links', () => {
  assert.equal(validateFiles([f('a.stl', 14 * MB)], SERVICES.standard).willAttach, true);
  assert.equal(validateFiles([f('a.stl', 16 * MB)], SERVICES.standard).willAttach, false);
});
test('field validation', () => {
  assert.deepEqual(validateFields(valid, SERVICES.standard), {});
  const bad = validateFields({ ...valid, name: '', whatsapp: '12', email: 'x', projectTitle: '', description: 'hi', consent: false }, SERVICES.standard);
  assert.deepEqual(Object.keys(bad).sort(), ['consent', 'description', 'email', 'name', 'projectTitle', 'whatsapp']);
  assert.ok(validateFields({ ...valid, requestedDate: '2020-01-01' }, SERVICES.standard).requestedDate);
  assert.ok(validateFields({ ...valid, quantity: '0' }, SERVICES.printing).quantity);
});
test('result wording never claims files were emailed unless the email succeeded', () => {
  const failed = describeResult({ emailStatus: 'FAILED', fileDelivery: 'STORED', customerEmail: 'SKIPPED' }, true, '');
  assert.ok(failed.attention.length >= 1);
  assert.ok(!failed.good.some((l) => /attached|emailed|notified/i.test(l)));
  const attached = describeResult({ emailStatus: 'SENT', fileDelivery: 'ATTACHED', customerEmail: 'SENT' }, true, 'a@b.co');
  assert.ok(attached.good.some((l) => /attached to the email/.test(l)));
  const links = describeResult({ emailStatus: 'SENT', fileDelivery: 'LINKS', customerEmail: 'SKIPPED' }, true, '');
  assert.ok(links.good.some((l) => /too large to attach/.test(l)));
  const lost = describeResult({ emailStatus: 'SENT', fileDelivery: 'FAILED', customerEmail: 'SKIPPED' }, true, '');
  assert.ok(lost.attention.some((l) => /could not store your files/.test(l)));
});
