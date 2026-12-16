(() => {
  const english=document.documentElement.lang==='en';
  const t=(a,b)=>english?b:a;
  const proof=document.querySelector('#radius-proof');
  if(proof){
    const example=proof.closest('section');
    function update(){
      example.style.setProperty('--example-radius',proof.value+'px');
      example.querySelector('code').textContent='radius.'+proof.value;
      example.querySelectorAll('strong').forEach(el=>el.textContent=proof.value+' px');
    }
    proof.addEventListener('change',update);update();
  }
  // Small, illustrative interface studies for the gallery. Full artwork remains in each case.
  const samples={
    'lift-case': ['Lift 2.0',t('Ação primária','Primary action'),'Lift','Ibmec','Estácio','IDOMED'],
    case:['SAVA',t('Continue seus estudos','Resume learning'),t('Design de interação','Interaction design'),t('Aula 4 de 6','Lesson 4 of 6')],
    'lxd-creator':['LXD Creator',t('Editor de aula','Lesson editor'),t('Texto','Text'),t('Imagem','Image'),t('Vídeo','Video')],
    lumi:['Lumi',t('Minha jornada','My journey'),'01','02','03','04'],
    'lab-virtual':[t('Laboratório Virtual','Virtual Lab'),t('Simulação','Simulation'),t('Preparação','Preparation'),t('Prática','Practice'),t('Revisão','Review')],
    cubicare:['CubiCare',t('Porções disponíveis','Available portions'),t('Abóbora','Pumpkin'),t('Brócolis','Broccoli'),t('Cenoura','Carrot')]
  };
  for(const card of document.querySelectorAll('.work-grid .pick')){
    const id=new URL(card.href).pathname.split('/').pop().replace('.html','');
    if(!samples[id])continue;
    const [brand,title,...items]=samples[id];
    const art=document.createElement('div');
    art.className='study-art study-'+id;
    art.setAttribute('aria-hidden','true');
    const parts=items.map((item,i)=>'<div><i></i>'+item+(id==='lift-case'?'<span>'+t('Continuar','Continue')+' →</span>':id==='cubicare'?'<span>'+[4,3,2][i]+'</span>':'')+'</div>').join('');
    art.innerHTML='<div class="study-window"><div class="study-head"><strong>'+brand+'</strong><i></i></div><div class="study-content"><b>'+title+'</b><div class="study-parts">'+parts+'</div></div></div>';
    card.querySelector('img').replaceWith(art);
  }
})();
