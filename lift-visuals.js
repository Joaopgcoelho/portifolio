(() => {
  const figure = document.querySelector('[data-cascade]');
  if (!figure) return;
  const buttons = [...figure.querySelectorAll('button[data-level]')];
  for (const control of buttons) {
    control.addEventListener('click', () => {
      const {level, state, color} = control.dataset;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === control)));
      figure.style.setProperty('--ink', color);
      figure.querySelector('[data-base]').textContent = 'saphire/' + level;
      figure.querySelector('[data-brand-path]').textContent = 'Brand/Color/Primary/' + level;
      figure.querySelector('[data-usage]').textContent = 'Dynamic/Primary/Surface/' + state;
      figure.querySelector('[data-hex]').textContent = color;
      figure.querySelector('[data-variant]').textContent = 'Primary · MD · ' + state;
    });
  }
})();
