import { build } from 'esbuild';
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2019', outfile: 'site/js/app.js', legalComments: 'eof', logLevel: 'warning', charset: 'utf8' });
