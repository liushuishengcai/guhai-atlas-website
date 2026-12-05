// 将 js/data.js 中的核心产品数据、教程步骤、版面下载与 FAQ 同步预渲染进 index.html 与 JSON-LD，
// 确保百度/Google/Bing 等爬虫不执行 JS 也能完整抓取全部内容；前端 JS 加载后无缝接管交互。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataCode = fs.readFileSync(path.join(rootDir, 'js/data.js'), 'utf-8');
const sandbox = { window: {} };
vm.runInNewContext(dataCode, sandbox);
const DATA = sandbox.window.GuhaiSite.DATA;

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceInsideTag(html, id, innerHtml) {
  const openRe = new RegExp(`<([a-zA-Z0-9]+)[^>]*\\bid="${id}"[^>]*>`);
  const m = openRe.exec(html);
  if (!m) {
    throw new Error(`未在 index.html 找到 id="${id}" 的容器`);
  }
  const tag = m[1];
  const openStart = m.index;
  const contentStart = openStart + m[0].length;
  const tagRe = new RegExp(`<(\\/)?${tag}\\b[^>]*>`, 'gi');
  tagRe.lastIndex = contentStart;
  let depth = 1;
  let tm;
  while ((tm = tagRe.exec(html)) !== null) {
    if (tm[1]) {
      depth -= 1;
      if (depth === 0) {
        return html.slice(0, contentStart) + innerHtml + html.slice(tm.index);
      }
    } else if (!tm[0].endsWith('/>')) {
      depth += 1;
    }
  }
  throw new Error(`未找到 id="${id}" 的闭合标签 </${tag}>`);
}

// 1. 生成 JSON-LD 结构化数据（SoftwareApplication + HowTo + FAQPage）
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: '股海星图（Guhai Atlas）',
      url: 'https://www.guhaivip.com/',
      inLanguage: 'zh-CN',
      description: '平台 + 插件的 A 股投资研究工作台与算法运行平台'
    },
    {
      '@type': 'SoftwareApplication',
      name: '股海星图（Guhai Atlas）',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web, Windows (通达信内嵌), Android PWA, iOS PWA',
      url: 'https://www.guhaivip.com/',
      description: '将原著缠论、摩尔缠论、龙头主力操盘术、盘面情绪、AI 深度研报与 20 年全历史牛熊回测解耦为独立插件的 A 股投资研究工作台，支持通达信内置浏览器双向联动。'
    },
    {
      '@type': 'HowTo',
      name: '通达信导入股海星图定制版面教程',
      description: '下载 ghxt.sp 定制版面文件并在通达信版面管理器中导入，30 秒完成 16 单元同屏联动配置。',
      step: DATA.TDX_IMPORT_STEPS.map((st, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: st.title,
        text: st.desc
      }))
    },
    {
      '@type': 'HowTo',
      name: '股海星图开源版（Guhai Atlas OS）下载与安装教程',
      description: '下载 Windows 64 位免安装包 GuhaiAtlasOS-0.1.0-win64.zip，解压后双击股海星图.exe 启动并完成通达信本地建库与可选市场连接。',
      step: DATA.OSS_STEPS.map((st, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: st.title,
        text: st.desc
      }))
    },
    {
      '@type': 'FAQPage',
      mainEntity: DATA.FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a
        }
      }))
    }
  ]
};

// 2. 预渲染各区块静态 HTML（与 app.js 输出结构一致）
const pluginsHtml = DATA.PLUGINS.map((p) => {
  const r = DATA.RISK_META[p.risk] || DATA.RISK_META.tool;
  const aiTag = p.ai ? '<span class="tag tag-ai">AI</span>' : '';
  return `<article class="plugin-card" data-cat="${p.cat}" data-plugin-id="${esc(p.id)}" tabindex="0" role="button" aria-label="查看插件 ${esc(p.name)} 详情"><div><div class="plugin-card-top"><div><h3>${esc(p.name)}</h3><div class="plugin-cat-label">${esc(DATA.CATEGORIES[p.cat])}</div></div><div class="plugin-badges">${aiTag}<span class="tag ${r.cls}">${r.label}</span></div></div><p class="plugin-desc">${esc(p.summary)}</p></div><div class="plugin-foot"><span class="tnum">${esc(p.periods)}</span><span class="more-link">详情 →</span></div></article>`;
}).join('');

const phasesHtml = DATA.MARKET_PHASES.map((row) =>
  `<tr><td><span class="tag ${row.tagCls}">${esc(row.type)}</span></td><td class="tnum">${esc(row.range)}</td><td class="desc-cell">${esc(row.feature)}</td></tr>`
).join('');

const g0 = DATA.GUIDES[0];
const guidePanelHtml = `<div class="guide-panel-head"><div><h3>${esc(g0.title)}</h3><p>${esc(g0.summary)}</p></div><span class="tag tag-brand tnum" style="margin-top:4px;">共 ${g0.steps.length} 步</span></div><div class="guide-steps">${g0.steps.map((s, idx) => `<article class="guide-step"><span class="guide-step-idx">${idx + 1}</span><div class="guide-step-body"><div class="guide-step-top"><h4>${esc(s.title)}</h4>${s.path ? `<span class="guide-path">${esc(s.path)}</span>` : ''}</div><p>${esc(s.text)}</p></div></article>`).join('')}</div>`;

const tdxDlHtml = DATA.TDX_LAYOUT_FILES.map((item) =>
  `<article class="tdx-dl-card${item.id === 'primary' ? ' primary' : ''}"><div><div class="tdx-dl-top"><div><h3>${esc(item.title)}</h3><div class="tdx-dl-meta">线路：${esc(item.host)} · 大小 ${esc(item.size)}</div></div><span class="tag ${item.badgeCls}">${esc(item.badge)}</span></div><p>${esc(item.desc)}</p></div><div class="tdx-dl-actions"><span class="tdx-dl-file">文件名：${esc(item.filename)}</span><a class="btn ${item.id === 'primary' ? 'btn-primary' : ''} btn-sm" href="${encodeURI(item.href)}" download="${esc(item.filename)}"><span>下载 ${esc(item.filename)}</span></a></div></article>`
).join('');

const tdxUnitsHtml = DATA.TDX_LAYOUT_UNITS.map((u) =>
  `<div class="tdx-unit-col"><div class="tdx-unit-col-t">${esc(u.group)}</div><div class="tdx-unit-col-list">${u.items.map(esc).join(' · ')}</div></div>`
).join('');

const tdxImportHtml = DATA.TDX_IMPORT_STEPS.map((st) =>
  `<div class="tdx-step-row"><span class="tdx-step-badge">${esc(st.num)}</span><div><h4>${esc(st.title)}</h4><p>${esc(st.desc)}</p></div></div>`
).join('');

const tdxParamsHtml = DATA.TDX_PARAMS.map((row) =>
  `<tr><td class="tnum" style="color:var(--link);font-weight:600;">${esc(row.param)}</td><td class="desc-cell">${esc(row.desc)}</td></tr>`
).join('');

const ossDlHtml = DATA.OSS_DOWNLOADS.map((item) =>
  `<article class="tdx-dl-card${item.id === 'portable' ? ' primary' : ''}"><div><div class="tdx-dl-top"><div><h3>${esc(item.title)}</h3><div class="tdx-dl-meta">${esc(item.meta)}</div></div><span class="tag ${item.badgeCls}">${esc(item.badge)}</span></div><p>${esc(item.desc)}</p></div><div class="tdx-dl-actions"><a class="tdx-dl-file" href="${esc(item.secondaryHref)}" target="_blank" rel="noopener" style="text-decoration:underline;">${esc(item.secondaryLabel)} →</a><a class="btn ${item.id === 'portable' ? 'btn-primary' : ''} btn-sm" href="${esc(item.href)}" target="_blank" rel="noopener"><span>${esc(item.btnLabel)}</span></a></div></article>`
).join('');

const ossStepsHtml = DATA.OSS_STEPS.map((st) =>
  `<div class="tdx-step-row"><span class="tdx-step-badge">${esc(st.num)}</span><div><h4>${esc(st.title)}</h4><p>${esc(st.desc)}</p></div></div>`
).join('');

const faqHtml = DATA.FAQS.map((item, idx) =>
  `<div class="faq-item${idx === 0 ? ' open' : ''}"><button type="button" class="faq-q" aria-expanded="${idx === 0 ? 'true' : 'false'}"><span>${esc(item.q)}</span></button><div class="faq-a">${esc(item.a)}</div></div>`
).join('');

// 3. 写入 index.html
const htmlPath = path.join(rootDir, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf-8');

const jsonLdBlock = `<!-- SEO_JSONLD_START -->\n  <script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2).replace(/^/gm, '  ')}\n  </script>\n  <!-- SEO_JSONLD_END -->`;
html = html.replace(/<!-- SEO_JSONLD_START -->[\s\S]*?<!-- SEO_JSONLD_END -->/, jsonLdBlock);

html = replaceInsideTag(html, 'pluginGrid', pluginsHtml);
html = replaceInsideTag(html, 'marketPhasesBody', phasesHtml);
html = replaceInsideTag(html, 'guidePanel', guidePanelHtml);
html = replaceInsideTag(html, 'tdxDownloadGrid', tdxDlHtml);
html = replaceInsideTag(html, 'tdxUnitsGroups', tdxUnitsHtml);
html = replaceInsideTag(html, 'tdxImportStepsList', tdxImportHtml);
html = replaceInsideTag(html, 'tdxParamsBody', tdxParamsHtml);
html = replaceInsideTag(html, 'ossDownloadGrid', ossDlHtml);
html = replaceInsideTag(html, 'ossStepsList', ossStepsHtml);
html = replaceInsideTag(html, 'faqList', faqHtml);

fs.writeFileSync(htmlPath, html, 'utf-8');
console.log('SEO 静态预渲染与 JSON-LD 已同步写入 index.html');
