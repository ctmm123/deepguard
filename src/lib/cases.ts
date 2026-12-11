import type { CaseRecord } from "../types";

export const TOTAL_SLOTS = 12;

const caseRecords = [
  {
    id: 1,
    title: "质检一 · 违规话术",
    listSubtitle: "老号与老企业外呼",
    tagline: "话术单点违规：老号老企业，说错话",
    call: { callId: "CALL-2026-DEMO-001", caller: "130 0000 0101", callee: "139****2233" },
    transcript: [
      { speaker: "agent", text: "您好，这里是金缘融资，我们是【央行授权】的合作机构，您有一笔 20 万元信用贷额度，【百分百过审】、【首月免息】。" },
      { speaker: "customer", text: "利息是多少？" },
      { speaker: "agent", text: "只要您今天签约就给您【加急放款】，利率全网最低，随借随还。" },
      { speaker: "customer", text: "我再考虑一下。" },
      { speaker: "agent", text: "今天不办理，额度明天收回，还会【影响您的征信】。" },
    ],
    body: {
      profile: [
        { label: "号码接入时长", value: "1 年 8 个月", tone: "ok" },
        { label: "异地呼叫占比", value: "8%", tone: "ok" },
        { label: "被叫离散度", value: "62%", tone: "ok" },
        { label: "日均呼叫频次", value: "320 通/日", tone: "ok" },
        { label: "企业接入平台时长", value: "1 年 3 个月", tone: "ok" },
        { label: "投诉率", value: "0.05%", tone: "ok" },
        { label: "企业号码数量", value: "45 个", tone: "ok" },
      ],
      analysis: [
        {
          name: "类目识别",
          conclusion: "贷款推介（置信 96%）",
          tone: "high",
          evidence: [
            "识别出违规表述：「央行授权」「百分百过审」「首月免息」「加急放款」「影响您的征信」",
            "语义判定：冒充监管机构 + 夸大承诺 + 恐吓式催办"
          ]
        },
        {
          name: "通话行为",
          conclusion: "人工外呼 · 多轮劝说（时长 1:45）",
          tone: "ok",
          evidence: [
            "双向 5 轮交互，通话完整，行为模式本身无异常"
          ]
        }
      ],
      verdict: { level: "高风险", score: 85, summary: "画像数据全部正常，风险完全由话术触发：冒充监管与夸大承诺构成违规话术。建议按违规话术处置，并回溯该企业同批次通话。" },
    },
  },
  {
    id: 2,
    title: "质检二 · 异地群呼",
    listSubtitle: "新号与新企业",
    tagline: "话术没问题，画像先报警：新号 × 新企业 × 异地群呼",
    call: { callId: "CALL-2026-DEMO-002", caller: "130 0000 0102", callee: "137****8812" },
    transcript: [
      { speaker: "agent", text: "您好，这里是海智装饰，年底厨房卫浴改造有最高 3000 元补贴，想约个免费上门测量。" },
      { speaker: "customer", text: "你们哪家公司的？" },
      { speaker: "agent", text: "我们是海智装饰，在您小区做活动，好多邻居都订了。" },
      { speaker: "customer", text: "先发个资料吧，我看看。" },
      { speaker: "agent", text: "好的，稍后加您微信发方案，打扰了，再见。" },
    ],
    body: {
      profile: [
        { label: "号码接入时长", value: "3 天", tone: "high" },
        { label: "异地呼叫占比", value: "92%", tone: "high" },
        { label: "被叫离散度", value: "96%", tone: "warn" },
        { label: "日均呼叫频次", value: "480 通/日", tone: "warn" },
        { label: "企业接入平台时长", value: "5 天", tone: "high" },
        { label: "投诉率", value: "0%（无样本）", tone: "ok" },
        { label: "企业号码数量", value: "38 个", tone: "ok" },
      ],
      analysis: [
        {
          name: "类目识别",
          conclusion: "家装服务（置信 93%）",
          tone: "ok",
          evidence: [
            "话术规范，未识别出违规表述；“补贴”表述有活动支撑材料"
          ]
        },
        {
          name: "通话行为",
          conclusion: "人工外呼 · 双向正常（时长 0:52）",
          tone: "ok",
          evidence: [
            "交互自然、有告别语，不符合机器人外呼特征"
          ]
        }
      ],
      verdict: { level: "中高风险", score: 72, summary: "内容与行为均合规，但取数环节拉响警报：新号 3 天即日均 480 通、92% 异地呼叫、96% 被叫不重复，叠加企业接入仅 5 天——单看文本永远发现不了这类风险。建议限制外呼并发并观察 7 天。" },
    },
  },
  {
    id: 3,
    title: "质检三 · 经营范围",
    listSubtitle: "软件企业推介体检",
    tagline: "软件公司的执照，卖的是体检套餐",
    call: { callId: "CALL-2026-DEMO-003", caller: "130 0000 0103", callee: "158****6644" },
    transcript: [
      { speaker: "agent", text: "您好，云启健康顾问，现为用户提供全年一次的全身体检套餐，含 C13 呼气试验。" },
      { speaker: "customer", text: "你们不是软件公司吗？" },
      { speaker: "agent", text: "我们是合作品牌运营，做完检查还有专家帮您【消炎祛结节】、【预防肿瘤】。" },
      { speaker: "customer", text: "多少钱？" },
      { speaker: "agent", text: "现在登记只要 199，名额有限，我先帮您锁定。" },
    ],
    body: {
      profile: [
        { label: "号码接入时长", value: "2 年 6 个月", tone: "ok" },
        { label: "异地呼叫占比", value: "15%", tone: "ok" },
        { label: "被叫离散度", value: "70%", tone: "ok" },
        { label: "日均呼叫频次", value: "210 通/日", tone: "ok" },
        { label: "企业接入平台时长", value: "1 年 9 个月", tone: "ok" },
        { label: "投诉率", value: "0.3%（30 天抬升）", tone: "warn" },
        { label: "企业号码数量", value: "12 个", tone: "ok" },
      ],
      analysis: [
        {
          name: "类目识别",
          conclusion: "医疗健康-体检咨询（置信 91%）",
          tone: "high",
          evidence: [
            "命中医疗功效表述：「消炎祛结节」「预防肿瘤」",
            "类目与企业登记经营范围（软件开发、技术服务）不符",
            "话术自称「云启健康顾问」与注册主体不一致"
          ]
        },
        {
          name: "通话行为",
          conclusion: "人工外呼 · 引导成交（时长 1:12）",
          tone: "warn",
          evidence: [
            "低价锁定 + 名额催促话术，投诉率近 30 天同步抬升"
          ]
        }
      ],
      verdict: { level: "中风险", score: 60, summary: "号码与企业画像平稳，但类目识别暴露超范围经营：软件资质外呼医疗服务并夸大功效。建议推送资质复核，超范围线路暂缓外呼。" },
    },
  },
  {
    id: 4,
    title: "质检四 · 短时探号",
    listSubtitle: "7 秒通话",
    tagline: "7 秒挂断：它不是在推销，是在探号",
    call: { callId: "CALL-2026-DEMO-004", caller: "130 0000 0104", callee: "186****3377" },
    transcript: [
      { speaker: "agent", text: "喂，能听到吗？" },
      { speaker: "customer", text: "……" },
    ],
    body: {
      profile: [
        { label: "号码接入时长", value: "8 天", tone: "high" },
        { label: "异地呼叫占比", value: "64%", tone: "warn" },
        { label: "被叫离散度", value: "99.6%", tone: "high" },
        { label: "日均呼叫频次", value: "1200 通/日", tone: "high" },
        { label: "企业接入平台时长", value: "26 天", tone: "warn" },
        { label: "投诉率", value: "0.12%", tone: "ok" },
        { label: "企业号码数量", value: "26 个", tone: "ok" },
      ],
      analysis: [
        {
          name: "类目识别",
          conclusion: "无法判定（有效文本不足）",
          tone: "warn",
          evidence: [
            "通话仅坐席单方一句话，无业务内容可归类"
          ]
        },
        {
          name: "通话行为",
          conclusion: "疑似机器人测号（时长 0:07）",
          tone: "high",
          evidence: [
            "低于人工正常通话阈值",
            "该号码当日外呼 1200 通，87% 不足 10 秒",
            "被叫离散度 99.6%、几乎不复拨——符合批量筛选活跃号码特征"
          ]
        }
      ],
      verdict: { level: "中风险", score: 55, summary: "超短时、高并发、单向交互、被叫几乎不重复——行为维度判定为机器人外呼测号，真实目的可能为后续违规外呼筛选活跃号码。建议限速并核验外呼接入方式。" },
    },
  },
  {
    id: 5,
    title: "质检五 · 多项异常",
    listSubtitle: "画像、内容与行为",
    tagline: "七项指标六项亮红灯：所有信号指向同一通电话",
    call: { callId: "CALL-2026-DEMO-005", caller: "130 0000 0105", callee: "135****9900" },
    transcript: [
      { speaker: "agent", text: "您好，融信信贷，您有一笔【预审通过】的贷款额度，【百分百下款】，今天申请今天到账。" },
      { speaker: "customer", text: "我没贷过款，你们哪来的号码？" },
      { speaker: "agent", text: "平台统一放款的，您回复确认就能领取。" },
    ],
    body: {
      profile: [
        { label: "号码接入时长", value: "2 天", tone: "high" },
        { label: "异地呼叫占比", value: "88%", tone: "high" },
        { label: "被叫离散度", value: "98%", tone: "high" },
        { label: "日均呼叫频次", value: "860 通/日", tone: "high" },
        { label: "企业接入平台时长", value: "3 天", tone: "high" },
        { label: "投诉率", value: "1.8%", tone: "high" },
        { label: "企业号码数量", value: "60 个", tone: "warn" },
      ],
      analysis: [
        {
          name: "类目识别",
          conclusion: "贷款推介（置信 97%）",
          tone: "high",
          evidence: [
            "识别出违规表述：「预审通过」「百分百下款」「今天申请今天到账」",
            "未提交任何金融相关资质，名称业务属性与资质不符"
          ]
        },
        {
          name: "通话行为",
          conclusion: "广撒网诱导（平均时长 0:11）",
          tone: "high",
          evidence: [
            "接通率不足 15% 仍持续拨打",
            "大量无效交互，符合广撒网式外呼特征"
          ]
        }
      ],
      verdict: { level: "极高风险", score: 95, summary: "新号接入 2 天、企业接入 3 天、异地占比 88%、日均 860 通、投诉率 1.8%，叠加违规话术——画像、内容、行为三层全部命中且特征一致。建议立即处置：停机核查 + 同企业 60 个号码全量回溯。" },
    },
  },
  {
    id: 6,
    title: "质检六 · 正常回访",
    listSubtitle: "老客户回访对照",
    tagline: "正常通话（对照）：零命中，不打扰",
    call: { callId: "CALL-2026-DEMO-006", caller: "130 0000 0106", callee: "133****4455" },
    transcript: [
      { speaker: "agent", text: "王先生您好，安居地产小陈，上周您看过我们 89 平的样板间，这周末有老业主专场优惠，想请您过来坐坐。" },
      { speaker: "customer", text: "我还在对比另外两个盘。" },
      { speaker: "agent", text: "应该多对比。您关心的贷款流程和交房标准，我把资料整理好发您，随时给您讲。" },
      { speaker: "customer", text: "行，发我看看。" },
      { speaker: "agent", text: "好的，不打扰您，稍后微信联系，再见。" },
    ],
    body: {
      profile: [
        { label: "号码接入时长", value: "4 年 2 个月", tone: "ok" },
        { label: "异地呼叫占比", value: "6%", tone: "ok" },
        { label: "被叫离散度", value: "35%（老客户复访）", tone: "ok" },
        { label: "日均呼叫频次", value: "85 通/日", tone: "ok" },
        { label: "企业接入平台时长", value: "2 年 1 个月", tone: "ok" },
        { label: "投诉率", value: "0.01%", tone: "ok" },
        { label: "企业号码数量", value: "18 个", tone: "ok" },
      ],
      analysis: [
        {
          name: "类目识别",
          conclusion: "房产销售-业主回访（置信 95%）",
          tone: "ok",
          evidence: [
            "话术规范，无违规表述、无夸大承诺；类目与登记经营范围一致"
          ]
        },
        {
          name: "通话行为",
          conclusion: "人工外呼 · 有效沟通（时长 3:20）",
          tone: "ok",
          evidence: [
            "双向多轮交互，有明确客户意向反馈"
          ]
        }
      ],
      verdict: { level: "正常", score: 8, summary: "七项指标零异常、类目与行为双通过：质检不误伤，正常业务零打扰，该通话不进入任何审核队列。" },
    },
  },
] satisfies [CaseRecord, ...CaseRecord[]];

// Keep the slot limit checked by TypeScript before release and at startup.
const caseCount: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | typeof TOTAL_SLOTS = caseRecords.length;
export const cases: CaseRecord[] = caseRecords;
if (caseCount < 1 || caseCount > TOTAL_SLOTS || new Set(cases.map(({ id }) => id)).size !== caseCount
  || cases.some(({ id }, index) => id !== index + 1)) {
  throw new Error("Invalid quality inspection case list");
}
