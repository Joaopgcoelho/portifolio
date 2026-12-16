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
  // Illustrative brand treatments. Custom colors keep the last selected shape and type.
  const looks = {
    lift: {radius:'10px', font:'600 16px/1 Inter, sans-serif', type:'Inter', angle:110, end:'#034239', tracking:'0', caps:false},
    ibmec: {radius:'2px', font:'700 19px/1 Georgia, serif', type:'Georgia', angle:175, end:'#061127', tracking:'.015em', caps:false},
    estacio: {radius:'999px', font:'800 14px/1 Arial, sans-serif', type:'Arial', angle:100, end:'#4822A6', tracking:'.085em', caps:true},
    idomed: {radius:'20px 4px', font:'700 17px/1 "Trebuchet MS", sans-serif', type:'Trebuchet MS', angle:135, end:'#007664', tracking:'-.025em', caps:false}
  };
  let selected='lift';
  const specs=document.createElement('div');
  specs.className='art-specs';
  specs.setAttribute('aria-live','polite');
  art.querySelector('.art-token').after(specs);
  function draw(){
    const primary=sim.querySelector('[data-token="primary"] input[type="color"]').value.toUpperCase();
    const look=looks[selected];
    const black='#000000', white='#FFFFFF';
    const light=mode.value==='light', hc=mode.value==='hc';
    const surface=light?'#F1F5F4':hc?black:'#131A23';
    const ink=light?white:black;
    const tint=color=>hc?'#FFFF00':light?color:mix(color,white,.45);
    const applyState=color=>state.value==='disabled'?mix(color,surface,.78):mix(color,light?black:white,({default:0,hover:.12,pressed:.24})[state.value]);
    const action=tint(primary);
    const value=applyState(action);
    const end=mix(primary,look.end,.88);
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
    const typeStyle={
      borderRadius:look.radius,font:look.font,letterSpacing:look.tracking,
      textTransform:look.caps?'uppercase':'none'
    };
    const topInk=Math.min(...ratios(primary,end,white))>=Math.min(...ratios(primary,end,black))?white:black;
    Object.assign(art.querySelector('.art-stage strong').style,typeStyle,{background:gradient(primary,end),color:topInk});
    Object.assign(preview.firstElementChild.style,typeStyle,{background,color:ink});
    specs.textContent=look.type+'  ·  '+t('Raio','Radius')+' '+(look.radius==='999px'?t('total','pill'):look.radius)+'  ·  '+look.angle+'°';
    studio.querySelector('output').textContent=t('Contraste mínimo estimado','Estimated minimum contrast')+' · '+ratio.toFixed(2)+':1 · '+(state.value==='disabled'?t('Estado inativo, sem requisito AA','Inactive state, AA exempt'):ratio>=4.5?'AA ✓':t('Abaixo de 4,5:1','Below 4.5:1'));
    studio.querySelector('pre').textContent=`brand.primary  ${primary}
↳ action.primary  ${action}
  ↳ button.${state.value}  ${value}

.button {
  background: ${background};
  color: ${ink};
  border-radius: ${look.radius};
  font: ${look.font};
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
  studio.querySelector('button').onclick=()=>{mode.selectedIndex=state.selectedIndex=0;brands[0].click()};
  draw();
})();
