/**
 * AI Company Workstation - Main Application Logic
 * UI制御、API呼び出し、状態管理
 */

// ============ Global State ============

let currentMode = localStorage.getItem('uiMode') || 'business';
let selectedDepartment = '';
let selectedAgent = null;
let currentTask = null;
let history = JSON.parse(localStorage.getItem('workstationHistory')) || [];
let settings = JSON.parse(localStorage.getItem('workstationSettings')) || {
  provider: 'openai',
  apiKey: '',
  mockMode: true,
  model: 'gpt-4.1-mini',
  customProviders: [],  // Array to store up to 5 custom providers
  departments: {  // All departments customization
    // Existing departments (can now be customized)
    sales: { name: '営業部', color: '#3b82f6', icon: '💼', iconLabel: '営業' },
    marketing: { name: 'マーケティング部', color: '#10b981', icon: '📊', iconLabel: 'マーケティング' },
    production: { name: '企画・制作部', color: '#f59e0b', icon: '📹', iconLabel: '企画・制作' },
    cs: { name: 'カスタマーサクセス部', color: '#8b5cf6', icon: '🤝', iconLabel: 'CS' },
    planning: { name: '経営企画部', color: '#ec4899', icon: '📈', iconLabel: '経営企画' },
    // Reserved departments
    reserved_1: { name: '[予備] 部署①', color: '#d1d5db', icon: '🔒', iconLabel: 'ロック（予備）' },
    reserved_2: { name: '[予備] 部署②', color: '#d1d5db', icon: '🔒', iconLabel: 'ロック（予備）' },
    reserved_3: { name: '[予備] 部署③', color: '#d1d5db', icon: '🔒', iconLabel: 'ロック（予備）' },
    reserved_4: { name: '[予備] 部署④', color: '#d1d5db', icon: '🔒', iconLabel: 'ロック（予備）' },
    reserved_5: { name: '[予備] 部署⑤', color: '#d1d5db', icon: '🔒', iconLabel: 'ロック（予備）' }
  },
  departmentOrder: ['sales', 'marketing', 'production', 'cs', 'planning', 'reserved_1', 'reserved_2', 'reserved_3', 'reserved_4', 'reserved_5']
};

// ============ Daily Evaluation Storage ============

let dailyEvaluations = JSON.parse(localStorage.getItem('workstationEvaluations')) || {};

function getTodayDateStr() {
  return new Date().toISOString().split('T')[0];
}

function processDailyEvaluation() {
  const today = getTodayDateStr();
  const success = document.getElementById('dailySuccessNotes').value || '';
  const challenge = document.getElementById('dailyChallengeNotes').value || '';
  const nextStep = document.getElementById('dailyNextStepNotes').value || '';

  // Save the values to dailyEvaluations immediately
  dailyEvaluations[today] = {
    success: success.trim(),
    challenge: challenge.trim(),
    nextStep: nextStep.trim()
  };

  // Generate timestamp with date and time
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timestamp = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

  // Display markdown format with timestamp on the right
  const label = '## 本日の成果評価';
  const padding = ' '.repeat(Math.max(0, 55 - label.length));
  const markdown = `${label}${padding}${timestamp}

### 成功した施策
${success.trim() || 'なし'}

### 課題・改善点
${challenge.trim() || 'なし'}

### 明日への引き継ぎ
${nextStep.trim() || 'なし'}
`;

  const historyList = document.getElementById('historyList');
  historyList.innerHTML = `
    <pre style="background: #f3f4f6; padding: 12px; border-radius: 4px; font-size: 12px; white-space: pre-wrap; word-wrap: break-word; margin-bottom: 12px;">${markdown}</pre>
    <div style="display: flex; gap: 8px;">
      <button onclick="saveDailyReportMarkdown()" style="flex: 1; padding: 8px; border: 1px solid #10b981; border-radius: 4px; background: #ecfdf5; color: #059669; cursor: pointer; font-weight: 600; font-size: 12px;">💾 保存</button>
      <button onclick="copyDailyReportToClipboard(event)" style="flex: 1; padding: 8px; border: 1px solid #3b82f6; border-radius: 4px; background: #eff6ff; color: #3b82f6; cursor: pointer; font-weight: 600; font-size: 12px;">📋 コピー</button>
    </div>
  `;

  // Hide the button container at top
  document.getElementById('dailyEvaluationButtonsContainer').style.display = 'none';
}

function saveDailyReportMarkdown() {
  const today = getTodayDateStr();
  const success = document.getElementById('dailySuccessNotes').value;
  const challenge = document.getElementById('dailyChallengeNotes').value;
  const nextStep = document.getElementById('dailyNextStepNotes').value;

  dailyEvaluations[today] = {
    success: success.trim(),
    challenge: challenge.trim(),
    nextStep: nextStep.trim(),
    savedAt: new Date().toISOString()
  };

  localStorage.setItem('workstationEvaluations', JSON.stringify(dailyEvaluations));

  // Clear the form fields
  document.getElementById('dailySuccessNotes').value = '';
  document.getElementById('dailyChallengeNotes').value = '';
  document.getElementById('dailyNextStepNotes').value = '';

  // Keep display visible after saving - user can clear manually via "クリア" button
  // Display continues until user clears it

  // Generate timestamp with date and time
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timestamp = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

  // Generate and download the markdown file with today's evaluation
  const markdownLabel = '## 本日の成果評価';
  const markdownPadding = ' '.repeat(Math.max(0, 55 - markdownLabel.length));
  const markdown = `${markdownLabel}${markdownPadding}${timestamp}

### 成功した施策
${success || 'なし'}

### 課題・改善点
${challenge || 'なし'}

### 明日への引き継ぎ
${nextStep || 'なし'}
`;

  const filename = `本日の成果_${today}.md`;
  const blob = new Blob([markdown], { type: 'text/markdown; charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);

  // Update stats after saving
  updateStats();
}

function loadDailyEvaluation() {
  const today = getTodayDateStr();
  const eval = dailyEvaluations[today];

  if (eval) {
    document.getElementById('dailySuccessNotes').value = eval.success || '';
    document.getElementById('dailyChallengeNotes').value = eval.challenge || '';
    document.getElementById('dailyNextStepNotes').value = eval.nextStep || '';
  }
}

function updateDailyReportPreview() {
  const report = generateDailyReport();
  const previewDiv = document.getElementById('dailyReportPreview');
  if (previewDiv) {
    previewDiv.textContent = report;
  }
}

// ============ Initialization ============

document.addEventListener('DOMContentLoaded', function() {
  console.log('AI Company Workstation initialized');

  // Apply saved mode
  applyMode(currentMode);

  // Initialize department selector
  initializeDepartmentSelector();

  // Load settings
  loadSettings();

  // Load daily evaluation - commented out to keep fields clear on page load
  // loadDailyEvaluation();

  // Ensure daily evaluation fields are clear on page load
  document.getElementById('dailySuccessNotes').value = '';
  document.getElementById('dailyChallengeNotes').value = '';
  document.getElementById('dailyNextStepNotes').value = '';

  // Initialize stats - will be updated when saving daily evaluation
  document.getElementById('todayCount').textContent = '0';
  document.getElementById('weekCount').textContent = '0';

  // Load history
  loadHistory();
});

// ============ Mode Switching ============

function switchMode(mode) {
  currentMode = mode;
  localStorage.setItem('uiMode', mode);
  applyMode(mode);
}

function applyMode(mode) {
  const body = document.body;
  const themeSheet = document.getElementById('theme-stylesheet');

  if (mode === 'presentation') {
    body.classList.remove('mode-business');
    body.classList.add('mode-presentation');
    themeSheet.href = '/style-presentation.css';
  } else {
    body.classList.remove('mode-presentation');
    body.classList.add('mode-business');
    themeSheet.href = '/style.css';
  }

  // Update button states
  document.querySelectorAll('.mode-button').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.mode === mode) {
      btn.classList.add('active');
    }
  });
}

// ============ Department Selector ============

function initializeDepartmentSelector() {
  const select = document.getElementById('departmentSelect');

  // Clear all options
  select.innerHTML = '<option value="">-- すべての部署 --</option>';

  // Get department order (default or saved)
  const order = settings.departmentOrder || ['sales', 'marketing', 'production', 'cs', 'planning', 'reserved_1', 'reserved_2', 'reserved_3', 'reserved_4', 'reserved_5'];

  // Add department options in the saved order
  order.forEach(deptId => {
    const dept = DEPARTMENTS[deptId];
    if (!dept) return;

    // Use customized name from settings if available
    let deptName = dept.name;
    let deptIcon = dept.icon;

    if (settings.departments && settings.departments[deptId]) {
      deptName = settings.departments[deptId].name;
      deptIcon = settings.departments[deptId].icon;
    }

    const option = document.createElement('option');
    option.value = deptId;
    option.textContent = `${deptIcon} ${deptName}`;
    select.appendChild(option);
  });
}

function loadAgentsForDepartment(deptId) {
  selectedDepartment = deptId;
  selectedAgent = null;

  const agentList = document.getElementById('agentList');
  const teamSelectorContainer = document.getElementById('teamSelectorContainer');
  const teamSelect = document.getElementById('teamSelect');

  agentList.innerHTML = '';

  // Check if department has teams
  const departmentAgents = deptId ? getAgentsByDepartment(deptId) : getAllAgents();
  const hasTeams = departmentAgents.some(agent => agent.team);

  // Show/hide team selector based on whether department has teams
  if (deptId && hasTeams) {
    // Show team selector for departments with team structure
    teamSelectorContainer.style.display = 'block';
    loadTeamsForDepartment(deptId);
    hideForm();
    showNoAgentMessage();
    return; // Don't load agents yet, wait for team selection
  } else {
    // Hide team selector for departments without teams
    teamSelectorContainer.style.display = 'none';
    teamSelect.innerHTML = '<option value="">-- すべてのチーム --</option>';
  }

  let agents = [];
  if (deptId) {
    agents = getAgentsByDepartment(deptId);
  } else {
    agents = getAllAgents();
  }

  agents.forEach(agent => {
    const card = createAgentCard(agent);
    agentList.appendChild(card);
  });

  hideForm();
  showNoAgentMessage();
}

function createAgentCard(agent) {
  const dept = getDepartment(agent.department);
  const div = document.createElement('div');
  div.className = 'agent-card';
  div.onclick = () => selectAgent(agent);

  const stats = [
    { icon: '⏰', label: '最終', value: getAgentLastExecuted(agent.id) || '--' }
  ];

  // Business Mode HTML
  let businessHTML = `
    <div class="agent-header">
      <span class="agent-icon">${agent.icon}</span>
      <span class="agent-name">${agent.title}</span>
    </div>
    <div class="agent-stats">
      ${stats.map(s => `
        <div class="stat-item">
          <span class="stat-icon">${s.icon}</span>
          <span>${s.label}: ${s.value}</span>
        </div>
      `).join('')}
    </div>
    <div class="agent-action">
      <button type="button" class="btn-action">タスク指示</button>
    </div>
  `;

  // Presentation Mode HTML
  const completedCount = getAgentCompletedCount(agent.id);
  const lastExecuted = getAgentLastExecuted(agent.id) || '--:--';

  let presentationHTML = `
    <div class="avatar-container">
      <div class="avatar" style="background: linear-gradient(135deg, ${dept.color}, ${lightenColor(dept.color, 20)});">
        <span class="avatar-main-icon">${agent.icon}</span>
      </div>
      <div class="dept-badge">${dept.icon} ${dept.name}</div>
    </div>
    <div class="agent-name">${agent.title}</div>
    <div class="agent-stats">
      <div class="stat-column">
        <span class="stat-label">完了</span>
        <span class="stat-value">${completedCount}</span>
        <span class="stat-unit">件</span>
      </div>
      <div class="stat-column">
        <span class="stat-label">最終</span>
        <span class="stat-value" style="font-size: 14px;">${lastExecuted}</span>
      </div>
    </div>
    <div class="agent-action">
      <button type="button" class="btn-action">📋 タスク指示</button>
    </div>
  `;

  // Set content based on mode
  if (currentMode === 'presentation') {
    div.innerHTML = presentationHTML;
  } else {
    div.innerHTML = businessHTML;
  }

  return div;
}

function selectAgent(agent) {
  selectedAgent = agent;

  // Update title
  document.getElementById('selectedAgentTitle').textContent = `${agent.icon} ${agent.title}`;

  // Hide no-agent message
  document.getElementById('noAgentMessage').style.display = 'none';

  // Generate form
  generateForm(agent);
  showForm();
  hideResults();
}

// ============ Form Data Persistence ============

let formDataCache = JSON.parse(localStorage.getItem('workstationFormData')) || {};

function saveFormData(agentId, formData) {
  if (!formDataCache[agentId]) {
    formDataCache[agentId] = {};
  }
  formDataCache[agentId] = { ...formData, timestamp: new Date().toISOString() };
  localStorage.setItem('workstationFormData', JSON.stringify(formDataCache));
}

function loadFormData(agentId) {
  return formDataCache[agentId] || {};
}

function clearFormData() {
  if (!selectedAgent) return;

  const confirmed = confirm('フォームの入力内容をクリアしてもよろしいですか？');
  if (!confirmed) return;

  // Clear all form inputs
  const form = document.getElementById('taskForm');
  form.querySelectorAll('input, textarea').forEach(field => {
    field.value = '';
  });

  // Clear from cache
  if (formDataCache[selectedAgent.id]) {
    delete formDataCache[selectedAgent.id];
  }
  localStorage.setItem('workstationFormData', JSON.stringify(formDataCache));

  alert('フォームをクリアしました');
}

// ============ Form Generation ============

function generateForm(agent) {
  const container = document.getElementById('taskForm');

  // Clear existing fields (keep only submit button)
  const submitBtn = container.querySelector('.form-actions');
  while (container.firstChild && container.firstChild !== submitBtn) {
    container.removeChild(container.firstChild);
  }

  // Add fields
  agent.fields.forEach(([label, type, placeholder]) => {
    const fieldDiv = document.createElement('div');
    fieldDiv.className = 'form-field';

    const labelEl = document.createElement('label');
    labelEl.className = 'field-label';
    labelEl.textContent = label;

    // Add required indicator
    if (agent.required.includes(label)) {
      const requiredSpan = document.createElement('span');
      requiredSpan.className = 'field-required';
      requiredSpan.textContent = '*';
      labelEl.appendChild(requiredSpan);
    }

    let inputEl;
    if (type === 'textarea') {
      inputEl = document.createElement('textarea');
      inputEl.className = 'field-textarea';
    } else {
      inputEl = document.createElement('input');
      inputEl.className = 'field-input';
      inputEl.type = 'text';
    }

    inputEl.name = label;
    inputEl.placeholder = placeholder;
    inputEl.required = agent.required.includes(label);

    fieldDiv.appendChild(labelEl);
    fieldDiv.appendChild(inputEl);
    container.insertBefore(fieldDiv, container.querySelector('.form-actions'));
  });

  // Load previous form data and set up auto-save
  const prevData = loadFormData(agent.id);
  container.querySelectorAll('input, textarea').forEach(field => {
    if (prevData[field.name]) {
      field.value = prevData[field.name];
    }

    // Auto-save on input
    field.addEventListener('input', () => {
      const formData = new FormData(container);
      const data = Object.fromEntries(formData);
      saveFormData(agent.id, data);
    });
  });
}

function submitTask(event) {
  event.preventDefault();

  if (!selectedAgent) return;

  // Collect form data
  const formData = new FormData(document.getElementById('taskForm'));
  const taskData = Object.fromEntries(formData);

  // Check required fields
  const missingFields = selectedAgent.required.filter(field => !taskData[field]);
  if (missingFields.length > 0) {
    alert(`必須項目を入力してください: ${missingFields.join(', ')}`);
    return;
  }

  // Show loading
  showLoading();

  // Call API
  callAgentAPI(selectedAgent, taskData);
}

// ============ API Call ============

function callAgentAPI(agent, taskData) {
  // If mock mode is enabled
  if (settings.mockMode) {
    setTimeout(() => {
      const mockResult = generateMockResult(agent, taskData);
      displayResult(mockResult, agent, taskData);
    }, 1500);
    return;
  }

  // Real API call (using existing /api/run-task endpoint)
  fetch('/api/run-task', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      agentId: agent.id,
      formData: taskData,
      apiKey: settings.apiKey,
      provider: settings.provider,
      model: settings.model,
      useMock: settings.mockMode
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.ok) {
        const result = {
          agentId: agent.id,
          agentTitle: agent.title,
          status: 'success',
          result: data.text,
          timestamp: new Date().toISOString(),
          mockMode: data.mock || false
        };
        displayResult(result, agent, taskData);
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    })
    .catch(err => {
      console.error('API Error:', err);
      alert('エラーが発生しました: ' + err.message);
      hideLoading();
    });
}

function generateMockResult(agent, taskData) {
  let result = '';

  // Generate demo result based on agent type
  switch (agent.id) {
    case 'salesManager':
      result = generateSalesManagerDemo(taskData);
      break;
    case 'bdr':
      result = generateBDRDemo(taskData);
      break;
    case 'salesAdmin':
      result = generateSalesAdminDemo(taskData);
      break;
    case 'webMarketer':
      result = generateWebMarketerDemo(taskData);
      break;
    case 'socialMedia':
      result = generateSocialMediaDemo(taskData);
      break;
    case 'adSpecialist':
      result = generateAdSpecialistDemo(taskData);
      break;
    case 'planner':
      result = generatePlannerDemo(taskData);
      break;
    case 'videoCreator':
      result = generateVideoCreatorDemo(taskData);
      break;
    case 'csManager':
      result = generateCSManagerDemo(taskData);
      break;
    case 'ceo':
      result = generateCEODemo(taskData);
      break;
    default:
      result = `【${agent.title}】\n\n` +
               `提供いただいた情報:\n` +
               Object.entries(taskData).map(([k, v]) => `• ${k}: ${v}`).join('\n') +
               `\n\n[デモモード] 実APIキーを設定して、本格的な生成結果を得てください。`;
  }

  return {
    agentId: agent.id,
    agentTitle: agent.title,
    status: 'success',
    result: result,
    timestamp: new Date().toISOString(),
    mockMode: true
  };
}

// Demo generators for each agent type
function generateSalesManagerDemo(data) {
  return `## 営業提案文

**ターゲット**: ${data['相手・見込み客'] || '未指定'}
**提案の概要**: ${data['売りたい商品・サービス']} をご提案させていただきます。
**ビジネスゴール**: ${data['自分の目的'] || 'ご相談・商談を通じて、課題解決のお手伝いをさせていただきたいです。'}
**提案ポイント**: ${data['提案内容'] || ''}
**次のアクション**: ${data['必須項目'] || ''}
**トーン**: ${data['避けたい表現'] ? '「' + data['避けたい表現'] + '」は避けます' : 'プロフェッショナルかつ信頼感のあるトーン'}
`;
}

function generateBDRDemo(data) {
  return `## 営業メール案

**ターゲット**: ${data['ターゲット'] || '未指定'}

---

件名: ${data['商品/サービス']} のご紹介

${data['ターゲット']} 様へ

いつもお世話になっております。

この度は、${data['商品/サービス']} についてのご提案でご連絡させていただきました。

**${data['商品/サービス']}** は、以下のような課題解決に特化しています：
- ${data['ターゲット']}

${data['メールの目的'] || 'ご興味がございましたら、一度お打ち合わせの機会をいただけますでしょうか。'}

詳細についてはお気軽にお問い合わせください。

よろしくお願いいたします。

トーン: ${data['トーン'] || 'フォーマル'}

---
*このはデモモードの結果です。`;
}

function generateWebMarketerDemo(data) {
  return `## 📝 ブログ企画案（デモ）

**テーマ**: ${data['記事テーマ'] || '未指定'}

### 対象読者

${data['ターゲット'] || '関連する業界・職種の方々'}

### 目的

${data['目的'] || 'SEO、認知向上、教育など'}

### 構成案

1. **導入**: ${data['記事テーマ']} の重要性
2. **本体**:
   - 基本知識
   - 実践ポイント
   - 事例紹介
3. **結論**: 行動喚起

### キーワード

${data['キーワード'] || '主要なSEOキーワード'}

### 想定文字数

2,000〜3,000字程度

---
*デモモード：実APIキーを設定して、AI による記事構成を得てください。`;
}

function generatePlannerDemo(data) {
  return `## 🎯 プロジェクト企画書（デモ）

**プロジェクト**: ${data['プロジェクト名'] || '新規プロジェクト'}

### ゴール

${data['ゴール'] || '具体的な成果目標'}

### ターゲット

${data['ターゲット'] || 'プロジェクト対象者'}

### スケジュール

${data['スケジュール'] || '期限・マイルストーン未定'}

### 必要リソース

${data['必要リソース'] || '人員、予算、ツールなど'}

### 進行方針

1. キックオフ
2. 準備フェーズ
3. 実行フェーズ
4. レビュー・改善
5. クローズ

---
*デモモード：実APIを使用することで、より詳細な企画案を得られます。`;
}

function generateCSManagerDemo(data) {
  return `## 🤝 顧客成功戦略（デモ）

**顧客**: ${data['顧客情報'] || '顧客名未指定'}

### 現状分析

${data['現在の課題'] || 'ニーズ分析中'}

### 顧客目標

${data['目標'] || 'ビジネス目標未定義'}

### チャーンリスク評価

${data['チャーンリスク'] || '中程度'}

### 推奨施策

1. **即座対応**: ${data['提案施策'] || 'ユーザーサポート強化'}
2. **中期施策**: 利用度向上プログラム
3. **長期施策**: アップセル・拡大提案

### KPI

- 継続率: 95%以上
- NPS: 50以上
- 拡大成約率: 30%

---
*デモモード結果。実APIで顧客ニーズに最適化された戦略を生成できます。`;
}

function generateCEODemo(data) {
  return `## 🎓 経営判断レポート（デモ）

**相談テーマ**: ${data['相談内容'] || '経営課題'}

### ゴール

${data['ゴール'] || '達成目標未定義'}

### 現状分析

${data['現在の状況'] || '状況分析中'}

### 優先順位付け

**今週中に対応**:
${data['優先順位'] || '1. 重要度高の施策'}

**後回しでOK**:
- 重要度低の施策

### リスク・懸念事項

${data['不安な点'] || '主要な懸念点を把握'}

### 推奨アクション

1. チーム会議で方針共有
2. リソース配分の最適化
3. 週次フォローアップ

---
*デモモード：実APIで、より深い経営分析・提言を得られます。`;
}

// Stub functions for other agents
function generateSalesAdminDemo(data) {
  return `## 📋 見積・事務処理（デモ）\n\n見積内容: ${data['見積内容'] || '未指定'}\n顧客: ${data['顧客情報'] || '未指定'}\n納期: ${data['納期'] || '未指定'}\n\n[デモモード]`;
}

function generateSocialMediaDemo(data) {
  return `## SNS投稿案\n\n内容: ${data['投稿内容'] || '未指定'}\n媒体: ${data['運用媒体'] || '未指定'}\nゴール: ${data['ゴール'] || '未指定'}\n\n[デモモード]`;
}

function generateAdSpecialistDemo(data) {
  return `## 広告文案\n\n商品: ${data['商品/サービス'] || '未指定'}\nターゲット: ${data['ターゲット'] || '未指定'}\n予算: ${data['予算'] || '未指定'}\n\n[デモモード]`;
}

function generateVideoCreatorDemo(data) {
  return `## 動画企画案\n\nテーマ: ${data['動画テーマ'] || '未指定'}\n視聴者: ${data['視聴者'] || '未指定'}\n尺: ${data['動画尺'] || '未指定'}\n\n[デモモード]`;
}

// ============ Result Display ============

function displayResult(result, agent, taskData) {
  hideLoading();

  // Save to history
  const historyItem = {
    id: Date.now(),
    agentId: agent.id,
    agentTitle: agent.title,
    agentIcon: agent.icon,
    result: result.result,
    taskData: taskData,
    timestamp: new Date().toISOString(),
    department: agent.department
  };

  history.unshift(historyItem);
  localStorage.setItem('workstationHistory', JSON.stringify(history));

  // Generate markdown version for Obsidian
  const markdownContent = generateObsidianMarkdown(result.result, agent, historyItem.timestamp, taskData);

  // Show result
  const resultsArea = document.getElementById('resultsArea');
  resultsArea.innerHTML = `
    <div class="result-item" style="border-left: 4px solid #10b981;">
      <div class="result-header">
        <span class="result-time">${formatTime(new Date())}</span>
      </div>
      <div style="font-size: 13px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; margin-bottom: 12px; text-align: left;">
        ${escapeHtml(result.result)}
      </div>
      <div class="result-actions">
        <button class="btn-result" onclick="downloadResult('${historyItem.id}')">💾 保存</button>
        <button class="btn-result" onclick="copyToClipboard('${historyItem.id}', event)">📋 コピー</button>
      </div>
    </div>
  `;

  document.getElementById('resultContainer').style.display = 'block';

  // Update stats
  updateStats();

  // Update history sidebar - commented out to prevent auto-display in daily achievement panel
  // loadHistory();
}

// Generate Obsidian-compatible markdown with frontmatter
function generateObsidianMarkdown(result, agent, timestamp, taskData) {
  const dept = getDepartment(agent.department);
  const dateObj = new Date(timestamp);
  const dateStr = dateObj.toISOString().split('T')[0];

  // Extract tags from result content
  const tags = [agent.department, agent.id, 'ai-generated'];
  if (agent.team) tags.push(agent.team);

  // Generate frontmatter
  const frontmatter = `---
title: "${agent.title} - ${dateStr}"
date: ${dateObj.toISOString()}
agent: ${agent.id}
agentTitle: "${agent.title}"
department: ${agent.department}
departmentName: "${dept.name}"
${agent.team ? `team: ${agent.team}\nteamName: "${agent.teamName}"` : ''}
tags: [${tags.map(t => `"${t}"`).join(', ')}]
type: "ai-output"
---

`;

  // Generate markdown body
  const markdownBody = `## 📌 ${agent.title} - ${dept.name}

**生成日時**: ${dateObj.toLocaleString('ja-JP')}
**エージェント**: ${agent.icon} ${agent.title}
**部署**: ${dept.icon} ${dept.name}
${agent.team ? `**チーム**: ${agent.teamName}` : ''}

---

## 📝 タスク内容

${Object.entries(taskData || {})
  .map(([key, value]) => `**${key}**: ${value}`)
  .join('\n\n')}

---

## ✨ AI 出力結果

${result}

---

## 📊 メタデータ

- **生成時刻**: ${dateObj.toISOString()}
- **エージェントID**: ${agent.id}
- **部署ID**: ${agent.department}
${agent.team ? `- **チームID**: ${agent.team}` : ''}
`;

  return frontmatter + markdownBody;
}

// Copy markdown to clipboard
function copyMarkdownToClipboard(historyId, markdownContent) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(markdownContent).then(() => {
      // Show notification
      const btn = event.target;
      const originalText = btn.textContent;
      btn.textContent = '✅ コピー完了！';
      setTimeout(() => {
        btn.textContent = originalText;
      }, 2000);
    }).catch(err => {
      alert('コピーに失敗しました: ' + err);
    });
  } else {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = markdownContent;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    alert('Obsidian 形式でコピーしました！');
  }
}

// ============ Helper Functions ============

function getAgentCompletedCount(agentId) {
  return history.filter(item => item.agentId === agentId).length;
}

function getAgentLastExecuted(agentId) {
  const item = history.find(item => item.agentId === agentId);
  if (!item) return null;

  const date = new Date(item.timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function updateStats() {
  const today = new Date().toDateString();
  const thisWeekStart = new Date();
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());

  const todayCount = history.filter(item =>
    new Date(item.timestamp).toDateString() === today
  ).length;

  const weekCount = history.filter(item =>
    new Date(item.timestamp) >= thisWeekStart
  ).length;

  document.getElementById('todayCount').textContent = todayCount;
  document.getElementById('weekCount').textContent = weekCount;
}

// ============ Statistics Functions ============

function getStatistics() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisWeekStart = new Date(today);
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const stats = {
    total: history.length,
    today: 0,
    thisWeek: 0,
    thisMonth: 0,
    byDepartment: {},
    byAgent: {},
    dailyData: [],
    weeklyData: [0, 0, 0, 0, 0, 0, 0], // Sun-Sat
    monthlyData: []
  };

  // Calculate counts
  history.forEach(item => {
    const itemDate = new Date(item.timestamp);

    // Daily
    if (itemDate >= today) {
      stats.today++;
    }

    // Weekly
    if (itemDate >= thisWeekStart) {
      stats.thisWeek++;
      const dayOfWeek = itemDate.getDay();
      stats.weeklyData[dayOfWeek]++;
    }

    // Monthly
    if (itemDate >= thisMonthStart) {
      stats.thisMonth++;
    }

    // By department
    if (!stats.byDepartment[item.department]) {
      stats.byDepartment[item.department] = 0;
    }
    stats.byDepartment[item.department]++;

    // By agent
    if (!stats.byAgent[item.agentId]) {
      stats.byAgent[item.agentId] = 0;
    }
    stats.byAgent[item.agentId]++;
  });

  // Generate daily data for last 7 days
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toDateString();
    const count = history.filter(h => new Date(h.timestamp).toDateString() === dateStr).length;
    stats.dailyData.push({ date: dateStr, count });
  }

  return stats;
}

function loadHistory(filter = {}) {
  const list = document.getElementById('historyList');

  // Apply filters
  let filtered = history;

  // Filter by agent
  if (filter.agentId) {
    filtered = filtered.filter(item => item.agentId === filter.agentId);
  }

  // Filter by department
  if (filter.department) {
    filtered = filtered.filter(item => item.department === filter.department);
  }

  // Filter by date range
  if (filter.dateFrom) {
    const fromDate = new Date(filter.dateFrom).getTime();
    filtered = filtered.filter(item => new Date(item.timestamp).getTime() >= fromDate);
  }

  if (filter.dateTo) {
    const toDate = new Date(filter.dateTo);
    toDate.setHours(23, 59, 59, 999);
    filtered = filtered.filter(item => new Date(item.timestamp).getTime() <= toDate.getTime());
  }

  if (filtered.length === 0) {
    list.innerHTML = '<p style="text-align: center; color: #9ca3af; padding: 20px;">マッチする成果物がありません</p>';
    return;
  }

  list.innerHTML = filtered.slice(0, 10).map(item => `
    <div class="result-item">
      <div class="result-header">
        <span>${item.agentIcon} ${item.agentTitle}</span>
        <span class="result-time">${formatTime(new Date(item.timestamp))}</span>
      </div>
      <div class="result-actions">
        <button class="btn-result" onclick="copyToClipboard('${item.id}', event)">コピー</button>
        <button class="btn-result" onclick="deleteHistoryItem('${item.id}')">削除</button>
      </div>
    </div>
  `).join('');
}

function copyToClipboard(itemId, evt) {
  const item = history.find(h => h.id == itemId);
  if (!item) return;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(item.result).then(() => {
      // Show copy completion notification
      const btn = evt?.target;
      if (btn) {
        const originalText = btn.textContent;
        btn.textContent = '✅ コピーしました！';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2000);
      }
    }).catch(err => {
      alert('コピーに失敗しました: ' + err);
    });
  } else {
    // Fallback
    const textarea = document.createElement('textarea');
    textarea.value = item.result;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    alert('コピーしました');
  }
}

function downloadResult(itemId) {
  const item = history.find(h => h.id == itemId);
  if (!item) return;

  const time = formatTime(new Date(item.timestamp));
  const markdown = `# ${item.agentTitle}

**生成日時**: ${time}

## 結果

${item.result}`;

  const blob = new Blob([markdown], { type: 'text/markdown; charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${item.agentTitle}_${Date.now()}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

function deleteHistoryItem(itemId) {
  if (!confirm('削除してもよろしいですか?')) return;

  history = history.filter(h => h.id != itemId);
  localStorage.setItem('workstationHistory', JSON.stringify(history));
  loadHistory();
  updateStats();
}

// ============ Settings ============

function openSettings() {
  document.getElementById('settingsModal').style.display = 'block';
  loadSettings();
  renderDepartmentManagement();
  renderDepartmentOrder();
}

function closeSettings() {
  document.getElementById('settingsModal').style.display = 'none';
}

function loadSettings() {
  // Render custom providers first
  renderCustomProviders();

  // Load provider selection
  const providers = document.querySelectorAll('input[name="apiProvider"]');
  providers.forEach(p => {
    p.checked = p.value === settings.provider;
  });

  // Load API key
  document.getElementById('apiKeyInput').value = settings.apiKey;

  // Load mock mode
  document.getElementById('mockModeCheck').checked = settings.mockMode;

  // Update display
  updateProviderDisplay();
}

function renderCustomProviders() {
  const container = document.getElementById('customProvidersList');
  const providers = settings.customProviders || [];

  container.innerHTML = providers.map((provider, index) => `
    <label style="display: flex; align-items: center; gap: 8px; padding: 10px; border: 2px solid #e5e7eb; border-radius: 6px; cursor: pointer; background: white; margin-bottom: 8px;">
      <input type="radio" name="apiProvider" value="custom_${index}" onchange="updateProviderDisplay()" />
      <span style="font-weight: 500; flex: 1;">${provider.name}</span>
      <button type="button" onclick="removeCustomProvider(${index})" style="padding: 4px 8px; border: 1px solid #fee2e2; border-radius: 4px; background: #fef2f2; color: #991b1b; cursor: pointer; font-size: 12px;">削除</button>
    </label>
  `).join('');

  // Update add button state
  const addBtn = document.getElementById('addProviderBtn');
  if (providers.length >= 5) {
    addBtn.disabled = true;
    addBtn.style.opacity = '0.5';
    addBtn.style.cursor = 'not-allowed';
  } else {
    addBtn.disabled = false;
    addBtn.style.opacity = '1';
    addBtn.style.cursor = 'pointer';
  }
}

function addCustomProvider() {
  const providers = settings.customProviders || [];
  if (providers.length >= 5) {
    alert('カスタムプロバイダーは最大5個までです');
    return;
  }

  const name = prompt('プロバイダー名を入力してください（例: xAI, Cohere など）');
  if (!name) return;

  providers.push({ name: name, apiKey: '' });
  settings.customProviders = providers;
  renderCustomProviders();
  updateProviderDisplay();
}

function removeCustomProvider(index) {
  if (!confirm('このプロバイダーを削除しますか？')) return;

  const providers = settings.customProviders || [];
  providers.splice(index, 1);
  settings.customProviders = providers;
  renderCustomProviders();

  // Reset to OpenAI if removed provider was selected
  const selectedProvider = document.querySelector('input[name="apiProvider"]:checked').value;
  if (selectedProvider === `custom_${index}`) {
    document.querySelector('input[value="openai"]').checked = true;
    updateProviderDisplay();
  }
}

function updateProviderDisplay() {
  const selectedProvider = document.querySelector('input[name="apiProvider"]:checked').value;
  const apiKeyLabel = document.getElementById('apiKeyLabel');
  const apiKeyHint = document.getElementById('apiKeyHint');

  // Update label and hint based on selected provider
  const providerConfig = {
    openai: {
      label: 'OpenAI APIキー',
      hint: '🔗 <a href="https://platform.openai.com/api-keys" target="_blank" style="color: #3b82f6;">APIキーを取得</a>'
    },
    anthropic: {
      label: 'Anthropic Claude APIキー',
      hint: '🔗 <a href="https://console.anthropic.com/" target="_blank" style="color: #3b82f6;">APIキーを取得</a>'
    },
    gemini: {
      label: 'Google Gemini APIキー',
      hint: '🔗 <a href="https://makersuite.google.com/app/apikey" target="_blank" style="color: #3b82f6;">APIキーを取得</a>'
    }
  };

  // Check if custom provider is selected
  if (selectedProvider.startsWith('custom_')) {
    const index = parseInt(selectedProvider.split('_')[1]);
    const customProvider = (settings.customProviders || [])[index];
    apiKeyLabel.textContent = `${customProvider.name} APIキー`;
    apiKeyHint.innerHTML = 'カスタムプロバイダーのAPIキーを入力してください';
  } else {
    const config = providerConfig[selectedProvider];
    apiKeyLabel.textContent = config.label;
    apiKeyHint.innerHTML = config.hint;
  }
}

function saveSettings() {
  // Save department changes first
  saveDepartmentChanges();

  // Get selected provider
  const selectedProvider = document.querySelector('input[name="apiProvider"]:checked').value;
  settings.provider = selectedProvider;
  settings.apiKey = document.getElementById('apiKeyInput').value;
  settings.mockMode = document.getElementById('mockModeCheck').checked;

  // Update model based on provider
  const modelSelect = document.getElementById('modelSelect');
  if (modelSelect) {
    settings.model = modelSelect.value;
  }

  localStorage.setItem('workstationSettings', JSON.stringify(settings));
  closeSettings();
}

function exportHistoryAsJSON() {
  const dataStr = JSON.stringify(history, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json; charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `workstation-history_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportHistoryAsCSV() {
  const headers = ['日時', 'エージェント', '部署', '完了件数'];
  const rows = history.map(item => [
    new Date(item.timestamp).toLocaleString('ja-JP'),
    item.agentTitle,
    item.department,
    1
  ]);

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv; charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `workstation-history_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function clearAllHistory() {
  if (!confirm('履歴を全て削除してもよろしいですか?\nこの操作は取り消せません。')) {
    return;
  }

  history = [];
  localStorage.setItem('workstationHistory', JSON.stringify(history));
  loadHistory();
  updateStats();
  alert('履歴を削除しました');
}

// ============ UI State Helpers ============

function showForm() {
  document.getElementById('formContainer').style.display = 'block';
}

function hideForm() {
  document.getElementById('formContainer').style.display = 'none';
}

function showNoAgentMessage() {
  document.getElementById('noAgentMessage').style.display = 'block';
}

function hideResults() {
  document.getElementById('resultContainer').style.display = 'none';
}

function showLoading() {
  const resultsArea = document.getElementById('resultsArea');
  resultsArea.innerHTML = `
    <div class="loading-indicator">
      <div class="spinner"></div>
      生成中...
    </div>
  `;
  document.getElementById('resultContainer').style.display = 'block';
}

function hideLoading() {
  // Results will be shown after loading
}

// ============ Utility Functions ============

function formatTime(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

function lightenColor(color, percent) {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, (num >> 8 & 0x00FF) + amt);
  const B = Math.min(255, (num & 0x0000FF) + amt);
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

// ============ Team Management ============

function loadTeamsForDepartment(deptId) {
  const teamSelect = document.getElementById('teamSelect');
  teamSelect.innerHTML = '<option value="">-- すべてのチーム --</option>';

  // Get all agents for this department
  const agents = getAgentsByDepartment(deptId);

  // Extract unique teams
  const teams = {};
  agents.forEach(agent => {
    if (agent.team && agent.teamName) {
      teams[agent.team] = agent.teamName;
    }
  });

  // Add teams to select
  Object.entries(teams).forEach(([teamId, teamName]) => {
    const option = document.createElement('option');
    option.value = teamId;
    option.textContent = teamName;
    teamSelect.appendChild(option);
  });
}

function loadAgentsForTeam(teamId) {
  const agentList = document.getElementById('agentList');
  agentList.innerHTML = '';

  let agents = [];
  if (teamId) {
    // Get agents for this team in selected department
    const deptAgents = getAgentsByDepartment(selectedDepartment);
    agents = deptAgents.filter(agent => agent.team === teamId);
  } else {
    // Get all agents for the department
    agents = getAgentsByDepartment(selectedDepartment);
  }

  agents.forEach(agent => {
    const card = createAgentCard(agent);
    agentList.appendChild(card);
  });
}

// ============ Department Management ============

function renderDepartmentManagement() {
  const panel = document.getElementById('departmentManagementPanel');
  const allDepts = ['sales', 'marketing', 'production', 'cs', 'planning', 'reserved_1', 'reserved_2', 'reserved_3', 'reserved_4', 'reserved_5'];

  panel.innerHTML = allDepts.map((deptId, index) => {
    // Get department info from settings, or DEPARTMENTS as fallback
    const dept = settings.departments && settings.departments[deptId]
      ? settings.departments[deptId]
      : DEPARTMENTS[deptId];

    if (!dept) return ''; // Skip if department not found

    // Find matching icon label
    const iconObj = DEPARTMENT_ICONS.find(i => i.emoji === dept.icon) || DEPARTMENT_ICONS[0];
    const iconLabel = dept.iconLabel || iconObj.label;

    return `
      <div style="padding: 10px; border: 1px solid #e5e7eb; border-radius: 6px; background: #f9fafb;">
        <label style="font-size: 12px; font-weight: 600; color: #6b7280; display: block; margin-bottom: 8px;">
          部署${index + 1}
        </label>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          <input
            type="text"
            id="dept_name_${deptId}"
            value="${dept.name}"
            placeholder="部署名を入力"
            style="padding: 6px; border: 1px solid #e5e7eb; border-radius: 4px; font-size: 12px;"
          />
          <div style="display: flex; gap: 6px;">
            <input
              type="color"
              id="dept_color_${deptId}"
              value="${dept.color}"
              style="width: 50px; height: 28px; border: 1px solid #e5e7eb; border-radius: 4px; cursor: pointer;"
            />
            <select id="dept_icon_${deptId}" style="flex: 1; padding: 6px; border: 1px solid #e5e7eb; border-radius: 4px; font-size: 12px;">
              ${DEPARTMENT_ICONS.map(icon => `
                <option value="${icon.emoji}" ${dept.icon === icon.emoji ? 'selected' : ''}>
                  ${icon.emoji} ${icon.label}
                </option>
              `).join('')}
            </select>
          </div>
          <input
            type="text"
            id="dept_icon_label_${deptId}"
            value="${iconLabel}"
            placeholder="アイコン名称（例：企画・制作）"
            style="padding: 6px; border: 1px solid #e5e7eb; border-radius: 4px; font-size: 12px;"
          />
        </div>
      </div>
    `;
  }).join('');
}

function saveDepartmentChanges() {
  const allDepts = ['sales', 'marketing', 'production', 'cs', 'planning', 'reserved_1', 'reserved_2', 'reserved_3', 'reserved_4', 'reserved_5'];

  allDepts.forEach(deptId => {
    const nameEl = document.getElementById(`dept_name_${deptId}`);
    const colorEl = document.getElementById(`dept_color_${deptId}`);
    const iconEl = document.getElementById(`dept_icon_${deptId}`);
    const iconLabelEl = document.getElementById(`dept_icon_label_${deptId}`);

    if (nameEl && colorEl && iconEl && iconLabelEl) {
      const name = nameEl.value;
      const color = colorEl.value;
      const icon = iconEl.value;
      const iconLabel = iconLabelEl.value;

      settings.departments[deptId] = { name, color, icon, iconLabel };

      // Update DEPARTMENTS object in memory (for immediate effect)
      if (DEPARTMENTS[deptId]) {
        DEPARTMENTS[deptId].name = name;
        DEPARTMENTS[deptId].color = color;
        DEPARTMENTS[deptId].icon = icon;
      }
    }
  });

  // Save to localStorage
  localStorage.setItem('workstationSettings', JSON.stringify(settings));

  // Reload department selector
  initializeDepartmentSelector();

  console.log('部署情報を保存しました:', settings.departments);
}

// ============ Department Order Management ============

function renderDepartmentOrder() {
  const panel = document.getElementById('departmentOrderPanel');
  const order = settings.departmentOrder || ['sales', 'marketing', 'production', 'cs', 'planning', 'reserved_1', 'reserved_2', 'reserved_3', 'reserved_4', 'reserved_5'];

  panel.innerHTML = order.map((deptId, index) => {
    const dept = DEPARTMENTS[deptId];
    const deptName = settings.departments && settings.departments[deptId]
      ? settings.departments[deptId].name
      : dept.name;
    const deptIcon = settings.departments && settings.departments[deptId]
      ? settings.departments[deptId].icon
      : dept.icon;

    return `
      <div style="display: flex; align-items: center; gap: 8px; padding: 10px; border: 1px solid #e5e7eb; border-radius: 6px; background: #f9fafb;">
        <span style="font-weight: 600; color: #6b7280; min-width: 24px;">${index + 1}</span>
        <span style="flex: 1;">${deptIcon} ${deptName}</span>
        <div style="display: flex; gap: 4px;">
          ${index > 0 ? `<button type="button" onclick="moveDepartmentUp(${index})" style="padding: 4px 8px; border: 1px solid #e5e7eb; border-radius: 4px; background: white; cursor: pointer; font-size: 12px;">↑</button>` : '<button type="button" style="padding: 4px 8px; border: 1px solid #e5e7eb; border-radius: 4px; background: #f3f4f6; cursor: not-allowed; font-size: 12px; color: #d1d5db;">↑</button>'}
          ${index < order.length - 1 ? `<button type="button" onclick="moveDepartmentDown(${index})" style="padding: 4px 8px; border: 1px solid #e5e7eb; border-radius: 4px; background: white; cursor: pointer; font-size: 12px;">↓</button>` : '<button type="button" style="padding: 4px 8px; border: 1px solid #e5e7eb; border-radius: 4px; background: #f3f4f6; cursor: not-allowed; font-size: 12px; color: #d1d5db;">↓</button>'}
        </div>
      </div>
    `;
  }).join('');
}

function moveDepartmentUp(index) {
  const order = settings.departmentOrder || ['sales', 'marketing', 'production', 'cs', 'planning', 'reserved_1', 'reserved_2', 'reserved_3', 'reserved_4', 'reserved_5'];
  if (index > 0) {
    [order[index], order[index - 1]] = [order[index - 1], order[index]];
    settings.departmentOrder = order;
    renderDepartmentOrder();
  }
}

function moveDepartmentDown(index) {
  const order = settings.departmentOrder || ['sales', 'marketing', 'production', 'cs', 'planning', 'reserved_1', 'reserved_2', 'reserved_3', 'reserved_4', 'reserved_5'];
  if (index < order.length - 1) {
    [order[index], order[index + 1]] = [order[index + 1], order[index]];
    settings.departmentOrder = order;
    renderDepartmentOrder();
  }
}

function saveDepartmentOrder() {
  localStorage.setItem('workstationSettings', JSON.stringify(settings));
  initializeDepartmentSelector();
  alert('部署順序を保存しました');
}

// ============ Daily Report ============

function generateDailyReport() {
  // Get today's data
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  // Filter today's history
  const todayItems = history.filter(item => {
    const itemDate = new Date(item.timestamp).toISOString().split('T')[0];
    return itemDate === todayStr;
  });

  // Calculate stats
  const agentStats = {};
  let totalTime = 0;

  todayItems.forEach(item => {
    if (!agentStats[item.agentId]) {
      agentStats[item.agentId] = {
        title: item.agentTitle,
        icon: item.agentIcon,
        count: 0,
        department: item.department
      };
    }
    agentStats[item.agentId].count++;
    // Assume 30 min saved per task (conservative estimate)
    totalTime += 0.5;
  });

  // Get daily evaluation
  const eval = dailyEvaluations[todayStr] || {};

  // Generate frontmatter
  const dateObj = new Date();
  const frontmatter = `---
title: "本日の成果 - ${todayStr}"
date: ${dateObj.toISOString()}
taskCount: ${todayItems.length}
agentCount: ${Object.keys(agentStats).length}
estimatedTimeSaved: ${totalTime}
tags: [daily-report, obsidian, summary, evaluation]
type: "daily-report"
---

`;

  // Generate markdown body
  const markdownBody = `## 📅 本日の成果レポート

**日付**: ${dateObj.toLocaleString('ja-JP')}
**実行タスク数**: ${todayItems.length} 件
**利用エージェント**: ${Object.keys(agentStats).length} 人
**推定削減時間**: ${totalTime.toFixed(1)} 時間

---

## 👤 本日の成果評価（手動記録）

### ✅ 成功した施策

${eval.success || '（記録なし）'}

### ❌ 課題・改善点

${eval.challenge || '（記録なし）'}

### 💡 明日への引き継ぎ

${eval.nextStep || '（記録なし）'}

---

## 📊 実行タスク一覧

${Object.entries(agentStats).length === 0
  ? '本日のタスク実行はまだありません。'
  : Object.entries(agentStats)
      .map(([agentId, stats]) => {
        const dept = getDepartment(stats.department);
        return `### ${stats.icon} ${stats.title}
- **部署**: ${dept.name}
- **実行回数**: ${stats.count} 件
- **推定時間削減**: ${(stats.count * 0.5).toFixed(1)} 時間`;
      })
      .join('\n\n')}

---

## 📋 詳細タスク一覧

${todayItems.length === 0
  ? 'タスク実行なし'
  : todayItems
      .map((item, idx) => {
        const time = formatTime(new Date(item.timestamp));
        return `### ${idx + 1}. ${item.agentTitle}
- **実行時刻**: ${time}
- **部署**: ${getDepartment(item.department).name}
- **概要**: ${item.result?.substring(0, 100) || '（結果なし）'}...`;
      })
      .join('\n\n')}

---

## 📊 成果サマリー

${todayItems.length === 0
  ? 'まだタスクが実行されていません。'
  : `本日は${todayItems.length}件のタスクを実行し、推定${totalTime.toFixed(1)}時間の作業時間を削減しました。\n\n${eval.success ? '✅ 成功例: ' + eval.success : ''}`}

**生成日時**: ${dateObj.toISOString()}

---

*このレポートは AI Company Workstation により自動生成されました。*
*手動評価 + 自動記録の統合レポートです。*
*Obsidian でナレッジベースとして保存・参照できます。*
`;

  return frontmatter + markdownBody;
}

function copyDailyReportToClipboard(evt) {
  const today = getTodayDateStr();
  const eval = dailyEvaluations[today] || {};

  // Get values from form fields (which should still be available)
  let success = eval.success || document.getElementById('dailySuccessNotes').value || '';
  let challenge = eval.challenge || document.getElementById('dailyChallengeNotes').value || '';
  let nextStep = eval.nextStep || document.getElementById('dailyNextStepNotes').value || '';

  console.log('Today:', today);
  console.log('Eval:', eval);
  console.log('Success:', success);
  console.log('Challenge:', challenge);
  console.log('NextStep:', nextStep);

  // Generate timestamp with date and time
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timestamp = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

  // Generate plain text for today's evaluation
  const plainLabel = '本日の成果評価';
  const plainPadding = ' '.repeat(Math.max(0, 55 - plainLabel.length));
  const plainText = `${plainLabel}${plainPadding}${timestamp}

成功した施策
${success || 'なし'}

課題・改善点
${challenge || 'なし'}

明日への引き継ぎ
${nextStep || 'なし'}
`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(plainText).then(() => {
      // Show copy completion notification
      const btn = evt?.target;
      if (btn) {
        const originalText = btn.textContent;
        btn.textContent = '✅ コピーしました！';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2000);
      }
    }).catch(err => {
      alert('コピーに失敗しました: ' + err);
    });
  } else {
    // Fallback
    const textarea = document.createElement('textarea');
    textarea.value = plainText;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    alert('本日の成果をコピーしました！');
  }
}

function downloadDailyReport() {
  const report = generateDailyReport();
  const today = new Date().toISOString().split('T')[0];
  const filename = `本日の成果_${today}.md`;

  const blob = new Blob([report], { type: 'text/markdown; charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

console.log('App initialized');
