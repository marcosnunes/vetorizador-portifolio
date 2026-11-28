'use strict';

(async () => {
  const status = document.getElementById('document-status');
  try {
    const response = await fetch('manifest.json');
    if (!response.ok) throw new Error(`Não foi possível carregar o índice (${response.status}).`);
    const documents = await response.json();
    const selected = new URLSearchParams(location.search).get('arquivo');

    if (selected) {
      if (!documents.includes(selected) || selected.endsWith('.pdf')) {
        throw new Error('Documento não encontrado no acervo.');
      }
      const file = await fetch(selected);
      if (!file.ok) throw new Error(`Não foi possível carregar o documento (${file.status}).`);
      document.getElementById('document-title').textContent = selected;
      document.getElementById('document-content').textContent = await file.text();
      document.getElementById('document-download').href = selected;
      document.getElementById('document-download').download = '';
      document.getElementById('document-reader').hidden = false;
    } else {
      const list = document.getElementById('document-list');
      for (const path of documents) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = path + (path.endsWith('.pdf') ? ' — PDF histórico' : '');
        link.href = path.endsWith('.pdf') ? path : `?arquivo=${encodeURIComponent(path)}`;
        item.appendChild(link);
        const download = document.createElement('a');
        download.href = path;
        download.download = '';
        download.textContent = 'Baixar';
        download.setAttribute('aria-label', `Baixar ${path}`);
        item.append(' · ', download);
        list.appendChild(item);
      }
      document.getElementById('document-index').hidden = false;
    }
    status.hidden = true;
  } catch (error) {
    status.classList.add('document-error');
    status.textContent = `Não foi possível abrir o acervo: ${error.message} Acesse o site por um servidor HTTP.`;
  }
})();
