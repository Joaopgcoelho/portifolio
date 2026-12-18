(() => {
  const figure = document.querySelector('[data-cascade]');
  if (!figure) return;
  // Estácio · Usage Collection · Dynamic/Primary (Base, Brand, resolved color).
  const modes = {
    "Light": {
      "Default": [
        "saphire/500",
        "Brand/Color/Primary/500",
        "#076AEA"
      ],
      "Hover": [
        "saphire/600",
        "Brand/Color/Primary/600",
        "#065DCD"
      ],
      "Pressed": [
        "saphire/700",
        "Brand/Color/Primary/700",
        "#0549A1"
      ],
      "text": "#FFFFFF"
    },
    "Dark": {
      "Default": [
        "saphire/200",
        "Brand/Color/Primary/300",
        "#83B5F5"
      ],
      "Hover": [
        "saphire/100",
        "Brand/Color/Primary/200",
        "#B1D0F8"
      ],
      "Pressed": [
        "saphire/50",
        "Brand/Color/Primary/100",
        "#E0ECFC"
      ],
      "text": "#171717"
    },
    "High Contrast": {
      "Default": [
        "citrus/500",
        "Brand/Color/Contrast/500",
        "#ECD900"
      ],
      "Hover": [
        "citrus/300",
        "Brand/Color/Contrast/400",
        "#F2E54F"
      ],
      "Pressed": [
        "citrus/200",
        "Brand/Color/Contrast/300",
        "#F6EC80"
      ],
      "text": "#000000"
    }
  };
  const controls = [...figure.querySelectorAll('button[data-mode],button[data-state]')];
  let mode = 'Light', state = 'Default';
  const set = (key, text) => { figure.querySelector('[data-' + key + ']').textContent = text; };
  function render() {
    const [base, brand, color] = modes[mode][state];
    for (const b of controls) {
      const active = b.dataset.mode ? b.dataset.mode === mode : b.dataset.state === state;
      b.setAttribute('aria-pressed', String(active));
    }
    figure.dataset.previewMode = mode;
    figure.style.setProperty('--ink', color);
    figure.style.setProperty('--label', modes[mode].text);
    set('base', base);
    set('origin', color);
    set('consumer', (document.documentElement.lang === 'en' ? 'Fill' : 'Fundo') + ' ← Dynamic/Primary/Surface/' + state);
    set('brand-path', brand);
    set('usage', 'Dynamic/Primary/Surface/' + state);
    set('mode-name', 'Estácio · ' + mode);
    set('hex', color);
    set('variant', 'Primary · MD · ' + state);
  }
  for (const b of controls) b.addEventListener('click', () => {
    if (b.dataset.mode) mode = b.dataset.mode;
    else state = b.dataset.state;
    render();
  });
  render();
})();
