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
  const lab=document.createElement('section');
  lab.className='component-lab';
  const components=['Button','Input','Checkbox','Card','Alert'];
  const names={lift:'Lift',ibmec:'Ibmec',estacio:'Estácio',idomed:'IDOMED'};
  lab.innerHTML=`
  <div class="lab-options">
    <label>${t('Componente','Component')}<select name="kind">${components.map(c=>'<option>'+c+'</option>').join('')}</select></label>
    <label>${t('Comparar com','Compare to')}<select name="compare"><option value="">${t('Sem comparação','No comparison')}</option>${Object.entries(names).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label>
    <label>brand.spacing<select name="space">${[8,12,16,20,24].map(v=>'<option value="'+v+'">'+v+' px</option>').join('')}</select></label>
    <label>brand.elevation<select name="depth">${[0,1,2,3].map(v=>'<option>'+v+'</option>').join('')}</select></label>
  </div>
  <div class="lab-views" aria-live="polite"></div>
  <details class="lab-states"><summary>${t('Comparar estados','Compare states')}</summary><div class="lab-matrix"></div></details>
  <details class="lab-path"><summary>${t('Caminho dos tokens','Token path')}</summary><ol></ol></details>`;
  const get=n=>lab.querySelector('[name="'+n+'"]');
  const kind=get('kind'), compare=get('compare'), space=get('space'), depth=get('depth');
  const views=lab.querySelector('.lab-views'),matrix=lab.querySelector('.lab-matrix');
  const shadows=['none','0 2px 5px #0002','0 6px 14px #0003','0 12px 22px #0004'];
  const defaults={lift:[16,1],ibmec:[12,0],estacio:[20,2],idomed:[16,2]};
  const layout=new Map();
  const colorEdits=new Map();
  const savedText=new Map();
  const checked=new Map();
  studio.querySelector('.specimen').replaceWith(lab);
  lab.addEventListener('change',e=>{
    if(e.target===space||e.target===depth)layout.set(selected,[+space.value,+depth.value]);
  });
  function previewFor(key,which,compact=false){
    const style={...looks[key],...changes.get(key)};
    const colors={...brandThemes[key],...colorEdits.get(key)};
    const [gap,z]=layout.get(key)||defaults[key];
    const hc=mode.value==='hc',light=mode.value==='light';
    const surface=light?'#F1F5F4':hc?'#000000':'#131A23';
    const panel=light?'#FFFFFF':hc?'#000000':'#232D39';
    const text=light?'#171B24':'#FFFFFF';
    const neutral=key==='lift'&&colors.primary==='#0B0B0C'&&!hc;
    const tint=c=>hc?'#FFFF00':light||neutral?c:mix(c,'#FFFFFF',.45);
    const end=key==='lift'?colors.secondary:mix(colors.primary,style.end,.88);
    const adjust=c=>which==='disabled'?mix(tint(c),surface,.78):mix(tint(c),light?'#000000':'#FFFFFF',({default:0,hover:.12,pressed:.24})[which]);
    const a=adjust(colors.primary),b=adjust(end);
    const fill=a===b?a:'linear-gradient('+style.angle+'deg, '+a+', '+b+')';
    const ink=light||neutral?'#FFFFFF':'#000000';
    const isButton=kind.value==='Button', alert=kind.value==='Alert';
    const shape=kind.value==='Checkbox'?'4px':radii[style.radius];
    const sample=document.createElement('div');
    sample.className='lab-sample';
    const title=document.createElement('strong');
    title.textContent=compact?Array.from(state.options).find(o=>o.value===which).textContent:names[key];
    const frame=document.createElement('div');
    frame.className='lab-surface';
    frame.style.background=surface;
    const ui=document.createElement(isButton?'button':kind.value==='Input'?'input':kind.value==='Checkbox'?'label':'article');
    ui.className='live-widget';
    const vars={
      '--base-color':colors.primary,'--brand-primary':'var(--base-color)',
      '--base-space':gap+'px','--brand-spacing':'var(--base-space)',
      '--base-shadow':hc?'none':shadows[z],'--brand-elevation':'var(--base-shadow)',
      '--base-type':families[style.family],'--brand-font-family':'var(--base-type)',
      '--base-corners':radii[style.radius],'--brand-border-radius':'var(--base-corners)',
      '--usage-action':a===colors.primary?'var(--brand-primary)':a,
      '--usage-inset':'var(--brand-spacing)','--usage-shadow':'var(--brand-elevation)',
      '--usage-font':'var(--brand-font-family)','--usage-radius':'var(--brand-border-radius)'
    };
    const k=kind.value.toLowerCase();
    for(const prop of ['action','inset','shadow','font','radius'])vars['--'+k+'-'+prop]='var(--usage-'+prop+')';
    const ref=prop=>'var(--'+k+'-'+prop+')';
    const bg=isButton?fill.replace(a,ref('action')):panel;
    const border=hc?'#FFFF00':alert?colors.warning:neutral&&!light?'#9CA3AF':a;
    const rules={'background':bg,'color':isButton?ink:text,'padding':ref('inset'),'border-radius':ref('radius'),'font-family':ref('font'),'box-shadow':ref('shadow'),'border':'2px solid '+border,'font-size':style.size+'px','font-weight':style.weight,'letter-spacing':style.tracking,'text-transform':isButton&&style.caps?'uppercase':'none'};
    for(const [n,v] of Object.entries(vars))frame.style.setProperty(n,v);
    for(const [n,v] of Object.entries(rules))ui.style.setProperty(n,v);
    const disabled=which==='disabled'||compact;
    if(isButton){
      ui.type='button';ui.disabled=disabled;ui.textContent=t('Continuar','Continue')+' →';
      ui.onclick=()=>{ui.textContent=t('Concluído ✓','Done ✓');setTimeout(()=>ui.textContent=t('Continuar','Continue')+' →',1100)};
    }else if(k==='input'){
      ui.disabled=disabled;ui.value=savedText.get(key)??t('Design de produto','Product design');
      ui.setAttribute('aria-label',names[key]+' · '+t('Curso','Course'));ui.maxLength=60;
      ui.oninput=()=>savedText.set(key,ui.value);
    }else if(k==='checkbox'){
      const box=document.createElement('input');box.type='checkbox';box.disabled=disabled;box.checked=checked.get(key)??true;box.style.accentColor=a;
      box.onchange=()=>checked.set(key,box.checked);
      ui.append(box,t('Salvar curso','Save course'));
    }else{
      const copy=document.createElement('small');copy.textContent=alert?t('Revise o prazo da atividade.','Review the assignment deadline.'):t('Módulo 2 de 4','Module 2 of 4');
      ui.append(alert?t('Atenção','Notice'):t('Design de produto','Product design'),copy);
    }
    if(which==='disabled'&&!isButton)ui.style.opacity='.55';
    if(which==='pressed')ui.style.transform='translateY(2px)';
    const ratio=(x,y)=>(Math.max(x,y)+.05)/(Math.min(x,y)+.05);
    const contrast=isButton?Math.min(...Array.from({length:101},(_,i)=>ratio(luminance(mix(a,b,i/100)),luminance(ink)))):ratio(luminance(panel),luminance(text));
    frame.append(ui);sample.append(title,frame);
    if(!compact){
      const info=document.createElement('small');info.textContent=style.family+' · '+radii[style.radius]+' · '+gap+' px';
      const score=document.createElement('output');
      score.textContent=t('Contraste do texto','Text contrast')+' '+contrast.toFixed(2)+':1 · '+(which==='disabled'?t('Inativo','Disabled'):contrast>=4.5?'AA ✓':t('Abaixo de AA','Below AA'));
      sample.append(info,score);
    }
    return {sample,vars,rules};
  }
  function renderLab(){
    const [gap,z]=layout.get(selected)||defaults[selected];
    space.value=gap;depth.value=z;
    for(const o of compare.options)o.disabled=o.value===selected;
    if(compare.value===selected)compare.value='';
    const current=previewFor(selected,state.value);
    views.replaceChildren(current.sample);
    if(compare.value)views.append(previewFor(compare.value,state.value).sample);
    matrix.replaceChildren(...Array.from(state.options,o=>previewFor(selected,o.value,true).sample));
    const k=kind.value.toLowerCase();
    const path=lab.querySelector('ol');path.replaceChildren();
    for(const [stage,value] of [['Base','space.'+gap+' · '+gap+'px'],['Brand','brand.spacing'],['Usage','usage.inset'],['Component',k+'.inset']]){
      const li=document.createElement('li'),label=document.createElement('b');label.textContent=stage;li.append(label,value);path.append(li);
    }
    const css=obj=>Object.entries(obj).map(([n,v])=>'  '+n+': '+v+';').join('\n');
    studio.querySelector('pre').textContent='/* '+names[selected]+' · '+mode.value+' · '+state.value+' */\n:root {\n'+css(current.vars)+'\n}\n\n.'+k+' {\n'+css(current.rules)+'\n}';
  }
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
    const end=selected==='lift'?sim.querySelector('[data-token="secondary"] input[type="color"]').value.toUpperCase():mix(primary,look.end,.88);
    const gradient=(a,b)=>'linear-gradient('+look.angle+'deg, '+a+', '+b+')';
    const white='#FFFFFF',black='#000000';
    const ratios=(a,b,fg)=>Array.from({length:101},(_,i)=>{
      const l=luminance(mix(a,b,i/100));
      return fg===white?1.05/(l+.05):(l+.05)/.05;
    });
    const typeStyle={
      borderRadius:'var(--button-border-radius)',fontFamily:'var(--button-font-family)',
      fontWeight:look.weight,fontSize:look.size+'px',letterSpacing:look.tracking,
      textTransform:look.caps?'uppercase':'none'
    };
    const topInk=Math.min(...ratios(primary,end,white))>=Math.min(...ratios(primary,end,black))?white:black;
    Object.assign(art.querySelector('.art-stage strong').style,typeStyle,{background:gradient(primary,end),color:topInk});
    renderLab();
    art.querySelector('.art-title span:last-child').textContent=brands.find(b=>b.dataset.brand===selected).textContent+' / '+t('Botão','Button');
    specs.textContent='brand.fontFamily · '+look.family+'\nbrand.borderRadius · '+radii[look.radius];
    art.style.setProperty('--sample',primary);
    art.querySelector('code').textContent=primary;
    presets.forEach((b,i)=>b.setAttribute('aria-pressed',brands[i].getAttribute('aria-pressed')));
  }
  presets.forEach((b,i)=>b.onclick=()=>brands[i].click());
  const colorRows=[...sim.querySelectorAll('.ds-mock-token-row')];
  brands.forEach(b=>b.addEventListener('click',()=>{
    selected=b.dataset.brand;
    const values=colorEdits.get(selected);
    if(values)for(const row of colorRows){
      const v=values[row.dataset.token];
      row.querySelector('input[type=color]').value=v;
      row.querySelector('input[type=text]').value=v;
      sim.style.setProperty('--sim-'+row.dataset.token,v);
    }
    draw();
  }));
  sim.addEventListener('input',e=>{
    if(!e.target.closest('.ds-mock-token-row'))return;
    colorEdits.set(selected,Object.fromEntries(colorRows.map(r=>[r.dataset.token,r.querySelector('input[type=color]').value.toUpperCase()])));
    brands.forEach(b=>{b.classList.toggle('is-active',b.dataset.brand===selected);b.setAttribute('aria-pressed',String(b.dataset.brand===selected))});
    sim.querySelector('[data-brand-name]').textContent=names[selected]+t(' · editado',' · edited');
    draw();
  });
  studio.addEventListener('change',e=>{if(e.target.tagName==='SELECT')draw()});
  studio.querySelector(':scope > button').onclick=()=>{layout.clear();colorEdits.clear();savedText.clear();checked.clear();compare.value='';kind.selectedIndex=0;changes.clear();mode.selectedIndex=state.selectedIndex=0;brands[0].click()};
  const demoStart=new URLSearchParams(location.search);
  if(demoStart.get('compare') in names && Object.hasOwn(names,demoStart.get('compare'))) compare.value=demoStart.get('compare');
  draw();
})();
