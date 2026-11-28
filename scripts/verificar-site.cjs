'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const errors = [];
const required = [
  'index.html', 'auditoria-ti.html', 'certificacao-compliance.html',
  'licencas.html', 'maturidade-cmmi-dev.html', 'privacy-policy.html',
  'engenharia/index.html', 'engenharia/abb.html', 'documentacao/index.html',
  'documentacao/manifest.json'
];

function isFile(relative) {
  const resolved = path.resolve(root, relative);
  return resolved.startsWith(root + path.sep) && fs.existsSync(resolved) && fs.statSync(resolved).isFile();
}

for (const file of required) {
  if (!isFile(file)) errors.push(`Arquivo obrigatório ausente: ${file}`);
}

let documents = [];
if (isFile('documentacao/manifest.json')) {
  documents = JSON.parse(fs.readFileSync(path.join(root, 'documentacao', 'manifest.json'), 'utf8'));
  if (!Array.isArray(documents) || documents.length === 0 || new Set(documents).size !== documents.length) {
    errors.push('O índice documental está vazio ou contém entradas duplicadas.');
    documents = [];
  }
  for (const file of documents) {
    if (typeof file !== 'string' || !isFile(path.join('documentacao', file))) {
      errors.push(`Documento do índice ausente: ${file}`);
    }
  }
  for (const file of ['README.md', 'LICENSE', 'vetoriza/LICENSE_MIT', 'vetoriza/LICENSE_APACHE',
    'evidencias/resumo-validacao-historica-1.4.0.2.md',
    'docs/homologacao/Vetorizador_Auditoria_TI.pdf',
    'docs/homologacao/Vetorizador_Certificacao_Compliance.pdf',
    'docs/homologacao/Vetorizador_Licencas.pdf']) {
    if (!documents.includes(file)) errors.push(`Documento obrigatório fora do índice: ${file}`);
  }
}

function inspect(folder) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) inspect(file);
    else if (entry.isFile() && entry.name.endsWith('.html')) {
      const relative = path.relative(root, file).split(path.sep).join('/');
      const base = new URL(relative, 'https://site.invalid/');
      const html = fs.readFileSync(file, 'utf8');
      for (const match of html.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
        const url = new URL(match[1], base);
        if (url.origin !== base.origin || match[1].startsWith('#')) continue;
        const target = decodeURIComponent(url.pathname.slice(1)) || 'index.html';
        const resolved = target.endsWith('/') ? `${target}index.html` : target;
        if (!isFile(resolved)) errors.push(`${relative}: referência ausente ${match[1]}`);
        const doc = url.searchParams.get('arquivo');
        if (doc && resolved === 'documentacao/index.html' && !documents.includes(doc)) {
          errors.push(`${relative}: documento não indexado ${doc}`);
        }
      }
    }
  }
}

inspect(root);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Site verificado: ${documents.length} arquivos no acervo e referências HTML locais presentes.`);
}
