import http from 'node:http';
import { createReadStream } from 'node:fs';
import { lstat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import AiLessons from '../src/ai-lessons.js';
import aiRequests from '../src/ai-requests.js';
import englishCourses from '../src/english-roadmap.js';
import practiceWriting from '../src/english-practice-writing.js';
import writingReview from '../src/english-writing-review.js';

// This process is an explicitly started, loopback-only companion to the static
// application. Nothing here reads environment credentials or writes credentials.
const API = '/api/ai';
const COOKIE = 'forest_ai_session';
const SESSION_TTL = 30 * 60_000;
const MAX_LIFETIME = 8 * 60 * 60_000;
const DRAFT_TTL = 10 * 60_000;
const MAX_BYTES = 1024 * 1024;
const BODY_LIMIT = 1_450_000;
const LIMITS = Object.freeze({ requests: 20, perRound: 3 });
const PROVIDERS = Object.freeze({
  deepseek: { models: 'https://api.deepseek.com/models', chat: 'https://api.deepseek.com/chat/completions', asr: 'https://api.deepseek.com/v1/tools/asr' },
  openrouter: { models: 'https://openrouter.ai/api/v1/models/user', chat: 'https://openrouter.ai/api/v1/chat/completions', asr: 'https://openrouter.ai/api/v1/audio/transcriptions' },
});
const ASR_MODEL = 'fish-audio/transcribe-2-pro:free';
const SAFE_ERROR = Symbol('safe local error');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const idPattern = /^[a-zA-Z0-9][a-zA-Z0-9._:/@+-]{0,199}$/;
const shortId = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,119}$/;
const fail = (status, code, message) => Object.assign(new Error(message), { status, code, [SAFE_ERROR]: true });
const secret = () => randomBytes(32).toString('hex');
const equal = (a, b) => typeof a === 'string' && typeof b === 'string' && Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const chars = value => [...value].length;
const publicConfig = config => config ? { provider: config.provider, model: config.model, revision: config.revision, connectionId: config.connectionId, voiceEnabled: config.voiceEnabled, capabilities: { text: config.capabilities.text === true, image: config.capabilities.image === true } } : null;

function decodeBase64(value) {
  if (typeof value !== 'string' || !value || value.length > Math.ceil(MAX_BYTES / 3) * 4 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) throw fail(400, 'INVALID_MEDIA', '媒体数据格式不正确。');
  const buffer = Buffer.from(value, 'base64');
  if (!buffer.length || buffer.length > MAX_BYTES) throw fail(413, 'MEDIA_TOO_LARGE', '媒体文件不能超过 1 MB。');
  return buffer;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const kind = Buffer.from(type), result = Buffer.alloc(data.length + 12);
  result.writeUInt32BE(data.length); kind.copy(result, 4); data.copy(result, 8);
  result.writeUInt32BE(crc32(Buffer.concat([kind, data])), data.length + 8);
  return result;
}

function testImage() {
  const width = 128, height = 64, pixels = Buffer.alloc((width * 3 + 1) * height, 255);
  for (let y = 0; y < height; y++) {
    pixels[y * (width * 3 + 1)] = 0;
    for (let x = 0; x < width; x++) {
      const color = y >= 12 && y < 52 && x >= 12 && x < 52 ? [255, 0, 0] : y >= 12 && y < 52 && x >= 76 && x < 116 ? [0, 0, 255] : [255, 255, 255];
      for (let c = 0; c < 3; c++) pixels[y * (width * 3 + 1) + 1 + x * 3 + c] = color[c];
    }
  }
  const header = Buffer.alloc(13); header.writeUInt32BE(width); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', header), pngChunk('IDAT', deflateSync(pixels)), pngChunk('IEND', Buffer.alloc(0))]).toString('base64');
}
const TEST_PNG = testImage();

function validateImage(image) {
  if (!image || typeof image !== 'object' || Object.keys(image).some(k => !['data', 'mime'].includes(k)) || !['image/png', 'image/webp'].includes(image.mime)) throw fail(400, 'INVALID_IMAGE', '请使用 PNG 或 WebP 课程图片。');
  const b = decodeBase64(image.data);
  if (image.mime === 'image/png') {
    if (b.length < 45 || !b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) throw fail(400, 'INVALID_IMAGE', '图片内容与格式不一致。');
    let offset = 8, seenData = false, seenEnd = false;
    while (offset + 12 <= b.length) {
      const size = b.readUInt32BE(offset), end = offset + size + 12;
      if (end > b.length || crc32(b.subarray(offset + 4, end - 4)) !== b.readUInt32BE(end - 4)) throw fail(400, 'INVALID_IMAGE', '图片数据不完整。');
      const type = b.toString('ascii', offset + 4, offset + 8);
      if (offset === 8) {
        if (type !== 'IHDR' || size !== 13) throw fail(400, 'INVALID_IMAGE', '图片头不正确。');
        const w = b.readUInt32BE(offset + 8), h = b.readUInt32BE(offset + 12);
        if (!w || !h || w > 4096 || h > 4096 || w * h > 8_388_608) throw fail(400, 'INVALID_IMAGE', '图片尺寸过大。');
      }
      seenData ||= type === 'IDAT';
      if (type === 'IEND') { seenEnd = size === 0 && end === b.length; break; }
      offset = end;
    }
    if (!seenData || !seenEnd) throw fail(400, 'INVALID_IMAGE', '图片数据不完整。');
  } else if (b.length < 20 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP' || b.readUInt32LE(4) + 8 !== b.length || !['VP8 ', 'VP8L', 'VP8X'].includes(b.toString('ascii', 12, 16))) {
    throw fail(400, 'INVALID_IMAGE', '图片内容与格式不一致。');
  }
  return image;
}

function validateWav(value) {
  const b = decodeBase64(value);
  if (b.length < 44 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WAVE' || b.readUInt32LE(4) + 8 !== b.length) throw fail(400, 'INVALID_AUDIO', '请使用完整的 16 位 PCM WAV 录音。');
  let fmt, data, offset = 12;
  while (offset + 8 <= b.length) {
    const kind = b.toString('ascii', offset, offset + 4), size = b.readUInt32LE(offset + 4), start = offset + 8;
    if (start + size > b.length) throw fail(400, 'INVALID_AUDIO', '录音文件不完整。');
    if (kind === 'fmt ') {
      if (fmt || size < 16) throw fail(400, 'INVALID_AUDIO', '录音格式不正确。');
      fmt = { type: b.readUInt16LE(start), channels: b.readUInt16LE(start + 2), rate: b.readUInt32LE(start + 4), byteRate: b.readUInt32LE(start + 8), align: b.readUInt16LE(start + 12), bits: b.readUInt16LE(start + 14) };
    }
    if (kind === 'data') { if (data !== undefined) throw fail(400, 'INVALID_AUDIO', '录音数据不正确。'); data = size; }
    offset = start + size + (size % 2);
  }
  if (offset !== b.length || !fmt || !data || fmt.type !== 1 || fmt.bits !== 16 || ![1, 2].includes(fmt.channels) || ![8000, 16000, 22050, 24000, 32000, 44100, 48000].includes(fmt.rate) || fmt.align !== fmt.channels * 2 || fmt.byteRate !== fmt.rate * fmt.align || data % fmt.align) throw fail(400, 'INVALID_AUDIO', '请使用 16 位 PCM WAV 录音。');
  const durationMs = Math.round(data / fmt.byteRate * 1000);
  if (data / fmt.byteRate > 20) throw fail(400, 'AUDIO_TOO_LONG', '一次录音不能超过 20 秒。');
  return { buffer: b, durationMs };
}

function safeUsage(usage) {
  const result = {};
  for (const k of ['prompt_tokens', 'completion_tokens', 'total_tokens', 'input_tokens', 'output_tokens', 'prompt_cache_hit_tokens', 'prompt_cache_miss_tokens', 'cost']) if (typeof usage?.[k] === 'number' && Number.isFinite(usage[k]) && usage[k] >= 0) result[k] = usage[k];
  return result;
}

function normalizedModels(data, provider, key) {
  if (!Array.isArray(data)) throw fail(502, 'INVALID_CATALOG', '服务商没有返回有效的模型目录。');
  const seen = new Set();
  return data.flatMap(item => {
    const id = item?.id;
    if (typeof id !== 'string' || !idPattern.test(id) || id.includes(key) || seen.has(id)) return [];
    const output = item.architecture?.output_modalities;
    if (provider === 'openrouter' && Array.isArray(output) && !output.includes('text')) return [];
    if (Array.isArray(item.endpoints) && item.endpoints.length && !item.endpoints.includes('/api/v1/chat/completions')) return [];
    seen.add(id);
    const raw = item.architecture?.input_modalities ?? item.input_modalities ?? ['text'];
    let modalities = Array.isArray(raw) ? raw.map(x => typeof x === 'string' ? x : x?.type).filter(x => ['text', 'image', 'audio', 'file', 'video'].includes(x)) : ['text'];
    if (provider === 'deepseek') modalities = id === 'deepseek-flash' ? ['text', 'image'] : ['text'];
    const name = provider === 'deepseek' && id === 'deepseek-flash' ? 'DeepSeek V4.1 Flash' : typeof item.name === 'string' && !item.name.includes(key) ? item.name.slice(0, 160) : id;
    const model = { id, name, inputModalities: [...new Set(modalities)] };
    if (item.pricing && typeof item.pricing === 'object') {
      const pricing = {};
      for (const k of ['prompt', 'completion', 'request', 'image', 'image_output', 'audio', 'audio_output', 'input_cache_read', 'internal_reasoning']) if (typeof item.pricing[k] === 'string' && /^\d+(?:\.\d+)?(?:e-?\d+)?$/i.test(item.pricing[k])) pricing[k] = item.pricing[k];
      model.pricing = pricing;
    }
    if (Array.isArray(item.supported_parameters)) model.supportedParameters = item.supported_parameters.filter(x => typeof x === 'string' && /^[a-z_]{1,60}$/.test(x));
    return [model];
  });
}

async function bodyJson(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')) throw fail(415, 'JSON_REQUIRED', '请求需要使用 JSON。');
  if (Number(req.headers['content-length']) > BODY_LIMIT) throw fail(413, 'BODY_TOO_LARGE', '请求内容过大。');
  const chunks = []; let size = 0;
  for await (const part of req) { size += part.length; if (size > BODY_LIMIT) throw fail(413, 'BODY_TOO_LARGE', '请求内容过大。'); chunks.push(part); }
  try { const value = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (!value || typeof value !== 'object' || Array.isArray(value)) throw 0; return value; }
  catch { throw fail(400, 'INVALID_JSON', '请求内容不是有效的 JSON。'); }
}

function fields(value, allowed) {
  if (Object.keys(value).some(k => !allowed.includes(k))) throw fail(400, 'INVALID_REQUEST', '请求包含不支持的字段。');
}

function validateContext(context) {
  if (context === undefined) return [];
  if (!Array.isArray(context) || context.length > 2) throw fail(400, 'INVALID_CONTEXT', '只能带入本课至多两组已核对的前文。');
  return context.map(pair => {
    if (!pair || typeof pair !== 'object' || Array.isArray(pair) || Object.keys(pair).some(k => !['input', 'output'].includes(k)) || typeof pair.input !== 'string' || !pair.input.trim() || chars(pair.input) > 1200 || typeof pair.output !== 'string' || !pair.output.trim() || chars(pair.output) > 600) throw fail(400, 'INVALID_CONTEXT', '前文需要包含完整、简短的请求和已核对回应。');
    return { input: pair.input.trim(), output: pair.output.trim() };
  });
}

export function createAiServer({ root, fetchImpl = globalThis.fetch } = {}) {
  if (!root || typeof fetchImpl !== 'function') throw new TypeError('root and fetch are required');
  const rootPath = path.resolve(root), sessions = new Map();
  let origin;
  const controllers = new Set();
  const send = (res, status, value) => {
    if (res.destroyed || res.writableEnded) return;
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
    res.end(JSON.stringify(value));
  };
  const clearDraft = draft => { draft.key = ''; draft.tested.clear(); };
  const clearConfig = session => {
    session.epoch++;
    if (session.config) session.config.key = '';
    session.config = null;
    for (const draft of session.drafts.values()) clearDraft(draft);
    session.drafts.clear();
    for (const controller of session.controllers) controller.abort();
  };
  function expire() {
    const now = Date.now();
    for (const [id, session] of sessions) {
      if (now - session.touched > SESSION_TTL || now - session.created > MAX_LIFETIME) { clearConfig(session); sessions.delete(id); }
      else for (const [draftId, draft] of session.drafts) if (now - draft.created > DRAFT_TTL) { clearDraft(draft); session.drafts.delete(draftId); }
    }
  }
  const cleanup = setInterval(expire, 60_000); cleanup.unref();
  function sessionFor(req, res, create = false) {
    expire();
    const cookie = (req.headers.cookie ?? '').split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
    let session = sessions.get(cookie);
    if (!session && create) {
      if (sessions.size >= 64) throw fail(503, 'SESSION_LIMIT', '本地连接过多，请稍后再试。');
      const id = secret();
      session = { csrf: secret(), created: Date.now(), touched: Date.now(), config: null, revision: 0, epoch: 0, drafts: new Map(), requests: 0, transcriptions: 0, rounds: new Map(), jobs: new Map(), busy: false, controllers: new Set() };
      sessions.set(id, session);
      res.setHeader('Set-Cookie', `${COOKIE}=${id}; HttpOnly; SameSite=Strict; Path=${API}`);
    }
    if (!session) throw fail(401, 'SESSION_REQUIRED', '请重新打开家长连接设置。');
    session.touched = Date.now();
    return session;
  }
  function requestGuard(req, session, mutating) {
    if ((mutating && req.headers.origin !== origin) || (req.headers.origin && req.headers.origin !== origin) || ['cross-site', 'same-site'].includes(req.headers['sec-fetch-site'])) throw fail(403, 'ORIGIN_FORBIDDEN', '只允许本机同源页面操作连接。');
    if (!equal(req.headers['x-ai-csrf'], session.csrf)) throw fail(403, 'CSRF_FORBIDDEN', '连接校验已失效，请重新打开设置。');
  }
  async function upstream(session, req, res, url, key, options = {}) {
    const controller = new AbortController(); controllers.add(controller); session.controllers.add(controller);
    const timer = setTimeout(() => controller.abort('timeout'), 25_000); timer.unref();
    const disconnected = () => { if (!res.writableEnded) controller.abort('disconnected'); };
    res.on('close', disconnected);
    try {
      const response = await fetchImpl(url, { ...options, redirect: 'error', signal: controller.signal, headers: { ...(options.headers ?? {}), Authorization: 'Bearer ' + key } });
      if (controller.signal.aborted) throw fail(504, 'REQUEST_ABORTED', '请求已停止或超时；已产生的用量可能仍计费。');
      if (!response.ok) throw fail(response.status === 429 ? 429 : 502, response.status === 429 ? 'UPSTREAM_RATE_LIMIT' : 'UPSTREAM_FAILED', response.status === 429 ? '服务商当前有调用限制，请稍后再试。' : '服务商未能完成请求，请在家长设置中检查连接。');
      const reader = response.body?.getReader?.(); let text = '';
      if (reader) {
        const pieces = []; let size = 0;
        while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > 8_000_000) { await reader.cancel(); throw fail(502, 'UPSTREAM_TOO_LARGE', '服务商返回的内容过大。'); } pieces.push(Buffer.from(value)); }
        text = Buffer.concat(pieces).toString('utf8');
      } else text = await response.text();
      try { return JSON.parse(text); } catch { throw fail(502, 'INVALID_RESPONSE', '服务商没有返回有效结果。'); }
    } catch (err) {
      if (controller.signal.aborted) throw fail(504, 'REQUEST_ABORTED', '请求已停止或超时；已产生的用量可能仍计费。');
      if (err?.[SAFE_ERROR]) throw err;
      throw fail(502, 'UPSTREAM_FAILED', '暂时无法连接服务商，请稍后再试。');
    } finally {
      clearTimeout(timer); res.off('close', disconnected); controllers.delete(controller); session.controllers.delete(controller);
    }
  }
  async function catalogue(session, req, res, draft) {
    const all = [];
    for (let offset = 0; ; offset += 1000) {
      if (offset >= 10_000) throw fail(502, 'CATALOG_TOO_LARGE', '模型目录过大，请稍后再试。');
      const url = draft.provider === 'openrouter' ? `${PROVIDERS.openrouter.models}?output_modalities=text&limit=1000&offset=${offset}` : PROVIDERS.deepseek.models;
      const response = await upstream(session, req, res, url, draft.key);
      all.push(...normalizedModels(response.data, draft.provider, draft.key));
      if (draft.provider !== 'openrouter' || response.data.length < 1000) break;
    }
    if (!all.length) throw fail(502, 'EMPTY_CATALOG', '当前设置下没有可用的文字模型。');
    draft.models = [...new Map(all.map(m => [m.id, m])).values()]; draft.tested.clear(); draft.fetchedAt = new Date().toISOString();
    return { draftId: draft.id, provider: draft.provider, models: draft.models, fetchedAt: draft.fetchedAt };
  }
  function reserve(session, transcription = false) {
    if (transcription) { if (session.transcriptions >= 10) throw fail(429, 'TRANSCRIPTION_LIMIT', '本次连接的语音次数已用完，请停下休息。'); session.transcriptions++; }
    else { if (session.requests >= LIMITS.requests) throw fail(429, 'REQUEST_LIMIT', '本次连接的 AI 请求次数已用完，请停下休息。'); session.requests++; }
  }
  async function exclusive(session, work) {
    if (session.busy) throw fail(409, 'REQUEST_BUSY', '上一条请求还在处理中。');
    session.busy = true;
    try { return await work(); } finally { session.busy = false; }
  }
  async function completion(session, req, res, config, input, image, json = false, context = []) {
    reserve(session);
    const previous = context.flatMap(pair => [{ role: 'user', content: pair.input }, { role: 'assistant', content: pair.output }]);
    const body = { model: config.model, stream: false, max_tokens: 1024, messages: [{ role: 'system', content: json ? '请只输出要求的 JSON 对象，不要添加解释。' : '你帮助家长组织五六岁孩子的学习活动。用自然、具体的普通话回答，最多四个短句，不超过600字。不要泄露思考过程，不要使用Markdown或HTML。不要假装已看见未提供的图片。' }, ...previous, { role: 'user', content: image ? [{ type: 'text', text: input }, { type: 'image_url', image_url: { url: `data:${image.mime};base64,${image.data}` } }] : input }] };
    if (config.provider === 'deepseek') body.thinking = { type: 'disabled' };
    else { body.reasoning = { enabled: false, exclude: true }; body.provider = { require_parameters: true }; }
    const result = await upstream(session, req, res, PROVIDERS[config.provider].chat, config.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const choice = result.choices?.[0], text = choice?.message?.content;
    if (choice?.finish_reason !== 'stop' || typeof text !== 'string' || !text.trim() || chars(text.trim()) > 600 || text.includes(config.key) || /<think(?:ing)?>|<\/think(?:ing)?>/i.test(text)) throw fail(502, 'UNUSABLE_RESPONSE', '这次没有得到完整、简短的回答，请由家长决定下一步。');
    return { text: text.trim(), model: typeof result.model === 'string' && idPattern.test(result.model) && !result.model.includes(config.key) ? result.model : config.model, usage: safeUsage(result.usage) };
  }
  async function reviewText(session, req, res, config, messages, { maxTokens, maxChars, responseFormat, photo = false, jsonMode = false }) {
    return exclusive(session, async () => {
      reserve(session);
      const payload = { model: config.model, messages, stream: false, max_tokens: maxTokens };
      const free = config.provider === 'openrouter' && config.model === 'openrouter/free';
      if (free) {
        if (responseFormat) payload.response_format = responseFormat;
        payload.provider = { require_parameters: true, max_price: { prompt: 0, completion: 0, request: 0, ...(photo ? { image: 0 } : {}) } };
      }
      if (config.provider === 'deepseek') {
        payload.thinking = { type: 'disabled' };
        if (jsonMode) payload.response_format = { type: 'json_object' };
      }
      const response = await upstream(session, req, res, PROVIDERS[config.provider].chat, config.key, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (session.config !== config) throw fail(409, 'CONFIG_CHANGED', '连接已改变，请重新检查这次作答。');
      const choice = response?.choices?.[0], text = choice?.message?.content;
      if (free && response.usage?.cost > 0) throw fail(502, 'UNEXPECTED_COST', '免费服务返回了异常费用信息，请检查连接。');
      if (choice?.finish_reason !== 'stop' || typeof text !== 'string' || text.length > maxChars || text.includes(config.key)) {
        throw fail(502, 'UNUSABLE_REVIEW', '模型没有返回完整的反馈，请重试。');
      }
      return text;
    });
  }
  function getDraft(session, id) {
    const draft = typeof id === 'string' ? session.drafts.get(id) : null;
    if (!draft?.key) throw fail(404, 'DRAFT_EXPIRED', '这次连接设置已失效，请重新输入。');
    return draft;
  }
  async function api(req, res, url) {
    if (req.headers.origin && req.headers.origin !== origin || ['cross-site', 'same-site'].includes(req.headers['sec-fetch-site'])) throw fail(403, 'ORIGIN_FORBIDDEN', '只允许本机同源页面操作连接。');
    if (url.pathname === API + '/status' && req.method === 'GET') {
      const session = sessionFor(req, res, true);
      return send(res, 200, { available: true, csrfToken: session.csrf, config: publicConfig(session.config), usage: { requests: session.requests, transcriptions: session.transcriptions }, limits: LIMITS });
    }
    const session = sessionFor(req, res); requestGuard(req, session, req.method !== 'GET');
    if (url.pathname === API + '/config' && req.method === 'DELETE') { clearConfig(session); return send(res, 200, { config: null }); }
    if (url.pathname === API + '/models' && req.method === 'GET') {
      const draft = getDraft(session, url.searchParams.get('draftId'));
      return send(res, 200, await exclusive(session, () => catalogue(session, req, res, draft)));
    }
    if (req.method !== 'POST') throw fail(404, 'NOT_FOUND', '找不到这个本地接口。');
    const body = await bodyJson(req);
    if (url.pathname === API + '/connect') {
      fields(body, ['provider', 'key']);
      if (!Object.hasOwn(PROVIDERS, body.provider) || typeof body.key !== 'string' || body.key.length < 8 || body.key.length > 512 || !/^[\x21-\x7e]+$/.test(body.key)) throw fail(400, 'INVALID_CONNECTION', '请选择服务商并输入有效的 API Key。');
      if (session.drafts.size >= 4) throw fail(429, 'DRAFT_LIMIT', '未完成的连接设置过多，请先清除连接。');
      const draft = { id: secret(), provider: body.provider, key: body.key, created: Date.now(), tested: new Map(), models: [] }, epoch = session.epoch;
      body.key = '';
      try {
        const result = await exclusive(session, () => catalogue(session, req, res, draft));
        if (session.epoch !== epoch) throw fail(409, 'CONFIG_CHANGED', '连接设置已改变，请重新输入。');
        session.drafts.set(draft.id, draft); return send(res, 200, result);
      } catch (err) { clearDraft(draft); throw err; }
    }
    if (url.pathname === API + '/test') {
      fields(body, ['draftId', 'model']); const draft = getDraft(session, body.draftId), model = draft.models.find(m => m.id === body.model);
      if (!model) throw fail(400, 'MODEL_NOT_FOUND', '请从最新目录中选择模型。');
      return exclusive(session, async () => {
        draft.tested.delete(model.id);
        await completion(session, req, res, { ...draft, model: model.id }, '请用一句简短、自然的话邀请小海豹一起找红帽子。');
        const image = model.inputModalities.includes('image');
        if (image) {
          const result = await completion(session, req, res, { ...draft, model: model.id }, '数出白底图片中有颜色的图形，列出颜色。只返回JSON，键为count（整数）和colors（颜色字符串数组）。', { mime: 'image/png', data: TEST_PNG }, true);
          let parsed; try { parsed = JSON.parse(result.text); } catch { throw fail(502, 'VISION_TEST_FAILED', '模型没有返回有效的看图结果。'); }
          const colors = parsed.colors;
          if (parsed.count !== 2 || !Array.isArray(colors) || colors.length !== 2 || !colors.some(c => ['红', '红色', 'red'].includes(String(c).toLowerCase())) || !colors.some(c => ['蓝', '蓝色', 'blue'].includes(String(c).toLowerCase()))) throw fail(502, 'VISION_TEST_FAILED', '这个模型没有通过课程图片检查。');
        }
        if (!draft.key || !session.drafts.has(draft.id)) throw fail(409, 'CONFIG_CHANGED', '连接设置已改变，请重新测试。');
        const capabilities = { text: true, image }; draft.tested.set(model.id, capabilities);
        return send(res, 200, { tested: true, capabilities, model: model.id });
      });
    }
    if (url.pathname === API + '/apply') {
      fields(body, ['draftId', 'model', 'voiceEnabled']); const draft = getDraft(session, body.draftId), capabilities = draft.tested.get(body.model);
      if (!capabilities || typeof body.voiceEnabled !== 'boolean') throw fail(409, 'TEST_REQUIRED', '请先测试选中的模型，再明确选择是否开启语音。');
      const key = draft.key, provider = draft.provider;
      clearConfig(session);
      session.config = { key, provider, model: body.model, capabilities, revision: ++session.revision, connectionId: secret(), voiceEnabled: body.voiceEnabled };
      return send(res, 200, { config: publicConfig(session.config) });
    }
    const config = session.config;
    if (!config?.key) throw fail(409, 'CONFIG_REQUIRED', '请先由家长完成连接、测试和启用。');
    if (url.pathname === API + '/activity-review') {
      let assessment;
      try { assessment = aiRequests.prepareActivityReview(AiLessons, body); }
      catch (error) { throw fail(400, 'INVALID_ACTIVITY', error.message); }
      const text = await reviewText(session, req, res, config, assessment.messages, {
        maxTokens: 900, maxChars: 2000, responseFormat: aiRequests.activityResponseFormat(assessment.task), jsonMode: true
      });
      try { return send(res, 200, aiRequests.parseActivityReview(text, config.key, assessment)); }
      catch { throw fail(502, 'UNUSABLE_REVIEW', '没有收到完整的挑战反馈。请重试，这次不会记为答错。'); }
    }
    if (url.pathname === API + '/english-review' || url.pathname === API + '/english-photo') {
      const photo = url.pathname === API + '/english-photo';
      fields(body, ['lessonId', 'stepIndex', photo ? 'image' : 'draft']);
      const course = englishCourses.find(lesson => lesson.id === body.lessonId) || practiceWriting.find(lesson => lesson.id === body.lessonId);
      if (!course || !Number.isInteger(body.stepIndex) || !writingReview.supports(course, body.stepIndex)) {
        throw fail(400, 'WRITING_TASK_REQUIRED', '请选择一道英语写作题。');
      }
      if (photo) {
        if (!config.capabilities.image) throw fail(400, 'VISION_NOT_ENABLED', '当前模型没有通过看图测试。');
        validateImage(body.image);
      } else if (typeof body.draft !== 'string' || !body.draft.trim() || body.draft.length > writingReview.maxDraftLength) {
        throw fail(400, 'INVALID_DRAFT', '请输入本题的英文草稿，最多 ' + writingReview.maxDraftLength + ' 个字符。');
      }
      const messages = photo ? writingReview.photoMessages(body.image) : writingReview.messages(course, body.stepIndex, body.draft);
      const text = await reviewText(session, req, res, config, messages, {
        maxTokens: photo ? 2400 : 1600, maxChars: photo ? 9000 : 8000, photo,
        responseFormat: photo ? undefined : writingReview.responseFormat(course, body.stepIndex)
      });
      if (photo) {
        let transcript;
        try { transcript = writingReview.parsePhoto(text); }
        catch { throw fail(502, 'UNUSABLE_TRANSCRIPT', '没有得到可核对的转写，请重试或手动输入。'); }
        return send(res, 200, transcript);
      }
      return send(res, 200, { text });
    }
    if (url.pathname === API + '/chat') {
      fields(body, ['lessonId', 'roundId', 'requestId', 'input', 'image', 'context']);
      if (![body.lessonId, body.roundId, body.requestId].every(x => typeof x === 'string' && shortId.test(x)) || typeof body.input !== 'string' || !body.input.trim() || chars(body.input) > 1200) throw fail(400, 'INVALID_REQUEST', '请输入不超过1200字的课程请求。');
      const course = AiLessons.get(body.lessonId);
      if (!course || !Number.isInteger(course.maxCalls) || course.maxCalls < 1) throw fail(400, 'LESSON_NOT_FOUND', '请使用有效的冰川课程。');
      const context = validateContext(body.context);
      if (body.image && !config.capabilities.image) throw fail(400, 'VISION_NOT_ENABLED', '当前模型没有通过看图测试。');
      if (body.image) validateImage(body.image);
      const signature = createHash('sha256').update(JSON.stringify([config.revision, body])).digest('hex');
      const previous = session.jobs.get(body.requestId);
      if (previous) {
        if (previous.signature !== signature) throw fail(409, 'REQUEST_CONFLICT', '这个请求编号已用于另一项任务，请勿重复提交。');
        return send(res, 200, await previous.promise);
      }
      const round = JSON.stringify([body.lessonId, body.roundId]);
      const roundLimit = Math.min(LIMITS.perRound, course.maxCalls);
      if ((session.rounds.get(round) ?? 0) >= roundLimit) throw fail(429, 'ROUND_LIMIT', '这一轮的课程请求次数已用完，请回到动手和讨论。');
      if (session.busy) throw fail(409, 'REQUEST_BUSY', '上一条请求还在处理中。');
      if (session.requests >= LIMITS.requests) throw fail(429, 'REQUEST_LIMIT', '本次连接的 AI 请求次数已用完，请停下休息。');
      session.rounds.set(round, (session.rounds.get(round) ?? 0) + 1);
      const promise = exclusive(session, async () => {
        const result = await completion(session, req, res, config, body.input.trim(), body.image, false, context);
        if (session.config?.revision !== config.revision) throw fail(409, 'CONFIG_CHANGED', '连接已改变，这次结果不再展示。');
        return { ...result, provider: config.provider, source: 'live', requestId: body.requestId, configRevision: config.revision };
      });
      session.jobs.set(body.requestId, { signature, promise });
      // The stored rejected promise is also the idempotent outcome of a failed
      // request. Retrying an HTTP request must not spend another upstream call.
      promise.catch(() => {});
      return send(res, 200, await promise);
    }
    if (url.pathname === API + '/transcribe') {
      fields(body, ['audio', 'format']);
      if (!config.voiceEnabled) throw fail(403, 'VOICE_DISABLED', '请先由家长明确开启语音输入。');
      if (body.format !== 'wav') throw fail(400, 'INVALID_AUDIO', '请使用 WAV 录音。');
      const wav = validateWav(body.audio);
      return exclusive(session, async () => {
        reserve(session, true);
        let options;
        if (config.provider === 'deepseek') {
          const form = new FormData(); form.append('file', new Blob([wav.buffer], { type: 'audio/wav' }), 'speech.wav'); options = { method: 'POST', body: form };
        } else options = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: ASR_MODEL, input_audio: { data: body.audio, format: 'wav' } }) };
        const result = await upstream(session, req, res, PROVIDERS[config.provider].asr, config.key, options);
        if (session.config?.revision !== config.revision) throw fail(409, 'CONFIG_CHANGED', '连接已改变，请重新确认语音。');
        if (typeof result.text !== 'string' || result.text.includes(config.key) || chars(result.text) > 1600) throw fail(502, 'INVALID_TRANSCRIPT', '这次没有得到可用的转写文字。');
        const text = result.text.replace(/<\|speaker:\d+\|>/g, '').replace(/^\s*\[(?:兴奋|开心|高兴|平静|悲伤|愤怒|惊讶|excited|happy|neutral|sad|angry)\]\s*/i, '').trim();
        if (!text) throw fail(502, 'EMPTY_TRANSCRIPT', '没有听清可确认的话，请重录或由家长输入。');
        return send(res, 200, { text, durationMs: wav.durationMs, provider: config.provider, source: 'transcription' });
      });
    }
    throw fail(404, 'NOT_FOUND', '找不到这个本地接口。');
  }
  async function staticFile(req, res) {
    if (!['GET', 'HEAD'].includes(req.method)) throw fail(405, 'METHOD_NOT_ALLOWED', '不支持这种请求。');
    let raw;
    try { raw = decodeURIComponent(req.url.split('?')[0]); } catch { throw fail(400, 'INVALID_PATH', '文件路径不正确。'); }
    if (!raw.startsWith('/') || raw.startsWith('//') || /[\\\0]/.test(raw) || /%[a-f\d]{2}/i.test(raw) || raw.split('/').some(p => p.startsWith('.'))) throw fail(403, 'PATH_FORBIDDEN', '不允许访问这个文件。');
    const relative = raw === '/' ? 'index.html' : raw.slice(1);
    if (!['index.html', 'sw.js', 'LICENSE'].includes(relative) && !['src', 'styles', 'assets'].includes(relative.split('/')[0])) throw fail(404, 'NOT_FOUND', '找不到这个文件。');
    const pieces = relative.split('/'); let filename = rootPath;
    for (const piece of pieces) { filename = path.join(filename, piece); const info = await lstat(filename); if (info.isSymbolicLink()) throw fail(403, 'PATH_FORBIDDEN', '不允许访问符号链接。'); }
    const actual = await realpath(filename), base = await realpath(rootPath), info = await lstat(filename);
    if (!actual.startsWith(base + path.sep) || !info.isFile()) throw fail(403, 'PATH_FORBIDDEN', '不允许列出目录。');
    const headers = { 'Content-Type': MIME[path.extname(filename)] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'Cross-Origin-Resource-Policy': 'same-origin', 'Accept-Ranges': 'bytes' };
    let start = 0, end = info.size - 1, status = 200;
    if (req.headers.range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (!m || !info.size || !m[1] && !m[2]) throw fail(416, 'INVALID_RANGE', '文件范围不正确。');
      if (!m[1]) start = Math.max(0, info.size - Number(m[2]));
      else { start = Number(m[1]); if (m[2]) end = Math.min(end, Number(m[2])); }
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= info.size) throw fail(416, 'INVALID_RANGE', '文件范围不正确。');
      status = 206; headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
    }
    headers['Content-Length'] = Math.max(0, end - start + 1);
    res.writeHead(status, headers);
    if (req.method === 'HEAD' || !info.size) return res.end();
    const stream = createReadStream(filename, { start, end }); stream.on('error', () => res.destroy()); stream.pipe(res);
  }
  const server = http.createServer(async (req, res) => {
    try {
      const port = server.address()?.port;
      origin = `http://127.0.0.1:${port}`;
      if (req.headers.host !== `127.0.0.1:${port}` || !req.url.startsWith('/') || req.url.startsWith('//')) throw fail(421, 'HOST_FORBIDDEN', '只允许使用启动时显示的本机地址。');
      const url = new URL(req.url, origin);
      if (url.pathname === API || url.pathname.startsWith(API + '/')) await api(req, res, url);
      else await staticFile(req, res);
    } catch (err) {
      const known = err?.[SAFE_ERROR] === true;
      send(res, known ? err.status : err?.code === 'ENOENT' ? 404 : 500, { error: { code: known ? err.code : err?.code === 'ENOENT' ? 'NOT_FOUND' : 'LOCAL_ERROR', message: known ? err.message : err?.code === 'ENOENT' ? '找不到这个文件。' : '本地连接暂时无法完成请求。' } });
    }
  });
  server.requestTimeout = 15_000; server.headersTimeout = 10_000;
  // Keep the exported server loopback-only even if a caller accidentally supplies
  // a wildcard host. Tests can use listen(0) without opening a LAN listener.
  const listen = server.listen.bind(server);
  server.listen = function (port, host, callback) {
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw new TypeError('A numeric port is required');
    if (typeof host === 'function') callback = host;
    else if (host !== undefined && host !== '127.0.0.1') throw new TypeError('Only 127.0.0.1 is permitted');
    return listen(port, '127.0.0.1', callback);
  };
  const close = server.close.bind(server);
  server.close = function (callback) {
    clearInterval(cleanup); for (const session of sessions.values()) clearConfig(session); sessions.clear(); for (const controller of controllers) controller.abort();
    const result = close(callback); server.closeIdleConnections?.(); return result;
  };
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length !== 2 || args[0] !== '--port' || !/^\d{1,5}$/.test(args[1]) || Number(args[1]) > 65535) {
    process.stderr.write('Usage: node scripts/ai-connector.mjs --port PORT\n'); process.exitCode = 1;
  } else {
    const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
    const server = createAiServer({ root });
    server.once('error', () => { process.stderr.write('本地端口不可用，请换一个 --port。\n'); process.exitCode = 1; });
    server.listen(Number(args[1]), () => process.stdout.write(`学习乐园本地连接：http://127.0.0.1:${server.address().port}/\nKey 仅在本进程会话内保管，退出后失效。\n`));
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close(() => process.exit(0)));
  }
}
