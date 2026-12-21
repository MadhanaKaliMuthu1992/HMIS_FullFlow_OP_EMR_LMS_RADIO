const fs = require('node:fs');
const path = require('node:path');

module.exports = async () => {
  const projectRoot = process.cwd();
  const resultsDirectory = path.join(projectRoot, 'allure-results');
  const previousReportDirectory = path.join(projectRoot, 'reports', 'allure');
  const previousHistoryDirectory = path.join(previousReportDirectory, 'history');
  const previousScopeFile = path.join(previousReportDirectory, '.scope');
  const resultsHistoryDirectory = path.join(resultsDirectory, 'history');
  const scope = process.env.ALLURE_SCOPE || 'suite';

  fs.rmSync(resultsDirectory, { recursive: true, force: true });
  fs.mkdirSync(resultsDirectory, { recursive: true });

  if (
    fs.existsSync(previousHistoryDirectory) &&
    fs.existsSync(previousScopeFile) &&
    fs.readFileSync(previousScopeFile, 'utf8').trim() === scope
  ) {
    fs.cpSync(previousHistoryDirectory, resultsHistoryDirectory, { recursive: true });
  }

  fs.writeFileSync(
    path.join(resultsDirectory, 'environment.properties'),
    [
      `Environment=${process.env.ENVIRONMENT || 'QA'}`,
      'Browser=Chromium',
      `Node=${process.version}`
    ].join('\n'),
    'utf8'
  );
  fs.writeFileSync(
    path.join(resultsDirectory, 'categories.json'),
    JSON.stringify(
      [
        {
          name: 'Assertion failures',
          matchedStatuses: ['failed'],
          messageRegex: 'Expected:|expect\\('
        },
        {
          name: 'Timeouts',
          matchedStatuses: ['failed'],
          messageRegex: 'TimeoutError|timed out'
        }
      ],
      null,
      2
    ),
    'utf8'
  );

  const buildNumber = Number(process.env.BUILD_NUMBER);
  const executor = {
    name: process.env.CI ? process.env.CI_NAME || 'CI' : 'Local',
    type: process.env.CI ? 'ci' : 'local',
    reportName: 'HMIS Playwright Allure Report',
    buildName: process.env.BUILD_NAME || 'Test run',
    ...(Number.isInteger(buildNumber) && buildNumber > 0
      ? { buildOrder: buildNumber }
      : {})
  };
  fs.writeFileSync(
    path.join(resultsDirectory, 'executor.json'),
    JSON.stringify(executor, null, 2),
    'utf8'
  );
};
