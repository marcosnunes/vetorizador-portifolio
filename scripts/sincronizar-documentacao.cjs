'use strict';

const fs = require('node:fs');
const path = require('node:path');

const portfolio = path.resolve(__dirname, '..');
const source = path.resolve(portfolio, '..');
const destination = path.join(portfolio, 'documentacao');
const files = ['README.md', 'LICENSE', 'vetoriza/LICENSE_MIT', 'vetoriza/LICENSE_APACHE'];
const portfolioFiles = ['evidencias/resumo-validacao-historica-1.4.0.2.md'];
const historicalPdfs = [
  'docs/homologacao/Vetorizador_Auditoria_TI.pdf',
  'docs/homologacao/Vetorizador_Certificacao_Compliance.pdf',
  'docs/homologacao/Vetorizador_Licencas.pdf'
];

function collect(folder) {
  for (const entry of fs.readdirSync(path.join(source, folder), { withFileTypes: true })) {
    const relative = path.join(folder, entry.name);
    if (entry.isDirectory()) collect(relative);
    else if (entry.isFile() && /\.(md|pdf)$/i.test(entry.name)) files.push(relative.split(path.sep).join('/'));
  }
}

collect('docs');
for (const file of portfolioFiles) {
  if (!fs.existsSync(path.join(destination, file))) throw new Error(`Documento do portfólio indisponível: ${file}`);
  files.push(file);
}
for (const pdf of historicalPdfs) {
  if (!files.includes(pdf)) {
    if (!fs.existsSync(path.join(destination, pdf))) {
      throw new Error(`PDF histórico indisponível: ${pdf}`);
    }
    files.push(pdf);
  }
}
files.sort();
for (const relative of files) {
  if (portfolioFiles.includes(relative)) continue;
  const target = path.join(destination, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const original = path.join(source, relative);
  if (fs.existsSync(original)) fs.copyFileSync(original, target);
  else console.log(`Preservada cópia histórica: ${relative}`);
}
fs.writeFileSync(
  path.join(destination, 'manifest.json'),
  `${JSON.stringify(files.map(file => file.split(path.sep).join('/')), null, 2)}\n`
);
console.log(`${files.length} documentos copiados para ${destination}`);
