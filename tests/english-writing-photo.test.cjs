const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../src/english-writing-photo.js'), 'utf8');

function camera({encode, decode = async () => {}}) {
  const dimensions = [], released = [], drawn = [];
  const canvas = {
    getContext: () => ({fillRect() {}, drawImage: (...args) => drawn.push(args)}),
    toBlob(callback) { dimensions.push([this.width, this.height]); callback(encode(dimensions.length)); }
  };
  const window = {};
  const url = {createObjectURL: () => 'blob:original-camera-file', revokeObjectURL: value => released.push(value)};
  class Image {
    naturalWidth = 4032;
    naturalHeight = 3024;
    decode = decode;
  }
  vm.runInNewContext(source, {window, URL:url, Image, document:{createElement: () => canvas}});
  return {photo:window.EnglishWritingPhoto, dimensions, released, drawn};
}

test('camera previews and uploads use the same resized canvas image, independent of file metadata', async () => {
  const original = {name:'page.jpg',type:'image/jpeg',size:3_200_000,exif:'test metadata'};
  const converted = new Blob(['encoded canvas pixels'],{type:'image/webp'});
  const {photo, dimensions, released, drawn} = camera({encode:attempt => attempt===1 ? {type:'image/webp',size:2_000_000} : converted});
  assert.equal(await photo.prepare(original),converted);
  assert.deepEqual(dimensions,[[1600,1200],[1280,960]]);
  assert.equal(drawn.length,2);
  assert.deepEqual(released,['blob:original-camera-file']);
});

test('unreadable or unsupported photos never become attachments', async () => {
  const {photo,released} = camera({decode:async () => {throw Error('Unreadable');}});
  await assert.rejects(photo.prepare({type:'image/svg+xml',size:40,name:'page.svg'}), /Choose a photo/);
  await assert.rejects(photo.prepare({type:'image/png',size:30_000_000,name:'page.png'}), /smaller/);
  assert.equal(released.length,0);
  await assert.rejects(photo.prepare({type:'image/heic',size:150_000,name:'page.heic'}), /JPEG or PNG/);
  assert.deepEqual(released,['blob:original-camera-file']);
});
