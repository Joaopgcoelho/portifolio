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
    <details><summary>Figma → CSS</summary><pre></pre></details>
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
  const families = {
    Inter:'Inter, sans-serif', Georgia:'Georgia, serif', Arial:'Arial, sans-serif',
    'Trebuchet MS':'"Trebuchet MS", sans-serif', 'System UI':'system-ui, sans-serif',
    'Courier New':'"Courier New", monospace'
  };
  const radii = {
    square:'0px', subtle:'2px', small:'4px', medium:'10px', large:'16px',
    asymmetric:'20px 4px', pill:'999px'
  };
  const looks = {
    lift: {family:'Inter', radius:'medium', weight:600, size:16, angle:110, tracking:'0', caps:false},
    ibmec: {family:'Georgia', radius:'subtle', weight:700, size:19, angle:175, end:'#061127', tracking:'.015em', caps:false},
    estacio: {family:'Arial', radius:'pill', weight:800, size:14, angle:100, end:'#4822A6', tracking:'.085em', caps:true},
    idomed: {family:'Trebuchet MS', radius:'asymmetric', weight:700, size:17, angle:135, end:'#007664', tracking:'-.025em', caps:false}
  };
  let selected='lift';
  const changes=new Map();
  const editor=document.createElement('div');
  editor.className='shape-tokens';
  editor.innerHTML=`
    <label data-token="brand.fontFamily">brand.fontFamily
      <select name="family">${Object.keys(families).map(f=>`<option>${f}</option>`).join('')}</select>
    </label>
    <label data-token="brand.borderRadius">brand.borderRadius
      <select name="radius">${Object.entries(radii).map(([k,v])=>`<option value="${k}">${k==='pill'?t('Total','Pill')+' · ':''}${v}</option>`).join('')}</select>
    </label>
    <button type="button">${t('Restaurar fonte e cantos','Reset font and corners')}</button>`;
  sim.querySelector('.ds-mock-tokens').after(editor);
  const family=editor.querySelector('[name=family]'), radius=editor.querySelector('[name=radius]');
  editor.addEventListener('change',()=>{
    changes.set(selected,{family:family.value,radius:radius.value});
    draw();
  });
  editor.querySelector('button').onclick=()=>{changes.delete(selected);draw()};
  const specs=document.createElement('div');
  specs.className='art-specs';
  specs.setAttribute('aria-live','polite');
  art.querySelector('.art-token').after(specs);
  function draw(){
    const primary=sim.querySelector('[data-token="primary"] input[type="color"]').value.toUpperCase();
    const look={...looks[selected],...changes.get(selected)};
    family.value=look.family;
    radius.value=look.radius;
    const baseFamily='--base-font-'+look.family.toLowerCase().replaceAll(' ','-');
    const baseRadius='--base-radius-'+look.radius;
    const tokens={
      [baseFamily]:families[look.family],
      [baseRadius]:radii[look.radius],
      '--brand-font-family':'var('+baseFamily+')',
      '--brand-border-radius':'var('+baseRadius+')',
      '--usage-action-font-family':'var(--brand-font-family)',
      '--usage-action-border-radius':'var(--brand-border-radius)',
      '--button-font-family':'var(--usage-action-font-family)',
      '--button-border-radius':'var(--usage-action-border-radius)'
    };
    for(const target of [sim,art]){
      for(const [name,value] of Object.entries(tokens)) target.style.setProperty(name,value);
    }
    const black='#000000', white='#FFFFFF';
    const light=mode.value==='light', hc=mode.value==='hc';
    const surface=light?'#F1F5F4':hc?black:'#131A23';
    const lift=selected==='lift';
    const neutral=lift&&primary==='#0B0B0C'&&!hc;
    const ink=light||neutral?white:black;
    const tint=color=>hc?'#FFFF00':light||neutral?color:mix(color,white,.45);
    const applyState=color=>state.value==='disabled'?mix(color,surface,.78):mix(color,light?black:white,({default:0,hover:.12,pressed:.24})[state.value]);
    const action=tint(primary);
    const value=applyState(action);
    const end=lift?sim.querySelector('[data-token="secondary"] input[type="color"]').value.toUpperCase():mix(primary,look.end,.88);
    const last=applyState(tint(end));
    const gradient=(a,b)=>a===b?a:'linear-gradient('+look.angle+'deg, '+a+', '+b+')';
    const background=gradient(value,last);
    const ratios=(a,b,fg)=>Array.from({length:101},(_,i)=>{
      const l=luminance(mix(a,b,i/100));
      return fg===white?1.05/(l+.05):(l+.05)/.05;
    });
    const ratio=Math.min(...ratios(value,last,ink));
    const preview=studio.querySelector('.specimen');
    preview.style.background=surface;
    preview.firstElementChild.style.outline=neutral&&!light?'1px solid #88888C':'none';
    const typeStyle={
      borderRadius:'var(--button-border-radius)',fontFamily:'var(--button-font-family)',
      fontWeight:look.weight,fontSize:look.size+'px',letterSpacing:look.tracking,
      textTransform:look.caps?'uppercase':'none'
    };
    const topInk=Math.min(...ratios(primary,end,white))>=Math.min(...ratios(primary,end,black))?white:black;
    Object.assign(art.querySelector('.art-stage strong').style,typeStyle,{background:gradient(primary,end),color:topInk});
    Object.assign(preview.firstElementChild.style,typeStyle,{background,color:ink});
    art.querySelector('.art-title span:last-child').textContent=brands.find(b=>b.dataset.brand===selected).textContent+' / '+t('Botão','Button');
    specs.textContent='brand.fontFamily · '+look.family+'\nbrand.borderRadius · '+radii[look.radius];
    studio.querySelector('output').textContent=t('Contraste mínimo estimado','Estimated minimum contrast')+' · '+ratio.toFixed(2)+':1 · '+(state.value==='disabled'?t('Estado inativo, sem requisito AA','Inactive state, AA exempt'):ratio>=4.5?'AA ✓':t('Abaixo de 4,5:1','Below 4.5:1'));
    studio.querySelector('pre').textContent=`brand.primary  ${primary}${lift?'\nbrand.secondary  '+end:''}
↳ action.primary  ${action}
  ↳ button.${state.value}  ${value}

:root {
${Object.entries(tokens).map(([name,v])=>'  '+name+': '+v+';').join('\n')}
}

.button {
  background: ${background};
  color: ${ink};
  border-radius: var(--button-border-radius);
  font-family: var(--button-font-family);
  font-size: ${look.size}px;
  font-weight: ${look.weight};
  letter-spacing: ${look.tracking};
  text-transform: ${typeStyle.textTransform};
}`;
    art.style.setProperty('--sample',primary);
    art.querySelector('code').textContent=primary;
    presets.forEach((b,i)=>b.setAttribute('aria-pressed',brands[i].getAttribute('aria-pressed')));
  }
  presets.forEach((b,i)=>b.onclick=()=>brands[i].click());
  brands.forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.brand;draw()}));
  sim.addEventListener('input',draw);
  studio.addEventListener('change',draw);
  studio.querySelector('button').onclick=()=>{changes.clear();mode.selectedIndex=state.selectedIndex=0;brands[0].click()};
  draw();
})();
