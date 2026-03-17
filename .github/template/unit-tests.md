<!-- ### 🧪 Unit Tests Report

{{#success}}
✅ **All tests passed!**
{{/success}}
{{^success}}
❌ **Some tests failed!**
{{/success}}

**Summary:**
- Total Tests: {{totalTests}}
- Passed: {{passed}}
- Failed: {{failed}}
- Skipped: {{skipped}}
- Duration: {{duration}}ms

{{#failedTests.length}}
<details>
<summary>🔴 Click to see {{failedTests.length}} Failed Tests Details</summary>

| Test Name | Error |
|-----------|-------|
{{#failedTests}}
| {{name}} | {{error}} |
{{/failedTests}}
</details>
{{/failedTests.length}} -->
