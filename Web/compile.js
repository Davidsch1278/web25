/**
 * Compile SCSS to CSS.
 */

const fs = require('fs');
const path = require('path');

let sass;
try {
    sass = require('sass');
} catch {
    sass = require(path.resolve(__dirname, '../WEN3/WEN3/Uebung1 - WhatsApp/node_modules/sass/sass.default.cjs'));
}

const styleDir = path.join(__dirname, 'styles');
const partials = ['_variables', '_mixins', '_base', '_layout', '_components', '_event-card', '_detail', '_modal'];

const combined = partials.map(f => fs.readFileSync(path.join(styleDir, f + '.scss'), 'utf8')).join('\n\n');
const result = sass.compileString(combined, { loadPaths: [styleDir], style: 'expanded' });

fs.writeFileSync(path.join(styleDir, 'main.css'), result.css);
console.log('CSS compiled: ' + result.css.length + ' bytes');