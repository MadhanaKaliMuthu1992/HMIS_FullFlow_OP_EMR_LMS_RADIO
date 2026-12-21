const allure = require('allure-commandline');
const fs = require('node:fs');
const path = require('node:path');

module.exports = async () => {
  await new Promise((resolve, reject) => {
    const child = allure([
      'generate',
      'allure-results',
      '--clean',
      '-o',
      'reports/allure'
    ]);

    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Allure report generation failed with exit code ${code}.`));
      }
    });
  });
  fs.writeFileSync(
    path.join(process.cwd(), 'reports', 'allure', '.scope'),
    process.env.ALLURE_SCOPE || 'suite',
    'utf8'
  );
  require('./generate-allure-overview.cjs');
};
