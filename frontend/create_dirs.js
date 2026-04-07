const fs = require('fs');
const path = require('path');

const dirs = [
  'c:\\Users\\manue\\Documents\\prueba\\frontend\\src\\components',
  'c:\\Users\\manue\\Documents\\prueba\\frontend\\src\\hooks',
  'c:\\Users\\manue\\Documents\\prueba\\frontend\\src\\types',
  'c:\\Users\\manue\\Documents\\prueba\\frontend\\src\\lib'
];

dirs.forEach(dir => {
  fs.mkdirSync(dir, { recursive: true });
  console.log(`Created: ${dir}`);
});
