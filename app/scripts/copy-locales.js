// Post-build: copy _locales into build output directory
// Plasmo does not automatically copy _locales/, so this script handles it.
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'public', '_locales');
const dest = path.join(__dirname, '..', 'build', 'chrome-mv3-prod', '_locales');

if (!fs.existsSync(src)) {
  console.error('❌ Source _locales not found at', src);
  process.exit(1);
}

fs.cpSync(src, dest, { recursive: true });
console.log('✅ _locales copied to build/chrome-mv3-prod/_locales');