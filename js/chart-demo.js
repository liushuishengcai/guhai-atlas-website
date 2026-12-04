(function (root) {
  'use strict';

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function calcMA(bars, n) {
    var out = [];
    var sum = 0;
    for (var i = 0; i < bars.length; i++) {
      sum += bars[i].close;
      if (i >= n) sum -= bars[i - n].close;
      out.push(i >= n - 1 ? sum / n : null);
    }
    return out;
  }

  // 简化结构提取（仅用于官网设计稿示例画布可视化展示）
  function extractPivots(bars) {
    var pivots = [];
    var win = 4;
    for (var i = win; i < bars.length - win; i++) {
      var isHigh = true;
      var isLow = true;
      for (var k = i - win; k <= i + win; k++) {
        if (k === i) continue;
        if (bars[k].high >= bars[i].high) isHigh = false;
        if (bars[k].low <= bars[i].low) isLow = false;
      }
      if (isHigh) pivots.push({ idx: i, price: bars[i].high, type: 'H' });
      else if (isLow) pivots.push({ idx: i, price: bars[i].low, type: 'L' });
    }
    // 交替过滤，形成干净的笔折线
    var clean = [];
    for (var p = 0; p < pivots.length; p++) {
      var cur = pivots[p];
      if (!clean.length) {
        clean.push(cur);
      } else {
        var prev = clean[clean.length - 1];
        if (prev.type === cur.type) {
          if ((cur.type === 'H' && cur.price > prev.price) || (cur.type === 'L' && cur.price < prev.price)) {
            clean[clean.length - 1] = cur;
          }
        } else if (cur.idx - prev.idx >= 4) {
          clean.push(cur);
        }
      }
    }
    // 追加最后一根动态虚线端
    if (clean.length) {
      var lastP = clean[clean.length - 1];
      var lastIdx = bars.length - 1;
      if (lastIdx - lastP.idx >= 3) {
        var nextType = lastP.type === 'H' ? 'L' : 'H';
        clean.push({
          idx: lastIdx,
          price: nextType === 'H' ? bars[lastIdx].high : bars[lastIdx].low,
          type: nextType,
          open: true
        });
      }
    }
    return clean;
  }

  function createKlineDemo(canvas, hudEl, priceEl, chgEl) {
    var ctx = canvas.getContext('2d');
    var state = {
      period: '1d',
      layers: { chan: true, moer: true, cps: true },
      hoverIdx: -1,
      hoverY: -1
    };

    function getBars() {
      return root.GuhaiSite.DATA.SAMPLE_SERIES[state.period] || root.GuhaiSite.DATA.SAMPLE_SERIES['1d'];
    }

    function updateHeader(bar, prevBar) {
      if (!bar) return;
      var ref = prevBar ? prevBar.close : bar.open;
      var pct = ((bar.close - ref) / ref) * 100;
      var isUp = bar.close >= ref;
      var sign = pct >= 0 ? '+' : '';
      if (priceEl) {
        priceEl.textContent = bar.close.toFixed(2);
        priceEl.className = 'stock-price tnum ' + (isUp ? 'rise' : 'fall');
      }
      if (chgEl) {
        chgEl.textContent = sign + pct.toFixed(2) + '%';
        chgEl.style.background = isUp ? cssVar('--rise-bg') : cssVar('--fall-bg');
        chgEl.style.color = isUp ? cssVar('--rise') : cssVar('--fall');
      }
      if (hudEl) {
        hudEl.innerHTML =
          '<span>' + bar.date + '</span>' +
          '<span>开 <b>' + bar.open.toFixed(2) + '</b></span>' +
          '<span>高 <b>' + bar.high.toFixed(2) + '</b></span>' +
          '<span>低 <b>' + bar.low.toFixed(2) + '</b></span>' +
          '<span>收 <b class="' + (isUp ? 'rise' : 'fall') + '">' + bar.close.toFixed(2) + '</b></span>' +
          '<span>幅 <b class="' + (isUp ? 'rise' : 'fall') + '">' + sign + pct.toFixed(2) + '%</b></span>';
      }
    }

    function draw() {
      var rect = canvas.parentElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var W = rect.width;
      var H = rect.height;
      var padL = 12;
      var padR = 54;
      var padT = 30;
      var padB = 26;
      var volH = 44;
      var chartW = W - padL - padR;
      var chartH = H - padT - padB - volH - 8;

      var bars = getBars();
      var n = bars.length;
      var minP = Infinity;
      var maxP = -Infinity;
      var maxV = 0;
      for (var i = 0; i < n; i++) {
        if (bars[i].low < minP) minP = bars[i].low;
        if (bars[i].high > maxP) maxP = bars[i].high;
        if (bars[i].vol > maxV) maxV = bars[i].vol;
      }
      var range = maxP - minP || 1;
      minP -= range * 0.08;
      maxP += range * 0.1;

      function xOf(idx) {
        return padL + (idx + 0.5) * (chartW / n);
      }
      function yOf(price) {
        return padT + ((maxP - price) / (maxP - minP)) * chartH;
      }

      var cBg = cssVar('--chart-bg');
      var cGrid = cssVar('--chart-grid');
      var cAxis = cssVar('--chart-axis');
      var cCross = cssVar('--chart-cross');
      var cRise = cssVar('--rise');
      var cFall = cssVar('--fall');
      var cMa1 = cssVar('--ma-1');
      var cMa2 = cssVar('--ma-2');
      var cChan = cssVar('--chan-stroke');
      var cSeg = cssVar('--chan-segment');
      var cCenter = cssVar('--chan-center');
      var cCenterLine = cssVar('--chan-center-line');
      var cGold = cssVar('--gold');
      var cCalm = cssVar('--dom-create');

      // 背景
      ctx.fillStyle = cBg;
      ctx.fillRect(0, 0, W, H);

      // 网格与价格刻度
      ctx.strokeStyle = cGrid;
      ctx.lineWidth = 1;
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = cAxis;
      ctx.textAlign = 'left';
      for (var g = 0; g <= 4; g++) {
        var gy = padT + (chartH / 4) * g;
        var gp = maxP - ((maxP - minP) / 4) * g;
        ctx.beginPath();
        ctx.moveTo(padL, gy);
        ctx.lineTo(W - padR, gy);
        ctx.stroke();
        ctx.fillText(gp.toFixed(2), W - padR + 6, gy + 4);
      }

      // 时间网格
      ctx.textAlign = 'center';
      for (var t = 10; t < n; t += 16) {
        var tx = xOf(t);
        ctx.beginPath();
        ctx.moveTo(tx, padT);
        ctx.lineTo(tx, H - padB);
        ctx.stroke();
        ctx.fillText(bars[t].date.slice(5), tx, H - 8);
      }

      var pivots = extractPivots(bars);

      // 原著缠论中枢框（画在 K 线下方）
      if (state.layers.chan && pivots.length >= 4) {
        var p1 = pivots[1];
        var p2 = pivots[2];
        var p3 = pivots[3];
        var zTop = Math.min(
          Math.max(pivots[0].price, p1.price),
          Math.max(p2.price, p3.price)
        );
        var zBot = Math.max(
          Math.min(pivots[0].price, p1.price),
          Math.min(p2.price, p3.price)
        );
        if (zTop <= zBot) {
          var mid = (p1.price + p2.price) / 2;
          zTop = mid * 1.03;
          zBot = mid * 0.97;
        }
        var zx1 = xOf(p1.idx);
        var zx2 = xOf(Math.min(n - 4, p3.idx + 8));
        var zy1 = yOf(zTop);
        var zy2 = yOf(zBot);
        ctx.fillStyle = cCenter;
        ctx.fillRect(zx1, zy1, zx2 - zx1, zy2 - zy1);
        ctx.strokeStyle = cCenterLine;
        ctx.lineWidth = 1;
        ctx.strokeRect(zx1, zy1, zx2 - zx1, zy2 - zy1);
        ctx.fillStyle = cCenterLine;
        ctx.textAlign = 'left';
        ctx.fillText('笔中枢', zx1 + 5, zy1 + 12);
      }

      // K 线柱 + 成交量柱
      var stepW = chartW / n;
      var barW = Math.max(2.5, Math.min(8, stepW * 0.64));
      var volBaseY = H - padB;
      for (var j = 0; j < n; j++) {
        var b = bars[j];
        var cx = xOf(j);
        var up = b.close >= b.open;
        var col = up ? cRise : cFall;
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 1;

        // 影线
        ctx.beginPath();
        ctx.moveTo(cx, yOf(b.high));
        ctx.lineTo(cx, yOf(b.low));
        ctx.stroke();

        // 实体
        var yo = yOf(b.open);
        var yc = yOf(b.close);
        var bodyTop = Math.min(yo, yc);
        var bodyH = Math.max(1.5, Math.abs(yc - yo));
        ctx.fillRect(cx - barW / 2, bodyTop, barW, bodyH);

        // 成交量
        var vh = (b.vol / maxV) * volH;
        ctx.globalAlpha = 0.42;
        ctx.fillRect(cx - barW / 2, volBaseY - vh, barW, vh);
        ctx.globalAlpha = 1;
      }

      // MA5 / MA20 常规均线
      var ma5 = calcMA(bars, 5);
      var ma20 = calcMA(bars, 20);
      function drawLine(arr, color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        var started = false;
        for (var k = 0; k < arr.length; k++) {
          if (arr[k] == null) continue;
          var px = xOf(k);
          var py = yOf(arr[k]);
          if (!started) { ctx.moveTo(px, py); started = true; }
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      drawLine(ma5, cMa1);
      drawLine(ma20, cMa2);

      // 原著缠论笔与线段
      if (state.layers.chan && pivots.length >= 2) {
        ctx.lineWidth = 1.7;
        for (var s = 0; s < pivots.length - 1; s++) {
          var a = pivots[s];
          var z = pivots[s + 1];
          ctx.strokeStyle = s % 2 === 0 ? cChan : cSeg;
          ctx.setLineDash(z.open ? [4, 4] : []);
          ctx.beginPath();
          ctx.moveTo(xOf(a.idx), yOf(a.price));
          ctx.lineTo(xOf(z.idx), yOf(z.price));
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      // 摩尔缠论买卖点标注
      if (state.layers.moer && pivots.length >= 3) {
        for (var m = 0; m < pivots.length; m++) {
          var pv = pivots[m];
          if (pv.open) continue;
          var mx = xOf(pv.idx);
          var my = yOf(pv.price);
          if (pv.type === 'L') {
            var label = m <= 2 ? '进一' : '进三';
            drawBadge(ctx, mx, my + 16, label, cRise, '#ffffff');
          } else if (m === pivots.length - 2) {
            drawBadge(ctx, mx, my - 16, '主卖', cCalm, '#050608');
          }
        }
      }

      // 龙头主力操盘术（CPS 启动 + 本周候选）
      if (state.layers.cps) {
        var launchIdx = Math.min(n - 14, 49);
        var lx = xOf(launchIdx);
        var ly = yOf(bars[launchIdx].low) + 20;
        drawBadge(ctx, lx, ly, '龙头启动', cGold, '#050608');

        // 最后一根：本周候选 ?
        var lastB = bars[n - 1];
        var qx = xOf(n - 1) - 10;
        var qy = yOf(lastB.high) - 16;
        ctx.globalAlpha = 0.85;
        drawBadge(ctx, qx, qy, '候选?', cGold, '#050608', true);
        ctx.globalAlpha = 1;
      }

      // 自由十字光标（复刻 v0.36 自由移动十字光标：横线跟鼠标、竖线对齐 K 线）
      var activeIdx = state.hoverIdx >= 0 ? state.hoverIdx : n - 1;
      updateHeader(bars[activeIdx], bars[activeIdx - 1]);

      if (state.hoverIdx >= 0 && state.hoverIdx < n) {
        var hx = xOf(state.hoverIdx);
        var hy = Math.max(padT, Math.min(padT + chartH, state.hoverY));
        ctx.strokeStyle = cCross;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(hx, padT);
        ctx.lineTo(hx, H - padB);
        ctx.moveTo(padL, hy);
        ctx.lineTo(W - padR, hy);
        ctx.stroke();
        ctx.setLineDash([]);

        // 价格轴标签
        var hoverPrice = maxP - ((hy - padT) / chartH) * (maxP - minP);
        ctx.fillStyle = cssVar('--brand');
        ctx.fillRect(W - padR + 2, hy - 9, padR - 4, 18);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText(hoverPrice.toFixed(2), W - padR + 6, hy + 4);
      }
    }

    function drawBadge(context, x, y, text, bg, fg, dashed) {
      context.font = 'bold 10px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      var tw = context.measureText(text).width + 10;
      var th = 16;
      var rx = Math.max(14, Math.min(canvas.clientWidth - 62 - tw, x - tw / 2));
      var ry = Math.max(32, Math.min(canvas.clientHeight - 72, y - th / 2));
      context.fillStyle = bg;
      context.beginPath();
      context.rect(rx, ry, tw, th);
      context.fill();
      if (dashed) {
        context.strokeStyle = fg;
        context.setLineDash([2, 2]);
        context.strokeRect(rx, ry, tw, th);
        context.setLineDash([]);
      }
      context.fillStyle = fg;
      context.textAlign = 'center';
      context.fillText(text, rx + tw / 2, ry + 11.5);
    }

    function onMove(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      var x = clientX - rect.left;
      var y = clientY - rect.top;
      var padL = 12;
      var padR = 54;
      var chartW = rect.width - padL - padR;
      var bars = getBars();
      var idx = Math.floor(((x - padL) / chartW) * bars.length);
      if (idx >= 0 && idx < bars.length) {
        state.hoverIdx = idx;
        state.hoverY = y;
        draw();
      }
    }

    canvas.addEventListener('mousemove', function (e) {
      onMove(e.clientX, e.clientY);
    });
    canvas.addEventListener('mouseleave', function () {
      state.hoverIdx = -1;
      state.hoverY = -1;
      draw();
    });
    canvas.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    return {
      setPeriod: function (p) {
        state.period = p;
        state.hoverIdx = -1;
        draw();
      },
      toggleLayer: function (name) {
        state.layers[name] = !state.layers[name];
        draw();
        return state.layers[name];
      },
      redraw: draw
    };
  }

  // 策略战绩收益曲线（回测段 + 实盘段分界线，复刻 10.9 需求）
  function drawEquityCurve(canvas) {
    if (!canvas) return;
    var rect = canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var W = rect.width;
    var H = rect.height;
    var padL = 44;
    var padR = 16;
    var padT = 22;
    var padB = 24;
    var cw = W - padL - padR;
    var ch = H - padT - padB;

    var pts = 96;
    var liveSplit = 72; // 72 之后为上架实盘账本段
    var strat = [];
    var hs300 = [];
    var v1 = 1.0;
    var v2 = 1.0;
    var seed = 9913;
    function r() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    for (var i = 0; i < pts; i++) {
      var regime = (i > 18 && i < 30) || (i > 50 && i < 60) ? -0.008 : 0.016;
      v1 *= 1 + regime + (r() - 0.44) * 0.032;
      v2 *= 1 + (regime * 0.65) + (r() - 0.5) * 0.026;
      strat.push(v1);
      hs300.push(v2);
    }

    var minV = Math.min.apply(null, strat.concat(hs300)) * 0.96;
    var maxV = Math.max.apply(null, strat.concat(hs300)) * 1.04;

    function xOf(idx) { return padL + (idx / (pts - 1)) * cw; }
    function yOf(val) { return padT + ((maxV - val) / (maxV - minV)) * ch; }

    ctx.fillStyle = cssVar('--chart-bg');
    ctx.fillRect(0, 0, W, H);

    // 实盘段浅底高亮
    var splitX = xOf(liveSplit);
    ctx.fillStyle = cssVar('--tint-calm-bg');
    ctx.fillRect(splitX, padT, W - padR - splitX, ch);

    // 网格
    ctx.strokeStyle = cssVar('--chart-grid');
    ctx.lineWidth = 1;
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillStyle = cssVar('--chart-axis');
    ctx.textAlign = 'right';
    for (var g = 0; g <= 3; g++) {
      var gy = padT + (ch / 3) * g;
      var gv = maxV - ((maxV - minV) / 3) * g;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(W - padR, gy);
      ctx.stroke();
      ctx.fillText(((gv - 1) * 100).toFixed(0) + '%', padL - 6, gy + 4);
    }

    // 基准曲线（沪深300）
    ctx.strokeStyle = cssVar('--text-3');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (var b = 0; b < pts; b++) {
      if (b === 0) ctx.moveTo(xOf(b), yOf(hs300[b]));
      else ctx.lineTo(xOf(b), yOf(hs300[b]));
    }
    ctx.stroke();

    // 策略曲线（回测段 + 实盘段）
    ctx.strokeStyle = cssVar('--brand');
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var s = 0; s < pts; s++) {
      if (s === 0) ctx.moveTo(xOf(s), yOf(strat[s]));
      else ctx.lineTo(xOf(s), yOf(strat[s]));
    }
    ctx.stroke();

    // 分界虚线
    ctx.strokeStyle = cssVar('--dom-create');
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(splitX, padT);
    ctx.lineTo(splitX, padT + ch);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = cssVar('--dom-create');
    ctx.textAlign = 'left';
    ctx.fillText('实盘账本段（14:30）', splitX + 6, padT + 13);

    ctx.fillStyle = cssVar('--text-3');
    ctx.fillText('标准回测段（2005 起）', padL + 6, padT + 13);
  }

  root.GuhaiSite = root.GuhaiSite || {};
  root.GuhaiSite.ChartDemo = {
    createKlineDemo: createKlineDemo,
    drawEquityCurve: drawEquityCurve
  };
})(window);
