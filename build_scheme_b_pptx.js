const pptxgen = require("pptxgenjs");
const path = require("path");
const fs = require("fs");

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "Codex";
pptx.subject = "新型医用无菌手套：带扣防污染系统";
pptx.title = "新型医用无菌手套：带扣防污染系统";
pptx.company = "护理创新项目";
pptx.lang = "zh-CN";
pptx.theme = {
  headFontFace: "Microsoft YaHei",
  bodyFontFace: "Microsoft YaHei",
  lang: "zh-CN"
};
pptx.defineLayout({ name: "CUSTOM_WIDE", width: 13.333, height: 7.5 });
pptx.layout = "CUSTOM_WIDE";
pptx.margin = 0;

const baseDir = path.join(__dirname, "ppt_style_moodboards", "scheme_b_single_pages");
const outDir = path.join(__dirname, "ppt_style_moodboards");
const outFile = path.join(outDir, "scheme_b_mixed_editable.pptx");

const W = 13.333;
const H = 7.5;
const C = {
  paper: "F8F4EA",
  paper2: "FBF7EF",
  navy: "071D49",
  teal: "007B7D",
  teal2: "0E8F91",
  darkTeal: "00656A",
  red: "C82020",
  orange: "E36C0A",
  green: "0C8B52",
  blue: "116B9D",
  gray: "59656F",
  white: "FFFFFF"
};

function addBg(slide, file) {
  slide.background = { color: C.paper };
  slide.addImage({ path: path.join(baseDir, file), x: 0, y: 0, w: W, h: H });
}

function rect(slide, x, y, w, h, color = C.paper, transparency = 0, line = color, radius = 0.06) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h,
    rectRadius: radius,
    fill: { color, transparency },
    line: { color: line, transparency: 100 }
  });
}

function box(slide, x, y, w, h, color = C.white, line = "D6E6E5", transparency = 0, radius = 0.12) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h,
    rectRadius: radius,
    fill: { color, transparency },
    line: { color: line, width: 1 }
  });
}

function txt(slide, text, x, y, w, h, opt = {}) {
  slide.addText(text, {
    x, y, w, h,
    margin: opt.margin ?? 0.04,
    fontFace: opt.fontFace || "Microsoft YaHei",
    fontSize: opt.fontSize || 16,
    color: opt.color || C.navy,
    bold: opt.bold || false,
    align: opt.align || "left",
    valign: opt.valign || "top",
    breakLine: false,
    fit: "shrink",
    ...opt
  });
}

function title(slide, t, sub, page) {
  rect(slide, 0.35, 0.25, 8.2, 0.9, C.paper, 0);
  txt(slide, t, 0.45, 0.33, 8.1, 0.55, { fontSize: 27, bold: true });
  if (sub) txt(slide, sub, 0.48, 0.93, 8.2, 0.28, { fontSize: 12.5, color: C.teal, bold: true });
  footer(slide, page);
}

function footer(slide, page, label = "新型医用无菌手套：带扣防污染系统") {
  rect(slide, 0, 6.93, W, 0.57, C.darkTeal, 4, C.darkTeal, 0);
  txt(slide, label, 1.1, 7.1, 7.1, 0.22, { fontSize: 10.5, color: C.white, bold: true });
  txt(slide, String(page).padStart(2, "0"), 12.35, 7.02, 0.65, 0.35, { fontSize: 20, color: C.white, bold: true, align: "right" });
}

function bullets(slide, items, x, y, w, h, opt = {}) {
  slide.addText(items.map(v => ({ text: v, options: { bullet: { type: "bullet" }, hanging: 3 } })), {
    x, y, w, h,
    fontFace: "Microsoft YaHei",
    fontSize: opt.fontSize || 12,
    color: opt.color || C.navy,
    margin: opt.margin ?? 0.08,
    breakLine: false,
    fit: "shrink",
    paraSpaceAfterPt: opt.spaceAfter || 4
  });
}

function badge(slide, text, x, y, w, color = C.teal) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h: 0.35, rectRadius: 0.08,
    fill: { color }, line: { color, transparency: 100 }
  });
  txt(slide, text, x + 0.06, y + 0.06, w - 0.12, 0.18, { fontSize: 12, bold: true, color: C.white, align: "center", margin: 0 });
}

// 01 Cover
{
  const slide = pptx.addSlide();
  addBg(slide, "01_cover.png");
  rect(slide, 0.25, 0.18, 6.45, 4.1, C.paper, 2);
  badge(slide, "护理创新项目汇报", 0.35, 0.42, 2.25, C.teal);
  txt(slide, "新型医用无菌手套", 0.42, 1.18, 5.8, 0.7, { fontSize: 35, bold: true });
  txt(slide, "带扣防污染系统", 0.42, 1.95, 5.8, 0.72, { fontSize: 35, bold: true });
  txt(slide, "革新穿戴方式  ·  降低污染风险  ·  提升临床效率", 0.48, 3.05, 5.95, 0.28, { fontSize: 16, color: C.teal, bold: true });
  const cards = [
    ["无菌防护", "维护无菌屏障"], ["降低风险", "减少污染发生"], ["标准规范", "统一操作流程"], ["安全合规", "保障质量安全"]
  ];
  cards.forEach((c, i) => {
    box(slide, 0.45 + i * 1.42, 4.05, 1.18, 1.1, C.white, "E2E5DF", 8);
    txt(slide, c[0], 0.52 + i * 1.42, 4.43, 1.03, 0.2, { fontSize: 10.5, bold: true, color: C.teal, align: "center" });
    txt(slide, c[1], 0.52 + i * 1.42, 4.75, 1.03, 0.18, { fontSize: 8.5, color: "333333", align: "center" });
  });
  rect(slide, 9.62, 5.35, 2.55, 1.12, C.paper2, 3);
  txt(slide, "小组成员", 9.72, 5.45, 0.9, 0.2, { fontSize: 12, bold: true, color: C.teal });
  txt(slide, "薛勇\n高超\n杨一帆\n袁欣蕊\n和喜格娜仁", 9.72, 5.74, 1.0, 0.7, { fontSize: 8.8, color: C.navy });
  txt(slide, "2401020001\n2401020002\n2401020003\n2401020008\n2401020014", 10.78, 5.74, 1.05, 0.7, { fontSize: 8.8, color: C.navy, align: "right" });
  footer(slide, 1);
}

// 02 Pain points
{
  const slide = pptx.addSlide();
  addBg(slide, "02_pain_points.png");
  title(slide, "痛点回顾：传统无菌手套的常见问题", "传统穿戴流程中，袖口与手套口缺乏稳定连接，易形成污染暴露点", 2);
  const xs = [0.55, 2.45, 4.35, 6.25, 8.15, 10.05];
  const steps = ["洗手", "取手套", "手套展开", "穿戴", "调整袖口", "再次检查"];
  xs.forEach((x, i) => {
    rect(slide, x, 1.55, 1.35, 1.0, C.paper2, 12, C.paper2);
    txt(slide, String(i + 1), x + 0.05, 1.62, 0.22, 0.18, { fontSize: 9, bold: true, color: C.white, fill: { color: C.teal } });
    txt(slide, steps[i], x + 0.17, 2.26, 0.95, 0.18, { fontSize: 10.5, bold: true, color: C.navy, align: "center" });
  });
  rect(slide, 0.45, 3.32, 10.2, 1.85, C.paper, 3);
  txt(slide, "主要污染风险点", 0.52, 3.42, 2.0, 0.25, { fontSize: 14, bold: true, color: C.red });
  const risks = [
    ["手套与袖口无固定", "活动后易分离，暴露皮肤"],
    ["调整时触碰风险", "手部可能污染无菌区域"],
    ["反复拉扯耗时", "增加感染风险与操作负担"]
  ];
  risks.forEach((r, i) => {
    box(slide, 0.6 + i * 3.25, 3.82, 2.9, 0.95, C.white, "F0B7B0", 4);
    txt(slide, r[0], 0.78 + i * 3.25, 3.95, 2.45, 0.2, { fontSize: 12, bold: true, color: C.red });
    txt(slide, r[1], 0.78 + i * 3.25, 4.29, 2.45, 0.2, { fontSize: 9.5, color: C.gray });
  });
}

// 03 Comparison
{
  const slide = pptx.addSlide();
  addBg(slide, "03_comparison.png");
  rect(slide, 0.38, 0.27, 8.5, 0.92, C.paper, 0);
  txt(slide, "传统方案 vs 新型方案", 0.55, 0.39, 5.3, 0.42, { fontSize: 27, bold: true });
  rect(slide, 0.62, 1.32, 3.72, 0.7, C.red, 2);
  rect(slide, 5.65, 1.32, 3.72, 0.7, C.teal, 2);
  txt(slide, "传统方式", 1.15, 1.52, 2.0, 0.22, { fontSize: 16, bold: true, color: C.white, align: "center" });
  txt(slide, "新型方案", 6.12, 1.52, 2.0, 0.22, { fontSize: 16, bold: true, color: C.white, align: "center" });
  rect(slide, 0.65, 2.05, 3.1, 1.32, C.paper2, 4);
  bullets(slide, ["手套口无固定结构", "依赖胶带或助手辅助", "活动后仍可能松脱", "污染风险较高"], 0.86, 2.12, 2.6, 1.1, { fontSize: 11, color: C.navy });
  rect(slide, 5.65, 2.05, 3.1, 1.32, C.paper2, 4);
  bullets(slide, ["手套口增设弹性扣环", "与袖口纽扣快速扣合", "稳定覆盖袖口", "减少调整次数"], 5.86, 2.12, 2.6, 1.1, { fontSize: 11, color: C.navy });
  rect(slide, 9.85, 2.42, 2.45, 1.0, C.paper2, 0);
  txt(slide, "设计图预留区", 10.0, 2.82, 2.12, 0.24, { fontSize: 15, bold: true, color: C.teal, align: "center" });
  rect(slide, 3.0, 5.28, 1.45, 0.56, C.paper2, 5);
  txt(slide, "袖口暴露，易导致微生物污染，增加感染风险", 3.1, 5.43, 1.25, 0.16, { fontSize: 8.5, color: C.red, align: "center" });
  rect(slide, 6.25, 5.28, 1.45, 0.56, C.paper2, 5);
  txt(slide, "袖口完全覆盖，形成有效屏障，降低感染风险", 6.35, 5.43, 1.25, 0.16, { fontSize: 8.5, color: C.teal, align: "center" });
  footer(slide, 3);
}

// 04 Structure
{
  const slide = pptx.addSlide();
  addBg(slide, "04_structure.png");
  rect(slide, 1.3, 0.12, 7.3, 0.78, C.paper, 1);
  txt(slide, "创新设计详解：结构与原理", 1.42, 0.23, 6.3, 0.44, { fontSize: 28, bold: true });
  txt(slide, "无菌手套袖口与衣袖袖口连接结构及使用流程", 4.02, 0.97, 5.2, 0.24, { fontSize: 14, color: C.teal, bold: true, align: "center" });
  rect(slide, 0.62, 1.75, 2.65, 0.98, C.paper2, 5);
  txt(slide, "1  医用级弹性环", 0.75, 1.93, 2.05, 0.22, { fontSize: 14, bold: true, color: C.teal });
  txt(slide, "集成于手套口边缘，提供扣合与回弹固定能力。", 0.78, 2.31, 2.15, 0.24, { fontSize: 9.5, color: C.navy });
  rect(slide, 10.0, 2.35, 2.6, 0.9, C.paper2, 5);
  txt(slide, "2  树脂/硅胶纽扣", 10.15, 2.53, 2.0, 0.22, { fontSize: 14, bold: true, color: C.teal });
  txt(slide, "加装于袖口外侧，可预消毒，便于快速固定。", 10.15, 2.88, 2.1, 0.2, { fontSize: 9.5, color: C.navy });
  rect(slide, 7.65, 4.25, 2.2, 0.82, C.paper2, 5);
  txt(slide, "3  扣合固定", 7.75, 4.43, 1.6, 0.2, { fontSize: 14, bold: true, color: C.teal });
  txt(slide, "对准纽扣轻按，形成稳定连接。", 7.75, 4.76, 1.85, 0.16, { fontSize: 9.2, color: C.navy });
  rect(slide, 0.25, 3.98, 2.95, 1.42, C.paper2, 3);
  txt(slide, "结构特点", 0.46, 4.12, 1.2, 0.22, { fontSize: 14, bold: true, color: C.teal });
  bullets(slide, ["材料安全：医用弹性材料，生物相容性好", "操作便捷：单手可完成连接与解除", "连接可靠：活动时不易松脱", "舒适贴合：不勒手腕，活动自如"], 0.45, 4.45, 2.55, 0.75, { fontSize: 8.8 });
  rect(slide, 10.4, 4.2, 2.45, 1.2, C.paper2, 4);
  txt(slide, "注意事项", 10.65, 4.38, 1.3, 0.2, { fontSize: 14, bold: true, color: C.red });
  bullets(slide, ["连接前确认袖口清洁干燥", "扣合后轻拉检查固定", "取下时先解扣再脱手套"], 10.55, 4.74, 2.0, 0.5, { fontSize: 8.5, color: C.navy, spaceAfter: 1 });
  footer(slide, 4, "无菌连接  |  稳固可靠  |  安全护理");
}

// 05 Usability
{
  const slide = pptx.addSlide();
  addBg(slide, "05_usability.png");
  title(slide, "便捷性说明：为什么更好用？", "从固定、调整、活动、适配四个环节降低操作负担", 5);
  const cards = [
    ["一步固定", "无需他人辅助，单手即可完成锁定", C.teal],
    ["零污染调整", "调整手套位置时不必反复触碰裸露袖口", C.red],
    ["活动不分离", "抬臂、屈肘时手套与袖口始终覆盖", C.blue],
    ["适配性强", "弹性环兼容不同袖口粗细，纽扣位置可自定义", C.green]
  ];
  cards.forEach((c, i) => {
    const x = 0.62 + (i % 2) * 5.45;
    const y = 1.55 + Math.floor(i / 2) * 2.15;
    rect(slide, x, y, 4.75, 1.5, C.paper2, 6);
    txt(slide, c[0], x + 1.08, y + 0.32, 2.3, 0.25, { fontSize: 16, bold: true, color: c[2] });
    txt(slide, c[1], x + 1.08, y + 0.78, 2.95, 0.35, { fontSize: 11.5, color: C.navy });
  });
}

// 06 Timeline
{
  const slide = pptx.addSlide();
  addBg(slide, "06_timeline.png");
  rect(slide, 0.35, 0.18, 6.3, 0.7, C.paper, 0);
  txt(slide, "使用流程对比：从反复调整到一扣即合", 0.48, 0.3, 6.0, 0.36, { fontSize: 24, bold: true });
  txt(slide, "减少暴露时长，降低交叉污染风险", 0.62, 0.98, 4.2, 0.22, { fontSize: 14, bold: true, color: C.teal });
  rect(slide, 0.6, 1.55, 8.9, 0.38, C.red, 3);
  txt(slide, "传统流程", 0.78, 1.64, 1.1, 0.18, { fontSize: 13, bold: true, color: C.white });
  txt(slide, "洗手 → 取手套 → 穿戴 → 调整袖口（易污染）→ 胶带固定（耗时）→ 完成", 1.95, 1.65, 6.95, 0.18, { fontSize: 11, color: C.navy, bold: true });
  rect(slide, 0.6, 4.4, 8.9, 0.38, C.teal, 3);
  txt(slide, "新型流程", 0.78, 4.49, 1.1, 0.18, { fontSize: 13, bold: true, color: C.white });
  txt(slide, "洗手 → 取手套 → 穿戴 → 一扣即合 → 完成", 1.95, 4.5, 4.75, 0.18, { fontSize: 11, color: C.navy, bold: true });
  rect(slide, 9.82, 1.55, 2.55, 1.25, C.paper2, 2);
  txt(slide, "节省约", 10.18, 1.94, 0.8, 0.23, { fontSize: 18, bold: true });
  txt(slide, "45", 10.95, 1.65, 0.9, 0.55, { fontSize: 42, bold: true, color: C.orange });
  txt(slide, "秒", 11.8, 2.08, 0.28, 0.22, { fontSize: 16, bold: true });
  txt(slide, "平均每次流程节省时间", 10.2, 2.48, 1.6, 0.16, { fontSize: 9.5, color: C.navy, align: "center" });
  rect(slide, 9.82, 3.35, 2.55, 1.45, C.paper2, 2);
  txt(slide, "污染风险降低", 10.12, 3.72, 1.5, 0.25, { fontSize: 16, bold: true });
  txt(slide, "70%", 10.35, 4.05, 1.25, 0.5, { fontSize: 38, bold: true, color: C.teal, align: "center" });
  txt(slide, "模拟估算，待原型测试验证", 10.15, 4.55, 1.8, 0.16, { fontSize: 8.5, color: C.gray, align: "center" });
  footer(slide, 6);
}

// 07 Value
{
  const slide = pptx.addSlide();
  addBg(slide, "07_value.png");
  title(slide, "临床价值：更安全、更省时、更稳定", "围绕护士、患者、感控与推广应用形成多方价值", 7);
  const cards = [
    ["对护士", ["减少操作焦虑", "提高穿戴成功率", "降低职业暴露风险"]],
    ["对患者", ["降低术区接触污染风险", "提升护理安全", "改善就医体验"]],
    ["对感控", ["减少人为调整隐患", "便于标准化流程", "助力质量控制"]],
    ["对推广", ["结构简单", "改造成本较低", "适合原型测试"]]
  ];
  cards.forEach((c, i) => {
    const x = 0.72 + i * 3.05;
    rect(slide, x, 1.68, 2.45, 3.6, C.paper2, 5);
    txt(slide, c[0], x + 0.58, 3.35, 1.25, 0.25, { fontSize: 15, bold: true, color: C.teal, align: "center" });
    bullets(slide, c[1], x + 0.45, 3.83, 1.55, 0.92, { fontSize: 9.5, spaceAfter: 2 });
  });
  rect(slide, 1.6, 5.62, 9.8, 0.72, C.paper2, 2);
  txt(slide, "应用场景：手术室、无菌治疗室、供应室包装区、教学培训、新入职护士培训考核", 1.95, 5.85, 8.9, 0.18, { fontSize: 11, bold: true, color: C.teal, align: "center" });
}

// 08 Next steps
{
  const slide = pptx.addSlide();
  addBg(slide, "08_next_steps.png");
  title(slide, "谢谢观看 / 下一步计划", "从一个小扣环开始，优化无菌穿戴体验", 8);
  txt(slide, "谢谢观看", 0.85, 1.35, 3.2, 0.55, { fontSize: 34, bold: true });
  const cards = [
    ["01", "原型测试", ["完成工程样机制作", "进行功能与可靠性测试", "优化产品性能"], C.blue],
    ["02", "专利申请", ["完成结构专利布局", "保护核心知识产权", "构建技术壁垒"], C.teal],
    ["03", "寻找合作厂商", ["寻求医疗机构试用", "对接产业资源", "共创市场价值"], C.orange]
  ];
  cards.forEach((c, i) => {
    const x = 0.88 + i * 3.92;
    rect(slide, x, 2.55, 3.25, 3.0, C.paper2, 3);
    txt(slide, c[0], x + 0.22, 2.8, 0.55, 0.32, { fontSize: 20, bold: true, color: c[3] });
    txt(slide, c[1], x + 0.88, 2.84, 1.8, 0.26, { fontSize: 18, bold: true, color: c[3] });
    bullets(slide, c[2], x + 0.75, 4.15, 2.0, 0.68, { fontSize: 10.5, spaceAfter: 2 });
  });
}

fs.mkdirSync(outDir, { recursive: true });
pptx.writeFile({ fileName: outFile });
