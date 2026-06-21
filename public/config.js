/**
 * AI Company Workstation - Organization & Agent Configuration
 * 一人で運営する AI 会社の組織構成とエージェント定義
 */

// 部署構成
const DEPARTMENTS = {
  sales: {
    id: 'sales',
    name: '営業部',
    description: '新規営業・既存顧客管理',
    color: '#3b82f6', // ブルー
    icon: '💼'
  },
  marketing: {
    id: 'marketing',
    name: 'マーケティング部',
    description: 'Webマーケ・SNS・広告',
    color: '#10b981', // グリーン
    icon: '📊'
  },
  production: {
    id: 'production',
    name: '企画・制作部',
    description: '企画・動画・ライター・デザイン',
    color: '#f59e0b', // オレンジ
    icon: '📹'
  },
  cs: {
    id: 'cs',
    name: 'カスタマーサクセス部',
    description: '顧客満足度・チャーン防止',
    color: '#8b5cf6', // パープル
    icon: '🤝'
  },
  planning: {
    id: 'planning',
    name: '経営企画部',
    description: '経営判断・分析',
    color: '#ec4899', // ピンク
    icon: '📈'
  },

  // 予備部署（将来用）
  reserved_1: {
    id: 'reserved_1',
    name: '[予備] 部署①',
    description: '必要に応じて有効化',
    color: '#d1d5db',
    icon: '🔒'
  },
  reserved_2: {
    id: 'reserved_2',
    name: '[予備] 部署②',
    description: '必要に応じて有効化',
    color: '#d1d5db',
    icon: '🔒'
  },
  reserved_3: {
    id: 'reserved_3',
    name: '[予備] 部署③',
    description: '必要に応じて有効化',
    color: '#d1d5db',
    icon: '🔒'
  },
  reserved_4: {
    id: 'reserved_4',
    name: '[予備] 部署④',
    description: '必要に応じて有効化',
    color: '#d1d5db',
    icon: '🔒'
  },
  reserved_5: {
    id: 'reserved_5',
    name: '[予備] 部署⑤',
    description: '必要に応じて有効化',
    color: '#d1d5db',
    icon: '🔒'
  }
};

// エージェント構成（17人）
const AGENTS = {
  // 営業部（5人）
  salesManager: {
    id: 'salesManager',
    title: '新規営業マネージャー',
    department: 'sales',
    team: 'new_sales',
    teamName: '新規営業',
    description: '商談資料作成・提案文作成',
    icon: '💼',
    required: ['相手・見込み客', '売りたい商品・サービス'],
    fields: [
      ['相手・見込み客', 'textarea', '誰に売るか。悩み、欲しい結果など'],
      ['売りたい商品・サービス', 'textarea', '商品名、特徴、提供形式など'],
      ['自分の目的', 'textarea', '例：相談増、購入、条件交渉'],
      ['提案内容', 'textarea', 'ベネフィット、実績、保証など'],
      ['必須項目', 'textarea', '相談導線、URL、日程、価格など'],
      ['避けたい表現', 'textarea', '煽り、強営業感、怪しい表現']
    ]
  },
  bdr: {
    id: 'bdr',
    title: 'BDR',
    department: 'sales',
    team: 'new_sales',
    teamName: '新規営業',
    description: 'リード生成・営業メール',
    icon: '🔍',
    required: ['ターゲット', '商品/サービス'],
    fields: [
      ['ターゲット', 'textarea', '業種、役職、悩みなど'],
      ['商品/サービス', 'textarea', '何を売るのか'],
      ['メールの目的', 'textarea', '例：面談打診、資料配布、紹介'],
      ['トーン', 'input', '例：親しみやすい、フォーマル'],
      ['避けたい表現', 'textarea', 'スパム感、売込感']
    ]
  },
  salesAdmin: {
    id: 'salesAdmin',
    title: '営業事務',
    department: 'sales',
    team: 'existing_sales',
    teamName: '既存営業・事務',
    description: '見積・契約サポート',
    icon: '📋',
    required: ['内容', '納期'],
    fields: [
      ['見積内容', 'textarea', '商品名、数量、金額など'],
      ['顧客情報', 'textarea', '会社名、担当者、条件'],
      ['納期', 'input', '例：2026/06/30'],
      ['特別条件', 'textarea', '割引、支払い条件など']
    ]
  },
  clientManager: {
    id: 'clientManager',
    title: 'クライアント管理',
    department: 'sales',
    team: 'existing_sales',
    teamName: '既存営業・事務',
    description: '顧客情報整理・フォローアップ',
    icon: '👥',
    required: ['顧客名', '最後の接触'],
    fields: [
      ['顧客名', 'textarea', '会社名、担当者'],
      ['現在の状況', 'textarea', '契約状況、課題など'],
      ['最後の接触', 'input', '日付'],
      ['次のアクション', 'textarea', '何をするか']
    ]
  },
  salesAssistant: {
    id: 'salesAssistant',
    title: '営業アシスタント',
    department: 'sales',
    team: 'existing_sales',
    teamName: '既存営業・事務',
    description: '見積・請求書・顧客情報管理',
    icon: '📋',
    required: ['対応内容', '顧客情報'],
    fields: [
      ['対応内容', 'textarea', '見積・請求書・その他'],
      ['顧客情報', 'textarea', '会社名、担当者、金額など'],
      ['納期・期限', 'input', '例：2026/06/30'],
      ['特記事項', 'textarea', '割引条件、支払い方法など']
    ]
  },

  // マーケティング部（4人）
  webMarketer: {
    id: 'webMarketer',
    title: 'Webマーケター',
    department: 'marketing',
    team: 'web_content',
    teamName: 'Webコンテンツ',
    description: 'SEO記事・ブログ企画',
    icon: '📝',
    required: ['テーマ', 'ターゲット'],
    fields: [
      ['記事テーマ', 'textarea', '何について書くか'],
      ['ターゲット', 'textarea', '誰に読んでほしいか'],
      ['目的', 'textarea', '例：集客、認知、教育'],
      ['キーワード', 'textarea', '含めたいキーワード'],
      ['構成案', 'textarea', '目次案をあれば記入']
    ]
  },
  socialMedia: {
    id: 'socialMedia',
    title: 'SNS運用者',
    department: 'marketing',
    team: 'social_ads',
    teamName: 'SNS＆広告運用',
    description: '投稿文作成・媒体別企画',
    icon: '📱',
    required: ['投稿内容', '媒体'],
    fields: [
      ['投稿内容', 'textarea', '何について投稿するか'],
      ['運用媒体', 'textarea', '例：X、Instagram、note'],
      ['ゴール', 'textarea', '例：認知、誘導、エンゲージメント'],
      ['トーン', 'input', '例：親しみやすい、専門的'],
      ['避けたい表現', 'textarea', '煽り、過度な営業感']
    ]
  },
  adSpecialist: {
    id: 'adSpecialist',
    title: '広告運用者',
    department: 'marketing',
    team: 'social_ads',
    teamName: 'SNS＆広告運用',
    description: '広告文・ランディングページ',
    icon: '📢',
    required: ['商品/サービス', 'ターゲット'],
    fields: [
      ['商品/サービス', 'textarea', '何の広告か'],
      ['ターゲット', 'textarea', '年齢、職業、悩みなど'],
      ['予算', 'input', '予算感'],
      ['訴求ポイント', 'textarea', 'どこを推すか'],
      ['着地点', 'input', 'LP、問い合わせフォーム等']
    ]
  },
  researcher: {
    id: 'researcher',
    title: 'リサーチャー',
    department: 'marketing',
    team: 'research',
    teamName: 'リサーチ',
    description: '市場調査・競合分析',
    icon: '🔬',
    required: ['調べたいテーマ', '知りたいこと'],
    fields: [
      ['調べたいテーマ', 'textarea', 'テーマ・商品・市場など'],
      ['知りたいこと', 'textarea', '根拠、数字、事例、競合など'],
      ['情報源', 'textarea', '参考にしたい出典'],
      ['出力形式', 'input', '例：調査メモ、記事素材']
    ]
  },

  // 企画・制作部（4人）
  planner: {
    id: 'planner',
    title: '企画プロデューサー',
    department: 'production',
    team: 'planning_team',
    teamName: '企画',
    description: 'プロジェクト企画・スケジュール',
    icon: '🎯',
    required: ['プロジェクト名', 'ゴール'],
    fields: [
      ['プロジェクト名', 'textarea', 'プロジェクトの名称'],
      ['ゴール', 'textarea', '最終的に何を達成するか'],
      ['ターゲット', 'textarea', '誰に向けたプロジェクトか'],
      ['スケジュール', 'textarea', '期限、マイルストーン'],
      ['必要リソース', 'textarea', '人、物、予算など']
    ]
  },
  videoCreator: {
    id: 'videoCreator',
    title: '動画クリエイター',
    department: 'production',
    team: 'creative_production',
    teamName: 'クリエイティブ制作',
    description: '動画企画・台本・構成',
    icon: '📹',
    required: ['動画テーマ', '視聴者'],
    fields: [
      ['動画テーマ', 'textarea', '例：商品説明、チュートリアル'],
      ['視聴者', 'textarea', '誰に見てほしいか'],
      ['動画尺', 'input', '例：10分、Shorts 60秒'],
      ['伝えたいこと', 'textarea', '最終的なメッセージ'],
      ['二次展開', 'textarea', 'note化、SNS化など']
    ]
  },
  writer: {
    id: 'writer',
    title: 'ライター',
    department: 'production',
    team: 'creative_production',
    teamName: 'クリエイティブ制作',
    description: '記事執筆・ブログ',
    icon: '✍️',
    required: ['テーマ', '用途'],
    fields: [
      ['テーマ', 'textarea', '何を書くか'],
      ['用途', 'input', '例：ブログ、note、LP'],
      ['文字数', 'input', 'おおよその長さ'],
      ['トーン', 'input', '例：親しみやすい、専門的'],
      ['避けたい表現', 'textarea', 'AIっぽさ、営業感']
    ]
  },
  designer: {
    id: 'designer',
    title: 'デザイナー',
    department: 'production',
    team: 'creative_production',
    teamName: 'クリエイティブ制作',
    description: '画像設計・UI/UX案',
    icon: '🎨',
    required: ['デザイン内容', 'ターゲット'],
    fields: [
      ['デザイン内容', 'textarea', '例：SNS投稿、サムネ'],
      ['用途・媒体', 'input', 'Instagram、YouTube等'],
      ['ターゲット', 'textarea', '誰に見せるか'],
      ['雰囲気', 'textarea', '例：高級感、親しみやすい'],
      ['配色', 'textarea', 'カラー指定などあれば']
    ]
  },

  // カスタマーサクセス部（4人）
  csManager: {
    id: 'csManager',
    title: 'CSマネージャー',
    department: 'cs',
    team: 'cs_strategy',
    teamName: 'CS戦略・分析',
    description: '顧客戦略・チャーン防止',
    icon: '🤝',
    required: ['顧客情報', '現在の課題'],
    fields: [
      ['顧客情報', 'textarea', '会社名、業界、契約形態'],
      ['現在の課題', 'textarea', '顧客が抱えている悩み'],
      ['目標', 'textarea', '顧客のビジネス目標'],
      ['チャーンリスク', 'input', '例：低 / 中 / 高'],
      ['提案施策', 'textarea', 'アップセル、利用促進など']
    ]
  },
  supportSpecialist: {
    id: 'supportSpecialist',
    title: 'サポート対応者',
    department: 'cs',
    team: 'cs_support',
    teamName: 'カスタマーサポート',
    description: 'チャット対応・FAQ',
    icon: '💬',
    required: ['質問内容', '質問者の状況'],
    fields: [
      ['質問内容', 'textarea', 'ユーザーからの質問'],
      ['質問者の状況', 'textarea', '利用経験、困っていることなど'],
      ['回答のトーン', 'input', '例：親切・丁寧'],
      ['参考資料', 'textarea', 'FAQ、ドキュメント等']
    ]
  },
  insightAnalyst: {
    id: 'insightAnalyst',
    title: '顧客インサイト分析',
    department: 'cs',
    team: 'cs_strategy',
    teamName: 'CS戦略・分析',
    description: 'ユーザーインタビュー・フィードバック整理',
    icon: '📊',
    required: ['テーマ', '分析観点'],
    fields: [
      ['テーマ', 'textarea', 'ユーザーの課題、期待など'],
      ['分析観点', 'textarea', '何に注目するか'],
      ['データソース', 'textarea', 'インタビュー、アンケートなど'],
      ['出力形式', 'input', '例：分析レポート、提案書']
    ]
  },
  supportSpecialist2: {
    id: 'supportSpecialist2',
    title: 'カスタマーサポート（技術）',
    department: 'cs',
    team: 'cs_support',
    teamName: 'カスタマーサポート',
    description: '技術サポート・トラブルシューティング',
    icon: '🔧',
    required: ['問題内容', 'ユーザー環境'],
    fields: [
      ['問題内容', 'textarea', 'ユーザーが報告した問題'],
      ['ユーザー環境', 'textarea', 'OS、ブラウザ、利用中の機能など'],
      ['エラーメッセージ', 'textarea', 'あれば詳細を記載'],
      ['解決方法', 'textarea', '提案するトラブルシューティング']
    ]
  },

  // 経営企画部（3人）
  ceo: {
    id: 'ceo',
    title: 'CEO（経営判断）',
    department: 'planning',
    team: 'executive',
    teamName: '経営判断',
    description: '経営方針・優先順位決定',
    icon: '🎓',
    required: ['相談内容', 'ゴール'],
    fields: [
      ['相談内容', 'textarea', 'チーム全体テーマ、案件など'],
      ['ゴール', 'textarea', '達成したいこと'],
      ['現在の状況', 'textarea', 'すでにある素材、制約条件'],
      ['優先順位', 'textarea', '今週やること、後回しでいいこと'],
      ['不安な点', 'textarea', '懸念事項']
    ]
  },
  dataAnalyst: {
    id: 'dataAnalyst',
    title: 'データ分析官',
    department: 'planning',
    team: 'analytics_legal',
    teamName: '分析・法務',
    description: '数字管理・KPI分析',
    icon: '📈',
    required: ['分析テーマ', 'KPI'],
    fields: [
      ['分析テーマ', 'textarea', '営業数、成約率、予算など'],
      ['期間', 'input', '日次 / 週次 / 月次'],
      ['目標', 'textarea', 'KPI目標値'],
      ['分析観点', 'textarea', '前月比、部署別など'],
      ['出力形式', 'input', 'グラフ、表、レポート']
    ]
  },
  legalCompliance: {
    id: 'legalCompliance',
    title: '法務・コンプライアンス',
    department: 'planning',
    team: 'analytics_legal',
    teamName: '分析・法務',
    description: '契約書・規約・リスク管理',
    icon: '⚖️',
    required: ['対応内容', '関連情報'],
    fields: [
      ['対応内容', 'textarea', '契約書作成・確認・規約改定など'],
      ['関連情報', 'textarea', '相手方情報、契約内容、金額など'],
      ['リスク確認', 'textarea', '懸念点・確認すべき点'],
      ['参考資料', 'textarea', '既存契約書やテンプレートなど']
    ]
  }
};

// 部署管理用アイコン（カスタマイズ可能）
const DEPARTMENT_ICONS = [
  { emoji: '🔒', label: 'ロック（予備）' },
  { emoji: '🤝', label: 'パートナーシップ' },
  { emoji: '🎯', label: 'プロジェクト管理' },
  { emoji: '📊', label: 'データ分析' },
  { emoji: '🔧', label: '運用管理' },
  { emoji: '💡', label: '研究開発' },
  { emoji: '🚀', label: '成長戦略' },
  { emoji: '📈', label: 'ビジネス戦略' },
  { emoji: '🎨', label: 'クリエイティブ' },
  { emoji: '🌐', label: '事業開発' },
  { emoji: '👥', label: '人材・組織' },
  { emoji: '⚙️', label: 'インフラ・技術' }
];

// ロール別アイコン（プレゼンモード用）
const ROLE_ICONS = {
  'salesManager': '💼',
  'bdr': '🔍',
  'salesAdmin': '📋',
  'clientManager': '👥',
  'salesAssistant': '📋',
  'webMarketer': '📝',
  'socialMedia': '📱',
  'adSpecialist': '📢',
  'researcher': '🔬',
  'planner': '🎯',
  'videoCreator': '📹',
  'writer': '✍️',
  'designer': '🎨',
  'csManager': '🤝',
  'supportSpecialist': '💬',
  'supportSpecialist2': '🔧',
  'insightAnalyst': '📊',
  'ceo': '🎓',
  'dataAnalyst': '📈',
  'legalCompliance': '⚖️'
};

// 初期化：全エージェントを部署ごとに整理
function getAgentsByDepartment(deptId) {
  return Object.values(AGENTS).filter(agent => agent.department === deptId);
}

function getAllAgents() {
  return Object.values(AGENTS);
}

function getDepartment(deptId) {
  return DEPARTMENTS[deptId];
}

function getAgent(agentId) {
  return AGENTS[agentId];
}

// 統計用：17人の構成を確認
const ORGANIZATION_STATS = {
  totalAgents: Object.keys(AGENTS).length,
  departmentCount: Object.keys(DEPARTMENTS).length,
  departments: Object.keys(DEPARTMENTS).map(deptId => ({
    ...DEPARTMENTS[deptId],
    agentCount: getAgentsByDepartment(deptId).length
  }))
};

console.log('AI Company Workstation Configuration loaded');
console.log(`Total Agents: ${ORGANIZATION_STATS.totalAgents}`);
ORGANIZATION_STATS.departments.forEach(dept => {
  console.log(`  ${dept.name}: ${dept.agentCount}人`);
});
