// Inline the subset fonts into the single-file composition.
const fs = require('fs');
const path = require('path');
const root = __dirname;
const src = fs.readFileSync(path.join(root, 'src/film.html'), 'utf8');
const b64 = w => fs.readFileSync(path.join(root, `build/InterD-${w}.subset.ttf`)).toString('base64');
const out = src.replace('__FD500__', b64(500)).replace('__FD700__', b64(700));
fs.writeFileSync(path.join(root, 'index.html'), out);
console.log('index.html', (out.length / 1024).toFixed(0) + ' KB');
