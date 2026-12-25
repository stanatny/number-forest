const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { mkdir, mkdtemp, writeFile, symlink, rm } = require('node:fs/promises');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { deflateSync } = require('node:zlib');
const lessons = require('../src/ai-lessons.js');
const { prepare } = require('../src/ai-requests.js');

const PROJECT = path.resolve(__dirname, '..');
const KEY = 'fake-only-test-key-123456789';
const DS = 'https://api.deepseek.com';
const OR = 'https://openrouter.ai/api/v1';
const modulePromise = import(pathToFileURL(path.join(PROJECT, 'scripts/ai-connector.mjs')).href);
const jsonResponse = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
const chatResponse = (text = '你好，我们一起找红帽子吧。', extra = {}) => ({ model: 'deepseek-flash', choices: [{ finish_reason: 'stop', message: { content: text, reasoning_content: 'Never expose internal reasoning.' } }], usage: { prompt_tokens: 7, completion_tokens: 9, total_tokens: 16, secret: KEY }, ...extra });
const model = (id = 'vendor/free-model:free', image = true) => ({ id, name: 'A model', architecture: { input_modalities: image ? ['text', 'image'] : ['text'], output_modalities: ['text'] }, endpoints: ['/api/v1/chat/completions'], pricing: { prompt: '0', completion: '0', secret: KEY }, supported_parameters: ['max_tokens', 'reasoning'] });
const childWords = {
  'ai-16-stage-1': '我想请故事里的小北来。',
  'ai-16-stage-2': '我想和他坐下来画一条长长的鱼。',
  'ai-17-stage-1': '我们想用积木搭一条小路。',
  'ai-17-stage-3': '只有一盒积木，要你放一块我放一块。',
  'ai-18-stage-1': '我画了一只会飞的小杯子，想给它做展览。',
  'ai-18-stage-3': '我想保留会飞的小杯子这个主意，再说明它能带小纸条。',
  'ai-19-stage-2': '我摆好三块后总会倒，请提醒我先查一个地方，我自己重新摆。',
  'ai-24-stage-1': '我想画一张有长耳朵小车的邀请卡。',
  'ai-24-stage-2': '只帮我想一句邀请的话，车子和背景我自己画。',
};
function currentPlan(course, config) {
  const stages = structuredClone(course.stages), index = stages.findIndex(stage => stage.type === 'live');
  const active = { courseId: course.id, sessionId: 'registry-' + course.id, stageIndex: index, stageSnapshots: stages,
    completedStageIds: stages.slice(0, index).map(stage => stage.id), drafts: {}, results: {} };
  for (const prior of stages.slice(0, index)) if (prior.type === 'plan') {
    if (prior.requireOwnWords || childWords[prior.id]) {
      assert.equal(typeof childWords[prior.id], 'string', prior.id + ' needs actual child-authored fixture text');
      active.drafts[prior.id] = { planMode: 'words', text: childWords[prior.id], selectedIds: [] };
    } else active.drafts[prior.id] = { selectedIds: [prior.choices[0].id] };
  }
  const stage = stages[index];
  return { course, config, active, stage, draft: { text: stage.expressionInput ? '' : stage.prompt } };
}
function sketchPNG(variant = 0) {
  const width = 800, height = 500, stride = 1 + width * 4, raw = Buffer.alloc(height * stride, 255);
  for (let y = 0; y < height; y++) raw[y * stride] = 0;
  for (let x = 80; x <= 440; x++) {
    const center = 100 + Math.floor(x / 3) + variant * 35;
    for (let y = center - 3; y <= center + 3; y++) raw.fill(0, y * stride + 1 + x * 4, y * stride + 1 + x * 4 + 3);
  }
  const crc = buffer => {
    let value = 0xffffffff;
    for (const byte of buffer) { value ^= byte; for (let i = 0; i < 8; i++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1; }
    return (value ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const tag = Buffer.from(type), out = Buffer.alloc(data.length + 12); out.writeUInt32BE(data.length, 0); tag.copy(out, 4); data.copy(out, 8);
    out.writeUInt32BE(crc(Buffer.concat([tag, data])), out.length - 4); return out;
  };
  const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 6;
  const bytes = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
  return { bytes, hash: createHash('sha256').update(bytes).digest('hex'), image: { data: bytes.toString('base64'), mime: 'image/png' } };
}

function wav(seconds = 1, bits = 16) {
  const dataSize = Math.round(16000 * 2 * seconds), b = Buffer.alloc(44 + dataSize);
  b.write('RIFF'); b.writeUInt32LE(b.length - 8, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(16000, 24); b.writeUInt32LE(32000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(bits, 34); b.write('data', 36); b.writeUInt32LE(dataSize, 40);
  return b.toString('base64');
}

function rawRequest(base, pathname, options = {}) {
  const url = new URL(base);
  return new Promise((resolve, reject) => {
    const req = http.request({ host: url.hostname, port: Number(url.port), path: pathname, method: options.method ?? 'GET', headers: options.headers }, res => {
      const chunks = [];
      res.on('data', b => chunks.push(b));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let body; try { body = JSON.parse(text); } catch { body = text; }
        resolve({ status: res.statusCode, headers: res.headers, body, text });
      });
    });
    req.on('error', reject); req.end(options.body);
  });
}

async function harness(t, handler) {
  const { createAiServer } = await modulePromise;
  const folder = path.join(PROJECT, '.local', 'ai-connector-tests'); await mkdir(folder, { recursive: true });
  const parent = await mkdtemp(path.join(folder, 'case-')), root = path.join(parent, 'public');
  await Promise.all(['src', 'styles', 'assets', '.hidden'].map(d => mkdir(path.join(root, d), { recursive: true })));
  await Promise.all([
    writeFile(path.join(root, 'index.html'), '<!doctype html><title>Forest</title>'),
    writeFile(path.join(root, 'sw.js'), '// worker'),
    writeFile(path.join(root, 'LICENSE'), 'test license'),
    writeFile(path.join(root, 'src', 'app.js'), 'window.forest = true;'),
    writeFile(path.join(root, 'assets', 'sample.txt'), 'abcdefghij'),
    writeFile(path.join(root, 'package.json'), '{"private":true}'),
    writeFile(path.join(root, '.hidden', 'secret'), 'hidden'),
    writeFile(path.join(parent, 'outside.txt'), 'outside'),
  ]);
  await symlink(path.join(parent, 'outside.txt'), path.join(root, 'assets', 'linked.txt'));
  await symlink(path.join(parent), path.join(root, 'src', 'linked-dir'));
  const calls = [];
  const fetchImpl = async (url, options) => {
    let body;
    if (typeof options.body === 'string') body = JSON.parse(options.body);
    const call = { url: String(url), options, body }; calls.push(call);
    if (handler) { const answer = await handler(call, calls); if (answer !== undefined) return answer; }
    if (String(url).startsWith(DS + '/models')) return jsonResponse({ data: [{ id: 'deepseek-flash' }, { id: 'deepseek-v4-pro' }] });
    if (String(url).startsWith(OR + '/models/user')) return jsonResponse({ data: [model()] });
    if (String(url).endsWith('/chat/completions')) {
      const image = Array.isArray(body.messages.at(-1).content);
      return jsonResponse(chatResponse(image ? '{"count":2,"colors":["红色","蓝色"]}' : undefined, body.model.includes('/') ? { model: body.model } : {}));
    }
    if (String(url).endsWith('/asr') || String(url).endsWith('/audio/transcriptions')) return jsonResponse({ text: '<|speaker:0|> [兴奋]丽丽看见两块冰。', duration_ms: 1000 });
    throw new Error('Unexpected upstream URL; a mock must handle every call.');
  };
  const server = createAiServer({ root, fetchImpl });
  await new Promise(resolve => server.listen(0, resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await rm(parent, { recursive: true, force: true }); });
  let cookie, csrf;
  async function request(route, { method = 'GET', body, headers = {}, authenticated = true } = {}) {
    const fullHeaders = { ...(authenticated && cookie ? { Cookie: cookie, Origin: base, 'X-AI-CSRF': csrf } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers };
    const response = await fetch(base + '/api/ai' + route, { method, headers: fullHeaders, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await response.text();
    return { status: response.status, body: JSON.parse(text), headers: response.headers, text };
  }
  async function status() {
    const response = await request('/status');
    if (response.headers.get('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
    csrf = response.body.csrfToken;
    return response;
  }
  async function connect(provider = 'deepseek') { return request('/connect', { method: 'POST', body: { provider, key: KEY } }); }
  async function configure(provider = 'deepseek', voiceEnabled = false, selected) {
    await status();
    const draft = await connect(provider); assert.equal(draft.status, 200);
    const chosen = selected ?? draft.body.models[0].id;
    const tested = await request('/test', { method: 'POST', body: { draftId: draft.body.draftId, model: chosen } }); assert.equal(tested.status, 200, tested.text);
    const applied = await request('/apply', { method: 'POST', body: { draftId: draft.body.draftId, model: chosen, voiceEnabled } }); assert.equal(applied.status, 200, applied.text);
    return { draft, tested, applied, chosen };
  }
  async function chat(id = 'request-1', extras = {}) { return request('/chat', { method: 'POST', body: { lessonId: 'ai-01', roundId: 'round-1', requestId: id, input: '说一句我们可以一起观察的话。', ...extras } }); }
  return { server, base, root, calls, request, status, connect, configure, chat, raw: (pathname, options) => rawRequest(base, pathname, options) };
}

test('a new loopback session has no preset config, no cache and secure session/CSRF boundaries', async t => {
  const h = await harness(t);
  assert.equal(h.server.address().address, '127.0.0.1');
  const anonymous = await h.request('/connect', { method: 'POST', body: { provider: 'deepseek', key: KEY }, authenticated: false });
  assert.equal(anonymous.status, 401);
  const fresh = await h.status();
  assert.deepEqual(fresh.body.config, null);
  assert.deepEqual(fresh.body.usage, { requests: 0, transcriptions: 0 });
  assert.deepEqual(fresh.body.limits, { requests: 20, perRound: 3 });
  assert.equal(fresh.body.available, true); assert.match(fresh.body.csrfToken, /^[a-f0-9]{64}$/);
  assert.match(fresh.headers.get('set-cookie'), /HttpOnly; SameSite=Strict; Path=\/api\/ai/);
  assert.equal(fresh.headers.get('cache-control'), 'no-store'); assert.equal(fresh.headers.get('access-control-allow-origin'), null);
  const deniedOrigin = await h.request('/connect', { method: 'POST', headers: { Origin: 'https://example.org' }, body: { provider: 'deepseek', key: KEY } });
  assert.equal(deniedOrigin.status, 403); assert.equal(deniedOrigin.body.error.code, 'ORIGIN_FORBIDDEN');
  for (const headers of [{ 'X-AI-CSRF': '' }, { Origin: '' }, { 'Sec-Fetch-Site': 'cross-site' }, { 'Sec-Fetch-Site': 'same-site' }]) {
    const denied = await h.request('/connect', { method: 'POST', headers, body: { provider: 'deepseek', key: KEY } });
    assert.equal(denied.status, 403);
  }
  const noCsrfGet = await h.request('/models?draftId=anything', { headers: { 'X-AI-CSRF': '' } }); assert.equal(noCsrfGet.status, 403);
  const wrongStatusOrigin = await h.request('/status', { headers: { Origin: 'https://example.org' } }); assert.equal(wrongStatusOrigin.status, 403);
  const wrongHost = await h.raw('/api/ai/status', { headers: { Host: 'evil.example' } });
  assert.equal(wrongHost.status, 421); assert.equal(wrongHost.body.error.code, 'HOST_FORBIDDEN');
  assert.equal(h.calls.length, 0);
});

test('connect, real text/image test, apply and chat honor the contract without key or reasoning disclosure', async t => {
  const h = await harness(t); await h.status();
  const draft = await h.connect();
  assert.deepEqual(draft.body.models.map(m => m.id), ['deepseek-flash', 'deepseek-v4-pro']);
  assert.deepEqual(draft.body.models[0].inputModalities, ['text', 'image']);
  assert.equal(draft.body.models[0].name, 'DeepSeek V4.1 Flash');
  assert.equal(Number.isNaN(Date.parse(draft.body.fetchedAt)), false);
  assert.equal((await h.status()).body.config, null);
  const applyBody = { draftId: draft.body.draftId, model: 'deepseek-flash', voiceEnabled: false };
  assert.equal((await h.request('/apply', { method: 'POST', body: applyBody })).body.error.code, 'TEST_REQUIRED');
  assert.equal((await h.chat()).body.error.code, 'CONFIG_REQUIRED');
  assert.equal((await h.request('/test', { method: 'POST', body: { draftId: draft.body.draftId, model: 'unknown' } })).status, 400);
  const tested = await h.request('/test', { method: 'POST', body: { draftId: draft.body.draftId, model: 'deepseek-flash' } });
  assert.deepEqual(tested.body, { tested: true, capabilities: { text: true, image: true }, model: 'deepseek-flash' });
  const tests = h.calls.filter(c => c.url.endsWith('/chat/completions'));
  assert.equal(tests.length, 2);
  const image = tests[1].body.messages[1].content[1].image_url.url;
  assert.match(image, /^data:image\/png;base64,/); assert.deepEqual(Buffer.from(image.split(',')[1], 'base64').subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const applied = await h.request('/apply', { method: 'POST', body: applyBody });
  assert.match(applied.body.config.connectionId, /^[a-f0-9]{64}$/);
  assert.deepEqual(applied.body.config, { provider: 'deepseek', model: 'deepseek-flash', revision: 1, connectionId: applied.body.config.connectionId, voiceEnabled: false, capabilities: { text: true, image: true } });
  const result = await h.chat(); assert.equal(result.status, 200);
  assert.deepEqual(result.body, { text: '你好，我们一起找红帽子吧。', model: 'deepseek-flash', usage: { prompt_tokens: 7, completion_tokens: 9, total_tokens: 16 }, provider: 'deepseek', source: 'live', requestId: 'request-1', configRevision: 1 });
  assert.equal((await h.status()).body.usage.requests, 3);
  for (const response of [draft, tested, applied, result, await h.status()]) { assert.equal(response.text.includes(KEY), false); assert.equal(response.text.includes('Never expose'), false); }
  for (const call of h.calls) {
    assert.equal(new URL(call.url).hostname, 'api.deepseek.com'); assert.equal(call.options.redirect, 'error'); assert.equal(call.options.headers.Authorization, 'Bearer ' + KEY);
    if (call.body) { assert.deepEqual(call.body.thinking, { type: 'disabled' }); assert.equal(call.body.stream, false); assert.equal(call.body.tools, undefined); assert.equal(call.body.models, undefined); }
  }
  assert.equal((await h.request('/models?draftId=' + draft.body.draftId)).body.error.code, 'DRAFT_EXPIRED');
});

test('every apply gets a new non-secret connection identity, including independent revision-one sessions', async t => {
  const h = await harness(t), first = (await h.configure()).applied.body.config;
  assert.equal(first.revision, 1); assert.match(first.connectionId, /^[a-f0-9]{64}$/);
  assert.equal((await h.status()).body.config.connectionId, first.connectionId);
  assert.equal((await h.chat('old-connection-request')).status, 200);
  const second = (await h.configure()).applied.body.config;
  assert.equal(second.revision, 2); assert.notEqual(second.connectionId, first.connectionId);
  const before = h.calls.length;
  assert.equal((await h.chat('old-connection-request')).body.error.code, 'REQUEST_CONFLICT');
  assert.equal(h.calls.length, before, 'A previous request ID cannot be reused after changing config.');
  const other = await harness(t), fresh = (await other.configure()).applied.body.config;
  assert.equal(fresh.revision, 1); assert.notEqual(fresh.connectionId, first.connectionId); assert.notEqual(fresh.connectionId, second.connectionId);
  for (const server of [h, other]) {
    const status = await server.status(); assert.equal(status.text.includes(KEY), false);
    assert.equal(Object.hasOwn(status.body.config, 'key'), false); assert.equal(Object.hasOwn(status.body.config, 'csrf'), false);
  }
});

test('model refresh invalidates a prior test and user metadata excludes non-chat or secret-bearing fields', async t => {
  const h = await harness(t, call => {
    if (call.url.startsWith(OR + '/models/user')) return jsonResponse({ data: [model(), { ...model('audio-only'), architecture: { input_modalities: ['audio'], output_modalities: ['audio'] } }, { ...model('asr-only'), endpoints: ['/api/v1/audio/transcriptions'] }, { ...model('secret-model'), name: KEY }, { id: KEY }, { id: 'bad model' }] });
  });
  await h.status(); const draft = await h.connect('openrouter');
  assert.equal(draft.status, 200); assert.equal(draft.body.models.length, 2); assert.equal(draft.text.includes(KEY), false);
  assert.deepEqual(draft.body.models[0].pricing, { prompt: '0', completion: '0' });
  assert.deepEqual(draft.body.models[0].supportedParameters, ['max_tokens', 'reasoning']);
  const draftId = draft.body.draftId;
  assert.equal((await h.request('/test', { method: 'POST', body: { draftId, model: model().id } })).status, 200);
  assert.equal((await h.request('/models?draftId=' + draftId)).status, 200);
  assert.equal((await h.request('/apply', { method: 'POST', body: { draftId, model: model().id, voiceEnabled: false } })).body.error.code, 'TEST_REQUIRED');
  for (const call of h.calls.filter(c => c.url.includes('/models/user'))) {
    const url = new URL(call.url); assert.equal(url.searchParams.get('limit'), '1000'); assert.equal(url.searchParams.get('offset'), '0'); assert.equal(url.searchParams.get('output_modalities'), 'text');
  }
});

test('OpenRouter catalog pagination uses the fixed user-filtered endpoint and offset', async t => {
  const h = await harness(t, call => {
    if (call.url.startsWith(OR + '/models/user')) {
      const offset = Number(new URL(call.url).searchParams.get('offset'));
      return jsonResponse({ data: offset === 0 ? Array.from({ length: 1000 }, (_, i) => model('vendor/model-' + i, false)) : [model('vendor/last', false)] });
    }
  });
  await h.status(); const draft = await h.connect('openrouter');
  assert.equal(draft.status, 200); assert.equal(draft.body.models.length, 1001);
  assert.deepEqual(h.calls.map(c => new URL(c.url).searchParams.get('offset')), ['0', '1000']);
});

test('a requestId is idempotent across concurrent and later retries, and conflicts never resubmit', async t => {
  let resolveChat, startChat;
  const started = new Promise(resolve => { startChat = resolve; });
  let hold = false;
  const h = await harness(t, async call => {
    if (hold && call.url.endsWith('/chat/completions')) { startChat(); return new Promise(resolve => { resolveChat = () => resolve(jsonResponse(chatResponse())); }); }
  });
  await h.configure(); hold = true;
  const first = h.chat('same-request', { lessonId: 'ai-12' }); await started;
  const duplicate = h.chat('same-request', { lessonId: 'ai-12' });
  const busy = await h.chat('another-request', { lessonId: 'ai-12' }); assert.equal(busy.body.error.code, 'REQUEST_BUSY');
  resolveChat(); const [a, b] = await Promise.all([first, duplicate]);
  assert.equal(a.status, 200); assert.deepEqual(a.body, b.body);
  const count = h.calls.length;
  assert.deepEqual((await h.chat('same-request', { lessonId: 'ai-12' })).body, a.body); assert.equal(h.calls.length, count);
  const conflict = await h.chat('same-request', { lessonId: 'ai-12', input: '不同内容' }); assert.equal(conflict.body.error.code, 'REQUEST_CONFLICT'); assert.equal(h.calls.length, count);
  assert.equal((await h.status()).body.usage.requests, 3);
});

test('per-round and session limits include tests and failed upstream calls, without repeated charges on retry', async t => {
  const h = await harness(t); await h.configure();
  for (let i = 0; i < 3; i++) assert.equal((await h.chat('round-' + i, { lessonId: 'ai-12' })).status, 200);
  assert.equal((await h.chat('round-overflow', { lessonId: 'ai-12' })).body.error.code, 'ROUND_LIMIT');
  for (let i = 0; i < 15; i++) assert.equal((await h.chat('session-' + i, { lessonId: 'ai-12', roundId: 'new-round-' + i })).status, 200);
  assert.equal((await h.status()).body.usage.requests, 20);
  const before = h.calls.length;
  assert.equal((await h.chat('session-overflow', { lessonId: 'ai-12', roundId: 'fresh-round' })).body.error.code, 'REQUEST_LIMIT');
  assert.equal(h.calls.length, before);
  assert.equal((await h.chat('round-0', { lessonId: 'ai-12' })).status, 200); assert.equal(h.calls.length, before);
});

test('only authored lessons are accepted and each course round enforces its own call budget', async t => {
  let failChat = false;
  const h = await harness(t, call => {
    if (failChat && call.url.endsWith('/chat/completions')) return jsonResponse({ error: { message: 'failure' } }, 503);
  });
  await h.configure(); const before = h.calls.length;
  assert.equal((await h.chat('unknown-lesson', { lessonId: 'ai-99' })).body.error.code, 'LESSON_NOT_FOUND');
  assert.equal(h.calls.length, before);
  assert.equal((await h.chat('one-call')).status, 200);
  assert.equal((await h.chat('one-call-overflow')).body.error.code, 'ROUND_LIMIT');
  assert.equal((await h.chat('two-1', { lessonId: 'ai-06' })).status, 200);
  failChat = true;
  assert.equal((await h.chat('two-failed', { lessonId: 'ai-06' })).status, 502);
  const used = h.calls.length;
  assert.equal((await h.chat('two-overflow', { lessonId: 'ai-06' })).body.error.code, 'ROUND_LIMIT');
  assert.equal(h.calls.length, used, 'Failed calls consume the course budget and overflow never sends upstream.');
  assert.equal((await h.chat('two-failed', { lessonId: 'ai-06' })).status, 502);
  assert.equal(h.calls.length, used, 'A retry returns the same failure even after the course budget was reached.');
});

test('the local connector recognizes all twelve current registry IDs without invoking a real upstream', async t => {
  const current = lessons.list(), expected = Array.from({ length: 12 }, (_, i) => 'ai-' + String(i + 13).padStart(2, '0'));
  assert.deepEqual(current.map(course => course.id), expected);
  assert.ok(current.every(course => !course.legacy));
  const h = await harness(t), { applied } = await h.configure();
  const before = h.calls.length;
  for (const course of current) {
    const fixture = currentPlan(course, applied.body.config), plan = prepare({ ...fixture, makeId: () => 'current-' + course.id });
    assert.equal(plan.canSend, true, course.id + ': ' + plan.reason);
    for (const id of fixture.stage.conditionStageIds || []) if (fixture.active.drafts[id]?.planMode === 'words') {
      assert.ok(plan.input.includes(childWords[id]), id + ' must forward the child’s actual words rather than a selected card');
    }
    const response = await h.chat('current-' + course.id, { lessonId: course.id, roundId: 'registry-' + course.id,
      input: plan.input, context: plan.context });
    assert.equal(response.status, 200, course.id + ': ' + response.text);
    assert.equal(response.body.source, 'live');
  }
  assert.equal(h.calls.length - before, 12, 'each accepted current ID reaches only the injected fetch implementation');
  assert.equal((await h.status()).body.usage.requests, 14, 'two connection tests plus twelve classroom calls');
});

test('a one-required-interaction current lesson leaves one explicit new attempt and rejects a third charge', async t => {
  const course = lessons.get('ai-13');
  assert.equal(course.maxCalls, 2); assert.equal(course.stages.filter(stage => stage.type === 'live' && !stage.optional).length, 1);
  const h = await harness(t), { applied } = await h.configure();
  const stages = structuredClone(course.stages), stageIndex = stages.findIndex(stage => stage.type === 'live'), stage = stages[stageIndex];
  const active = { courseId: course.id, sessionId: 'explicit-new-round', stageIndex, stageSnapshots: stages,
    completedStageIds: stages.slice(0, stageIndex).map(stage => stage.id), drafts: {}, results: {} };
  for (const prior of stages.slice(0, stageIndex)) if (prior.type === 'plan') active.drafts[prior.id] = { selectedIds: [prior.choices[0].id] };
  const config = applied.body.config, draft = { text: stage.prompt };
  const first = prepare({ course, active, stage, draft, config, makeId: () => 'current-first' });
  assert.equal(first.canSend, true); assert.equal(first.remaining, 2);
  const send = plan => h.chat(plan.requestId, { lessonId: course.id, roundId: active.sessionId, input: plan.input, context: plan.context });
  const remember = (plan, response) => {
    const bucket = active.results[stage.id] || (active.results[stage.id] = { live: [], rehearsal: [], replay: [] });
    bucket.live.push({ sessionId: active.sessionId, source: 'live', status: 'received', reviewed: true,
      requestId: plan.requestId, provider: config.provider, requestedModel: config.model, model: response.body.model,
      confirmedText: plan.input, text: response.body.text });
    Object.assign(draft, { requestId: plan.requestId, attemptInput: plan.input, contextStamp: plan.contextStamp });
  };
  const response = await send(first); assert.equal(response.status, 200); remember(first, response);
  let allocated = 0;
  const makeId = () => { allocated++; return 'current-explicit-new'; };
  const implicit = prepare({ course, active, stage, draft, config, makeId });
  assert.equal(implicit.canSend, false); assert.equal(implicit.newAttemptRequired, true); assert.equal(allocated, 0);
  const second = prepare({ course, active, stage, draft, config, makeId, newAttempt: true });
  assert.equal(second.canSend, true); assert.equal(second.remaining, 1); assert.equal(allocated, 1);
  const secondResponse = await send(second); assert.equal(secondResponse.status, 200); remember(second, secondResponse);
  const before = h.calls.length;
  assert.deepEqual((await send(second)).body, secondResponse.body, 'a repeated HTTP delivery is still the same attempt');
  const third = prepare({ course, active, stage, draft, config, makeId, newAttempt: true });
  assert.equal(third.canSend, false); assert.equal(third.remaining, 0); assert.equal(allocated, 1);
  const overflow = await h.chat('current-third-forced', { lessonId: course.id, roundId: active.sessionId });
  assert.equal(overflow.status, 429); assert.equal(overflow.body.error.code, 'ROUND_LIMIT');
  assert.equal(h.calls.length, before, 'neither a duplicate nor a forced over-budget call contacts upstream');
  assert.equal((await h.status()).body.usage.requests, 4);
});

test('current two-required and optional-help courses share the hard three-call round ceiling, including a failed attempt', async t => {
  let failNext = false;
  const h = await harness(t, call => {
    if (failNext && call.url.endsWith('/chat/completions')) { failNext = false; return jsonResponse({ error: { message: 'injected failure' } }, 503); }
  });
  await h.configure();
  for (const [id, required, optional] of [['ai-17', 2, 0], ['ai-19', 1, 1]]) {
    const course = lessons.get(id), live = course.stages.filter(stage => stage.type === 'live');
    assert.equal(course.maxCalls, 3); assert.equal(live.filter(stage => !stage.optional).length, required);
    assert.equal(live.filter(stage => stage.optional).length, optional);
    const roundId = 'three-ceiling-' + id;
    for (let attempt = 1; attempt <= 3; attempt++) {
      const expectedStatus = id === 'ai-19' && attempt === 3 ? 502 : 200;
      failNext = expectedStatus === 502;
      const response = await h.chat(id + '-attempt-' + attempt, { lessonId: id, roundId });
      assert.equal(response.status, expectedStatus);
    }
    const before = h.calls.length, overflow = await h.chat(id + '-fourth', { lessonId: id, roundId });
    assert.equal(overflow.status, 429); assert.equal(overflow.body.error.code, 'ROUND_LIMIT');
    assert.equal(h.calls.length, before);
  }
  assert.equal((await h.status()).body.usage.requests, 8, 'two tests and six distinct classroom attempts, with no fourth calls');
});

test('a child sketch PNG reaches the injected upstream byte-for-byte; changed image identity conflicts and untested vision never calls upstream', async t => {
  const h = await harness(t), { applied } = await h.configure(), firstImage = sketchPNG(), changedImage = sketchPNG(1);
  const f = currentPlan(lessons.get('ai-16'), applied.body.config);
  const firstDrawing = { version: 1, strokes: [[[100, 250], [550, 500]]] };
  f.draft = { text: '这是我想和小北一起画的长鱼。', drawing: firstDrawing, drawingAttached: true, drawingHash: firstImage.hash };
  const plan = prepare({ ...f, makeId: () => 'child-sketch-request' });
  assert.equal(plan.canSend, true); assert.match(plan.input, /看不清时只问一个简短问题/);
  assert.ok(plan.input.includes(childWords['ai-16-stage-1'])); assert.ok(plan.input.includes(childWords['ai-16-stage-2']));
  const payload = { lessonId: f.course.id, roundId: f.active.sessionId, input: plan.input, context: plan.context, image: firstImage.image };
  const before = h.calls.length, first = await h.chat(plan.requestId, payload);
  assert.equal(first.status, 200); assert.equal(h.calls.length, before + 1);
  const message = h.calls.at(-1).body.messages.at(-1);
  assert.deepEqual(message.content[0], { type: 'text', text: plan.input });
  assert.equal(message.content[1].type, 'image_url');
  const sentURL = message.content[1].image_url.url;
  assert.equal(sentURL, 'data:image/png;base64,' + firstImage.image.data);
  assert.deepEqual(Buffer.from(sentURL.split(',')[1], 'base64'), firstImage.bytes);
  assert.equal(createHash('sha256').update(Buffer.from(sentURL.split(',')[1], 'base64')).digest('hex'), firstImage.hash);
  const sent = h.calls.length;
  assert.deepEqual((await h.chat(plan.requestId, payload)).body, first.body); assert.equal(h.calls.length, sent);
  const changed = prepare({ ...f, draft: { ...f.draft, drawing: { version: 1, strokes: [[[100, 320], [550, 570]]] }, drawingHash: changedImage.hash } });
  assert.equal(changed.canSend, true); assert.equal(changed.input, plan.input);
  assert.notEqual(changedImage.hash, firstImage.hash); assert.notEqual(changed.contextStamp, plan.contextStamp, 'image-only changes must invalidate the confirmation identity');
  const conflict = await h.chat(plan.requestId, { ...payload, image: changedImage.image });
  assert.equal(conflict.status, 409); assert.equal(conflict.body.error.code, 'REQUEST_CONFLICT'); assert.equal(h.calls.length, sent);
  assert.equal((await h.status()).body.usage.requests, 3, 'one PNG call, excluding the two connection tests');

  const noVision = await harness(t), textOnly = await noVision.configure('deepseek', false, 'deepseek-v4-pro');
  assert.deepEqual(textOnly.applied.body.config.capabilities, { text: true, image: false });
  assert.equal(prepare({ ...f, config: textOnly.applied.body.config }).canSend, false);
  const gatedCalls = noVision.calls.length, usage = (await noVision.status()).body.usage.requests;
  const denied = await noVision.chat('forced-sketch-without-vision', payload);
  assert.equal(denied.status, 400); assert.equal(denied.body.error.code, 'VISION_NOT_ENABLED');
  assert.equal(noVision.calls.length, gatedCalls); assert.equal((await noVision.status()).body.usage.requests, usage);
});

test('bounded context is forwarded as real user/assistant turns and remains part of idempotent payloads', async t => {
  const h = await harness(t); await h.configure();
  const context = [{ input: '请写小海豹和红帽子的开头。', output: '小海豹戴着红帽子走向冰屋。' }, { input: '帽子被风吹走了，接一句。', output: '小海豹跑向飘走的红帽子。' }];
  const response = await h.chat('context-request', { lessonId: 'ai-12', context });
  assert.equal(response.status, 200);
  const call = h.calls.at(-1);
  assert.deepEqual(call.body.messages.map(m => m.role), ['system', 'user', 'assistant', 'user', 'assistant', 'user']);
  assert.deepEqual(call.body.messages.slice(1), [
    { role: 'user', content: context[0].input }, { role: 'assistant', content: context[0].output },
    { role: 'user', content: context[1].input }, { role: 'assistant', content: context[1].output },
    { role: 'user', content: '说一句我们可以一起观察的话。' },
  ]);
  const before = h.calls.length;
  assert.deepEqual((await h.chat('context-request', { lessonId: 'ai-12', context })).body, response.body);
  assert.equal((await h.chat('context-request', { lessonId: 'ai-12', context: context.slice(0, 1) })).body.error.code, 'REQUEST_CONFLICT');
  for (const invalid of [null, {}, [context[0], context[0], context[0]], [{ input: '字'.repeat(1201), output: '回应' }], [{ input: '请求', output: '字'.repeat(601) }], [{ input: '请求', output: '回应', role: 'system' }], [{ input: '', output: '回应' }], [{ input: '请求' }]]) {
    const result = await h.chat('invalid-context', { lessonId: 'ai-12', context: invalid });
    assert.equal(result.status, 400); assert.equal(result.body.error.code, 'INVALID_CONTEXT');
  }
  assert.equal(h.calls.length, before);
  assert.equal((await h.status()).body.usage.requests, 3);
});

test('upstream failures, truncated/empty/oversized answers and key echoes cannot enable or leak', async t => {
  let mode = 'upstream';
  const h = await harness(t, call => {
    if (!call.url.endsWith('/chat/completions')) return;
    if (mode === 'upstream') return jsonResponse({ error: { message: KEY + ' internal upstream details' } }, 401);
    if (mode === 'empty') return jsonResponse(chatResponse(null));
    if (mode === 'length') return jsonResponse(chatResponse('还没说完', { choices: [{ finish_reason: 'length', message: { content: '还没说完' } }] }));
    if (mode === 'oversize') return jsonResponse(chatResponse('字'.repeat(601)));
    if (mode === 'key') return jsonResponse(chatResponse('secret: ' + KEY));
    if (mode === 'reasoning') return jsonResponse(chatResponse('<think>reasoning</think>你好'));
  });
  await h.status(); const draftId = (await h.connect()).body.draftId;
  for (mode of ['upstream', 'empty', 'length', 'oversize', 'key', 'reasoning']) {
    const failed = await h.request('/test', { method: 'POST', body: { draftId, model: 'deepseek-v4-pro' } });
    assert.equal(failed.status, 502); assert.equal(failed.text.includes(KEY), false); assert.equal(failed.text.includes('internal upstream'), false);
    assert.equal((await h.request('/apply', { method: 'POST', body: { draftId, model: 'deepseek-v4-pro', voiceEnabled: false } })).body.error.code, 'TEST_REQUIRED');
  }
  mode = 'normal';
  assert.equal((await h.request('/test', { method: 'POST', body: { draftId, model: 'deepseek-v4-pro' } })).status, 200);
  assert.equal((await h.request('/apply', { method: 'POST', body: { draftId, model: 'deepseek-v4-pro', voiceEnabled: false } })).status, 200);
  mode = 'upstream'; const failed = await h.chat('failed-request'); assert.equal(failed.status, 502);
  const before = h.calls.length; mode = 'normal';
  assert.deepEqual((await h.chat('failed-request')).body, failed.body); assert.equal(h.calls.length, before);
  assert.equal((await h.status()).body.usage.requests, 8);
});

test('declared vision must pass the actual image JSON check, not only a text ping', async t => {
  const h = await harness(t, call => {
    if (Array.isArray(call.body?.messages?.at(-1).content)) return jsonResponse(chatResponse('{"count":3,"colors":["红色","蓝色"]}'));
  });
  await h.status(); const draftId = (await h.connect()).body.draftId;
  const failed = await h.request('/test', { method: 'POST', body: { draftId, model: 'deepseek-flash' } });
  assert.equal(failed.body.error.code, 'VISION_TEST_FAILED');
  assert.equal((await h.request('/apply', { method: 'POST', body: { draftId, model: 'deepseek-flash', voiceEnabled: false } })).body.error.code, 'TEST_REQUIRED');
  assert.equal((await h.status()).body.config, null);
});

test('foreign network errors cannot impersonate safe local errors or expose raw details', async t => {
  const h = await harness(t, () => { throw Object.assign(new Error(KEY + ' raw network detail'), { status: 500, code: 'FOREIGN_NETWORK_ERROR' }); });
  await h.status(); const result = await h.connect();
  assert.equal(result.status, 502); assert.equal(result.body.error.code, 'UPSTREAM_FAILED');
  assert.equal(result.text.includes(KEY), false); assert.equal(result.text.includes('raw network'), false); assert.equal(result.text.includes('FOREIGN_NETWORK_ERROR'), false);
});

test('input/media validation prevents URLs, unsupported fields, excessive input and untested vision', async t => {
  const h = await harness(t); const setup = await h.configure('deepseek', false, 'deepseek-v4-pro');
  assert.deepEqual(setup.applied.body.config.capabilities, { text: true, image: false });
  assert.deepEqual((await h.status()).body.config.capabilities, { text: true, image: false });
  const before = h.calls.length;
  assert.equal((await h.chat('too-long', { input: '字'.repeat(1201) })).status, 400);
  assert.equal((await h.chat('unknown-url', { url: 'https://example.org' })).status, 400);
  assert.equal((await h.chat('vision', { image: { data: 'https://example.org/image.png', mime: 'image/png' } })).body.error.code, 'VISION_NOT_ENABLED');
  assert.equal(h.calls.length, before);
  const invalidConnect = await h.request('/connect', { method: 'POST', body: { provider: 'https://evil.example', key: KEY } }); assert.equal(invalidConnect.status, 400);
  assert.equal((await h.request('/apply', { method: 'POST', body: { draftId: setup.draft.body.draftId, model: 'deepseek-flash', voiceEnabled: true } })).status, 404);
  await h.request('/config', { method: 'DELETE' }); await h.configure();
  const mediaBefore = h.calls.length;
  for (const image of [{ data: 'https://example.org/image.png', mime: 'image/png' }, { data: 'AAAA', mime: 'image/png' }, { data: 'AAAA', mime: 'image/svg+xml' }, { data: 'AAAA', mime: 'image/webp', url: 'https://example.org' }, { data: Buffer.alloc(1024 * 1024 + 1).toString('base64'), mime: 'image/png' }]) {
    const result = await h.chat('bad-image', { image }); assert.ok([400, 413].includes(result.status));
  }
  assert.equal(h.calls.length, mediaBefore);
  const testCall = h.calls.find(c => Array.isArray(c.body?.messages?.at(-1).content));
  const image = { data: testCall.body.messages[1].content[1].image_url.url.split(',')[1], mime: 'image/png' };
  assert.equal((await h.chat('valid-image', { image })).status, 200);
});

test('DeepSeek voice requires explicit opt-in, validates WAV and uses only official multipart ASR', async t => {
  const h = await harness(t); await h.configure('deepseek', false);
  const payload = { audio: wav(), format: 'wav' };
  const before = h.calls.length;
  assert.equal((await h.request('/transcribe', { method: 'POST', body: payload })).body.error.code, 'VOICE_DISABLED'); assert.equal(h.calls.length, before);
  await h.configure('deepseek', true);
  for (const body of [{ ...payload, format: 'mp3' }, { audio: wav(1, 8), format: 'wav' }, { audio: wav(20.01), format: 'wav' }, { audio: 'AAAA', format: 'wav' }, { ...payload, model: 'paid/asr' }]) {
    assert.equal((await h.request('/transcribe', { method: 'POST', body })).status, 400);
  }
  const result = await h.request('/transcribe', { method: 'POST', body: payload });
  assert.deepEqual(result.body, { text: '丽丽看见两块冰。', durationMs: 1000, provider: 'deepseek', source: 'transcription' });
  assert.equal(result.body.text.includes('栗栗'), false, 'A recognizer homophone must not be silently rewritten to a presumed name.');
  const call = h.calls.at(-1); assert.equal(call.url, DS + '/v1/tools/asr');
  assert.equal(call.options.body instanceof FormData, true); const file = call.options.body.get('file');
  assert.equal(file.type, 'audio/wav'); assert.equal(file.name, 'speech.wav'); assert.equal(Buffer.from(await file.arrayBuffer()).toString('base64'), payload.audio);
  assert.equal(call.options.headers['Content-Type'], undefined, 'fetch must generate the multipart boundary.');
  const status = (await h.status()).body; assert.equal(status.usage.transcriptions, 1); assert.equal(status.usage.requests, 4);
});

test('OpenRouter ASR is fixed to the free model, counted separately, and never falls back on failure', async t => {
  let broken = false;
  const h = await harness(t, call => {
    if (broken && call.url.endsWith('/audio/transcriptions')) return jsonResponse({ error: { message: 'No free provider ' + KEY } }, 503);
  });
  await h.configure('openrouter', true);
  for (let i = 0; i < 9; i++) assert.equal((await h.request('/transcribe', { method: 'POST', body: { audio: wav(0.01), format: 'wav' } })).status, 200);
  broken = true;
  const failed = await h.request('/transcribe', { method: 'POST', body: { audio: wav(0.01), format: 'wav' } }); assert.equal(failed.status, 502); assert.equal(failed.text.includes(KEY), false);
  const before = h.calls.length;
  assert.equal((await h.request('/transcribe', { method: 'POST', body: { audio: wav(0.01), format: 'wav' } })).body.error.code, 'TRANSCRIPTION_LIMIT'); assert.equal(h.calls.length, before);
  const asr = h.calls.filter(c => c.url.endsWith('/audio/transcriptions')); assert.equal(asr.length, 10);
  for (const call of asr) { assert.equal(call.url, OR + '/audio/transcriptions'); assert.equal(call.body.model, 'fish-audio/transcribe-2-pro:free'); assert.deepEqual(Object.keys(call.body), ['model', 'input_audio']); }
  const status = (await h.status()).body; assert.deepEqual(status.usage, { requests: 2, transcriptions: 10 });
  for (const call of h.calls.filter(c => c.url.endsWith('/chat/completions'))) {
    assert.deepEqual(call.body.reasoning, { enabled: false, exclude: true }); assert.deepEqual(call.body.provider, { require_parameters: true });
    assert.equal(call.body.tools, undefined); assert.equal(call.body.models, undefined); assert.equal(call.body.plugins, undefined);
  }
});

test('disconnect destroys active/draft keys and aborts an in-flight connection without resurrection', async t => {
  let start, release; const started = new Promise(resolve => { start = resolve; }); let hold = false, aborted = false;
  const h = await harness(t, call => {
    if (hold && call.url.endsWith('/models')) {
      call.options.signal.addEventListener('abort', () => { aborted = true; }); start();
      return new Promise(resolve => { release = () => resolve(jsonResponse({ data: [{ id: 'deepseek-flash' }] })); });
    }
  });
  const setup = await h.configure();
  await h.request('/config', { method: 'DELETE' });
  assert.equal((await h.status()).body.config, null); assert.equal((await h.chat('after-clear')).body.error.code, 'CONFIG_REQUIRED');
  assert.equal((await h.request('/test', { method: 'POST', body: { draftId: setup.draft.body.draftId, model: 'deepseek-flash' } })).body.error.code, 'DRAFT_EXPIRED');
  hold = true; const pending = h.connect(); await started;
  assert.equal((await h.request('/config', { method: 'DELETE' })).status, 200); assert.equal(aborted, true);
  release(); const ended = await pending; assert.equal(ended.status, 504);
  assert.equal((await h.status()).body.config, null);
  assert.equal(ended.text.includes(KEY), false);
});

test('static serving is restricted, traversal/hidden/symlinks/unknown hosts are denied and ranges work', async t => {
  const h = await harness(t);
  for (const pathname of ['/', '/index.html', '/src/app.js', '/sw.js', '/LICENSE']) assert.equal((await h.raw(pathname)).status, 200, pathname);
  for (const pathname of ['/package.json', '/scripts/ai-connector.mjs', '/.hidden/secret', '/assets/../package.json', '/assets/%2e%2e/package.json', '/assets/%2e%2e%2fpackage.json', '/assets/%252e%252e/package.json', '/src/.hidden.js', '/assets/linked.txt', '/src/linked-dir/outside.txt', '/assets', '//evil.example/index.html']) assert.ok([403, 404, 421].includes((await h.raw(pathname)).status), pathname);
  const host = await h.raw('/', { headers: { Host: 'localhost:' + h.server.address().port } }); assert.equal(host.status, 421);
  const head = await h.raw('/assets/sample.txt', { method: 'HEAD' }); assert.equal(head.status, 200); assert.equal(head.text, ''); assert.equal(head.headers['content-length'], '10');
  const range = await h.raw('/assets/sample.txt', { headers: { Range: 'bytes=2-5' } }); assert.equal(range.status, 206); assert.equal(range.text, 'cdef'); assert.equal(range.headers['content-range'], 'bytes 2-5/10');
  assert.equal((await h.raw('/assets/sample.txt', { headers: { Range: 'bytes=100-200' } })).status, 416);
  assert.equal((await h.raw('/index.html', { method: 'POST' })).status, 405);
  assert.equal(h.calls.length, 0);
});

test('the server refuses wildcard/LAN binding and the CLI requires an explicit --port', async () => {
  const { createAiServer } = await modulePromise;
  const server = createAiServer({ root: PROJECT, fetchImpl: () => { throw new Error('must not call'); } });
  assert.throws(() => server.listen(0, '0.0.0.0'), /Only 127/);
  assert.throws(() => server.listen(0, '192.168.1.2'), /Only 127/);
  assert.throws(() => server.listen('8080'), /numeric port/);
  await new Promise(resolve => server.close(resolve));
  const cli = spawnSync(process.execPath, ['scripts/ai-connector.mjs'], { cwd: PROJECT, encoding: 'utf8' });
  assert.equal(cli.status, 1); assert.match(cli.stderr, /--port/); assert.equal(cli.stdout, '');
});

test('writing review uses the configured model and the authored lesson, and accepts only a draft for a writing step', async t => {
  const review = {
    verdict: 'incorrect',
    criteria: [{id:'room',status:'met'}, {id:'bring',status:'missing'}, {id:'language',status:'met'}],
    feedback: 'Your friend knows which room to go to.', nextStep: 'Look at the club card for what to bring.'
  };
  const h = await harness(t, ({body}) => {
    if (body?.messages?.at(-1).content === JSON.stringify({draft: 'Meet in Room 3.'})) {
      return jsonResponse(chatResponse(JSON.stringify(review)));
    }
  });
  await h.configure('deepseek', false, 'deepseek-v4-pro');
  const payload = {lessonId: 'primary-1-book-club', stepIndex: 2, draft: 'Meet in Room 3.'};
  const post = body => h.request('/english-review', {method: 'POST', body});
  const before = h.calls.length;
  for (const invalid of [{...payload, stepIndex: 0}, {...payload, draft: ' '}, {...payload, messages: []}, {...payload, draft: 'x'.repeat(4001)}]) {
    assert.equal((await post(invalid)).status, 400);
  }
  assert.equal(h.calls.length, before);
  const response = await post(payload);
  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(response.body.text), review);
  const {body} = h.calls.at(-1);
  assert.equal(body.model, 'deepseek-v4-pro');
  assert.match(body.messages[0].content, /room three/i);
  assert.deepEqual(JSON.parse(body.messages[1].content), {draft: payload.draft});
});

test('a writing photo is read only on a vision-tested connection and is never graded as an image', async t => {
  let result = '{"status":"readable","text":"Bring a boook."}';
  const h = await harness(t, ({body}) => {
    if (body?.messages?.[0]?.content?.includes('Transcribe only the learner')) return jsonResponse(chatResponse(result));
  });
  const payload = {lessonId:'primary-1-book-club', stepIndex:2, image:sketchPNG().image};
  const post = data => h.request('/english-photo',{method:'POST',body:data});
  await h.configure('deepseek', false, 'deepseek-v4-pro');
  const beforeTextOnly = h.calls.length;
  assert.equal((await post(payload)).body.error.code,'VISION_NOT_ENABLED');
  assert.equal(h.calls.length,beforeTextOnly);
  await h.configure('deepseek', false, 'deepseek-flash');
  const before = h.calls.length;
  for (const invalid of [{...payload,stepIndex:0},{...payload,draft:'a saved draft'},{...payload,image:{mime:'image/png',data:'x'}}]) {
    assert.equal((await post(invalid)).status,400);
  }
  assert.equal(h.calls.length,before);
  assert.deepEqual((await post(payload)).body,{status:'readable',text:'Bring a boook.'});
  const request = h.calls.at(-1).body;
  assert.equal(request.messages[1].content[1].image_url.url,'data:image/png;base64,'+payload.image.data);
  assert.ok(!request.messages[0].content.includes('Room 3'));
  result='{"verdict":"correct"}';
  assert.equal((await post(payload)).body.error.code,'UNUSABLE_TRANSCRIPT');
  result='{"status":"unclear","text":""}';
  assert.deepEqual((await post(payload)).body,{status:'unclear',text:''});
});

test('the family connector reviews a numbered paper using that paper’s published writing task', async t => {
  const draft = 'I found a small yellow bag on the steps.';
  const h = await harness(t, ({body}) => {
    if (body?.messages?.at(-1).content === JSON.stringify({draft})) {
      return jsonResponse(chatResponse('{"verdict":"incorrect","criteria":[{"id":"content","status":"partial"},{"id":"organisation","status":"met"},{"id":"language","status":"met"}],"feedback":"Sam knows what the bag looks like.","nextStep":"Tell Sam when to collect it."}'));
    }
  });
  await h.configure('deepseek', false, 'deepseek-v4-pro');
  const request = lessonId => h.request('/english-review', {method:'POST',body:{lessonId,stepIndex:0,draft}});
  assert.equal((await request('practice-a2-4')).status, 400);
  assert.equal((await request('practice-a2-1')).status, 200);
  assert.match(h.calls.at(-1).body.messages[0].content, /friend Sam left a bag/);
});

test('manual connections validate the authored activity and return only a complete educational verdict',async t=>{
  let content,requestBody;
  const h=await harness(t,({body})=>{
    if(body?.messages?.[0].content.includes('儿童 AI 通识课的反馈老师')){
      requestBody=body;
      return jsonResponse(chatResponse(content));
    }
  });
  const task={courseId:'ai-13',taskId:'application',answer:'我想请 AI 给我两个名字，我挑一个。'};
  const submit=(payload=task)=>h.request('/activity-review',{method:'POST',body:payload});
  await h.status();
  assert.equal((await submit()).body.error.code,'CONFIG_REQUIRED');
  await h.configure('deepseek');
  const before=h.calls.length;
  for(const extra of [{criteria:['替换评分规则']},{taskId:'invented'},{answer:' '},{answer:'画'.repeat(401)}]){
    assert.equal((await submit({...task,...extra})).status,400);
  }
  assert.equal(h.calls.length,before);
  const result={verdict:'met',feedback:'你让 AI 提两个名字，再自己挑一个。',nextStep:''};
  content=JSON.stringify(result);
  const successful=await submit();
  assert.equal(successful.status,200);assert.deepEqual(successful.body,result);
  assert.equal(requestBody.response_format.type,'json_object');
  assert.equal(requestBody.model,'deepseek-flash');
  assert.equal(JSON.parse(requestBody.messages[1].content).answer,task.answer);
  content='做得真棒！';
  const malformed=await submit();
  assert.equal(malformed.status,502);assert.equal(malformed.body.error.code,'UNUSABLE_REVIEW');
  assert.equal(malformed.text.includes(content),false);
  content=JSON.stringify({...result,feedback:KEY}).replace(KEY,'\\u0066'+KEY.slice(1));
  const echoed=await submit();
  assert.equal(echoed.body.error.code,'UNUSABLE_REVIEW');
  assert.equal(echoed.text.includes(KEY),false);
});

test('manual review checks the child’s quotations against the correct version of the task',async t=>{
  let content,upstream;
  const h=await harness(t,({body})=>{
    if(body?.messages?.[0].content.includes('儿童 AI 通识课的反馈老师')){
      upstream=body;return jsonResponse(chatResponse(content));
    }
  });
  await h.status();await h.configure('deepseek');
  const submit=(taskId,answer)=>h.request('/activity-review',{method:'POST',body:{courseId:'ai-19',taskId,answer}});
  const lessons=require('../src/ai-lessons');
  const current=lessons.get('ai-19').learningCheck.application;
  const model={verdict:'met',feedback:'你说出了办法。',nextStep:''};
  content=JSON.stringify({...model,evidence:current.criteria.map(()=>'')});
  const partial=await submit(current.id,'给我一点提示');
  assert.equal(partial.status,200);assert.equal(partial.body.verdict,'revise');
  assert.equal(partial.body.nextStep,current.followUps[0]);
  assert.ok(upstream.messages[0].content.includes(current.prompt));
  content=JSON.stringify({...model,evidence:current.criteria.map((_,i)=>i===0?'这个问题是模型补出来的':'')});
  assert.equal((await submit(current.id,'给我一点提示')).body.error.code,'UNUSABLE_REVIEW');
  assert.ok(upstream.messages[0].content.includes(current.materials[0].text));
  const previous=lessons.assessmentFor('ai-19','application-method-v2').application;
  content=JSON.stringify({...model,evidence:previous.criteria.map(()=>'')});
  assert.equal((await submit(previous.id,'给我一点提示')).body.nextStep,previous.followUps[0]);
  assert.ok(upstream.messages[0].content.includes(previous.prompt));
  assert.ok(!upstream.messages[0].content.includes(current.materials[0].text));
  content=JSON.stringify(model);
  const legacy=await submit('application','给我一点提示');
  assert.equal(legacy.status,200);assert.deepEqual(legacy.body,model);
  assert.match(upstream.messages[0].content,/谜底/);assert.ok(!upstream.messages[0].content.includes(current.prompt));
});

test('the family connector resolves fresh speaking-and-writing tasks by approved ID and step',async t=>{
  const draft='At the tree, let us play a song.';
  const h=await harness(t,({body})=>{
    if(body?.messages?.at(-1).content===JSON.stringify({draft}))return jsonResponse(chatResponse('Reviewed'));
    if(body?.messages?.[0]?.content?.includes('Transcribe only the learner'))return jsonResponse(chatResponse('{"status":"readable","text":"Play!"}'));
  });
  await h.configure('deepseek',false,'deepseek-flash');
  const request=(lessonId,stepIndex)=>h.request('/english-review',{method:'POST',body:{lessonId,stepIndex,draft}});
  const before=h.calls.length;
  assert.equal((await request('transfer-7-1-a',0)).status,400);
  assert.equal((await request('transfer-1-1-b',1)).status,400);
  assert.equal(h.calls.length,before);
  assert.equal((await request('transfer-1-1-b',0)).status,200);
  const messages=h.calls.at(-1).body.messages;
  assert.match(messages[0].content,/Meet by the big tree/);
  assert.ok(!messages[0].content.includes('red table'));
  assert.deepEqual(JSON.parse(messages[1].content),{draft});
  const photo=await h.request('/english-photo',{method:'POST',body:{lessonId:'transfer-1-1-b',stepIndex:0,image:sketchPNG().image}});
  assert.deepEqual(photo.body,{status:'readable',text:'Play!'});
});
