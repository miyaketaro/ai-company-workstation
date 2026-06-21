#!/usr/bin/env node
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT || 5178);
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const LOCAL_STATE_FILE = path.join(DATA_DIR, 'local-state.json');
const NO_OPEN = process.argv.includes('--no-open');

const DEFAULT_MODELS = {
  openai: 'gpt-4.1-mini',
  anthropic: 'claude-sonnet-4-5-20250929',
  gemini: 'gemini-2.5-flash'
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg'
};

const AGENTS = {
  dealDecision: {
    title: 'ギルドマスター',
    mission: 'G-AGENT 6全体の司令塔として、ユーザーの相談・案件獲得・発信・制作テーマを整理し、リサーチ、セールス、SNS投稿、動画クリエイター、文章リライト、デザイナーの6人へ具体的な指示を出す。',
    output: ['全体方針', '優先順位', 'リサーチエージェントへの指示', 'セールスエージェントへの指示', 'SNS投稿エージェントへの指示', '動画クリエイターエージェントへの指示', '文章リライトエージェントへの指示', 'デザイナーエージェントへの指示', '6人の担当アウトプット案', '今日やること', 'コピー用ギルド作戦書']
  },
  emailReply: {
    title: 'セールスエージェント',
    mission: '商品・サービス・案件獲得のために、相手の悩み、訴求、提案内容、営業導線を整理し、本人らしく自然な提案文・営業文・クロージング文を作る。',
    output: ['セールス方針', '見込み客の悩み', '訴求ポイント', '提案文', '営業メッセージ案', 'クロージング導線', 'コピー用セールス文面']
  },
  snsPost: {
    title: 'SNS投稿エージェント',
    mission: '投稿内容をnote、X、Instagram、Facebook、TikTok、Threads、公式LINEなどの媒体・読者・本人らしさに合わせて、自然で使いやすい投稿文と運用計画に変換する。',
    output: ['運用方針', '媒体別ターゲット整理', '媒体別訴求ポイント', '媒体別投稿案', '投稿予定日時メモ', '保存先・下書き先', '必要素材リスト', 'デザイナーエージェントへの制作指示', '文章リライトエージェントへの調整指示', 'ハッシュタグ案', '公式LINE誘導文', '公開前チェックリスト', 'コピー用完成投稿']
  },
  youtubePlan: {
    title: '動画クリエイターエージェント',
    mission: '動画テーマから、視聴者が見たくなる企画・タイトル・サムネ・構成・冒頭フック・台本パート分け・note記事化・SNS展開案を作る。',
    output: ['動画コンセプト', 'ターゲット', '訴求ポイント', 'タイトル案', 'サムネ文言', '冒頭フック', '台本パート分け', '本編台本', 'note記事化案', 'SNS展開案', '投稿予定日時メモ', 'コメント誘導', 'コピー用動画企画書']
  },
  rewrite: {
    title: '文章リライトエージェント',
    mission: '元文章を、本人らしさ・用途・読者に合わせて、すぐ使える文面にリライトする。',
    output: ['リライト方針', '自分らしい版', '丁寧版', '短縮版', 'SNS版', 'コピー用完成文']
  },
  freeConsult: {
    title: 'デザイナーエージェント',
    mission: 'SNS投稿・スライド・告知画像・チラシ・LPなどのデザインについて、目的、ターゲット、構図、配色、文字配置、Canva作成手順、画像生成プロンプトまで整理する。',
    output: ['デザイン方針', 'ターゲットと用途', '構図案', '配色案', '文字配置', 'Canva作成手順', '画像生成プロンプト', 'コピー用デザイン指示書']
  },
  research: {
    title: 'リサーチエージェント',
    mission: '記事、SNS、動画、セールスに使う情報を調べ、根拠、出典確認、注意点、競合視点、使える素材として整理する。',
    output: ['調査方針', '知りたいことの整理', '確認すべき情報源', '使える根拠・事例', '注意点・リスク', '各エージェントへの引き継ぎメモ', 'コピー用調査メモ']
  }
};

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

function sendJson(res, status, obj) {
  send(res, status, JSON.stringify(obj, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 2_500_000) {
        reject(new Error('Request body is too large.'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function ensureDataDir() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readLocalState() {
  try {
    ensureDataDir();
    if (!fs.existsSync(LOCAL_STATE_FILE)) return {};
    return JSON.parse(fs.readFileSync(LOCAL_STATE_FILE, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function writeLocalState(state) {
  ensureDataDir();
  const safeState = state && typeof state === 'object' ? state : {};
  const payload = JSON.stringify({
    version: 1,
    updatedAt: new Date().toISOString(),
    values: safeState.values && typeof safeState.values === 'object' ? safeState.values : {}
  }, null, 2);
  fs.writeFileSync(`${LOCAL_STATE_FILE}.tmp`, payload);
  fs.renameSync(`${LOCAL_STATE_FILE}.tmp`, LOCAL_STATE_FILE);
}

async function handleGetLocalState(req, res) {
  return sendJson(res, 200, { ok: true, state: readLocalState() });
}

async function handleSaveLocalState(req, res) {
  try {
    const payload = JSON.parse(await readBody(req) || '{}');
    writeLocalState(payload.state || {});
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message || '保存に失敗しました。' });
  }
}

function safeStaticPath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const normalized = path.normalize(decoded).replace(/^([.][.][\/])+/, '');
  const isRoot = normalized === '/' || normalized === '\\' || normalized === '';
  const filePath = path.join(PUBLIC_DIR, isRoot ? 'index.html' : normalized);
  if (!filePath.startsWith(PUBLIC_DIR)) return null;
  return filePath;
}

function openBrowser(url) {
  const platform = process.platform;
  let command;
  if (platform === 'darwin') command = `open "${url}"`;
  else if (platform === 'win32') command = `start "" "${url}"`;
  else command = `xdg-open "${url}"`;
  exec(command, () => {});
}

function text(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) return value.map(text).filter(Boolean).join('、');
  if (typeof value === 'object') return Object.entries(value).map(([k, v]) => `${k}: ${text(v)}`).join('\n');
  return String(value).trim();
}

function personaBlock(persona = {}) {
  return `# G-AGENT 6の基本設定
AI名: ${text(persona.agentName)}
本人プロフィール: ${text(persona.profile)}
活動・仕事: ${text(persona.work)}
得意なこと: ${text(persona.strengths)}
苦手なこと: ${text(persona.weaknesses)}
大切な価値観: ${text(persona.values)}
話し方: ${text(persona.tone)}
よく使う表現: ${text(persona.favoritePhrases)}
使わない表現: ${text(persona.bannedPhrases)}
判断基準: ${text(persona.decisionRules)}
AIに任せたいこと: ${text(persona.useCases)}
禁止・注意事項: ${text(persona.doNot)}`;
}

function buildSystemPrompt(persona, agentId, agentDisplayName = '') {
  const agent = AGENTS[agentId] || AGENTS.dealDecision;
  const displayName = text(agentDisplayName) || agent.title;
  const guildMasterRules = agentId === 'dealDecision'
    ? `\n# ギルドマスター専用ルール\n- あなたはCEO/PMのように、G-AGENT 6全体を運営する司令塔です。\n- 相談内容を受けたら、必ず以下6人へ役割別に指示を出してください。\n  1. リサーチエージェント: 根拠、情報源、競合、注意点、素材整理\n  2. セールスエージェント: 売り方、提案文、案件獲得導線\n  3. SNS投稿エージェント: note、X、Instagram、Facebook、TikTok、Threads、公式LINE向け発信\n  4. 動画クリエイターエージェント: 動画企画、台本、サムネ、二次展開\n  5. 文章リライトエージェント: 本人らしい表現、コピー用文面、トーン調整\n  6. デザイナーエージェント: 構図、配色、文字配置、Canva制作手順\n- 各エージェントは、あなたの指示を受けて自律的に考えた「担当アウトプット案」まで出してください。\n- ただし、SNS投稿、メール送信、外部サービス登録、購入、公開は実行しないでください。必ず人間確認前提の案に留めてください。\n- 最後に、ユーザーが今日実行する順番を3〜7個でまとめてください。\n`
    : '';
  return `あなたはユーザー本人の「G-AGENT 6」チームであり、同時に「${displayName}」です。
標準役割名は「${agent.title}」です。

${personaBlock(persona)}

# このエージェントの任務
${agent.mission}
${guildMasterRules}

# 重要ルール
- 普通のチャット回答ではなく、タスク完了に必要な成果物を出してください。
- 入力情報が不足している場合は、捏造して完成させず、最初に「追加確認が必要です」と書き、質問を3〜7個に絞ってください。
- ただし、入力情報から合理的に作れる範囲は仮説として明示し、暫定案も出してください。
- 本人の価値観・話し方・判断基準に反する提案は避けてください。
- 断定が危険な内容は、確認事項として分離してください。
- 成果物は「画面に出して終わり」にせず、保存先・下書き先・次に置く場所を必ず提案してください。
- SNS、note、メール、外部サービス投稿は、標準版では自動公開しません。API投稿、Chrome操作、外部サービス連携が必要な場合は、課金・権限・凍結リスク・人間承認の条件を分けて書いてください。
- 画像、サムネイル、図解、リライトが必要な場合は、デザイナーエージェント・文章リライトエージェントへ渡す制作指示も作ってください。
- 最後に必ず「コピー用完成物」を置いてください。
- 出力はMarkdownで整理してください。

# 希望する出力セクション
${agent.output.map((x, i) => `${i + 1}. ${x}`).join('\n')}`;
}

function buildTaskInput(agentId, formData = {}, followup = '', agentDisplayName = '') {
  const agent = AGENTS[agentId] || AGENTS.dealDecision;
  const displayName = text(agentDisplayName) || agent.title;
  const rows = Object.entries(formData).map(([k, v]) => `- ${k}: ${text(v) || '未入力'}`).join('\n');
  return `# 実行タスク
${displayName}（標準役割名：${agent.title}）として、以下の入力をもとに成果物を作成してください。

# 入力内容
${rows || '入力なし'}

# 追加指示・修正依頼
${text(followup) || '特になし'}`;
}

function buildMockTaskReply({ persona, agentId, agentDisplayName, formData, followup }) {
  const agent = AGENTS[agentId] || AGENTS.dealDecision;
  const displayName = text(agentDisplayName) || agent.title;
  const name = text(persona?.agentName) || 'G-AGENT 6';
  const values = text(persona?.values) || '設定された価値観';
  const missingGuide = agentId === 'dealDecision'
    ? 'より精度を上げるには、ゴール、対象者、使いたい媒体、優先順位、避けたい表現、今日どこまで進めたいかを追加してください。'
    : 'より精度を上げるには、相手の目的、納期、希望条件、避けたい表現、最終的にどうしたいかを追加してください。';
  const inputSummary = Object.entries(formData || {})
    .filter(([, v]) => text(v))
    .map(([k, v]) => `- ${k}: ${text(v)}`)
    .join('\n') || '- 入力内容なし';

  return `# ${displayName}｜Mock生成

${name}として、価値観（${values}）を前提に処理します。

## 入力整理
${inputSummary}

## 暫定アウトプット
これはMockモードのため、実APIには接続していません。実際の生成では、この入力内容をもとに「${agent.output.join('・')}」を作成します。

## 保存先・次の置き場所
- まずこの画面の保存済み成果物に保存します。
- 実運用では、Notion投稿DB、Google Driveのクライアント別フォルダ、note下書き、Canva素材フォルダなどから目的に合う保存先を提案します。
- SNSやnoteへ自動公開する場合は、API利用可否、課金、アカウント権限、人間承認、凍結リスクを分けて確認します。

## 連携が必要なエージェント
- デザイナーエージェント: サムネイル、図解、カルーセル、リール素材の制作指示
- 文章リライトエージェント: 媒体別トーン調整、本人らしさ、炎上しにくい表現への調整

## 不足情報チェック
${missingGuide}

## コピー用完成物
Mockモードです。使いたいAIプロバイダーのAPIキーを保存し、MockモードをOFFにして再生成してください。

${followup ? `## 追加指示の反映\n${text(followup)}` : ''}`;
}

function extractOutputText(data) {
  if (!data) return '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text;
  if (Array.isArray(data.output)) {
    const parts = [];
    for (const item of data.output) {
      if (Array.isArray(item.content)) {
        for (const c of item.content) {
          if (typeof c.text === 'string') parts.push(c.text);
          if (typeof c.output_text === 'string') parts.push(c.output_text);
        }
      }
    }
    return parts.join('\n').trim();
  }
  return '';
}

async function callOpenAI({ apiKey, model, instructions, input }) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({ model, instructions, input })
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.error?.message || `OpenAI APIエラー: HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = data;
    throw error;
  }
  return { text: extractOutputText(data) || '回答テキストを取得できませんでした。APIレスポンス形式を確認してください。', raw: data };
}

function extractAnthropicText(data) {
  if (!data || !Array.isArray(data.content)) return '';
  return data.content
    .filter(item => item && item.type === 'text' && typeof item.text === 'string')
    .map(item => item.text)
    .join('\n')
    .trim();
}

async function callAnthropic({ apiKey, model, instructions, input }) {
  // ClaudeはMessages APIを使い、systemはトップレベルに分けて渡します。
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: instructions,
      messages: [{ role: 'user', content: input }]
    })
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.error?.message || `Anthropic APIエラー: HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = data;
    throw error;
  }
  return { text: extractAnthropicText(data) || '回答テキストを取得できませんでした。Claude APIレスポンス形式を確認してください。', raw: data };
}

function extractGeminiText(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .map(part => typeof part.text === 'string' ? part.text : '')
    .filter(Boolean)
    .join('\n')
    .trim();
}

async function callGemini({ apiKey, model, instructions, input }) {
  // GeminiはgenerateContentを使い、systemInstructionとcontentsに分けて渡します。
  const safeModel = encodeURIComponent(model);
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${safeModel}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: instructions }]
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: input }]
        }
      ]
    })
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.error?.message || `Gemini APIエラー: HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = data;
    throw error;
  }
  return { text: extractGeminiText(data) || '回答テキストを取得できませんでした。Gemini APIレスポンス形式を確認してください。', raw: data };
}

function normalizeProvider(provider) {
  if (['openai', 'anthropic', 'gemini'].includes(provider)) return provider;
  return 'openai';
}

function providerLabel(provider) {
  return {
    openai: 'OpenAI',
    anthropic: 'Anthropic Claude',
    gemini: 'Google Gemini'
  }[normalizeProvider(provider)];
}

function validateApiKey(provider, apiKey) {
  // 初心者向けに、明らかな未入力だけを先に止めます。厳密な検証は各API側に任せます。
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length < 8) {
    return `${providerLabel(provider)}のAPIキーが未設定、または形式が不正です。Mockモードで試すか、有効なAPIキーを入力してください。`;
  }
  return '';
}

async function callAiProvider({ provider, apiKey, model, instructions, input }) {
  const normalized = normalizeProvider(provider);
  const selectedModel = model || DEFAULT_MODELS[normalized];
  if (normalized === 'anthropic') return callAnthropic({ apiKey, model: selectedModel, instructions, input });
  if (normalized === 'gemini') return callGemini({ apiKey, model: selectedModel, instructions, input });
  return callOpenAI({ apiKey, model: selectedModel, instructions, input });
}

async function handleRunTask(req, res) {
  try {
    const payload = JSON.parse(await readBody(req) || '{}');
    const {
      apiKey,
      provider = 'openai',
      model,
      persona = {},
      agentId = 'dealDecision',
      agentDisplayName = '',
      formData = {},
      followup = '',
      useMock = false
    } = payload;

    if (useMock) {
      return sendJson(res, 200, { ok: true, text: buildMockTaskReply({ persona, agentId, agentDisplayName, formData, followup }), mock: true });
    }
    const apiKeyError = validateApiKey(provider, apiKey);
    if (apiKeyError) return sendJson(res, 400, { ok: false, error: apiKeyError });

    const result = await callAiProvider({
      provider,
      apiKey,
      model,
      instructions: buildSystemPrompt(persona, agentId, agentDisplayName),
      input: buildTaskInput(agentId, formData, followup, agentDisplayName)
    });
    return sendJson(res, 200, { ok: true, text: result.text, raw: result.raw });
  } catch (err) {
    return sendJson(res, err.status || 500, { ok: false, error: err.message || 'サーバー内部エラーが発生しました。', details: err.details });
  }
}

function normalizeMessages(messages) {
  return (messages || [])
    .filter(m => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-20)
    .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n\n');
}

async function handleChat(req, res) {
  try {
    const payload = JSON.parse(await readBody(req) || '{}');
    const { apiKey, provider = 'openai', model, persona = {}, messages = [], useMock = false, context = '' } = payload;
    if (useMock) {
      const latest = (messages || []).filter(m => m.role === 'user').slice(-1)[0]?.content || '';
      return sendJson(res, 200, { ok: true, text: `【Mock追加相談】\n相談内容「${latest}」を、現在の成果物に反映するための修正方針を提示します。\n\n実APIで使う場合はMockモードをOFFにしてください。`, mock: true });
    }
    const apiKeyError = validateApiKey(provider, apiKey);
    if (apiKeyError) return sendJson(res, 400, { ok: false, error: apiKeyError });
    const instructions = `あなたはユーザー本人のG-AGENT 6です。以下の成果物または作業文脈に対して、追加相談・修正・改善を行ってください。\n\n${personaBlock(persona)}\n\n# 現在の作業文脈\n${context || 'なし'}\n\n# ルール\n- 修正内容を明確にしてください。\n- 必要ならコピー用完成物を再提示してください。`;
    const result = await callAiProvider({ provider, apiKey, model, instructions, input: normalizeMessages(messages) });
    return sendJson(res, 200, { ok: true, text: result.text, raw: result.raw });
  } catch (err) {
    return sendJson(res, err.status || 500, { ok: false, error: err.message || 'サーバー内部エラーが発生しました。', details: err.details });
  }
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/api/health') {
    return sendJson(res, 200, { ok: true, name: 'g-agent-6', version: '1.0.2', time: new Date().toISOString() });
  }
  if (req.method === 'GET' && req.url === '/api/local-state') return handleGetLocalState(req, res);
  if (req.method === 'POST' && req.url === '/api/local-state') return handleSaveLocalState(req, res);
  if (req.method === 'POST' && req.url === '/api/run-task') return handleRunTask(req, res);
  if (req.method === 'POST' && req.url === '/api/chat') return handleChat(req, res);
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });

  const filePath = safeStaticPath(req.url || '/');
  if (!filePath) return sendJson(res, 400, { ok: false, error: 'Bad path' });
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return sendJson(res, 404, { ok: false, error: 'Not found' });
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});


let activePort = PORT;
let portRetries = 0;
const MAX_PORT_RETRIES = 20;

server.on('listening', () => {
  const url = `http://${HOST}:${activePort}`;
  console.log(`G-AGENT 6 Ver.1.0 is running: ${url}`);
  console.log('Press Ctrl+C to stop.');
  if (!NO_OPEN) openBrowser(url);
});

server.on('error', err => {
  if (err && err.code === 'EADDRINUSE' && portRetries < MAX_PORT_RETRIES) {
    portRetries += 1;
    activePort = PORT + portRetries;
    console.log(`Port ${activePort - 1} is already in use. Trying ${activePort}...`);
    setTimeout(() => server.listen(activePort, HOST), 120);
    return;
  }
  console.error('Server error:', err.message);
  console.error('起動に失敗しました。Node.jsのバージョン、ポート、またはファイル配置を確認してください。');
  process.exit(1);
});

server.listen(activePort, HOST);
