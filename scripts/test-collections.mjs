import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { collectionHash, readCollectionHash, parseCollection, readSavedCollections, upsertCollection, sampleCollections } from '../lib/collections.ts';
const books = JSON.parse(readFileSync(new URL('../data/books.json', import.meta.url))).filter(b => b.status !== 'draft');
const ids = books.map(b => b.id);
const shelf = { ...sampleCollections[0], title: '心中的书架 📚 & stories', byline: 'Reader', description: 'A shelf with spaces, #, %, and accents: café.' };

test('a shared snapshot reconstructs without sender storage and preserves Unicode and order', () => {
  const hash = collectionHash(shelf);
  assert.deepEqual(readCollectionHash(hash, ids), shelf);
  const edited = { ...shelf, title: 'A later edit', bookIds: [...shelf.bookIds].reverse() };
  assert.notDeepEqual(readCollectionHash(hash, ids), edited);
});
test('all example shelves contain available public books', () => {
  sampleCollections.forEach(sample => assert.deepEqual(parseCollection(sample, ids), sample));
});
test('malformed, oversized, unknown, duplicate, empty and future-version share payloads are rejected', () => {
  for (const hash of ['#collection=%ZZ', '#collection=null', '#collection=' + 'x'.repeat(12001), '#other=hello']) assert.equal(readCollectionHash(hash, ids), null);
  for (const candidate of [
    { ...shelf, version: 2 }, { ...shelf, title: '  ' }, { ...shelf, bookIds: [] },
    { ...shelf, bookIds: ['unknown-book'] }, { ...shelf, bookIds: [ids[0], ids[0]] },
    { ...shelf, bookIds: ids.slice(0, 13) }, { ...shelf, title: 'x'.repeat(81) },
    { ...shelf, description: 'x'.repeat(241) }, { ...shelf, byline: 'x'.repeat(41) },
    { ...shelf, theme: 'arbitrary' },
  ]) assert.equal(readCollectionHash(collectionHash(candidate), ids), null);
});
test('saves reload, edits replace only their own record, and making a copy preserves the original', () => {
  const first = { ...shelf, id: 'first' };
  const second = { ...sampleCollections[1], id: 'second' };
  const persisted = readSavedCollections(JSON.stringify([first, second]), ids);
  const edited = { ...first, title: 'Edited title', bookIds: [...first.bookIds].reverse() };
  assert.deepEqual(upsertCollection(persisted, edited), [edited, second]);
  const copy = { ...edited, id: 'third' };
  assert.deepEqual(upsertCollection(persisted, copy), [copy, first, second]);
  assert.deepEqual(persisted, [first, second]);
  assert.deepEqual(readSavedCollections(null, ids), []);
});
test('unreadable storage is rejected rather than mistaken for an empty library', () => {
  for (const raw of ['oops', '{}', '[null]', JSON.stringify([{ ...shelf }]), JSON.stringify([{ ...shelf, id: 'same' }, { ...shelf, id: 'same' }])]) assert.throws(() => readSavedCollections(raw, ids));
});
test('the local shelf limit allows edits but rejects extra collections', () => {
  const full = Array.from({ length: 30 }, (_, i) => ({ ...shelf, id: String(i) }));
  assert.throws(() => upsertCollection(full, { ...shelf, id: 'new' }));
  assert.equal(upsertCollection(full, { ...shelf, id: '0', title: 'Edited' })[0].title, 'Edited');
});
test('unknown properties do not cross the share boundary', () => {
  const extra = { ...shelf, privateNotes: 'not for sharing', id: 'local-id' };
  assert.deepEqual(parseCollection(extra, ids), shelf);
  assert.equal(collectionHash(extra), collectionHash(shelf));
});
