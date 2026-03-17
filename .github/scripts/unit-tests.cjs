// const fs = require('fs');
// const Mustache = require('mustache');

// module.exports = async ({ github, context }) => {
//     const IDENTIFIER = '<!-- unit-tests-report-comment -->';
//     const reportPath = 'unit-test-report.json';
//     const templatePath = '.github/template/unit-tests.md';

//     if (!fs.existsSync(reportPath)) {
//         console.log('Aucun rapport de tests unitaires trouvé.');
//         return;
//     }

//     const rawReport = fs.readFileSync(reportPath, 'utf8');
//     let report;
//     try {
//         report = JSON.parse(rawReport);
//     } catch (e) {
//         console.error('Erreur de parsing du rapport de tests unitaires:', e);
//         return;
//     }

//     const failedTests = [];
//     if (report.testResults) {
//         report.testResults.forEach(fileResult => {
//             if (fileResult.assertionResults) {
//                 fileResult.assertionResults.forEach(test => {
//                     if (test.status === 'failed') {
//                         failedTests.push({
//                             name: test.fullName || test.title,
//                             error: test.failureMessages.join('\n').substring(0, 500) + (test.failureMessages.join('\n').length > 500 ? '...' : '')
//                         });
//                     }
//                 });
//             }
//         });
//     }

//     const duration = report.testResults ? report.testResults.reduce((acc, file) => acc + (file.endTime - file.startTime), 0) : 0;

//     const data = {
//         success: report.numFailedTests === 0,
//         totalTests: report.numTotalTests,
//         passed: report.numPassedTests,
//         failed: report.numFailedTests,
//         skipped: report.numPendingTests + report.numTodoTests,
//         duration: Math.round(duration),
//         failedTests: failedTests.slice(0, 20), // Limit to 20 failed tests in comment
//     };

//     const template = fs.readFileSync(templatePath, 'utf8');
//     const message = IDENTIFIER + '\n' + Mustache.render(template, data);

//     const { data: comments } = await github.rest.issues.listComments({
//         owner: context.repo.owner,
//         repo: context.repo.repo,
//         issue_number: context.issue.number,
//     });

//     const existingComment = comments.find(c => c.body.includes(IDENTIFIER));

//     if (existingComment) {
//         await github.rest.issues.updateComment({
//             owner: context.repo.owner,
//             repo: context.repo.repo,
//             comment_id: existingComment.id,
//             body: message,
//         });
//     } else {
//         await github.rest.issues.createComment({
//             owner: context.repo.owner,
//             repo: context.repo.repo,
//             issue_number: context.issue.number,
//             body: message,
//         });
//     }
// };
