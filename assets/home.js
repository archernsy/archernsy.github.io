(() => {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.masthead');
  const toggle = expanded => {
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', expanded ? 'Hide navigation' : 'Show navigation');
  };
  menu.hidden = false;
  menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) || e.target.closest('a')) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggle(false);
      menu.focus();
    }
  });
  const viewer = document.getElementById('viewer');
  if (!viewer.showModal) return;
  const heading = viewer.querySelector('h2');
  const pane = viewer.querySelector('.viewer-content');
  const tools = viewer.querySelector('.bib-tools');
  const message = document.getElementById('status');
  const download = document.getElementById('savebib');
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => {
    const r = viewer.getBoundingClientRect();
    if (e.target === viewer && (e.clientX < r.left || e.clientX > r.right ||
        e.clientY < r.top || e.clientY > r.bottom)) viewer.close();
  });
  viewer.addEventListener('close', () => pane.replaceChildren());
  const wechat = document.getElementById('wechat');
  document.querySelectorAll('#wechat, .wechat-inline, .figure, .bib-link').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      const paper = link.closest('article');
      const type = link.matches('#wechat, .wechat-inline') ? 'wechat' : link.classList.contains('figure') ? 'figure' : 'bib';
      viewer.dataset.view = type;
      heading.textContent = type === 'wechat' ? 'WeChat QR code' : type === 'bib' ? 'BibTeX' : paper.querySelector('h3').textContent;
      tools.hidden = type !== 'bib';
      message.textContent = '';
      if (type === 'bib') {
        const pre = document.createElement('pre');
        pre.textContent = paper.querySelector('.bib-source').content.textContent.trim();
        download.href = link.href;
        pane.replaceChildren(pre);
      } else {
        const img = new Image();
        img.src = type === 'wechat' ? wechat.href : link.href;
        img.alt = type === 'wechat' ? 'WeChat QR code' : link.querySelector('img').alt;
        pane.replaceChildren(img);
      }
      viewer.showModal();
    });
  });
  document.getElementById('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pane.textContent);
      message.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pane.querySelector('pre'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      message.textContent = copied ? 'Copied' : 'Text selected. Use Copy to copy it.';
    }
  });
})();
