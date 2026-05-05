/**
 * app.js
 * ─────────────────────────────────────────────────────────
 * UI controller for the Inversion Count web app.
 *
 * Responsibilities:
 *   - Tab navigation
 *   - Parse user input
 *   - Run both algorithms with timing
 *   - Render bar chart with inversion highlights
 *   - Render result cards and inversion pair chips
 *   - Populate test cases tab
 * ─────────────────────────────────────────────────────────
 */

// ─────────────────────────────────────────────────────────
//  TEST CASES DATA
// ─────────────────────────────────────────────────────────
const TEST_CASES = [
  {
    name: 'Classic Example',
    arr: [2, 4, 1, 3, 5],
    expected: 3,
    note: 'Pairs: (4,1), (4,3), (2,1)'
  },
  {
    name: 'Reverse Sorted — Max Inversions',
    arr: [5, 4, 3, 2, 1],
    expected: 10,
    note: 'n(n−1)/2 = 10 inversions'
  },
  {
    name: 'Already Sorted — No Inversions',
    arr: [1, 2, 3, 4, 5],
    expected: 0,
    note: 'Perfectly ordered array'
  },
  {
    name: 'All Elements Equal',
    arr: [3, 3, 3, 3],
    expected: 0,
    note: 'Equal elements are NOT inversions'
  },
  {
    name: 'Two Elements — Inverted',
    arr: [9, 1],
    expected: 1,
    note: 'Single pair inversion'
  },
  {
    name: 'Two Elements — Not Inverted',
    arr: [1, 9],
    expected: 0,
    note: 'Sorted pair'
  },
  {
    name: 'Single Element',
    arr: [42],
    expected: 0,
    note: 'No pairs possible'
  },
  {
    name: 'Nearly Sorted',
    arr: [1, 2, 5, 3, 4],
    expected: 2,
    note: 'Only 5 is out of place'
  },
  {
    name: 'Random 10-element',
    arr: [6, 3, 5, 2, 7, 1, 4, 8, 0, 9],
    expected: 21,
    note: 'Mixed inversions throughout'
  },
  {
    name: 'Large Sequence',
    arr: [8, 7, 6, 5, 4, 3, 2, 1, 9, 10],
    expected: 28,
    note: 'Mostly reversed prefix'
  },
];

// ─────────────────────────────────────────────────────────
//  DOM REFS
// ─────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const arrayInput  = $('arrayInput');
const runBtn      = $('runBtn');
const randomBtn   = $('randomBtn');
const clearBtn    = $('clearBtn');
const barChart    = $('barChart');
const resultsGrid = $('resultsGrid');
const pairsPanel  = $('pairsPanel');
const pairsGrid   = $('pairsGrid');
const pairsCount  = $('pairsCount');
const mergeCount  = $('mergeCount');
const bruteCount  = $('bruteCount');
const mergeTime   = $('mergeTime');
const bruteTime   = $('bruteTime');
const verdictIcon = $('verdictIcon');
const verdictText = $('verdictText');
const speedupText = $('speedupText');
const tcGrid      = $('tcGrid');

// ─────────────────────────────────────────────────────────
//  TAB NAVIGATION
// ─────────────────────────────────────────────────────────
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    $('tab-' + tab.dataset.tab).classList.add('active');
  });
});

// ─────────────────────────────────────────────────────────
//  PRESET BUTTONS
// ─────────────────────────────────────────────────────────
document.querySelectorAll('.preset').forEach(btn => {
  btn.addEventListener('click', () => {
    arrayInput.value = btn.dataset.val;
    run();
  });
});

// ─────────────────────────────────────────────────────────
//  MAIN CONTROLS
// ─────────────────────────────────────────────────────────
runBtn.addEventListener('click', run);
arrayInput.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });

randomBtn.addEventListener('click', () => {
  const n   = Math.floor(Math.random() * 8) + 5;   // 5–12 elements
  const max = 20;
  const arr = Array.from({ length: n }, () => Math.floor(Math.random() * max) + 1);
  arrayInput.value = arr.join(' ');
  run();
});

clearBtn.addEventListener('click', () => {
  arrayInput.value = '';
  barChart.innerHTML = '<div class="empty-state">Enter an array above and press RUN</div>';
  resultsGrid.style.display = 'none';
  pairsPanel.style.display  = 'none';
});

// ─────────────────────────────────────────────────────────
//  RUN — parse → compute → render
// ─────────────────────────────────────────────────────────
function run() {
  const arr = parseInput(arrayInput.value);
  if (!arr) return;

  // ── Run algorithms ──────────────────────────────────
  const { result: msResult, elapsed: msTime } =
    timedRun(MergeSort.countInversions,    arr);
  const { result: bfResult, elapsed: bfTime } =
    timedRun(BruteForce.countInversions,   arr);

  // ── Render bar chart ────────────────────────────────
  renderBarChart(arr, bfResult.pairs);

  // ── Render result cards ─────────────────────────────
  renderResults(msResult.count, bfResult.count, msTime, bfTime);

  // ── Render inversion pairs ──────────────────────────
  renderPairs(bfResult.pairs, bfResult.count);
}

// ─────────────────────────────────────────────────────────
//  PARSE INPUT
// ─────────────────────────────────────────────────────────
function parseInput(raw) {
  const tokens = raw.trim().split(/[\s,]+/).filter(Boolean);
  if (tokens.length === 0) return null;

  const arr = tokens.map(Number);
  if (arr.some(isNaN)) {
    arrayInput.style.borderColor = 'var(--red)';
    setTimeout(() => arrayInput.style.borderColor = '', 1500);
    return null;
  }
  arrayInput.style.borderColor = '';
  return arr;
}

// ─────────────────────────────────────────────────────────
//  RENDER BAR CHART
// ─────────────────────────────────────────────────────────
function renderBarChart(arr, pairs) {
  barChart.innerHTML = '';

  if (arr.length === 0) {
    barChart.innerHTML = '<div class="empty-state">Empty array</div>';
    return;
  }

  // Figure out which indices are part of any inversion
  const iSet = new Set(pairs.map(p => p[0]));
  const jSet = new Set(pairs.map(p => p[1]));

  const maxVal = Math.max(...arr, 1);
  const CHART_H = 140;  // px

  arr.forEach((val, idx) => {
    const heightPct = Math.max(val / maxVal, 0.05);
    const heightPx  = Math.round(heightPct * CHART_H);

    const wrap = document.createElement('div');
    wrap.className = 'bar-wrap';

    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = heightPx + 'px';

    if (iSet.has(idx)) bar.classList.add('highlight-i');
    else if (jSet.has(idx)) bar.classList.add('highlight-j');

    const valLabel = document.createElement('div');
    valLabel.className = 'bar-val';
    valLabel.textContent = val;

    const idxLabel = document.createElement('div');
    idxLabel.className = 'bar-label';
    idxLabel.textContent = idx;

    bar.appendChild(valLabel);
    wrap.appendChild(bar);
    wrap.appendChild(idxLabel);
    barChart.appendChild(wrap);

    // Stagger animation
    wrap.style.animationDelay = (idx * 30) + 'ms';
    wrap.style.animation = 'fadeUp 0.3s ease both';
  });
}

// ─────────────────────────────────────────────────────────
//  RENDER RESULT CARDS
// ─────────────────────────────────────────────────────────
function renderResults(msCount, bfCount, msMs, bfMs) {
  // Counts
  mergeCount.textContent = msCount.toLocaleString();
  bruteCount.textContent = bfCount.toLocaleString();

  // Times
  mergeTime.textContent = '⏱ ' + formatTime(msMs);
  bruteTime.textContent = '⏱ ' + formatTime(bfMs);

  // Verdict
  const match = msCount === bfCount;
  verdictIcon.textContent = match ? '✓' : '✗';
  verdictText.textContent = match ? 'MATCH' : 'MISMATCH';
  verdictText.className   = 'verdict-text ' + (match ? 'verdict-match' : 'verdict-mismatch');

  // Speedup
  if (bfMs > 0 && msMs > 0) {
    const ratio = bfMs / msMs;
    speedupText.textContent = ratio > 1.5
      ? `Merge Sort was ${ratio.toFixed(1)}× faster`
      : 'Similar speed (small n)';
  } else {
    speedupText.textContent = '';
  }

  // Show the cards
  resultsGrid.style.display = 'grid';
  // Re-trigger animation
  document.querySelectorAll('.result-card').forEach((card, i) => {
    card.style.animation = 'none';
    card.offsetHeight; // reflow
    card.style.animation = `fadeUp 0.4s ease ${i * 80}ms both`;
  });
}

// ─────────────────────────────────────────────────────────
//  RENDER INVERSION PAIRS
// ─────────────────────────────────────────────────────────
function renderPairs(pairs, totalCount) {
  pairsGrid.innerHTML = '';

  if (totalCount === 0) {
    pairsPanel.style.display = 'none';
    return;
  }

  pairsPanel.style.display = 'block';
  pairsCount.textContent   = `(${totalCount} total${totalCount > pairs.length ? ', showing first ' + pairs.length : ''})`;

  pairs.forEach((p, idx) => {
    const [i, j, ai, aj] = p;
    const chip = document.createElement('div');
    chip.className = 'pair-chip';
    chip.style.animationDelay = (idx * 15) + 'ms';

    chip.innerHTML =
      `[<em>${i}</em>, <em>${j}</em>] → ` +
      `<span>${ai}</span> &gt; <span>${aj}</span>`;

    pairsGrid.appendChild(chip);
  });
}

// ─────────────────────────────────────────────────────────
//  BUILD TEST CASES TAB
// ─────────────────────────────────────────────────────────
function buildTestCases() {
  tcGrid.innerHTML = '';

  TEST_CASES.forEach(tc => {
    const card = document.createElement('div');
    card.className = 'tc-card';

    card.innerHTML = `
      <div class="tc-name">${tc.name}</div>
      <div class="tc-arr">[${tc.arr.join(', ')}]</div>
      <div class="tc-meta">
        <span>${tc.note}</span>
        <span class="tc-expected">Expected: ${tc.expected}</span>
      </div>
    `;

    card.addEventListener('click', () => {
      // Switch to visualizer tab
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      document.querySelector('[data-tab="visualizer"]').classList.add('active');
      $('tab-visualizer').classList.add('active');

      // Load and run
      arrayInput.value = tc.arr.join(' ');
      run();
    });

    tcGrid.appendChild(card);
  });
}

// ─────────────────────────────────────────────────────────
//  INIT
// ─────────────────────────────────────────────────────────
buildTestCases();

// Auto-run classic example on load
arrayInput.value = '2 4 1 3 5';
run();
