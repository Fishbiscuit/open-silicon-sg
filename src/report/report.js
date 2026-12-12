(() => {
  const chart = document.querySelector('.tt-story .run-map');
  const controls = chart.querySelector('.run-filters');
  const labels = chart.querySelectorAll('.run-message p');
  function select(value) {
    for (const button of controls.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.select === value));
    }
    for (const tile of chart.querySelectorAll('[data-footprint]')) {
      tile.classList.toggle('muted', value !== '0' && tile.dataset.footprint !== value);
    }
    labels.forEach((label, index) => { label.hidden = String(index) !== value; });
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) select(button.dataset.select);
  });
  select('0');
  controls.hidden = false;
})();
