const pptxgen = require("pptxgenjs");
const path = require("path");
const fs = require("fs");

const pptx = new pptxgen();
pptx.defineLayout({ name: "CUSTOM_WIDE", width: 13.333, height: 7.5 });
pptx.layout = "CUSTOM_WIDE";
pptx.author = "Codex";
pptx.subject = "新型医用无菌手套：带扣防污染系统";
pptx.title = "新型医用无菌手套：带扣防污染系统";
pptx.lang = "zh-CN";
pptx.theme = { headFontFace: "Microsoft YaHei", bodyFontFace: "Microsoft YaHei", lang: "zh-CN" };

const base = path.join(__dirname, "ppt_style_moodboards", "scheme_b_single_pages");
const out = path.join(__dirname, "ppt_style_moodboards", "scheme_b_fully_editable_text.pptx");
const W = 13.333, H = 7.5;
const C = {
  paper: "F8F3E9", white: "FFFFFF", navy: "071D49", teal: "007B7D",
  teal2: "0B8E91", darkTeal: "00656A", red: "C82020", orange: "E36C0A",
  blue: "116B9D", green: "0C8B52", gray: "59656F", line: "BFD7D4", pale: "FBF8F0"
};

function slideBg(slide) {
  slide.background = { color: C.paper };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: H, fill: { color: C.paper }, line: { color: C.paper, transparency: 100 } });
}
function addImg(slide, file, x, y, w, h, crop) {
  const opt = { path: path.join(base, file), x, y, w, h };
  if (crop) opt.sizing = { type: "crop", x, y, w, h, crop };
  slide.addImage(opt);
}
function shape(slide, type, x, y, w, h, fill, line = fill, extra = {}) {
  slide.addShape(type, { x, y, w, h, fill: { color: fill, transparency: extra.transparency || 0 }, line: { color: line, width: extra.lineWidth || 0.8, transparency: extra.lineTrans ?? 0 }, rectRadius: extra.radius || 0.08 });
}
function round(slide, x, y, w, h, fill = C.white, line = C.line, transparency = 0) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.12, fill: { color: fill, transparency }, line: { color: line, width: 1 } });
}
function text(slide, s, x, y, w, h, o = {}) {
  slide.addText(s, {
    x, y, w, h,
    fontFace: "Microsoft YaHei",
    fontSize: o.size || 14,
    bold: !!o.bold,
    color: o.color || C.navy,
    align: o.align || "left",
    valign: o.valign || "top",
    margin: o.margin ?? 0.04,
    fit: "shrink",
    breakLine: false,
    ...o
  });
}
function bullets(slide, arr, x, y, w, h, o = {}) {
  slide.addText(arr.map(t => ({ text: t, options: { bullet: { type: "bullet" }, hanging: 3 } })), {
    x, y, w, h, fontFace: "Microsoft YaHei", fontSize: o.size || 11, color: o.color || C.navy,
    margin: o.margin ?? 0.06, fit: "shrink", breakLine: false, paraSpaceAfterPt: o.after || 3
  });
}
function header(slide, title, sub, page) {
  text(slide, title, 0.55, 0.38, 8.0, 0.44, { size: 25, bold: true });
  shape(slide, pptx.ShapeType.line, 0.55, 0.96, 3.4, 0, C.teal, C.teal, { lineWidth: 1.6 });
  if (sub) text(slide, sub, 0.62, 1.06, 7.2, 0.22, { size: 12.5, color: C.teal, bold: true });
  footer(slide, page);
}
function footer(slide, page) {
  shape(slide, pptx.ShapeType.rect, 0, 6.92, W, 0.58, C.darkTeal, C.darkTeal);
  text(slide, "新型医用无菌手套：带扣防污染系统", 1.08, 7.1, 5.2, 0.18, { size: 10, color: C.white, bold: true });
  text(slide, String(page).padStart(2, "0"), 12.25, 7.02, 0.75, 0.36, { size: 20, color: C.white, bold: true, align: "right" });
}
function iconCircle(slide, x, y, label, color = C.teal) {
  shape(slide, pptx.ShapeType.ellipse, x, y, 0.42, 0.42, color, color);
  text(slide, label, x, y + 0.08, 0.42, 0.12, { size: 10, bold: true, color: C.white, align: "center", margin: 0 });
}

// 01
{
  const s = pptx.addSlide(); slideBg(s);
  addImg(s, "01_cover.png", 6.25, 0.35, 6.6, 5.9, { x: 49, y: 0, w: 51, h: 82 });
  shape(s, pptx.ShapeType.roundRect, 0.45, 0.52, 2.2, 0.38, C.teal, C.teal);
  text(s, "护理创新项目汇报", 0.62, 0.62, 1.75, 0.14, { size: 11, color: C.white, bold: true, align: "center" });
  text(s, "新型医用无菌手套", 0.52, 1.35, 5.6, 0.6, { size: 34, bold: true });
  text(s, "带扣防污染系统", 0.52, 2.1, 5.35, 0.55, { size: 34, bold: true });
  text(s, "革新穿戴方式  ·  降低污染风险  ·  提升临床效率", 0.58, 3.06, 5.75, 0.25, { size: 15.5, bold: true, color: C.teal });
  [["无菌防护","维护无菌屏障"],["降低风险","减少污染发生"],["标准规范","统一操作流程"],["安全合规","保障质量安全"]].forEach((c,i)=>{
    round(s,0.55+i*1.38,4.1,1.12,1.02,C.white,"E5DED4"); text(s,c[0],0.64+i*1.38,4.42,0.95,0.18,{size:10.5,bold:true,color:C.teal,align:"center"}); text(s,c[1],0.64+i*1.38,4.72,0.95,0.16,{size:8.5,align:"center",color:"333333"});
  });
  round(s,9.65,5.45,2.72,1.05,C.pale,"D8E4DF",8);
  text(s,"小组成员",9.78,5.58,0.9,0.18,{size:12,bold:true,color:C.teal});
  text(s,"薛勇\n高超\n杨一帆\n袁欣蕊\n和喜格娜仁",9.78,5.84,1.0,0.58,{size:8.8});
  text(s,"2401020001\n2401020002\n2401020003\n2401020008\n2401020014",10.86,5.84,1.12,0.58,{size:8.8,align:"right"});
  footer(s,1);
}

// 02
{
  const s = pptx.addSlide(); slideBg(s); header(s,"痛点回顾：传统无菌手套的常见问题","传统穿戴流程中，袖口与手套口缺乏稳定连接，易形成污染暴露点",2);
  addImg(s,"02_pain_points.png",0.58,1.42,10.8,1.25,{x:4,y:19,w:80,h:20});
  ["洗手","取手套","手套展开","穿戴","调整袖口","再次检查"].forEach((t,i)=>{ iconCircle(s,0.85+i*1.72,1.55,String(i+1)); text(s,t,0.58+i*1.72,2.62,0.95,0.16,{size:10.5,bold:true,align:"center"}); });
  text(s,"主要污染风险点",0.65,3.2,2.2,0.24,{size:15,bold:true,color:C.red});
  [["手套与袖口之间无固定","活动后容易分离，造成皮肤暴露"],["调整时易污染无菌区","反复接触袖口或手套边缘，增加污染机会"],["反复拉扯耗时","护士需多次整理袖口，影响临床效率"]].forEach((r,i)=>{
    round(s,0.65+i*3.95,3.65,3.35,1.2,C.white,"E9B5AE"); text(s,r[0],0.88+i*3.95,3.88,2.65,0.22,{size:13,bold:true,color:C.red}); text(s,r[1],0.88+i*3.95,4.32,2.65,0.25,{size:10.5,color:C.gray});
  });
  text(s,"核心问题：传统手套口与袖口之间缺少稳定连接点，导致无菌屏障在活动和调整中被破坏。",1.0,5.45,10.8,0.26,{size:14,bold:true,color:C.teal,align:"center"});
}

// 03
{
  const s = pptx.addSlide(); slideBg(s); header(s,"传统方案 vs 新型方案","从“依赖调整”转向“结构固定”",3);
  addImg(s,"03_comparison.png",0.9,2.05,3.1,3.0,{x:6,y:29,w:30,h:48});
  addImg(s,"03_comparison.png",5.55,2.05,3.1,3.0,{x:47,y:29,w:30,h:48});
  round(s,0.7,1.35,3.85,4.35,C.white,"E4A9A2"); shape(s,pptx.ShapeType.roundRect,0.92,1.5,2.45,0.45,C.red,C.red); text(s,"传统方式",1.36,1.61,1.5,0.14,{size:13,bold:true,color:C.white,align:"center"}); text(s,"×",3.67,1.42,0.45,0.38,{size:30,bold:true,color:C.red,align:"center"});
  bullets(s,["手套口无固定结构","依赖胶带或助手辅助","活动后仍可能松脱","污染风险较高"],1.0,2.15,1.8,0.95,{size:10.5,color:C.navy});
  round(s,5.35,1.35,3.85,4.35,C.white,"A6D7CB"); shape(s,pptx.ShapeType.roundRect,5.58,1.5,2.45,0.45,C.teal,C.teal); text(s,"新型方案",6.02,1.61,1.5,0.14,{size:13,bold:true,color:C.white,align:"center"}); text(s,"✓",8.12,1.43,0.45,0.35,{size:28,bold:true,color:C.green,align:"center"});
  bullets(s,["手套口增设弹性扣环","与袖口纽扣快速扣合","稳定覆盖袖口","减少调整次数"],5.65,2.15,1.8,0.95,{size:10.5,color:C.navy});
  text(s,"VS",4.42,3.1,0.55,0.38,{size:24,bold:true,color:C.navy,align:"center"});
  shape(s,pptx.ShapeType.roundRect,9.75,1.58,2.55,3.95,C.paper,C.teal,{lineWidth:1.5,transparency:0});
  text(s,"设计图预留区",10.08,3.27,1.85,0.24,{size:16,bold:true,color:C.teal,align:"center"});
}

// 04
{
  const s = pptx.addSlide(); slideBg(s); header(s,"创新设计详解：结构与原理","一扣固定，让手套口与袖口形成稳定连接",4);
  addImg(s,"04_structure.png",2.2,1.35,8.55,3.3,{x:15,y:17,w:68,h:43});
  round(s,0.55,1.5,2.45,1.1,C.white,"CFE4DF"); text(s,"1  医用级弹性环",0.75,1.78,1.8,0.2,{size:14,bold:true,color:C.teal}); text(s,"集成于手套口边缘，提供扣合与回弹固定能力。",0.75,2.16,1.92,0.22,{size:9.5});
  round(s,10.4,2.05,2.35,1.0,C.white,"CFE4DF"); text(s,"2  树脂/硅胶纽扣",10.58,2.3,1.65,0.18,{size:13,bold:true,color:C.teal}); text(s,"加装于袖口外侧，可预消毒，便于快速固定。",10.58,2.65,1.75,0.22,{size:9});
  round(s,7.5,4.55,2.2,0.82,C.white,"CFE4DF"); text(s,"3  扣合固定",7.68,4.75,1.35,0.18,{size:13,bold:true,color:C.teal}); text(s,"对准纽扣轻按，形成稳定连接。",7.68,5.08,1.7,0.15,{size:9});
  round(s,0.55,4.55,3.0,1.45,C.white,"D8E4DF"); text(s,"结构特点",0.75,4.76,1.1,0.2,{size:14,bold:true,color:C.teal}); bullets(s,["材料安全：医用弹性材料，生物相容性好","操作便捷：单手可完成连接与解除","连接可靠：活动时不易松脱","舒适贴合：不勒手腕，活动自如"],0.72,5.08,2.35,0.65,{size:8.8,after:1});
  text(s,"动作示意：对准 → 按下 → 固定 → 检查",4.15,5.75,4.8,0.24,{size:14,bold:true,color:C.teal,align:"center"});
}

// 05
{
  const s = pptx.addSlide(); slideBg(s); header(s,"便捷性说明：为什么更好用？","从固定、调整、活动、适配四个环节降低操作负担",5);
  const cards=[["一步固定","无需他人辅助，单手即可完成锁定",C.teal,"①"],["零污染调整","调整手套位置时不必反复触碰裸露袖口",C.red,"②"],["活动不分离","抬臂、屈肘时手套与袖口始终覆盖",C.blue,"③"],["适配性强","弹性环兼容不同袖口粗细，纽扣位置可自定义",C.green,"④"]];
  cards.forEach((c,i)=>{ const x=0.85+(i%2)*5.65,y=1.65+Math.floor(i/2)*2.25; round(s,x,y,4.8,1.55,C.white,"D8E4DF"); iconCircle(s,x+0.45,y+0.43,c[3],c[2]); text(s,c[0],x+1.1,y+0.38,2.2,0.24,{size:17,bold:true,color:c[2]}); text(s,c[1],x+1.1,y+0.86,2.8,0.28,{size:12,color:C.navy}); });
  addImg(s,"05_usability.png",4.85,5.15,3.6,1.0,{x:35,y:5,w:30,h:22});
}

// 06
{
  const s = pptx.addSlide(); slideBg(s); header(s,"使用流程对比：从反复调整到一扣即合","减少暴露时长，降低交叉污染风险",6);
  addImg(s,"06_timeline.png",0.7,1.65,8.45,3.55,{x:5,y:28,w:67,h:53});
  shape(s,pptx.ShapeType.roundRect,0.7,1.5,1.8,0.42,C.red,C.red); text(s,"传统流程",0.98,1.61,1.15,0.14,{size:13,bold:true,color:C.white,align:"center"});
  text(s,"洗手 → 取手套 → 穿戴 → 调整袖口（易污染）→ 胶带固定（耗时）→ 完成",1.1,2.92,7.35,0.2,{size:12,bold:true,color:C.navy,align:"center"});
  shape(s,pptx.ShapeType.roundRect,0.7,4.22,1.8,0.42,C.teal,C.teal); text(s,"新型流程",0.98,4.33,1.15,0.14,{size:13,bold:true,color:C.white,align:"center"});
  text(s,"洗手 → 取手套 → 穿戴 → 一扣即合 → 完成",1.35,5.5,6.0,0.2,{size:12,bold:true,color:C.navy,align:"center"});
  round(s,9.75,1.55,2.7,1.35,C.white,"E8A971"); text(s,"节省约",10.15,1.96,0.75,0.22,{size:18,bold:true}); text(s,"45",10.9,1.68,0.9,0.54,{size:42,bold:true,color:C.orange}); text(s,"秒",11.78,2.1,0.3,0.2,{size:16,bold:true}); text(s,"平均每次流程节省时间",10.18,2.52,1.75,0.16,{size:9.5,align:"center"});
  round(s,9.75,3.35,2.7,1.48,C.white,"9FD4D0"); text(s,"污染风险降低",10.15,3.72,1.45,0.22,{size:16,bold:true}); text(s,"70%",10.35,4.1,1.3,0.45,{size:38,bold:true,color:C.teal,align:"center"}); text(s,"模拟估算，待原型测试验证",10.15,4.6,1.85,0.15,{size:8.5,color:C.gray,align:"center"});
}

// 07
{
  const s = pptx.addSlide(); slideBg(s); header(s,"临床价值：更安全、更省时、更稳定","围绕护士、患者、感控与推广应用形成多方价值",7);
  addImg(s,"07_value.png",0.9,1.7,10.9,1.55,{x:7,y:22,w:82,h:25});
  [["对护士",["减少操作焦虑","提高穿戴成功率","降低职业暴露风险"]],["对患者",["降低术区接触污染风险","提升护理安全","改善就医体验"]],["对感控",["减少人为调整隐患","便于标准化流程","助力质量控制"]],["对推广",["结构简单","改造成本较低","适合原型测试"]]].forEach((c,i)=>{const x=0.72+i*3.05; round(s,x,3.0,2.45,2.25,C.white,"D8E4DF"); text(s,c[0],x+0.65,3.24,1.1,0.22,{size:15,bold:true,color:C.teal,align:"center"}); bullets(s,c[1],x+0.48,3.76,1.55,0.8,{size:9.5,after:2});});
  round(s,1.25,5.65,10.6,0.62,C.pale,"D8E4DF"); text(s,"应用场景：手术室、无菌治疗室、供应室包装区、教学培训、新入职护士培训考核",1.65,5.88,9.6,0.16,{size:11,bold:true,color:C.teal,align:"center"});
}

// 08
{
  const s = pptx.addSlide(); slideBg(s); header(s,"谢谢观看 / 下一步计划","从一个小扣环开始，优化无菌穿戴体验",8);
  text(s,"谢谢观看",0.9,1.42,3.3,0.55,{size:36,bold:true}); addImg(s,"08_next_steps.png",9.75,1.35,2.5,1.7,{x:72,y:44,w:20,h:24});
  [["01","原型测试",["完成工程样机制作","进行功能与可靠性测试","优化产品性能"],C.blue],["02","专利申请",["完成结构专利布局","保护核心知识产权","构建技术壁垒"],C.teal],["03","寻找合作厂商",["寻求医疗机构试用","对接产业资源","共创市场价值"],C.orange]].forEach((c,i)=>{const x=0.9+i*3.95; round(s,x,2.55,3.25,3.0,C.white,"D8E4DF"); text(s,c[0],x+0.24,2.82,0.55,0.3,{size:20,bold:true,color:c[3]}); text(s,c[1],x+0.88,2.86,1.9,0.24,{size:18,bold:true,color:c[3]}); bullets(s,c[2],x+0.75,4.1,2.05,0.72,{size:10.5,after:2});});
}

fs.mkdirSync(path.dirname(out), { recursive: true });
pptx.writeFile({ fileName: out });
