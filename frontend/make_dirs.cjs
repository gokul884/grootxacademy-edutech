const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const dirs = [
  'components',
  'context',
  'services',
  'pages',
  'pages/admin',
  'pages/tutor',
  'pages/student'
];

dirs.forEach(d => fs.mkdirSync(path.join(srcDir, d), { recursive: true }));
console.log('Frontend folders created.');