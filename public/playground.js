(() => {
  const sim = document.querySelector('[data-token-simulator]');
  const art = document.querySelector('.component-art');
  const lang = document.documentElement.lang === 'en';
  const t = (pt,en) => lang ? en : pt;
  const studio = document.createElement('div');
  studio.className = 'studio';
  studio.innerHTML = `
    <div class="studio-options">
      <label>${t('Tema','Theme')}<select name="mode">
        <option value="light">${t('Claro','Light')}</option>
        <option value="dark">${t('Escuro','Dark')}</option>
        <option value="hc">${t('Alto contraste','High contrast')}</option>
      </select></label>
      <label>${t('Estado','State')}<select name="state">
        <option value="default">${t('Padrão','Default')}</option>
        <option value="hover">Hover</option>
        <option value="pressed">${t('Pressionado','Pressed')}</option>
        <option value="disabled">${t('Desabilitado','Disabled')}</option>
      </select></label>
    </div>
    <div class="specimen"><span>${t('Continuar','Continue')} →</span></div>
    <output aria-live="polite"></output>
    <details open><summary>Figma → CSS</summary><pre></pre></details>
    <button type="button">${t('Restaurar Lift','Reset to Lift')}</button>`;
  sim.append(studio);
  const mode=studio.querySelector('[name=mode]'), state=studio.querySelector('[name=state]');
  const presets=[...art.querySelectorAll('[data-preset]')];
  const brands=[...sim.querySelectorAll('[data-brand]')];
  const rgb = hex => hex.slice(1).match(/../g).map(s=>parseInt(s,16));
  function mix(a,b,k){
    const to=rgb(b);
    return '#'+rgb(a).map((v,i)=>Math.round(v*(1-k)+to[i]*k).toString(16).padStart(2,'0')).join('').toUpperCase();
  }
  function luminance(hex){
    return rgb(hex).reduce((sum,v,i)=>{
      const x=v/255;
      return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    },0);
  }
  function draw(){
    const primary=sim.querySelector('[data-token="primary"] input[type="color"]').value.toUpperCase();
    const black='#000000', white='#FFFFFF';
    const light=mode.value==='light', hc=mode.value==='hc';
    const surface=light?'#F1F5F4':hc?black:'#131A23';
    const ink=light?white:black;
    const action=hc?'#FFFF00':light?primary:mix(primary,white,.45);
    const value=state.value==='disabled'?mix(action,surface,.78):mix(action,light?black:white,({default:0,hover:.12,pressed:.24})[state.value]);
    const ratio=light?1.05/(luminance(value)+.05):(luminance(value)+.05)/.05;
    const preview=studio.querySelector('.specimen');
    preview.style.background=surface;
    preview.firstElementChild.style.background=value;
    preview.firstElementChild.style.color=ink;
    studio.querySelector('output').textContent=t('Contraste do texto','Text contrast')+' · '+ratio.toFixed(2)+':1 · '+(state.value==='disabled'?t('Estado inativo, sem requisito AA','Inactive state, AA exempt'):ratio>=4.5?'AA ✓':t('Abaixo de 4,5:1','Below 4.5:1'));
    studio.querySelector('pre').textContent='brand.primary  '+primary+'\n↳ action.primary  '+action+'\n  ↳ button.'+state.value+'  '+value+'\n\n.button {\n  background: '+value+';\n  color: '+ink+';\n}';
    art.style.setProperty('--sample',primary);
    art.style.setProperty('--ink',luminance(primary)>.179?black:white);
    art.querySelector('code').textContent=primary;
    presets.forEach((b,i)=>b.setAttribute('aria-pressed',brands[i].getAttribute('aria-pressed')));
  }
  presets.forEach((b,i)=>b.onclick=()=>brands[i].click());
  brands.forEach(b=>b.addEventListener('click',draw));
  sim.addEventListener('input',draw);
  studio.addEventListener('change',draw);
  studio.querySelector('button').onclick=()=>{mode.selectedIndex=state.selectedIndex=0;brands[0].click()};
  draw();
})();
