// Use the same local artwork for zooming. Desktop and mobile excerpts can differ.
(() => {
  if (!window.HTMLDialogElement) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-labelledby', 'viewer-title');
  dialog.innerHTML = `
    <header>
      <p id="viewer-title"></p>
      <div class="controls">
        <button type="button" aria-label="축소">−</button>
        <button type="button" aria-label="확대">+</button>
        <button type="button" class="dismiss" autofocus>닫기</button>
      </div>
    </header>
    <div class="stage" tabindex="0"><img alt=""></div>`;
  document.body.append(dialog);
  const [minus, plus, close] = dialog.querySelectorAll('button');
  const label = dialog.querySelector('p');
  const stage = dialog.querySelector('.stage');
  const full = dialog.querySelector('img');
  let factor = 1;
  function scale(n) {
    const x = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
    const y = (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight;
    full.style.width = '';
    full.classList.add('fitted');
    const w = full.getBoundingClientRect().width;
    factor = Math.max(1, Math.min(n, 16));
    if (factor > 1 && w) {
      full.classList.remove('fitted');
      full.style.width = w * factor + 'px';
    }
    minus.disabled = factor === 1;
    plus.disabled = factor === 16;
    stage.scrollLeft = stage.scrollWidth * x - stage.clientWidth / 2;
    stage.scrollTop = stage.scrollHeight * y - stage.clientHeight / 2;
  }
  minus.onclick = () => scale(factor / 2);
  plus.onclick = () => scale(factor * 2);
  close.onclick = () => dialog.close();
  stage.onclick = event => { if (event.target === stage) dialog.close(); };
  dialog.addEventListener('keydown', event => {
    if (event.key === '+' || event.key === '=') scale(factor * 2);
    if (event.key === '-') scale(factor / 2);
  });
  window.addEventListener('resize', () => { if (dialog.open) scale(1); });
  document.querySelectorAll('figure .visual').forEach(slot => {
    const source = slot.querySelector('img');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'zoomable';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-label', source.alt + ' 크게 보기');
    slot.before(trigger);
    trigger.append(slot);
    trigger.onclick = () => {
      label.textContent = source.alt;
      full.alt = source.alt;
      full.classList.toggle('dark', slot.classList.contains('journey'));
      full.onload = () => scale(1);
      full.src = source.currentSrc || source.src;
      dialog.showModal();
      scale(1);
    };
  });
})();
