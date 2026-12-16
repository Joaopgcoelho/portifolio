(() => {
'use strict';
const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
const en=document.documentElement.lang==='en', lang=en?'en':'pt', t=(a,b)=>en?b:a;
const base=new URL('.',document.currentScript.src), local=new URL(en?'en/':'./',base);
const profiles=['general','design-systems','product-design','design-ops','freelance'];
const page=location.pathname.split('/').pop().replace(/\.html$/,'');
const home=!!$('.hero'), isCase=!!$('.case-page'), id=home?'home':page;
const focus=document.body.dataset.focus||(isCase?new URLSearchParams(location.search).get('focus'):null);
const mode=profiles.includes(focus)?focus:'general';
const hosted=location.hostname.endsWith('.chatgpt.site')||['localhost','127.0.0.1'].includes(location.hostname);
const url=new URL('/api/portfolio',location.origin);
const escapeText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const button=(label,fn)=>{const b=el('button','jp-btn',escapeText(label));b.type='button';b.onclick=fn;return b};
const msg=el('div','jp-message');msg.setAttribute('role','status');document.body.append(msg);
let timer;
function tell(text){msg.textContent=text;clearTimeout(timer);timer=setTimeout(()=>msg.textContent='',4000)}
async function copy(value){try{await navigator.clipboard.writeText(value);tell(t('Copiado','Copied'))}catch{prompt(t('Copie o texto','Copy the text'),value)}}
async function api(action,p={}){
 const res=await fetch(url.href+(action==='admin'?'?admin':''),action==='admin'||action==='read'?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id,lang,mode,...p}),keepalive:true});
 if(!res.ok)throw Error(res.status);return res.json();
}
const source=(()=>{try{const r=new URL(document.referrer);return r.origin===location.origin?'internal':/linkedin/.test(r.host)?'linkedin':/google|bing|duckduckgo/.test(r.host)?'search':/github/.test(r.host)?'github':'other'}catch{return 'direct'}})();
let enabled=false, since=0, done=false;
function event(name,value){if(enabled)api('event',{event:name,source,value}).catch(()=>{})}
function record(){if(since){const secs=Math.round((performance.now()-since)/1000);if(secs>0)event('time',secs);since=0}}
function begin(){if(!enabled){enabled=true;event('view');since=performance.now()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)record();else if(enabled)since=performance.now()});
addEventListener('pagehide',record);
addEventListener('pageshow',()=>{if(enabled&&!since)since=performance.now()});
addEventListener('scroll',()=>{if(enabled&&!done&&scrollY+innerHeight>=document.documentElement.scrollHeight*.9){done=true;event('finish')}},{passive:true});
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.classList.contains('cv'))event('cv');if(a?.href.includes('linkedin.com'))event('contact')});
const names={'lift-case':'Lift 2.0',lumi:'Lumi',case:'SAVA','lab-virtual':t('Laboratório Virtual','Virtual Lab'),'lxd-creator':'LXD Creator',cubicare:'CubiCare'};
if(mode!=='general'){
 const route=new URL(mode+'.html',local);
 all('a[href]').forEach(a=>{
  const u=new URL(a.href);if(u.origin!==location.origin||a.dataset.mode)return;
  const slug=u.pathname.split('/').pop().replace(/\.html$/,'');
  if(names[slug]||isCase&&a.matches('.lang-toggle')){u.searchParams.set('focus',mode);a.href=u}
  if(slug==='index'&&(a.matches('.back-link,.case-pagination-all')||u.hash)){route.hash=u.hash;a.href=route.href}
 });
 const picks=all('.pick');
 if(picks.length)for(const a of all('.header nav a,.mobile-nav a')){a.classList.toggle('nav-active',false);a.removeAttribute('aria-current')}
}
const projects={
 'lift-case':[
  [
    "Como mudar a aparência de um componente sem alterar outros que usam o mesmo token?",
    "How do you change one component without affecting others that share the same token?"
  ],
  [
    "Desenhei a arquitetura de tokens do Lift 2.0 para oito marcas e testei as combinações com os times de produto.",
    "I designed the Lift 2.0 token architecture for eight brands and tested combinations with product teams."
  ],
  [
    "Separei a identidade da marca da função de cada token e deixei espaço para valores intermediários nas escalas.",
    "I separated brand identity from token purpose and left room for intermediate values in each scale."
  ],
  [
    "90% das equipes adotaram o Lift 2.0. Nos testes práticos com o time de Tecnologia, a velocidade de entrega de interfaces triplicou.",
    "90% of teams adopted Lift 2.0. In hands-on tests with the engineering team, UI delivery speed tripled."
  ]
],
 lumi:[
 ['Ajudar o aluno a entender o que já fez e o que vem a seguir.','Help students understand what they have done and what comes next.'],
 ['Estruturei a jornada, os protótipos e a linguagem do personagem.','I designed the journey, prototypes and character system.'],
 ['Vinculei as missões a atividades acadêmicas e reservei o personagem para orientar e reconhecer o avanço.','I tied missions to coursework and used the character to guide students and recognize progress.'],
 ['Protótipo conceitual. O próximo passo é testar com alunos se eles identificam a próxima ação.','Concept prototype. Student testing is the next step to see whether learners can identify their next action.']],
 case:[
 ['Dar visibilidade às disciplinas, às provas e ao progresso em uma única página.','Make courses, exams and progress visible in one place.'],
 ['Redesenhei os fluxos e a interface da sala virtual com o Lift 2.0.','I redesigned classroom flows and interfaces using Lift 2.0.'],
 ['Priorizei a retomada dos estudos e os prazos em vez de exigir que o aluno procurasse cada serviço.','I prioritized resuming studies and checking deadlines to reduce navigation between services.'],
 ['90% de satisfação na pesquisa realizada após a entrega.','90% satisfaction in the post-launch survey.']],
 'lab-virtual':[
 ['Viabilizar atividades práticas no ensino remoto com acesso pelo celular.','Make practical activities accessible on mobile for remote learners.'],
 ['Conduzi a pesquisa e desenhei a experiência e o protótipo em um projeto de três meses.','I conducted research and designed the experience and prototype in a three-month project.'],
 ['Organizei a simulação em etapas curtas, com orientação e retorno ao aluno.','I broke the simulation into short steps with guidance and feedback.'],
 ['A substituição do fornecedor indicou economia anual projetada superior a R$ 2 milhões.','Replacing the vendor was projected to save over R$2 million per year.']],
 'lxd-creator':[
 ['Reduzir as trocas entre três ferramentas de produção de conteúdo.','Reduce switching between three content production tools.'],
 ['Conduzi o discovery, defini a arquitetura e documentei o fluxo para engenharia.','I led discovery, shaped the architecture and documented the flow for engineering.'],
 ['Reuni edição, revisão e publicação em um fluxo com prévia do conteúdo.','I combined editing, review and publishing in one workflow with a preview.'],
 ['A produtividade chegou a 2,5 vezes a do fluxo anterior.','Productivity reached 2.5 times the previous level.']],
 cubicare:[
 ['Saber o que preparar para as refeições infantis com o estoque disponível.','Plan children’s meals around the portions already available.'],
 ['Criei o produto e acompanhei o uso do MVP na rotina familiar.','I built the product and tested the MVP in daily family life.'],
 ['Usei cubos como unidade de estoque para simplificar a montagem das refeições.','I used cubes as inventory units to simplify meal planning.'],
 ['O uso próprio orientou os ajustes de registro e consulta. Os aprendizados são qualitativos.','Personal use informed changes to logging and inventory. Findings are qualitative.']]
};
const fields=['challenge','role','decision','result'],labels=t(['Desafio','Minha contribuição','Decisão de design','Resultado e evidência'],['Challenge','My contribution','Design decision','Outcome and evidence']);
let summary,show,feedback,custom={},profile={};
function paragraph(i){return custom[fields[i]]||projects[id][i][Number(en)]}
function dialog(label){
 const d=el('dialog','jp-dialog');d.setAttribute('aria-label',label);document.body.append(d);
 const bar=el('div','jp-actions');bar.append(button(t('Fechar','Close'),()=>d.close()));d.append(bar);
 d.addEventListener('close',()=>d.remove());return d;
}
function present(){
 event('present');const d=dialog(t('Apresentação','Presentation')),stage=el('div','jp-stage'),foot=el('div','jp-actions');
 stage.setAttribute('aria-live','polite');const prev=button(t('Anterior','Previous'),()=>step(-1)),next=button(t('Próximo','Next'),()=>step(1)),count=el('span','');
 let i=0;
 function step(delta){i=Math.max(0,Math.min(5,i+delta));prev.disabled=i===0;next.disabled=i===5;count.textContent=(i+1)+' / 6';
 stage.innerHTML='<small>'+names[id]+'</small><h2>'+escapeText(i===0?$('.deck').textContent:i===5?t('O que aprendi','What I learned'):labels[i-1])+'</h2>';
 if(!i)stage.append($('.cover-media img').cloneNode());else{const p=el('p','');p.textContent=i===5?($('.case-body .case-section:last-of-type li')?.textContent||$('.case-body .case-section:last-of-type p')?.textContent||$('.lead').textContent):paragraph(i-1);stage.append(p)}}
 foot.append(prev,count,next);d.append(stage,foot);d.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}});step(0);d.showModal()
}
function updateSummary(){
 summary.innerHTML=fields.map((key,i)=>'<div><dt>'+labels[i]+'</dt><dd>'+escapeText(paragraph(i))+'</dd></div>').join('');
 if(custom.extra){const box=el('div','jp-extra');box.textContent=custom.extra;summary.append(box)}
}
if(isCase&&projects[id]){
 const intro=$('.case-cover'),mins=Math.max(1,Math.ceil($('.case-body').textContent.trim().split(/\s+/).length/210));
 const bar=el('div','jp-actions jp-toolbar','<span>'+mins+t(' min de leitura',' min read')+'</span>');
 const quick=el('details','jp-summary','<summary>'+t('Resumo executivo','Executive summary')+'</summary>');
 summary=el('dl','jp-grid');quick.append(summary);updateSummary();
 const result=(id==='cubicare'&&en?$('#case-section-7'):null)||all('.case-section').find(e=>/^(impacto|impact|entregáveis|deliverables)$/i.test($('.case-section-label',e)?.textContent.trim()))||$('.case-section:last-of-type');
 const jump=(label,target)=>{
   const a=el('a','jp-btn',label);
   a.href='#'+target.id;
   target.tabIndex=-1;
   return a;
 };
 bar.append(jump(id==='lumi'?t('Entregas','Deliverables'):t('Resultados','Outcomes'),result),
   jump(t('Decisões','Decisions'),$('#decision')),
   button(t('Testar demo','Try demo'),()=>{
     const demo=$('#demo');demo.open=true;
     $('summary',demo).focus({preventScroll:true});
     demo.scrollIntoView({block:'start'});
   }),
   button(t('Apresentar','Present'),present),
   button(t('Copiar link','Copy link'),()=>{event('share');copy(location.href.split('#')[0])}));
 intro.append(bar,quick);
 const deep=el('a','jp-link',t('Ver no estudo de caso','Read the case study'));deep.href='#'+result.id;quick.append(deep);
 const top=button(t('Voltar ao topo','Back to top'),()=>{window.scrollTo(0,0);$('.back-link')?.focus({preventScroll:true})});$('.case-contact').append(top);
 const demo=el('details','jp-demo container','<summary>'+t('Explorar a solução','Explore the solution')+' · '+names[id]+'</summary>');
 demo.id='demo';$('.case-cover-metrics').before(demo);
 demo.ontoggle=()=>{if(demo.open&&!$('.jp-device',demo)){event('demo');buildDemo(demo)}};
 if(location.hash==='#demo')demo.open=true;
 feedback=el('details','jp-feedback container','<summary>'+t('Deixar uma avaliação','Leave feedback')+'</summary>');
 $('.case-contact').before(feedback);
}
function buildDemo(d){
 const p=el('p','jp-hint',t('Demonstração ilustrativa com dados fictícios. As ações ficam nesta página.','Illustrative demo with sample data. Actions stay on this page.'));
 const device=el('div','jp-device'),controls=el('div','jp-actions'),body=el('div','jp-screen');
 const caption=el('p','jp-hint');device.append(el('strong','jp-brand',names[id]),body);
 let layout=0;
 const sizes=t(['Computador','Tablet','Celular'],['Desktop','Tablet','Mobile']);
 const setSize=i=>{layout=(i+3)%3;device.dataset.size=layout;all('button',controls).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===layout)));caption.textContent=sizes[layout]+' · '+t('A largura se adapta ao espaço disponível.','Width adjusts to available space.')};
 sizes.forEach((label,i)=>controls.append(button(label,()=>setSize(i))));
 controls.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();setSize(layout+(e.key==='ArrowLeft'?-1:1));controls.children[layout].focus()}};
 let x=0;device.ontouchstart=e=>x=e.touches[0].clientX;device.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>80&&!e.target.closest('input,button,textarea,select'))setSize(layout+Math.sign(-dx))};
 const frame=el('div','jp-frame');frame.append(device);
 const enlarge=button(t('Ampliar','Expand'),()=>{const win=dialog(names[id]);win.append(frame);win.onclose=()=>caption.before(frame);win.showModal()});
 d.append(p,controls,frame,caption,enlarge);setSize(0);
 const heading=v=>el('h3','',v),row=()=>el('div','jp-actions'),note=el('p','jp-status');note.setAttribute('aria-live','polite');
 const action=(label,fn)=>{const b=button(label,()=>{event('demo');fn()});b.classList.add('jp-primary');return b};
 if(id==='lift-case'){
  const brands={Lift:'#0B0B0C',Ibmec:'#003B5C','Estácio':'#0057A8',IDOMED:'#0B5E55'};
  const group=row(),control=row(),sample=button(t('Continuar','Continue'),()=>note.textContent=t('Ação concluída','Action completed')),badge=el('span','jp-chip','brand.primary');
  let color=brands.Lift,state=0;
  const states=t(['Padrão','Hover','Pressionado','Desabilitado'],['Default','Hover','Pressed','Disabled']);
  function paint(){body.style.setProperty('--brand',color);sample.style.background=state===3?'#6b7280':color===brands.Lift?'linear-gradient(110deg, '+color+', #39393D)':color;sample.style.filter='brightness('+[1,.86,.72,1][state]+')';sample.disabled=state===3;sample.style.color='#fff';badge.textContent='brand.primary · '+color;note.textContent=states[state];all('button',group).forEach(b=>b.setAttribute('aria-pressed',String(brands[b.textContent]===color)));all('button',control).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state)))}
  Object.entries(brands).forEach(([n,c])=>group.append(button(n,()=>{color=c;paint()})));states.forEach((v,i)=>control.append(button(v,()=>{state=i;paint()})));
  body.append(heading(t('Tema e estados','Theme and states')),group,badge,control,sample,note);paint()
 }else if(id==='case'){
  const tasks=t(['Continuar aula','Provas','Minhas notas'],['Resume lesson','Exams','Grades']),group=row(),detail=el('div','jp-tile');
  const showTask=i=>{detail.innerHTML='<strong>'+tasks[i]+'</strong><p>'+t(['Design de interação · Aula 4 de 6','Avaliação de Design · Sexta, 14h','Trabalho de pesquisa · 8,5 / 10'],['Interaction design · Lesson 4 of 6','Design exam · Friday, 2 pm','Research paper · 8.5 / 10'])[i]+'</p>';all('button',group).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))};
  tasks.forEach((v,i)=>group.append(button(v,()=>showTask(i))));body.append(heading(t('Minha sala virtual','My virtual classroom')),group,detail);showTask(0)
 }else if(id==='lumi'||id==='lab-virtual'){
  const lumi=id==='lumi',steps=lumi?t(['Escolher meta','Concluir aula','Revisar progresso'],['Choose a goal','Complete lesson','Review progress']):t(['Abrir cenário','Explorar a sala','Revisar tentativa'],['Open scenario','Explore room','Review attempt']);
  let i=0;const progress=el('progress','');progress.max=3;progress.setAttribute('aria-label',t('Progresso','Progress'));const label=heading('');
  const next=action('',()=>{i=(i+1)%4;render()});
  const render=()=>{progress.value=i;label.textContent=lumi?t('Minha jornada','My journey'):t('Laboratório de enfermagem','Nursing lab');next.textContent=steps[i]||t('Recomeçar','Restart');note.textContent=i===3?(lumi?t('Conquista desbloqueada · Primeiro ciclo','Achievement unlocked · First cycle'):t('Simulação concluída. Você pode repetir o cenário.','Simulation complete. You can replay the scenario.')):i+' / 3 · '+(lumi?t(['Monte sua rotina','Meta definida. Sua aula está disponível.','Aula concluída. Confira seu avanço.'],['Plan your routine','Goal set. Your lesson is ready.','Lesson finished. Review your progress.']):t(['Escolha uma atividade no ambiente virtual.','Cenário carregado. Veja as áreas interativas.','Sala explorada. Veja o resumo da sessão.'],['Choose an activity in the virtual environment.','Scenario ready. Explore interactive areas.','Room explored. View your session summary.']))[i]};
  body.append(label,progress,note,next);render()
 }else if(id==='lxd-creator'){
  const field=el('textarea',''),out=el('article','jp-tile'),actions=row();field.setAttribute('aria-label',t('Conteúdo da aula','Lesson text'));field.maxLength=450;field.value=t('Nesta aula, vamos explorar os fundamentos do design de interação.','In this lesson we explore the foundations of interaction design.');
  const publish=action(t('Publicar na demo','Publish in demo'),()=>{note.textContent=t('Aula publicada apenas nesta demonstração.','Published only in this demo.');publish.disabled=true});
  const review=button(t('Revisar','Review'),()=>{out.textContent=field.value;publish.disabled=!field.value.trim();note.textContent=publish.disabled?t('Escreva um texto primeiro.','Enter some text first.'):t('Prévia pronta para publicação.','Preview ready to publish.')});
  field.oninput=()=>{publish.disabled=true;out.textContent='';note.textContent=''};publish.disabled=true;actions.append(review,publish);body.append(heading(t('Editor de aula','Lesson editor')),field,actions,out,note)
 }else{
  const stock=[4,3,2],items=t(['Abóbora','Brócolis','Cenoura'],['Pumpkin','Broccoli','Carrot']),grid=el('div','jp-stock');
  const render=()=>{grid.replaceChildren();items.forEach((name,i)=>{const tile=el('div','jp-tile','<strong>'+name+' · '+stock[i]+'</strong>');const minus=button(t('Usar','Use'),()=>{stock[i]--;render()}),plus=button(t('Adicionar','Add'),()=>{stock[i]++;render()});minus.disabled=!stock[i];tile.append(minus,plus);grid.append(tile)});note.textContent=stock.reduce((a,b)=>a+b,0)+t(' cubos disponíveis',' cubes available')};
  body.append(heading(t('Estoque de porções','Portion inventory')),grid,note);render()
 }
 if(['case','lift-case','lxd-creator'].includes(id)){
  const before=t({'case':['Menu de serviços','Disciplinas','Calendário','Avaliações'],'lift-case':['Mesmo valor, usos diferentes','Um token compartilhado','Botão e link vinculados','Ambos mudam'],'lxd-creator':['Três ferramentas','Redação','Planilha','CMS']},{'case':['Service menu','Courses','Calendar','Assessments'],'lift-case':['One value, different uses','One shared token','Button and link tied together','Both change'],'lxd-creator':['Three tools','Draft','Spreadsheet','CMS']})[id];
  const after=t({'case':['Sua próxima aula','Retomar aula 4','Prova na sexta','Ver progresso'],'lift-case':['Usos independentes','Mesma cor de marca','Tokens de uso distintos','Só o botão muda'],'lxd-creator':['Editor unificado','Editar','Revisar','Publicar']},{'case':['Your next lesson','Continue lesson 4','Exam on Friday','View progress'],'lift-case':['Independent uses','Same brand color','Separate usage tokens','Only the button changes'],'lxd-creator':['One editor','Edit','Review','Publish']})[id];
  const compare=el('div','jp-compare','<h3>'+t('Antes e depois','Before and after')+'</h3>');
  const grid=el('div','flow-pair');
  [before,after].forEach((v,i)=>{
    const title=i?t('Depois','After'):t('Antes','Before');
    grid.append(el('div','flow-example','<small>'+title+'</small><h4>'+v[0]+'</h4><ul>'+v.slice(1).map(x=>'<li>'+x+'</li>').join('')+'</ul>'))
  });
  compare.append(grid);d.append(compare)

 }
}
const defaultMail='Joaopg.coelho@gmail.com';
const footer=$('.site-footer'),tools=el('div','jp-actions jp-contact');
function contact(){
 const mail=profile.email||defaultMail;
 tools.replaceChildren();const a=el('a','jp-link');a.href='mailto:'+mail;a.textContent=mail;
 tools.append(a,button(t('Copiar e-mail','Copy email'),()=>{event('contact');copy(mail)}));
 if(profile.availability){const info=el('p','');info.textContent=profile.availability;tools.prepend(info)}
 ($('.contact-tools')||$('.case-contact')||footer).append(tools);
}
contact();
function review(){
 if(!feedback)return;
 const mail=profile.email||defaultMail,form=el('form','jp-form');
 const field=el('textarea','');field.required=true;field.maxLength=1200;field.setAttribute('aria-label',t('Sua avaliação','Your feedback'));
 const hint=el('p','jp-hint',t('O que ficou claro? O que ainda falta entender? Evite dados pessoais.','What was clear? What needs more detail? Please omit personal information.'));
 const send=el('button','jp-btn',hosted?t('Enviar avaliação','Send feedback'):t('Preparar e-mail','Draft email'));
 const status=el('p','jp-status');status.setAttribute('role','status');
 const draft=()=>{location.href='mailto:'+mail+'?subject='+encodeURIComponent('Feedback · '+names[id])+'&body='+encodeURIComponent(field.value);status.textContent=t('Conclua o envio no seu aplicativo de e-mail.','Finish sending in your email app.')};
 form.onsubmit=async e=>{e.preventDefault();if(!field.value.trim())return;if(!hosted)return draft();send.disabled=true;
 try{await api('feedback',{message:field.value});field.value='';status.textContent=t('Obrigado! Avaliação recebida.','Thanks! Feedback received.')}catch{status.textContent=t('Envio indisponível. ','Sending unavailable. ');status.append(button(t('Usar e-mail','Use email'),draft))}finally{send.disabled=false}};
 form.append(hint,field,send,status);feedback.append(form)
}
function unlock(){
 const section=el('details','jp-feedback container','<summary>'+t('Material complementar protegido','Protected additional material')+'</summary>');
 const form=el('form','jp-form','<input type="password" autocomplete="off" required aria-label="'+t('Senha','Password')+'"><button class="jp-btn">'+t('Acessar','Unlock')+'</button>');
 const status=el('p','jp-extra');form.onsubmit=async e=>{e.preventDefault();try{const r=await api('unlock',{password:$('input',form).value});status.textContent=r.secret;form.reset()}catch{status.textContent=t('Não foi possível abrir o material. Verifique a senha.','Could not unlock. Check your password.')}};
 section.append(form,status);feedback.before(section)
}
const admin=async()=>{
 const d=dialog('Painel privado'),main=el('div','jp-admin');d.append(main);d.showModal();
 main.textContent='Carregando…';
 let data;try{data=await api('admin')}catch{main.textContent='Não foi possível carregar os dados.';return}
 main.innerHTML='<h2>Painel privado</h2><p>Apenas este Sites · Dados agregados de quem aceitou a medição. As visitas no GitHub não entram aqui.</p>';
 const stats=el('section','jp-stats','<h3>Desempenho</h3>'),period=el('select','','<option value="30">30 dias</option><option value="7">7 dias</option><option value="1">Hoje</option>');period.setAttribute('aria-label','Período');const numbers=el('div','jp-table');
 const report=()=>{
 const rows={},sources={};const cutoff=new Date(Date.now()-(Number(period.value)-1)*86400000).toISOString().slice(0,10);
 for(const entry of data.stats){const [date,key,mode,event,source]=entry.id.split('|');if(date<cutoff)continue;const label=key+' · '+mode;const row=rows[label]||={};row[event]=(row[event]||0)+entry.total;if(event==='view')sources[source]=(sources[source]||0)+entry.total}
 numbers.innerHTML='<table><thead><tr><th>Página e foco</th><th>Visitas</th><th>Tempo médio</th><th>Leitura ≥90%</th><th>Interações</th><th>CV</th><th>Contato</th><th>Links</th><th>Apresentações</th></tr></thead><tbody>'+Object.entries(rows).map(([k,r])=>'<tr><td>'+escapeText(k)+'</td><td>'+(r.view||0)+'</td><td>'+Math.round((r.time||0)/(r.view||1))+'s</td><td>'+Math.round(100*(r.finish||0)/(r.view||1))+'%</td>'+['demo','cv','contact','share','present'].map(v=>'<td>'+(r[v]||0)+'</td>').join('')+'</tr>').join('')+'</tbody></table><p>'+ (Object.keys(rows).length?'Origem · '+Object.entries(sources).map(([k,v])=>escapeText(k)+' '+v).join(' · '):'Sem eventos registrados neste período.')+'</p>'
 };period.onchange=report;report();stats.append(period,numbers);main.append(stats);
 const reviews=el('section','','<h3>Avaliações recebidas</h3>');if(!data.reviews.length)reviews.append('Nenhuma avaliação recebida.');
 data.reviews.forEach(r=>{const block=el('article','jp-tile');block.textContent=r.date.slice(0,10)+' · '+r.page+' · '+r.message;block.append(button('Excluir',async()=>{if(confirm('Excluir esta avaliação?')){try{await api('remove',{review:r.id});block.remove()}catch{block.append('Não foi possível excluir.')}}}));reviews.append(block)});main.append(reviews);
 const editor=el('section','','<h3>Editor de conteúdo</h3><p>As alterações valem no Sites para o idioma escolhido. Campos vazios mantêm o texto original. O GitHub continua com a versão publicada no código.</p>');
 const options=el('select','');options.setAttribute('aria-label','Página e idioma');
 for(const locale of ['pt','en'])for(const [slug,label] of Object.entries({home:'Início e contato',...names}))options.add(new Option(locale.toUpperCase()+' · '+label,locale+'/'+slug));
 options.value=lang+'/'+(names[id]?id:'home');const form=el('form','jp-form');editor.append(options,form);main.append(editor);
 let dirty=false;
 function edit(){
  const [locale,slug]=options.value.split('/'),saved=data.content.find(r=>r.id===options.value),body=JSON.parse(saved?.body||'{}');
  form.replaceChildren();const inputs={};
  const home=slug==='home';
  const fieldsToEdit=home?{intro:'Apresentação geral',availability:'Disponibilidade',email:'E-mail de contato'}:{intro:'Abertura do case',challenge:'Desafio',role:'Minha contribuição',decision:'Decisão',result:'Resultado',extra:'Bloco complementar'};
  const add=(field,label,kind='textarea')=>{const wrap=el('label','',label);const input=el(kind==='textarea'?'textarea':'input','');if(kind!=='textarea')input.type=kind;input.maxLength=field==='extra'?4000:field==='secret'?6000:650;input.value=body[field]||'';wrap.append(input);form.append(wrap);return input};
  for(const [key,label] of Object.entries(fieldsToEdit))inputs[key]=add(key,label,key==='email'?'email':'textarea');
  const status=el('p','jp-status');status.setAttribute('role','status');
  const assist=button('Revisar com IA',async()=>{
   const content=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value||v.placeholder]));
   const promptText='Revise em '+locale+' a narrativa de '+(names[slug]||'portfólio')+'. Use primeira pessoa, preserve o status dos dados e não invente métricas. Retorne apenas JSON com as mesmas chaves, até 600 caracteres por campo. '+JSON.stringify(content);
   let answer='';
   try{
    const ai=window.LanguageModel;
    if(!ai||await ai.availability()!=='available')throw Error();
    const session=await ai.create();try{answer=await session.prompt(promptText)}finally{session.destroy()}
   }catch{await copy(promptText);status.textContent='Copiei o pedido de revisão. Cole no ChatGPT e insira a resposta abaixo para revisar antes de salvar.'}
   const box=el('textarea','');box.setAttribute('aria-label','Resposta da IA em JSON');box.value=answer;
   const apply=button('Usar como rascunho',()=>{try{const v=JSON.parse(box.value.replace(/^\x60{3}(json)?|\x60{3}$/g,'').trim());for(const [k,input] of Object.entries(inputs))if(typeof v[k]==='string')input.value=v[k].slice(0,input.maxLength);box.remove();apply.remove();status.textContent='Revise o rascunho e salve.'}catch{status.textContent='Confira o JSON recebido.'}});assist.after(box,apply)
  });
  if(!home){for(const [k,input] of Object.entries(inputs)){const n=fields.indexOf(k);if(n>=0)input.placeholder=projects[slug][n][Number(locale==='en')]}form.append(assist)}
  let secret,password;
  if(!home){form.append(el('p','jp-hint','Somente o texto complementar abaixo fica protegido por senha. Apagar o texto remove esse complemento.'));secret=add('secret','Material privado');secret.value=saved?.secret||'';password=add('password','Nova senha (mínimo de 12 caracteres)','password');password.autocomplete='new-password';password.minLength=12}
  const save=el('button','jp-btn jp-primary','Salvar no Sites');form.append(save,status);
  form.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{
   const value=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value]));
   await api('save',{lang:locale,id:slug,body:value,secret:secret?.value||'',password:password?.value||''});
   const entry={id:locale+'/'+slug,body:JSON.stringify(value),secret:secret?.value};data.content=data.content.filter(v=>v.id!==entry.id).concat(entry);if(password)password.value='';status.textContent='Salvo. Feche o painel para atualizar a página.';dirty=true
  }catch{status.textContent='Não foi possível salvar. Confira os campos e a senha.'}finally{save.disabled=false}}
 }
 options.onchange=edit;edit();d.addEventListener('close',()=>{if(dirty)location.reload()});
};
async function init(){
 if(hosted)try{
  const data=await api('read');
  const row=k=>data.content.find(r=>r.id===lang+'/'+k);
  profile=JSON.parse(row('home')?.body||'{}');custom=JSON.parse(row(id)?.body||'{}');
  if(home&&mode==='general'&&profile.intro)$('.hero-sub').textContent=profile.intro;
  if(isCase){if(custom.intro)$('.lead').textContent=custom.intro;updateSummary();if(row(id)?.locked)unlock()}
  contact();
  if(data.owner){footer.append(button('Painel privado',admin));if(location.hash==='#painel')admin()}
  const consent=el('details','jp-consent','<summary>'+t('Privacidade e métricas','Privacy and metrics')+'</summary><p>'+t('Permitir contagem de acessos, origem por categoria, tempo de leitura e cliques? Sem identificadores pessoais.','Allow aggregated page views, source categories, reading time and clicks? No personal identifiers.')+'</p>');
  const choose=v=>{try{localStorage.setItem('jp-metrics',v)}catch{}if(v==='yes')begin();else{enabled=false;since=0}consent.open=false;tell(t('Preferência registrada','Preference saved'))};
  consent.append(button(t('Permitir','Allow'),()=>choose('yes')),button(t('Recusar','Decline'),()=>choose('no')));footer.append(consent);
  try{if(localStorage.getItem('jp-metrics')==='yes')begin()}catch{}
 }catch{}
 review()
}
init();
})();
