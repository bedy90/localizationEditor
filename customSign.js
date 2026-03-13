/* eslint-disable @typescript-eslint/no-unused-vars */

// Custom signing script - for development only
// In production, replace this with your actual signing certificate
module.exports = async (configuration) => {
  if (process.env.CI !== 'true' && process.env.SIGNING_DISABLED !== 'true') {
    console.log('Code signing disabled for development build');
  }
};
