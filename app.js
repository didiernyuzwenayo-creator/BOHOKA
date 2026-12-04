(async function(){
async function loadSupabaseLibrary(){
 if(window.supabase?.createClient)return true;
 const urls=['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2','https://unpkg.com/@supabase/supabase-js@2'];
 for(const src of urls){
  try{await new Promise((resolve,reject)=>{const script=document.createElement('script');let settled=false;const timeout=setTimeout(()=>{if(settled)return;settled=true;script.remove();reject(new Error('Library timeout'));},2500);script.src=src;script.async=true;script.onload=()=>{if(settled)return;settled=true;clearTimeout(timeout);resolve();};script.onerror=()=>{if(settled)return;settled=true;clearTimeout(timeout);reject(new Error('Library load failed'));};document.head.appendChild(script);});if(window.supabase?.createClient)return true;}catch(_){}
 }
 return !!window.supabase?.createClient;
}
const SUPABASE_URL='https://zvaphdmxnokzrtvxwoom.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_eoSRwwJiuk-pEwXI2a6n9Q_OG2qDFGw';
let supabase=null;
const supabaseReady=loadSupabaseLibrary().then(()=>{
 const createClient=window.supabase?.createClient;
 if(createClient)supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
 return supabase;
}).catch(()=>null);
async function authRest(path,payload){const response=await fetch(SUPABASE_URL+'/auth/v1/'+path,{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify(payload)});const data=await response.json().catch(()=>({}));if(!response.ok){const error=new Error(data.msg||data.message||data.error_description||data.error||'Serivisi yo kwinjira yanze.');error.status=response.status;error.code=data.code||data.error_code;throw error;}return data;}
const $=s=>document.querySelector(s);const toast=$('#toast');let timer;let authMode='login';
function notify(msg){toast.textContent=msg;toast.style.display='block';clearTimeout(timer);timer=setTimeout(()=>toast.style.display='none',5000)}
$('#year').textContent=new Date().getFullYear();
document.querySelectorAll('[data-topic-open]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();openTopic(link.dataset.topicOpen);}));
function openTopic(name){document.querySelectorAll('.topic-page').forEach(p=>p.hidden=true);const page=$('#topic-'+name);if(!page)return;document.querySelectorAll('.primary-intro,.primary-cards,.hero,.secondary-links,.forms,.safety').forEach(el=>el.hidden=true);page.hidden=false;history.replaceState(null,'','#topic-'+name);window.scrollTo({top:0,behavior:'smooth'});}
function closeTopic(){document.querySelectorAll('.topic-page').forEach(p=>p.hidden=true);document.querySelectorAll('.primary-intro,.primary-cards,.hero,.secondary-links,.forms,.safety').forEach(el=>el.hidden=false);history.replaceState(null,'',location.pathname);window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('[data-topic-back]').forEach(b=>b.addEventListener('click',closeTopic));
$('#menuBtn').addEventListener('click',()=>{const opened=$('#nav').classList.toggle('open');$('#menuBtn').setAttribute('aria-expanded',String(opened));});
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');}));
document.querySelectorAll('[data-auth]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();setAuthMode('login');$('#authDialog').showModal()}));
let currentSession=null;
function refreshAuthButtons(session){
 currentSession=session;
 // Once signed in, remove sign-in/sign-up prompts from the page.
 const loginBtn=$('#loginTop');
 const signupBtn=$('#signupTop');
 if(loginBtn)loginBtn.hidden=!!session;
 if(signupBtn)signupBtn.hidden=!!session;
 document.querySelectorAll('[data-auth-action]').forEach(btn=>{btn.hidden=!!session;});
 document.querySelectorAll('[data-auth]').forEach(btn=>btn.textContent=session?'Konti yanjye':'Iyandikishe');
}
document.querySelectorAll('[data-auth-action]').forEach(b=>b.addEventListener('click',e=>{
 e.preventDefault();$('#nav').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');
 setAuthMode(b.dataset.authAction);
 openAuthDialog();
}));
$('#closeAuth').addEventListener('click',()=>$('#authDialog').close());
function openAuthDialog(){const d=$('#authDialog');if(typeof d.showModal==='function'){if(!d.open)d.showModal();}else{d.setAttribute('open','');d.style.display='block';}}
function setAuthMode(mode){
 authMode=mode;
 $('#authForm').hidden=false;
 $('#authToggle').hidden=false;
 $('#authTitle').textContent=mode==='login'?'Injira kuri BOHOKA':'Fungura konti ya BOHOKA';
 $('#authSubmit').textContent=mode==='login'?'Injira':'Iyandikishe';
 $('#nameWrap').hidden=mode!=='signup';$('#authName').required=mode==='signup';$('#ageWrap').hidden=mode!=='signup';$('#authAge').required=mode==='signup';
 $('#emailWrap').hidden=false;$('#authEmail').required=true;
 $('#passwordWrap').hidden=false;$('#authPassword').required=true;
 $('#showPassword').closest('label').hidden=false;
 $('#authToggle').hidden=false;
 $('#authToggle').textContent=mode==='login'?'Nta konti ufite? Iyandikishe':'Usanzwe ufite konti? Injira';
 $('#authMessage').textContent='';
}
$('#authToggle').addEventListener('click',()=>setAuthMode(authMode==='login'?'signup':'login'));
$('#showPassword').addEventListener('change',e=>{$('#authPassword').type=e.target.checked?'text':'password'});
$('#authForm').addEventListener('submit',async e=>{
 e.preventDefault();$('#authSubmit').disabled=true;$('#authMessage').textContent='Turimo kugenzura...';
 try{
  await supabaseReady;
  if(!supabase)throw new Error('Serivisi yo gufungura konti ntiri kuboneka ubu. Reba internet wongere ugerageze.');
  const email=$('#authEmail').value.trim().toLowerCase();
  if(!email || !email.includes('@') || !email.split('@')[1]?.includes('.') || /\s/.test(email))throw new Error('Andika email ikora neza.');
  const password=$('#authPassword').value;
  if(authMode==='signup'){
   const username=$('#authName').value.trim();
   if(!/^[A-Za-z0-9_.]{3,30}$/.test(username))throw new Error('Username igomba kugira inyuguti cyangwa imibare 3–30; ushobora gukoresha _ na .');
   const age=Number($('#authAge').value);if(!Number.isInteger(age)||age<13||age>100)throw new Error('Hitamo imyaka iri hagati ya 13 na 100.');
   const signupPayload={email,password,options:{data:{username,display_name:username,age},emailRedirectTo:location.origin+location.pathname}};
   const {data,error}=supabase?await supabase.auth.signUp(signupPayload):{data:await authRest('signup?redirect_to='+encodeURIComponent(location.origin+location.pathname),{email,password,data:{username,display_name:username,age}}),error:null};
   if(error)throw error;
   if(data.session){$('#authDialog').close();notify('Konti yawe yafunguwe neza.');}
   else{$('#authForm').hidden=true;$('#authToggle').hidden=true;$('#authTitle').textContent='Emeza email yawe';$('#authMessage').textContent='Kwiyandikisha byakiriwe neza. Twohereje email yo kwemeza konti yawe. Fungura email yawe, ukande ku murongo wo kwemeza, hanyuma ugaruke kuri BOHOKA winjire. Nta kindi usabwa hano.';notify('Reba muri email yawe kugira ngo wemeze konti.');}
  }else{
   const {error}=supabase?await supabase.auth.signInWithPassword({email,password}):{error:null,...(await authRest('token?grant_type=password',{email,password}))};
   if(error)throw error;$('#authDialog').close();notify('Winjiye muri BOHOKA.');
  }
 }catch(err){const raw=String(err?.message||'');const low=raw.toLowerCase();$('#authMessage').textContent=low.includes('invalid login credentials')?'Email cyangwa ijambo ry’ibanga si byo. Ongera ugerageze.':low.includes('email not confirmed')?'Banza wemeze konti ukoresheje email twakwoherereje.':low.includes('user already registered')?'Iyi email isanzwe ifite konti. Hitamo Injira cyangwa ukoreshe indi email.':low.includes('redirect_to')?'Aderesi BOHOKA igarukiraho ntiremererwa muri Supabase. Turimo kuyitunganya; gerageza nyuma.':low.includes('email rate limit')?'BOHOKA yohereje email nyinshi mu gihe gito. Tegereza gato wongere ugerageze.':low.includes('failed to fetch')||low.includes('network')?'Internet cyangwa serivisi yo kwinjira ntiboneka. Fungura Chrome, genzura internet wongere ugerageze.':raw||'Habaye ikibazo. Ongera ugerageze.'}
 finally{$('#authSubmit').disabled=false}
});
async function loadStories(){await supabaseReady;const box=$('#storiesList');if(!supabase){box.innerHTML='<p class="muted">Ntitwashoboye guhuza serivisi y’inkuru. Reba internet wongere ugerageze.</p>';return}try{const {data,error}=await supabase.from('stories').select('id,title,body,anonymous,created_at').eq('status','published').order('created_at',{ascending:false}).limit(10);if(error)throw error;box.replaceChildren();if(!data.length){box.innerHTML='<p class="muted">Nta nkuru irashyirwa ahagaragara. Inkuru zizajya zigaragara nyuma yo gusuzumwa.</p>';return}data.forEach(item=>{const el=document.createElement('article');el.className='feed-item';const title=document.createElement('h3');title.textContent=item.title;const body=document.createElement('p');body.textContent=item.body;const meta=document.createElement('small');meta.textContent=(item.anonymous?'Byasangiwe mu ibanga':'Inkuru yasangijwe')+' · '+new Date(item.created_at).toLocaleDateString('rw-RW');el.append(title,body,meta);box.append(el)})}catch(e){box.innerHTML='<p class="muted">Inkuru ntizibashije kwerekanwa ubu.</p>'}}
async function loadQuestions(){await supabaseReady;const box=$('#questionsList');if(!supabase){box.innerHTML='<p class="muted">Ntitwashoboye guhuza serivisi y’ibibazo. Reba internet wongere ugerageze.</p>';return}try{const {data,error}=await supabase.from('advice_questions').select('id,title,body,created_at').eq('status','published').order('created_at',{ascending:false}).limit(10);if(error)throw error;box.replaceChildren();if(!data.length){box.innerHTML='<p class="muted">Nta kibazo cyasohotse kirahari.</p>';return}data.forEach(item=>{const el=document.createElement('article');el.className='feed-item';const title=document.createElement('h3');title.textContent=item.title;const body=document.createElement('p');body.textContent=item.body;el.append(title,body);box.append(el)})}catch(e){box.innerHTML='<p class="muted">Ibibazo ntibyabashije kwerekanwa ubu.</p>'}}
async function submitOwned(form,table,fields){form.addEventListener('submit',async e=>{e.preventDefault();await supabaseReady;if(!supabase){notify('Serivisi ntiri kuboneka. Reba internet wongere ugerageze.');return}try{const {data:{user}}=await supabase.auth.getUser();if(!user){$('#authDialog').showModal();notify('Banza winjire cyangwa wiyandikishe.');return}const values=fields();const {error}=await supabase.from(table).insert({...values,author_id:user.id});if(error)throw error;form.reset();notify('Byakiriwe. Bizasuzumwa mbere yo gushyirwa ahagaragara.')}catch(err){notify('Ntibyoherejwe: '+(err.message||'ongera ugerageze.'))}})}
submitOwned(document.querySelector('#share-story form'),'stories',()=>({title:document.querySelector('#share-story input').value.trim(),body:document.querySelector('#share-story textarea').value.trim(),anonymous:document.querySelector('#share-story input[type=checkbox]').checked}));
submitOwned(document.querySelector('#ask-advice form'),'advice_questions',()=>({title:document.querySelector('#ask-advice input').value.trim(),body:document.querySelector('#ask-advice textarea').value.trim()}));
submitOwned(document.querySelector('#ownerContactForm'),'owner_contact_requests',()=>({message:$('#ownerMessage').value.trim(),preferred_method:$('#ownerMethod').value}));
supabaseReady.then(client=>{if(client){client.auth.onAuthStateChange((_event,session)=>refreshAuthButtons(session));client.auth.getSession().then(({data})=>refreshAuthButtons(data.session)).catch(()=>refreshAuthButtons(null));}else{refreshAuthButtons(null);$('#authMessage').textContent='Serivisi yo kwinjira ntiri kuboneka. Reba internet wongere ugerageze.';}});
loadStories();loadQuestions();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
