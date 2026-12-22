// Справочник материалов: первые 4 — из презентации проекта, далее — дополнительные материалы прокладок.
// Значение alpha дано в единицах ×10⁻⁶ / °C.
const MATERIALS = [
  {
    id: 'aluminum',
    name: 'Алюминий',
    alpha: 23,
    alphaRange: '23–25',
    group: 'Из презентации',
    maxTemp: 250,
    color: '#2563eb',
    comment: 'Один из самых распространённых конструкционных материалов с высоким расширением (в расчёте принято 23 × 10⁻⁶ / °C, как в примере презентации).'
  },
  {
    id: 'invar',
    name: 'Инвар (сплав железо–никель)',
    alpha: 1.6,
    alphaRange: '1,6',
    group: 'Из презентации',
    maxTemp: 300,
    color: '#0f766e',
    comment: 'Специальный сплав с очень низким расширением, используется в точных приборах.'
  },
  {
    id: 'quartz',
    name: 'Кварцевое стекло',
    alpha: 0.5,
    alphaRange: '0,5',
    group: 'Из презентации',
    maxTemp: 900,
    color: '#7c3aed',
    comment: 'Очень термостойкий материал, расширение крайне слабое.'
  },
  {
    id: 'nylon',
    name: 'Полимеры (нейлон)',
    alpha: 85,
    alphaRange: '70–100',
    group: 'Из презентации',
    maxTemp: 120,
    color: '#ea580c',
    comment: 'Органические материалы расширяются значительно сильнее металлов (принято среднее значение 85 × 10⁻⁶ / °C).'
  },
  {
    id: 'ptfe',
    name: 'Фторопласт (PTFE)',
    alpha: 110,
    alphaRange: '100–120',
    group: 'Для прокладок',
    maxTemp: 260,
    color: '#dc2626',
    comment: 'Химически стойкий полимер для промышленных прокладок; обладает очень высоким расширением.'
  },
  {
    id: 'graphite',
    name: 'Терморасширенный графит',
    alpha: 27,
    alphaRange: '25–30',
    group: 'Для прокладок',
    maxTemp: 450,
    color: '#334155',
    comment: 'Термостойкий уплотнительный материал для высоких температур (оценка вдоль толщины слоя).'
  }
];

const el = {
  select: document.getElementById('material-select'),
  materialComment: document.getElementById('material-comment'),
  thicknessInput: document.getElementById('thickness-input'),
  thicknessRange: document.getElementById('thickness-range'),
  tStartInput: document.getElementById('t-start-input'),
  tStartRange: document.getElementById('t-start-range'),
  tEndInput: document.getElementById('t-end-input'),
  tEndRange: document.getElementById('t-end-range'),
  formulaSub: document.getElementById('formula-substitution'),
  outAlpha: document.getElementById('out-alpha'),
  outDt: document.getElementById('out-dt'),
  outTRange: document.getElementById('out-t-range'),
  outDh: document.getElementById('out-dh'),
  outPercent: document.getElementById('out-percent'),
  outHFinal: document.getElementById('out-h-final'),
  outHInit: document.getElementById('out-h-init'),
  recCard: document.getElementById('recommendation-card'),
  recTitle: document.getElementById('rec-title'),
  recText: document.getElementById('rec-text'),
  recAdvice: document.getElementById('rec-advice'),
  tableBody: document.getElementById('materials-table-body'),
  chart: document.getElementById('comparison-chart'),
  chartSubtitle: document.getElementById('chart-subtitle'),
  chartLegend: document.getElementById('chart-legend'),
  // SVG
  gasketOrigin: document.getElementById('gasket-origin'),
  gasketBody: document.getElementById('gasket-body'),
  rightFlange: document.getElementById('right-flange'),
  boltNutTop: document.getElementById('bolt-nut-top'),
  boltNutBottom: document.getElementById('bolt-nut-bottom'),
  deltaIndicator: document.getElementById('delta-indicator'),
  deltaLine: document.getElementById('delta-line'),
  deltaArrow: document.getElementById('delta-arrow'),
  gasketLabel: document.getElementById('gasket-label'),
  originCaption: document.getElementById('origin-caption'),
  deltaCaption: document.getElementById('delta-caption'),
  deltaCaptionBg: document.getElementById('delta-caption-bg'),
  tempBadgeSvg: document.getElementById('temp-badge-svg'),
  scaleNote: document.getElementById('scale-note'),
  stop1: document.getElementById('gasket-stop-1'),
  stop2: document.getElementById('gasket-stop-2'),
  stop3: document.getElementById('gasket-stop-3')
};

function fmt(num, digits = 2) {
  return num.toLocaleString('ru-RU', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}

function fmtSmart(num) {
  const abs = Math.abs(num);
  if (abs === 0) return '0';
  if (abs < 0.001) return num.toLocaleString('ru-RU', { minimumFractionDigits: 5, maximumFractionDigits: 5 });
  if (abs < 0.1) return num.toLocaleString('ru-RU', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  if (abs < 10) return num.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return num.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function signed(value, text) {
  if (value > 0) return '+' + text;
  return text;
}

function populateSelectAndTable() {
  const presentationGroup = document.createElement('optgroup');
  presentationGroup.label = 'Материалы из презентации';
  const gasketGroup = document.createElement('optgroup');
  gasketGroup.label = 'Дополнительные прокладочные материалы';

  MATERIALS.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = `${m.name} (α = ${m.alphaRange} × 10⁻⁶ / °C)`;
    if (m.group === 'Из презентации') {
      presentationGroup.appendChild(opt);
    } else {
      gasketGroup.appendChild(opt);
    }
  });

  el.select.appendChild(presentationGroup);
  el.select.appendChild(gasketGroup);

  // Таблица справочника
  el.tableBody.innerHTML = MATERIALS.map((m) => `
    <tr data-mat-id="${m.id}">
      <td><strong>${m.name}</strong></td>
      <td>${m.alphaRange}</td>
      <td>${m.group}</td>
      <td>${m.comment}</td>
    </tr>
  `).join('');

  // Легенда графика
  el.chartLegend.innerHTML = MATERIALS.map((m) => `
    <span class="legend-item">
      <span class="legend-swatch" style="background:${m.color}"></span>
      ${m.name}
    </span>
  `).join('');
}

function getTempColors(tEnd) {
  if (tEnd <= 0) return ['#1d4ed8', '#3b82f6', '#2563eb'];
  if (tEnd <= 40) return ['#0284c7', '#38bdf8', '#0369a1'];
  if (tEnd <= 100) return ['#d97706', '#fbbf24', '#b45309'];
  if (tEnd <= 200) return ['#ea580c', '#fb923c', '#c2410c'];
  return ['#b91c1c', '#ef4444', '#991b1b'];
}

function getRecommendation(material, dh, dt, tEnd) {
  const absDh = Math.abs(dh);
  const action = dt < 0 ? 'сжатие' : 'расширение';
  let level = 'safe';
  let title = '';
  let text = '';
  let advice = '';

  if (absDh < 0.01) {
    level = 'safe';
    title = 'Расширением можно пренебречь';
    text = `Изменение размера составляет ${fmtSmart(absDh)} мм — это менее 0,01 мм.`;
    advice = 'Допустимый режим работы: специальные зазоры и компенсаторы не требуются.';
  } else if (absDh < 0.1) {
    level = 'minor';
    title = 'Небольшое ' + action;
    text = `Изменение размера составляет ${fmtSmart(absDh)} мм (в диапазоне от 0,01 до 0,1 мм).`;
    advice = 'Режим допустим для большинства соединений; при высокой точности сборки учтите тепловой зазор.';
  } else if (absDh <= 1) {
    level = 'major';
    title = 'Значительное ' + action;
    text = `Изменение размера составляет ${fmtSmart(absDh)} мм (в диапазоне от 0,1 до 1 мм).`;
    advice = 'Рекомендуется проверить жёсткость затяжки болтов и рассчитать возможный тепловой зазор.';
  } else {
    level = 'critical';
    title = 'Критическое ' + action;
    text = `Изменение размера составляет ${fmtSmart(absDh)} мм — это превышает 1 мм.`;
    advice = 'Требуется предусмотреть компенсаторы, зазоры или выбрать материал с меньшим КЛТР (например, инвар или кварцевое стекло).';
  }

  // Предупреждение о превышении типичной рабочей температуры материала
  if (tEnd > material.maxTemp) {
    level = 'critical';
    advice += ` Внимание: температура ${fmt(tEnd, 0)} °C выше ориентировочного предела для материала «${material.name}» (~${material.maxTemp} °C).`;
  }

  return { level, title, text, advice };
}

function updateSVG(material, h, tEnd, dt, dh) {
  const baseX = 125;
  const baseWidth = 240;
  // Наглядное смещение в пикселях (ограничено рамками схемы)
  const rel = h > 0 ? dh / h : 0;
  let pxShift = rel * 18000; // усиливаем для наглядности маленьких деформаций
  if (Math.abs(dh) > 0 && Math.abs(pxShift) < 6) {
    pxShift = dh > 0 ? 6 : -6;
  }
  pxShift = Math.max(-75, Math.min(110, pxShift));

  const newWidth = Math.max(80, baseWidth + pxShift);
  const newRightX = baseX + newWidth;

  el.gasketOrigin.setAttribute('width', baseWidth);
  el.gasketBody.setAttribute('width', newWidth);
  el.rightFlange.setAttribute('x', newRightX);
  el.boltNutTop.setAttribute('x', newRightX + 63);
  el.boltNutBottom.setAttribute('x', newRightX + 63);

  // Цвета по температуре
  const [c1, c2, c3] = getTempColors(tEnd);
  el.stop1.setAttribute('stop-color', c1);
  el.stop2.setAttribute('stop-color', c2);
  el.stop3.setAttribute('stop-color', c3);

  // Подписи
  el.gasketLabel.textContent = material.name.split(' ')[0];
  el.gasketLabel.setAttribute('x', baseX + newWidth / 2);
  el.originCaption.textContent = `Исходный размер: ${h.toLocaleString('ru-RU')} мм (пунктир)`;
  el.tempBadgeSvg.textContent = `t = ${tEnd.toLocaleString('ru-RU')} °C (Δt = ${signed(dt, dt.toLocaleString('ru-RU'))} °C)`;

  const dhText = `${signed(dh, fmtSmart(dh))} мм`;
  el.deltaCaption.textContent = dhText;

  if (Math.abs(dh) < 0.0001) {
    el.deltaIndicator.style.display = 'none';
    el.deltaCaptionBg.style.display = 'none';
    el.deltaCaption.setAttribute('x', baseX + baseWidth);
    el.deltaCaption.setAttribute('fill', '#475569');
  } else {
    el.deltaIndicator.style.display = 'block';
    el.deltaCaptionBg.style.display = 'block';
    const x1 = baseX + baseWidth;
    const x2 = newRightX;
    const arrowDir = x2 > x1 ? 1 : -1;
    el.deltaLine.setAttribute('x1', x1);
    el.deltaLine.setAttribute('x2', x2 - arrowDir * 4);
    el.deltaArrow.setAttribute(
      'points',
      `${x2},110 ${x2 - arrowDir * 9},104 ${x2 - arrowDir * 9},116`
    );
    const color = dh > 0 ? '#b91c1c' : '#1d4ed8';
    const bgStroke = dh > 0 ? '#fca5a5' : '#93c5fd';
    const midX = (x1 + x2) / 2;
    el.deltaLine.setAttribute('stroke', color);
    el.deltaArrow.setAttribute('fill', color);
    el.deltaCaption.setAttribute('fill', color);
    el.deltaCaption.setAttribute('x', midX);
    el.deltaCaptionBg.setAttribute('x', midX - 42);
    el.deltaCaptionBg.setAttribute('width', 84);
    el.deltaCaptionBg.setAttribute('stroke', bgStroke);
  }

  el.scaleNote.textContent = Math.abs(pxShift) >= 110
    ? 'Деформация ограничена рамкой схемы (см. точное число ниже)'
    : 'Деформация на схеме усилена для наглядности';
}

function drawChart(selectedMat, h, tStart, tEnd) {
  const canvas = el.chart;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  const pad = { top: 24, right: 32, bottom: 44, left: 72 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const tMin = Math.min(-20, tStart, tEnd);
  const tMax = Math.max(250, tEnd + 30);

  // Находим диапазон Δh по всем материалам
  let yMin = 0;
  let yMax = 0;
  MATERIALS.forEach((m) => {
    const a = m.alpha * 1e-6;
    const v1 = a * h * (tMin - tStart);
    const v2 = a * h * (tMax - tStart);
    yMin = Math.min(yMin, v1, v2);
    yMax = Math.max(yMax, v1, v2);
  });
  if (yMax - yMin < 0.01) {
    yMax += 0.01;
  }
  const yPad = (yMax - yMin) * 0.1;
  yMax += yPad;
  yMin -= yPad * 0.5;

  const mapX = (t) => pad.left + ((t - tMin) / (tMax - tMin)) * plotW;
  const mapY = (y) => pad.top + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

  // Сетка
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillStyle = '#475569';

  const yTicks = 5;
  for (let i = 0; i <= yTicks; i++) {
    const val = yMin + (i / yTicks) * (yMax - yMin);
    const py = mapY(val);
    ctx.beginPath();
    ctx.moveTo(pad.left, py);
    ctx.lineTo(W - pad.right, py);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(`${fmtSmart(val)}`, pad.left - 8, py + 4);
  }

  const xTicks = 6;
  for (let i = 0; i <= xTicks; i++) {
    const t = tMin + (i / xTicks) * (tMax - tMin);
    const px = mapX(t);
    ctx.beginPath();
    ctx.moveTo(px, pad.top);
    ctx.lineTo(px, H - pad.bottom);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(t)}°`, px, H - pad.bottom + 18);
  }

  // Нулевая ось Δh = 0
  if (yMin < 0 && yMax > 0) {
    const py0 = mapY(0);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, py0);
    ctx.lineTo(W - pad.right, py0);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Подписи осей
  ctx.fillStyle = '#334155';
  ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Конечная температура, °C', pad.left + plotW / 2, H - 8);
  ctx.save();
  ctx.translate(16, pad.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('Изменение Δh, мм', 0, 0);
  ctx.restore();

  // Линии материалов
  MATERIALS.forEach((m) => {
    const isSelected = m.id === selectedMat.id;
    const a = m.alpha * 1e-6;
    ctx.strokeStyle = m.color;
    ctx.lineWidth = isSelected ? 3.5 : 1.5;
    ctx.globalAlpha = isSelected ? 1 : 0.45;
    ctx.beginPath();
    ctx.moveTo(mapX(tMin), mapY(a * h * (tMin - tStart)));
    ctx.lineTo(mapX(tMax), mapY(a * h * (tMax - tStart)));
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Текущая точка
  const curDh = selectedMat.alpha * 1e-6 * h * (tEnd - tStart);
  const cx = mapX(tEnd);
  const cy = mapY(curDh);
  ctx.fillStyle = selectedMat.color;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Подпись точки
  const label = `${fmtSmart(curDh)} мм`;
  ctx.font = 'bold 12px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = cx > W - 130 ? 'right' : 'left';
  ctx.fillText(label, cx + (cx > W - 130 ? -10 : 10), Math.max(pad.top + 14, cy - 10));

  el.chartSubtitle.textContent = `Для толщины h = ${h.toLocaleString('ru-RU')} мм и tнач = ${tStart.toLocaleString('ru-RU')} °C`;
}

function calculateAndRender() {
  const material = MATERIALS.find((m) => m.id === el.select.value) || MATERIALS[0];
  const h = Math.max(0.1, parseFloat(el.thicknessInput.value) || 0);
  const tStart = parseFloat(el.tStartInput.value) || 0;
  const tEnd = parseFloat(el.tEndInput.value) || 0;

  const dt = tEnd - tStart;
  const alphaReal = material.alpha * 1e-6;
  const dh = alphaReal * h * dt;
  const hFinal = h + dh;
  const percent = h > 0 ? (dh / h) * 100 : 0;

  // Вывод текста
  el.materialComment.textContent = material.comment;
  el.outAlpha.textContent = `${material.alpha.toLocaleString('ru-RU')} × 10⁻⁶`;
  el.outDt.textContent = `${signed(dt, dt.toLocaleString('ru-RU'))} °C`;
  el.outTRange.textContent = `от ${tStart.toLocaleString('ru-RU')} до ${tEnd.toLocaleString('ru-RU')} °C`;
  el.outDh.textContent = `${signed(dh, fmtSmart(dh))} мм`;
  el.outPercent.textContent = `относительно: ${signed(percent, fmt(percent, 3))} %`;
  el.outHFinal.textContent = `${fmtSmart(hFinal)} мм`;
  el.outHInit.textContent = `начальный: ${h.toLocaleString('ru-RU')} мм`;

  el.formulaSub.innerHTML =
    `Δ<em>h</em> = ${material.alpha.toLocaleString('ru-RU')}×10⁻⁶ · ${h.toLocaleString('ru-RU')} · (${dt.toLocaleString('ru-RU')}) = <strong>${signed(dh, fmtSmart(dh))} мм</strong>`;

  // Рекомендация
  const rec = getRecommendation(material, dh, dt, tEnd);
  el.recCard.className = `card recommendation-card level-${rec.level}`;
  el.recTitle.textContent = rec.title;
  el.recText.textContent = rec.text;
  el.recAdvice.textContent = rec.advice;

  // Подсветка строки в таблице
  document.querySelectorAll('#materials-table-body tr').forEach((tr) => {
    tr.classList.toggle('active-row', tr.dataset.matId === material.id);
  });

  // Визуализация и график
  updateSVG(material, h, tEnd, dt, dh);
  drawChart(material, h, tStart, tEnd);
}

function setPreset(btnId, materialId, h, tStart, tEnd) {
  document.querySelectorAll('.btn-chip').forEach((b) => b.classList.remove('active'));
  const activeBtn = document.getElementById(btnId);
  if (activeBtn) activeBtn.classList.add('active');

  el.select.value = materialId;
  el.thicknessInput.value = h;
  el.thicknessRange.value = Math.min(2000, Math.max(1, h));
  el.tStartInput.value = tStart;
  el.tStartRange.value = Math.min(150, Math.max(-50, tStart));
  el.tEndInput.value = tEnd;
  el.tEndRange.value = Math.min(400, Math.max(-50, tEnd));
  calculateAndRender();
}

function clearPresetActive() {
  document.querySelectorAll('.btn-chip').forEach((b) => b.classList.remove('active'));
}

function bindEvents() {
  const syncPair = (numEl, rangeEl) => {
    numEl.addEventListener('input', () => {
      rangeEl.value = numEl.value;
      clearPresetActive();
      calculateAndRender();
    });
    rangeEl.addEventListener('input', () => {
      numEl.value = rangeEl.value;
      clearPresetActive();
      calculateAndRender();
    });
  };

  syncPair(el.thicknessInput, el.thicknessRange);
  syncPair(el.tStartInput, el.tStartRange);
  syncPair(el.tEndInput, el.tEndRange);

  el.select.addEventListener('change', () => {
    clearPresetActive();
    calculateAndRender();
  });

  document.getElementById('preset-slide').addEventListener('click', () =>
    setPreset('preset-slide', 'aluminum', 1000, 20, 150)
  );
  document.getElementById('preset-gasket-nylon').addEventListener('click', () =>
    setPreset('preset-gasket-nylon', 'nylon', 5, 20, 120)
  );
  document.getElementById('preset-invar').addEventListener('click', () =>
    setPreset('preset-invar', 'invar', 1000, 20, 150)
  );
  document.getElementById('preset-ptfe').addEventListener('click', () =>
    setPreset('preset-ptfe', 'ptfe', 5, 20, 200)
  );
}

populateSelectAndTable();
bindEvents();
// Запуск с примера из презентации: алюминий, 1000 мм, 20 °C -> 150 °C (Δh = 2,99 мм)
setPreset('preset-slide', 'aluminum', 1000, 20, 150);
