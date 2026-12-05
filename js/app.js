(function (root) {
  'use strict';

  var DATA = root.GuhaiSite.DATA;
  var ChartDemo = root.GuhaiSite.ChartDemo;

  var klineController = null;
  var activeCat = 'all';
  var activeRisk = 'all';
  var activeGuideIdx = 0;

  var tdxState = {
    host: 'tr.guhaivip.com',
    mode: 'chart',
    period: '',
    theme: 'auto'
  };

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== 主题与涨跌色切换 ====================
  function applyTheme(theme) {
    var html = document.documentElement;
    if (theme === 'light') {
      html.setAttribute('data-theme', 'light');
    } else {
      html.removeAttribute('data-theme');
    }
    try { localStorage.setItem('guhai_site_theme', theme); } catch (e) {}
    var label = theme === 'light' ? '暗色' : '亮色';
    $$('[data-theme-label]').forEach(function (el) { el.textContent = label; });
    redrawCharts();
  }

  function applyUpdown(mode) {
    var html = document.documentElement;
    if (mode === 'green-up') {
      html.setAttribute('data-updown', 'green-up');
    } else {
      html.removeAttribute('data-updown');
    }
    try { localStorage.setItem('guhai_site_updown', mode); } catch (e) {}
    var label = mode === 'green-up' ? '绿涨红跌' : '红涨绿跌';
    $$('[data-updown-label]').forEach(function (el) { el.textContent = label; });
    redrawCharts();
  }

  function redrawCharts() {
    if (klineController) klineController.redraw();
    var eqCanvas = $('#equityCanvas');
    if (eqCanvas && eqCanvas.offsetParent !== null) {
      ChartDemo.drawEquityCurve(eqCanvas);
    }
  }

  function initPreferences() {
    var savedTheme = 'dark';
    var savedUpdown = 'red-up';
    try {
      savedTheme = localStorage.getItem('guhai_site_theme') || 'dark';
      savedUpdown = localStorage.getItem('guhai_site_updown') || 'red-up';
    } catch (e) {}
    applyTheme(savedTheme);
    applyUpdown(savedUpdown);

    $$('[data-toggle-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isLight = document.documentElement.getAttribute('data-theme') === 'light';
        applyTheme(isLight ? 'dark' : 'light');
      });
    });

    $$('[data-toggle-updown]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isGreenUp = document.documentElement.getAttribute('data-updown') === 'green-up';
        applyUpdown(isGreenUp ? 'red-up' : 'green-up');
      });
    });
  }

  // ==================== 移动端导航 ====================
  function initMobileNav() {
    var toggle = $('#menuToggle');
    var nav = $('#mobileNav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ==================== 交互式工作台实景预览 ====================
  function initWorkbench() {
    var kCanvas = $('#klineCanvas');
    if (kCanvas) {
      klineController = ChartDemo.createKlineDemo(
        kCanvas,
        $('#klineHud'),
        $('#demoStockPrice'),
        $('#demoStockChg')
      );
      klineController.redraw();
    }

    function switchTab(tabId) {
      $$('[data-wb-tab]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-wb-tab') === tabId);
      });
      $$('[data-wb-nav]').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-wb-nav') === tabId);
      });
      $$('.wb-pane').forEach(function (pane) {
        pane.classList.toggle('active', pane.getAttribute('data-wb-pane') === tabId);
      });
      var urlEl = $('#wbUrlText');
      if (urlEl) {
        var map = {
          kline: 'gp.guhaivip.com/#/chart?code=600519&period=1d',
          decision: 'gp.guhaivip.com/#/decision',
          strategy: 'gp.guhaivip.com/#/strategy/ledger'
        };
        urlEl.textContent = map[tabId] || map.kline;
      }
      if (tabId === 'kline' && klineController) {
        klineController.redraw();
      } else if (tabId === 'strategy') {
        setTimeout(function () {
          ChartDemo.drawEquityCurve($('#equityCanvas'));
        }, 20);
      }
    }

    $$('[data-wb-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-wb-tab'));
      });
    });
    $$('[data-wb-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-wb-nav'));
      });
    });
    $$('[data-wb-jump]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-wb-jump'));
      });
    });

    $$('[data-period]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-period');
        $$('[data-period]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        if (klineController) klineController.setPeriod(p);
      });
    });

    $$('[data-layer]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var layer = btn.getAttribute('data-layer');
        if (klineController) {
          var on = klineController.toggleLayer(layer);
          btn.classList.toggle('active', on);
        }
      });
    });
  }

  // ==================== 插件生态矩阵 ====================
  function renderCategoryTabs() {
    var container = $('#pluginCatTabs');
    if (!container) return;
    var counts = { all: DATA.PLUGINS.length, kline: 0, market: 0, research: 0, trade: 0 };
    DATA.PLUGINS.forEach(function (p) {
      if (counts[p.cat] != null) counts[p.cat]++;
    });
    var keys = ['all', 'kline', 'market', 'research', 'trade'];
    container.innerHTML = keys.map(function (k) {
      return '<button type="button" class="filter-btn' + (k === activeCat ? ' active' : '') +
        '" data-cat-filter="' + k + '">' + escapeHtml(DATA.CATEGORIES[k]) +
        '<span class="cnt">' + counts[k] + '</span></button>';
    }).join('');

    $$('[data-cat-filter]', container).forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-cat-filter');
        $$('[data-cat-filter]', container).forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderPlugins();
      });
    });
  }

  function initRiskFilters() {
    $$('[data-risk-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeRisk = btn.getAttribute('data-risk-filter');
        $$('[data-risk-filter]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderPlugins();
      });
    });
  }

  function renderPlugins() {
    var grid = $('#pluginGrid');
    if (!grid) return;
    var list = DATA.PLUGINS.filter(function (p) {
      if (activeCat !== 'all' && p.cat !== activeCat) return false;
      if (activeRisk === 'ai') return !!p.ai;
      if (activeRisk !== 'all' && p.risk !== activeRisk) return false;
      return true;
    });

    if (!list.length) {
      grid.innerHTML = '<div class="empty-callout" style="grid-column:1/-1;">当前筛选条件下暂无匹配插件，试试切换其他分类。</div>';
      return;
    }

    grid.innerHTML = list.map(function (p) {
      var r = DATA.RISK_META[p.risk] || DATA.RISK_META.tool;
      var aiTag = p.ai ? '<span class="tag tag-ai">AI</span>' : '';
      return (
        '<article class="plugin-card" data-cat="' + p.cat + '" data-plugin-id="' + escapeHtml(p.id) + '" tabindex="0" role="button" aria-label="查看插件 ' + escapeHtml(p.name) + ' 详情">' +
          '<div>' +
            '<div class="plugin-card-top">' +
              '<div>' +
                '<h3>' + escapeHtml(p.name) + '</h3>' +
                '<div class="plugin-cat-label">' + escapeHtml(DATA.CATEGORIES[p.cat]) + '</div>' +
              '</div>' +
              '<div class="plugin-badges">' + aiTag + '<span class="tag ' + r.cls + '">' + r.label + '</span></div>' +
            '</div>' +
            '<p class="plugin-desc">' + escapeHtml(p.summary) + '</p>' +
          '</div>' +
          '<div class="plugin-foot">' +
            '<span class="tnum">' + escapeHtml(p.periods) + '</span>' +
            '<span class="more-link">详情 →</span>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    $$('.plugin-card', grid).forEach(function (card) {
      var openFn = function () {
        var id = card.getAttribute('data-plugin-id');
        var found = null;
        for (var i = 0; i < DATA.PLUGINS.length; i++) {
          if (DATA.PLUGINS[i].id === id) { found = DATA.PLUGINS[i]; break; }
        }
        if (found) openPluginModal(found);
      };
      card.addEventListener('click', openFn);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openFn();
        }
      });
    });
  }

  function openPluginModal(plugin) {
    var backdrop = $('#pluginModal');
    if (!backdrop) return;
    var r = DATA.RISK_META[plugin.risk] || DATA.RISK_META.tool;
    $('#modalTitle').textContent = plugin.name;
    $('#modalBadges').innerHTML =
      '<span class="tag">' + escapeHtml(DATA.CATEGORIES[plugin.cat]) + '</span> ' +
      '<span class="tag ' + r.cls + '">' + r.label + '</span> ' +
      (plugin.ai ? '<span class="tag tag-ai">AI 深度研究</span> ' : '') +
      '<span class="tag tnum">' + escapeHtml(plugin.id) + '</span>';
    $('#modalSummary').textContent = plugin.summary;
    $('#modalDetail').textContent = plugin.detail;
    $('#modalPeriods').textContent = plugin.periods;
    $('#modalEntry').textContent = plugin.entry;
    $('#modalDeps').textContent = plugin.deps;
    $('#modalRiskType').textContent = r.label + (plugin.ai ? ' · AI 类' : ' · 纯程序类');
    $('#modalRiskNote').textContent = r.note + ' 本插件计算结果仅供研究参考，不构成任何投资建议。';

    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closePluginModal() {
    var backdrop = $('#pluginModal');
    if (!backdrop) return;
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  function initModal() {
    var backdrop = $('#pluginModal');
    if (!backdrop) return;
    $('#modalCloseBtn').addEventListener('click', closePluginModal);
    $('#modalCancelBtn').addEventListener('click', closePluginModal);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closePluginModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePluginModal();
    });
  }

  // ==================== 市场阶段表 ====================
  function renderMarketPhases() {
    var tbody = $('#marketPhasesBody');
    if (!tbody) return;
    tbody.innerHTML = DATA.MARKET_PHASES.map(function (row) {
      return (
        '<tr>' +
          '<td><span class="tag ' + row.tagCls + '">' + escapeHtml(row.type) + '</span></td>' +
          '<td class="tnum">' + escapeHtml(row.range) + '</td>' +
          '<td class="desc-cell">' + escapeHtml(row.feature) + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  // ==================== 使用说明自选教程 ====================
  function renderGuide() {
    var nav = $('#guideNav');
    var panel = $('#guidePanel');
    if (!nav || !panel) return;

    nav.innerHTML = DATA.GUIDES.map(function (g, i) {
      var num = ('0' + (i + 1)).slice(-2);
      return (
        '<button type="button" class="guide-nav-btn' + (i === activeGuideIdx ? ' active' : '') + '" data-guide-idx="' + i + '">' +
          '<span class="guide-nav-main">' +
            '<span class="guide-nav-num">' + num + '</span>' +
            '<span>' +
              '<span class="guide-nav-title">' + escapeHtml(g.label) + '</span>' +
              '<span class="guide-nav-sub">' + escapeHtml(g.badge) + '</span>' +
            '</span>' +
          '</span>' +
        '</button>'
      );
    }).join('');

    $$('[data-guide-idx]', nav).forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeGuideIdx = Number(btn.getAttribute('data-guide-idx')) || 0;
        renderGuide();
      });
    });

    var g = DATA.GUIDES[activeGuideIdx] || DATA.GUIDES[0];
    var stepsHtml = g.steps.map(function (s, idx) {
      return (
        '<article class="guide-step">' +
          '<span class="guide-step-idx">' + (idx + 1) + '</span>' +
          '<div class="guide-step-body">' +
            '<div class="guide-step-top">' +
              '<h4>' + escapeHtml(s.title) + '</h4>' +
              (s.path ? '<span class="guide-path">' + escapeHtml(s.path) + '</span>' : '') +
            '</div>' +
            '<p>' + escapeHtml(s.text) + '</p>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    var tipsHtml = g.tips && g.tips.length
      ? '<div class="guide-tips"><div class="guide-tips-title">实用贴士</div><ul>' +
        g.tips.map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join('') +
        '</ul></div>'
      : '';

    var prevBtn = activeGuideIdx > 0
      ? '<button type="button" class="btn btn-sm" id="guidePrevBtn">← 上一章：' + escapeHtml(DATA.GUIDES[activeGuideIdx - 1].label) + '</button>'
      : '<span></span>';
    var nextBtn = activeGuideIdx < DATA.GUIDES.length - 1
      ? '<button type="button" class="btn btn-primary btn-sm" id="guideNextBtn">下一章：' + escapeHtml(DATA.GUIDES[activeGuideIdx + 1].label) + ' →</button>'
      : '<a class="btn btn-primary btn-sm" href="#tdx-guide">继续看：通达信内嵌教程 →</a>';

    panel.innerHTML =
      '<div class="guide-panel-head">' +
        '<div>' +
          '<h3>' + escapeHtml(g.title) + '</h3>' +
          '<p>' + escapeHtml(g.summary) + '</p>' +
        '</div>' +
        '<span class="tag tag-brand tnum" style="margin-top:4px;">共 ' + g.steps.length + ' 步</span>' +
      '</div>' +
      '<div class="guide-steps">' + stepsHtml + '</div>' +
      tipsHtml +
      '<div class="guide-pager">' + prevBtn + nextBtn + '</div>';

    var pBtn = $('#guidePrevBtn', panel);
    if (pBtn) {
      pBtn.addEventListener('click', function () {
        activeGuideIdx = Math.max(0, activeGuideIdx - 1);
        renderGuide();
      });
    }
    var nBtn = $('#guideNextBtn', panel);
    if (nBtn) {
      nBtn.addEventListener('click', function () {
        activeGuideIdx = Math.min(DATA.GUIDES.length - 1, activeGuideIdx + 1);
        renderGuide();
      });
    }
  }

  // ==================== 通达信内嵌教程、版面下载与网址生成器 ====================
  function buildTdxUrl() {
    var host = tdxState.host || 'tr.guhaivip.com';
    var proto = /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) ? 'http://' : 'https://';
    var origin = proto + host;
    if (tdxState.mode === 'full') {
      return origin + '/';
    }
    var qs = ['code=xxxxxx', 'sc=##SETCODE##'];
    if (tdxState.period) {
      qs.push('period=' + tdxState.period);
    }
    if (tdxState.theme === 'auto') {
      qs.push('tdxbk=##tdxbk##');
      qs.push('tdxbkcolor=##tdxbkcolor##');
    } else if (tdxState.theme === 'dark' || tdxState.theme === 'light') {
      qs.push('theme=' + tdxState.theme);
    }
    return origin + '/tdx?' + qs.join('&');
  }

  function updateTdxBuilder() {
    var out = $('#tdxUrlOutput');
    var hint = $('#tdxModeHint');
    var pGroup = $('#tdxPeriodGroup');
    var tGroup = $('#tdxThemeGroup');
    var isFull = tdxState.mode === 'full';
    var isLocal = /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(tdxState.host || '');
    if (pGroup) pGroup.classList.toggle('disabled', isFull);
    if (tGroup) tGroup.classList.toggle('disabled', isFull);
    if (out) out.textContent = buildTdxUrl();
    if (hint) {
      if (isLocal) {
        hint.textContent = isFull
          ? '当前为本机开源版完整工作台模式：直连你电脑运行的 Guhai Atlas OS（默认端口 17800），无需登录。'
          : '当前为本机开源版轻量单图模式：直连你电脑运行的 Guhai Atlas OS（默认端口 17800），无需登录，读本机 K 线库与已装图层。';
      } else {
        hint.textContent = isFull
          ? '当前为完整工作台模式：适合较大窗格查看今日决策、持仓、观察池与选股，支持点击标的反向跳回通达信。'
          : '当前为轻量单图模式：只加载 K 线与你账号里开启的算法图层，通达信切换股票时 ≤ 1 秒极速出图，不闪出多余外壳。';
      }
    }
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, function () { fallbackCopy(text, onDone); });
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    if (onDone) onDone();
  }

  function initTdxGuide() {
    // 方案一 vs 方案二切换
    $$('[data-tdx-pane-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-tdx-pane-btn');
        $$('[data-tdx-pane-btn]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        $$('[data-tdx-pane]').forEach(function (pane) {
          pane.classList.toggle('active', pane.getAttribute('data-tdx-pane') === target);
        });
      });
    });

    // 版面文件下载卡片
    var dlGrid = $('#tdxDownloadGrid');
    if (dlGrid && DATA.TDX_LAYOUT_FILES) {
      dlGrid.innerHTML = DATA.TDX_LAYOUT_FILES.map(function (item) {
        return (
          '<article class="tdx-dl-card' + (item.id === 'primary' ? ' primary' : '') + '">' +
            '<div>' +
              '<div class="tdx-dl-top">' +
                '<div>' +
                  '<h3>' + escapeHtml(item.title) + '</h3>' +
                  '<div class="tdx-dl-meta">线路：' + escapeHtml(item.host) + ' · 大小 ' + escapeHtml(item.size) + '</div>' +
                '</div>' +
                '<span class="tag ' + item.badgeCls + '">' + escapeHtml(item.badge) + '</span>' +
              '</div>' +
              '<p>' + escapeHtml(item.desc) + '</p>' +
            '</div>' +
            '<div class="tdx-dl-actions">' +
              '<span class="tdx-dl-file">文件名：' + escapeHtml(item.filename) + '</span>' +
              '<a class="btn ' + (item.id === 'primary' ? 'btn-primary' : '') + ' btn-sm" href="' + encodeURI(item.href) + '" download="' + escapeHtml(item.filename) + '">' +
                '<svg class="btn-icon-l" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>' +
                '<span>下载 ' + escapeHtml(item.filename) + '</span>' +
              '</a>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    // 16 单元布局一览
    var unitsWrap = $('#tdxUnitsGroups');
    if (unitsWrap && DATA.TDX_LAYOUT_UNITS) {
      unitsWrap.innerHTML = DATA.TDX_LAYOUT_UNITS.map(function (u) {
        return (
          '<div class="tdx-unit-col">' +
            '<div class="tdx-unit-col-t">' + escapeHtml(u.group) + '</div>' +
            '<div class="tdx-unit-col-list">' + u.items.map(escapeHtml).join(' · ') + '</div>' +
          '</div>'
        );
      }).join('');
    }

    // 版面管理器导入 5 步
    var importWrap = $('#tdxImportStepsList');
    if (importWrap && DATA.TDX_IMPORT_STEPS) {
      importWrap.innerHTML = DATA.TDX_IMPORT_STEPS.map(function (st) {
        return (
          '<div class="tdx-step-row">' +
            '<span class="tdx-step-badge">' + escapeHtml(st.num) + '</span>' +
            '<div>' +
              '<h4>' + escapeHtml(st.title) + '</h4>' +
              '<p>' + escapeHtml(st.desc) + '</p>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    var stepsWrap = $('#tdxStepsList');
    if (stepsWrap) {
      stepsWrap.innerHTML = DATA.TDX_STEPS.map(function (st) {
        return (
          '<div class="tdx-step-row">' +
            '<span class="tdx-step-badge">' + escapeHtml(st.num) + '</span>' +
            '<div>' +
              '<h4>' + escapeHtml(st.title) + '</h4>' +
              '<p>' + escapeHtml(st.desc) + '</p>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    var paramsBody = $('#tdxParamsBody');
    if (paramsBody) {
      paramsBody.innerHTML = DATA.TDX_PARAMS.map(function (row) {
        return (
          '<tr>' +
            '<td class="tnum" style="color:var(--link);font-weight:600;">' + escapeHtml(row.param) + '</td>' +
            '<td class="desc-cell">' + escapeHtml(row.desc) + '</td>' +
          '</tr>'
        );
      }).join('');
    }

    $$('[data-tdx-group]').forEach(function (groupEl) {
      var key = groupEl.getAttribute('data-tdx-group');
      $$('.tdx-opt-btn', groupEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          tdxState[key] = btn.getAttribute('data-tdx-val') || '';
          $$('.tdx-opt-btn', groupEl).forEach(function (b) {
            b.classList.toggle('active', b === btn);
          });
          updateTdxBuilder();
        });
      });
    });

    var copyBtn = $('#tdxCopyBtn');
    var copyTextEl = $('#tdxCopyText');
    var copyTimer = null;
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var url = buildTdxUrl();
        copyText(url, function () {
          copyBtn.classList.add('copied');
          if (copyTextEl) copyTextEl.textContent = '已复制 ✓';
          clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyBtn.classList.remove('copied');
            if (copyTextEl) copyTextEl.textContent = '一键复制网址';
          }, 2000);
        });
      });
    }

    updateTdxBuilder();
  }

  // ==================== 开源版下载与步骤 ====================
  function renderOssSection() {
    var dlGrid = $('#ossDownloadGrid');
    if (dlGrid && DATA.OSS_DOWNLOADS) {
      dlGrid.innerHTML = DATA.OSS_DOWNLOADS.map(function (item) {
        return (
          '<article class="tdx-dl-card' + (item.id === 'portable' ? ' primary' : '') + '">' +
            '<div>' +
              '<div class="tdx-dl-top">' +
                '<div>' +
                  '<h3>' + escapeHtml(item.title) + '</h3>' +
                  '<div class="tdx-dl-meta">' + escapeHtml(item.meta) + '</div>' +
                '</div>' +
                '<span class="tag ' + item.badgeCls + '">' + escapeHtml(item.badge) + '</span>' +
              '</div>' +
              '<p>' + escapeHtml(item.desc) + '</p>' +
            '</div>' +
            '<div class="tdx-dl-actions">' +
              '<a class="tdx-dl-file" href="' + escapeHtml(item.secondaryHref) + '" target="_blank" rel="noopener" style="text-decoration:underline;">' + escapeHtml(item.secondaryLabel) + ' →</a>' +
              '<a class="btn ' + (item.id === 'portable' ? 'btn-primary' : '') + ' btn-sm" href="' + escapeHtml(item.href) + '" target="_blank" rel="noopener">' +
                '<span>' + escapeHtml(item.btnLabel) + '</span>' +
              '</a>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    var stepsWrap = $('#ossStepsList');
    if (stepsWrap && DATA.OSS_STEPS) {
      stepsWrap.innerHTML = DATA.OSS_STEPS.map(function (st) {
        return (
          '<div class="tdx-step-row">' +
            '<span class="tdx-step-badge">' + escapeHtml(st.num) + '</span>' +
            '<div>' +
              '<h4>' + escapeHtml(st.title) + '</h4>' +
              '<p>' + escapeHtml(st.desc) + '</p>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }
  }

  // ==================== FAQ 折叠 ====================
  function renderFaqs() {
    var wrap = $('#faqList');
    if (!wrap) return;
    wrap.innerHTML = DATA.FAQS.map(function (item, idx) {
      return (
        '<div class="faq-item' + (idx === 0 ? ' open' : '') + '">' +
          '<button type="button" class="faq-q" aria-expanded="' + (idx === 0 ? 'true' : 'false') + '">' +
            '<span>' + escapeHtml(item.q) + '</span>' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          '</button>' +
          '<div class="faq-a">' + escapeHtml(item.a) + '</div>' +
        '</div>'
      );
    }).join('');

    $$('.faq-q', wrap).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.parentElement;
        var isOpen = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  }

  // ==================== 窗口缩放自适应重绘 ====================
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(redrawCharts, 120);
  });

  // ==================== 初始化入口 ====================
  document.addEventListener('DOMContentLoaded', function () {
    initPreferences();
    initMobileNav();
    initWorkbench();
    renderCategoryTabs();
    initRiskFilters();
    renderPlugins();
    initModal();
    renderMarketPhases();
    renderGuide();
    initTdxGuide();
    renderOssSection();
    renderFaqs();
  });
})(window);
