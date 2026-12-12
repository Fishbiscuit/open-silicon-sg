(() => {
  const root = document.currentScript.closest('.lessons');
  const steps = [...root.querySelectorAll('[data-tick]')];
  const cells = root.querySelectorAll('.lesson-cell');
  const status = root.querySelector('[data-unavailable]');
  const action = root.querySelector('[data-continue]');
  const initial = action.textContent;
  const key = 'tt-guide-progress-v1';
  let memory = {};
  function readProgress() {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
    } catch {
      status.textContent = status.dataset.unavailable;
      return memory;
    }
  }

  function render(ticks) {
    let done = 0;
    const next = steps.find(step => !ticks[step.dataset.tick]);
    steps.forEach((step, index) => {
      const checked = !!ticks[step.dataset.tick];
      if (checked) done++;
      cells[index].classList.toggle('complete', checked);
      step.querySelector('.lesson-state span').hidden = !checked;
    });
    root.querySelector('[data-count]').textContent = done + ' / ' + steps.length;
    root.querySelector('figcaption').hidden = false;
    root.querySelector('.lesson-chip').style.setProperty('--remaining', 1 - done / steps.length);
    action.href = next ? next.href : '/chips/';
    action.textContent = done ? (next ? action.dataset.resume : action.dataset.finish) + ' →' : initial;
    status.hidden = false;
  }

  function refresh() { render(readProgress()); }
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', event => {
    if (event.key === null || event.key === key) refresh();
  });
  refresh();

  const lab = root.querySelector('.lesson-lab');
  const feedback = lab.querySelector('[role="status"]');
  const rows = [...lab.querySelectorAll('tbody tr')];
  const operators = { '&': (a,b) => a & b, '|': (a,b) => a | b, '^': (a,b) => a ^ b };
  lab.hidden = false;
  lab.addEventListener('change', () => {
    feedback.textContent = '';
    for (const row of rows) {
      row.classList.remove('mismatch');
      row.cells[3].textContent = '–';
    }
  });
  lab.addEventListener('submit', event => {
    event.preventDefault();
    const sum = operators[lab.elements.sum.value];
    const carry = operators[lab.elements.carry.value];
    let passed = true;
    for (const row of rows) {
      const a = Number(row.cells[0].textContent);
      const b = Number(row.cells[1].textContent);
      const bits = String(carry(a,b)) + sum(a,b);
      const mismatch = bits !== row.cells[2].textContent;
      if (mismatch) passed = false;
      row.classList.toggle('mismatch', mismatch);
      row.cells[3].textContent = bits + (mismatch ? ' ×' : ' ✓');
    }
    feedback.textContent = passed ? feedback.dataset.success : feedback.dataset.retry;
    if (!passed) return;
    memory = readProgress();
    memory[steps.at(-1).dataset.tick] = 1;
    try { localStorage.setItem(key, JSON.stringify(memory)); }
    catch { status.textContent = status.dataset.unavailable; }
    render(memory);
  });
})();
