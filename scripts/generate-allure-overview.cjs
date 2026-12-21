const fs = require('node:fs');
const path = require('node:path');

const projectRoot = process.cwd();
const resultsDirectory = path.join(projectRoot, 'allure-results');
const reportDirectory = path.join(projectRoot, 'reports', 'allure');
const outputPath = path.join(projectRoot, 'reports', 'allure-overview.html');
const summary = JSON.parse(
  fs.readFileSync(path.join(reportDirectory, 'summary.json'), 'utf8')
);

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return entities[character];
  });
}

function formatDuration(durationMs) {
  const seconds = Math.max(0, toNumber(durationMs)) / 1000;
  if (seconds < 60) {
    return `${seconds.toFixed(1)} sec`;
  }
  const minutes = Math.floor(seconds / 60);
  return `${minutes} min ${(seconds % 60).toFixed(0)} sec`;
}

function getDuration(item) {
  return Math.max(0, toNumber(item.stop) - toNumber(item.start));
}

function statusLabel(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function readJsonIfPresent(filePath, fallback) {
  return fs.existsSync(filePath)
    ? JSON.parse(fs.readFileSync(filePath, 'utf8'))
    : fallback;
}

function readProperties(filePath) {
  if (!fs.existsSync(filePath)) {
    return {};
  }
  return Object.fromEntries(
    fs
      .readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const separator = line.indexOf('=');
        return separator === -1
          ? [line, '']
          : [line.slice(0, separator), line.slice(separator + 1)];
      })
  );
}

const resultFiles = fs
  .readdirSync(resultsDirectory)
  .filter((file) => file.endsWith('-result.json'));
const testResults = resultFiles.map((file) =>
  JSON.parse(fs.readFileSync(path.join(resultsDirectory, file), 'utf8'))
);
const workflowResult = testResults.find((result) =>
  (result.labels || []).some(
    (label) =>
      label.name === 'feature' && label.value === 'End-to-End OP Workflow'
  )
) || testResults.find((result) => result.name === 'OP Registration');

const phases = [
  { name: 'OP Registration', aliases: ['Create OP Registration', 'Registration'] },
  { name: 'EMR', aliases: ['EMR'] },
  { name: 'OP Billing', aliases: ['OP Billing'] },
  { name: 'Lab Processing', aliases: ['Lab Processing'] },
  { name: 'Radiology Processing', aliases: ['Radiology Processing'] }
].map((phase) => {
  const step = workflowResult?.steps?.find((item) =>
    phase.aliases.includes(item.name)
  );
  return {
    name: phase.name,
    status: step?.status || 'skipped',
    durationMs: step ? getDuration(step) : 0
  };
});

const stats = summary.stats || {};
const total = toNumber(stats.total);
const passed = toNumber(stats.passed);
const failed = toNumber(stats.failed) + toNumber(stats.broken);
const skipped = toNumber(stats.skipped) + toNumber(stats.unknown);
const passRate = total ? Math.round((passed / total) * 100) : 0;
const overallStatus = summary.status || 'unknown';
const overallDuration = toNumber(summary.duration);
const runDate = workflowResult?.stop
  ? new Date(toNumber(workflowResult.stop)).toLocaleString()
  : new Date().toLocaleString();
const environment = readProperties(
  path.join(resultsDirectory, 'environment.properties')
);
const executor = readJsonIfPresent(
  path.join(resultsDirectory, 'executor.json'),
  {}
);
const trend = readJsonIfPresent(
  path.join(reportDirectory, 'history', 'history-trend.json'),
  []
)
  .slice(0, 8)
  .reverse();

const phaseRows = phases
  .map(
    (phase, index) => `<li class="phase-row">
      <span class="phase-index">${String(index + 1).padStart(2, '0')}</span>
      <span class="phase-name">${escapeHtml(phase.name)}</span>
      <span class="status status-${escapeHtml(phase.status)}">${escapeHtml(statusLabel(phase.status))}</span>
      <span class="phase-duration">${escapeHtml(formatDuration(phase.durationMs))}</span>
    </li>`
  )
  .join('');

const trendRows = trend
  .map((item, index) => {
    const data = item.data || {};
    const runTotal = toNumber(data.total);
    const runPassed = toNumber(data.passed);
    const runFailed = toNumber(data.failed) + toNumber(data.broken);
    const runSkipped = toNumber(data.skipped) + toNumber(data.unknown);
    const denominator = runTotal || 1;
    const label = item.buildOrder
      ? `Build ${escapeHtml(item.buildOrder)}`
      : `Run ${index + 1}`;
    return `<div class="trend-row">
      <span class="trend-label">${label}</span>
      <div class="trend-track" role="img" aria-label="${runPassed} passed, ${runFailed} failed, ${runSkipped} skipped">
        <span class="trend-passed" style="width:${(runPassed / denominator) * 100}%"></span>
        <span class="trend-failed" style="width:${(runFailed / denominator) * 100}%"></span>
        <span class="trend-skipped" style="width:${(runSkipped / denominator) * 100}%"></span>
      </div>
      <span class="trend-total">${runPassed}/${runTotal} passed</span>
    </div>`;
  })
  .join('');

const metadataLabels = new Map(
  (workflowResult?.labels || [])
    .filter((label) =>
      ['epic', 'feature', 'story', 'severity', 'owner'].includes(label.name)
    )
    .map((label) => [label.name, label.value])
);
const metadataRows = [
  ['Epic', metadataLabels.get('epic')],
  ['Feature', metadataLabels.get('feature')],
  ['Story', metadataLabels.get('story')],
  ['Severity', metadataLabels.get('severity')],
  ['Owner', metadataLabels.get('owner')],
  ['Environment', environment.Environment],
  ['Browser', environment.Browser],
  ['Executor', executor.name],
  ['Build', executor.buildName]
]
  .filter(([, value]) => value)
  .map(
    ([label, value]) => `<div class="metadata-row">
      <span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>
    </div>`
  )
  .join('');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>HMIS Playwright | Allure Overview</title>
  <style>
    :root {
      color-scheme: light;
      font-family: "Segoe UI", Arial, sans-serif;
      color: #172033;
      background: #f3f6fb;
      font-synthesis: none;
    }
    * { box-sizing: border-box; }
    body { margin: 0; min-width: 320px; }
    header {
      display: flex; justify-content: space-between; align-items: center; gap: 24px;
      padding: 28px clamp(20px, 5vw, 72px); color: #fff;
      background: linear-gradient(115deg, #10243e, #174b72 65%, #147d82);
    }
    .eyebrow { margin: 0 0 8px; color: #a9d8e6; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; }
    h1 { margin: 0; font-size: clamp(24px, 3vw, 34px); letter-spacing: -.5px; }
    .subtitle { margin: 8px 0 0; color: #d3e2ef; font-size: 14px; }
    .report-link {
      flex: 0 0 auto; padding: 11px 16px; border: 1px solid #ffffff70; border-radius: 9px;
      color: #fff; font-size: 14px; font-weight: 650; text-decoration: none;
      background: #ffffff16;
    }
    .report-link:hover { background: #ffffff2a; }
    main { width: min(1280px, 100%); margin: 0 auto; padding: 28px clamp(16px, 4vw, 48px) 48px; }
    .section-heading { display: flex; justify-content: space-between; align-items: end; gap: 16px; margin: 28px 0 14px; }
    h2 { margin: 0; font-size: 18px; }
    .muted { color: #64748b; font-size: 13px; }
    .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
    .card {
      border: 1px solid #e4eaf2; border-radius: 14px; background: #fff;
      box-shadow: 0 5px 18px #18314b0a;
    }
    .metric { padding: 20px; }
    .metric-label { color: #66758b; font-size: 13px; font-weight: 600; }
    .metric-value { display: block; margin-top: 11px; font-size: 29px; font-weight: 750; letter-spacing: -.5px; }
    .metric-note { margin-top: 4px; color: #8995a8; font-size: 12px; }
    .metric-passed .metric-value { color: #12805c; }
    .metric-failed .metric-value { color: #bd3b43; }
    .metric-skipped .metric-value { color: #7a8798; }
    .layout { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(300px, .85fr); gap: 18px; }
    .panel { padding: 22px; }
    .panel-header { display: flex; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 18px; }
    .badge { display: inline-flex; align-items: center; gap: 7px; padding: 7px 11px; border-radius: 999px; font-size: 12px; font-weight: 700; }
    .badge::before { width: 7px; height: 7px; border-radius: 50%; background: currentColor; content: ""; }
    .status-passed { color: #13724f; background: #e7f7ef; }
    .status-failed, .status-broken { color: #a82f39; background: #ffebed; }
    .status-skipped, .status-unknown { color: #64748b; background: #eef2f6; }
    .summary-top { display: flex; align-items: center; gap: 18px; margin-bottom: 16px; }
    .ring {
      display: grid; width: 76px; height: 76px; flex: 0 0 auto; place-items: center; border-radius: 50%;
      background: conic-gradient(#20a875 var(--pass-rate), #e8edf3 0);
    }
    .ring-inner { display: grid; width: 60px; height: 60px; place-items: center; border-radius: 50%; background: #fff; font-size: 15px; font-weight: 750; }
    .case-title { margin: 0 0 5px; font-size: 17px; }
    .case-subtitle { margin: 0; color: #718096; font-size: 13px; }
    .phase-list { display: grid; gap: 9px; margin: 18px 0 0; padding: 0; list-style: none; }
    .phase-row { display: grid; grid-template-columns: 38px minmax(120px, 1fr) auto 90px; align-items: center; gap: 12px; padding: 12px 13px; border: 1px solid #edf1f6; border-radius: 10px; }
    .phase-index { color: #8794a8; font-size: 12px; font-weight: 700; }
    .phase-name { font-size: 14px; font-weight: 650; }
    .phase-row .status { justify-self: start; padding: 5px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .phase-duration { color: #64748b; font-size: 12px; text-align: right; }
    .metadata { display: grid; gap: 0; }
    .metadata-row { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid #edf1f6; font-size: 13px; }
    .metadata-row:last-child { border-bottom: 0; }
    .metadata-row span { color: #718096; }
    .metadata-row strong { text-align: right; font-weight: 650; }
    .trend-chart { display: grid; gap: 15px; }
    .trend-row { display: grid; grid-template-columns: 75px 1fr 90px; align-items: center; gap: 12px; }
    .trend-label, .trend-total { color: #64748b; font-size: 12px; }
    .trend-total { text-align: right; }
    .trend-track { display: flex; height: 12px; overflow: hidden; border-radius: 99px; background: #edf1f6; }
    .trend-passed { background: #20a875; }
    .trend-failed { background: #d94d56; }
    .trend-skipped { background: #aab4c2; }
    .legend { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 18px; color: #6b778b; font-size: 12px; }
    .legend span { display: inline-flex; align-items: center; gap: 6px; }
    .legend i { width: 8px; height: 8px; border-radius: 50%; }
    .empty { padding: 18px; border-radius: 10px; color: #6b778b; background: #f7f9fc; font-size: 13px; line-height: 1.55; }
    footer { padding: 14px 0 0; color: #7b8798; font-size: 12px; line-height: 1.6; }
    @media (max-width: 850px) {
      header { align-items: flex-start; flex-direction: column; }
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .layout { grid-template-columns: 1fr; }
    }
    @media (max-width: 520px) {
      .phase-row { grid-template-columns: 28px 1fr auto; gap: 8px; }
      .phase-duration { grid-column: 2 / 4; text-align: left; }
      .trend-row { grid-template-columns: 55px 1fr 76px; gap: 8px; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <p class="eyebrow">QUALITY ENGINEERING · TEST EXECUTION</p>
      <h1>HMIS Playwright Report</h1>
      <p class="subtitle">Allure run overview · ${escapeHtml(runDate)}</p>
    </div>
    <a class="report-link" href="allure/index.html">Open full Allure report&nbsp; ↗</a>
  </header>
  <main>
    <section class="grid" aria-label="Run summary">
      <article class="card metric"><span class="metric-label">Total test cases</span><strong class="metric-value">${total}</strong><div class="metric-note">Current report scope</div></article>
      <article class="card metric metric-passed"><span class="metric-label">Passed</span><strong class="metric-value">${passed}</strong><div class="metric-note">${passRate}% pass rate</div></article>
      <article class="card metric metric-failed"><span class="metric-label">Failed / broken</span><strong class="metric-value">${failed}</strong><div class="metric-note">Requires attention</div></article>
      <article class="card metric metric-skipped"><span class="metric-label">Skipped</span><strong class="metric-value">${skipped}</strong><div class="metric-note">Not executed</div></article>
    </section>

    <div class="section-heading">
      <h2>Workflow execution</h2>
      <span class="muted">Run duration: ${escapeHtml(formatDuration(overallDuration))}</span>
    </div>
    <section class="layout">
      <article class="card panel">
        <div class="panel-header">
          <div class="summary-top">
            <div class="ring" style="--pass-rate:${passRate}%"><div class="ring-inner">${passRate}%</div></div>
            <div>
              <h2 class="case-title">${escapeHtml(workflowResult?.name || 'OP Registration')}</h2>
              <p class="case-subtitle">${escapeHtml(metadataLabels.get('feature') || 'OP workflow')}</p>
            </div>
          </div>
          <span class="badge status-${escapeHtml(overallStatus)}">${escapeHtml(statusLabel(overallStatus))}</span>
        </div>
        ${
          workflowResult
            ? `<ol class="phase-list" aria-label="Workflow phases">${phaseRows}</ol>`
            : '<div class="empty">Workflow phase details are available after running the OP workflow test.</div>'
        }
      </article>
      <article class="card panel">
        <div class="panel-header"><h2>Execution details</h2></div>
        <div class="metadata">${metadataRows || '<div class="empty">No run metadata available.</div>'}</div>
      </article>
    </section>

    <div class="section-heading">
      <h2>Recent run trend</h2>
      <span class="muted">${trend.length} recorded run${trend.length === 1 ? '' : 's'}</span>
    </div>
    <section class="card panel">
      ${
        trend.length
          ? `<div class="trend-chart">${trendRows}</div>
             <div class="legend">
               <span><i style="background:#20a875"></i>Passed</span>
               <span><i style="background:#d94d56"></i>Failed / broken</span>
               <span><i style="background:#aab4c2"></i>Skipped</span>
             </div>`
          : '<div class="empty">Trend data appears after repeated runs using the same Allure scope.</div>'
      }
    </section>
    <footer>
      This overview shows aggregate test results and named workflow phases only. The full Allure
      report contains the detailed test hierarchy and any configured failure attachments.
    </footer>
  </main>
</body>
</html>`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, html, 'utf8');
console.log(`Allure overview generated at ${path.relative(projectRoot, outputPath)}.`);
