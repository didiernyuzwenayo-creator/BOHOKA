const createClient=window.supabase?.createClient;
const SUPABASE_URL='https://zvaphdmxnokzrtvxwoom.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_eoSRwwJiuk-pEwXI2a6n9Q_OG2qDFGw';
const supabase=createClient?createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY):null;
const $=s=>document.querySelector(s);const toast=$('#toast');let timer;let authMode='login';
function notify(msg){toast.textContent=msg;toast.style.display='block';clearTimeout(timer);timer=setTimeout(()=>toast.style.display='none',5000)}
$('#year').textContent=new Date().getFullYear();
$('#menuBtn').addEventListener('click',()=>{const opened=$('#nav').classList.toggle('open');$('#menuBtn').setAttribute('aria-expanded',String(opened));});
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');}));
document.querySelectorAll('[data-auth]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();setAuthMode('login');$('#authDialog').showModal()}));
let currentSession=null;
function refreshAuthButtons(session){
 currentSession=session;
 // Keep both account actions visible at all times, as requested.
 const loginBtn=$('#loginTop');
 const signupBtn=$('#signupTop');
 if(loginBtn){loginBtn.textContent='Injira';loginBtn.hidden=false;}
 if(signupBtn){signupBtn.textContent='Iyandikishe';signupBtn.hidden=false;}
 document.querySelectorAll('[data-auth]').forEach(btn=>btn.textContent=session?'Konti yanjye':'Iyandikishe');
}
document.querySelectorAll('[data-auth-action]').forEach(b=>b.addEventListener('click',e=>{
 e.preventDefault();$('#nav').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');
 setAuthMode(b.dataset.authAction);
 $('#authDialog').showModal();
}));
$('#closeAuth').addEventListener('click',()=>$('#authDialog').close());
let otpPending=false;
function normalizePhone(value){
  let p=value.replace(/[\s().-]/g,'');
  if(/^0[7][0-9]{8}$/.test(p)) p='+250'+p.slice(1);
  else if(/^2507[0-9]{8}$/.test(p)) p='+'+p;
  if(!/^\+[1-9][0-9]{7,14}$/.test(p)) throw new Error('Andika nimero ya telefone neza, urugero +2507XXXXXXXX.');
  return p;
}
function setAuthMode(mode){
  authMode=mode;otpPending=false;
  $('#authTitle').textContent=mode==='login'?'Injira kuri BOHOKA':'Fungura konti ya BOHOKA';
  $('#authSubmit').textContent=mode==='login'?'Injira':'Iyandikishe';
  $('#nameWrap').hidden=mode!=='signup';$('#authName').required=mode==='signup';
  $('#phoneWrap').hidden=false;$('#authPhone').required=true;
  $('#passwordWrap').hidden=false;$('#authPassword').required=true;
  $('#otpWrap').hidden=true;$('#authOtp').required=false;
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
  const phone=normalizePhone($('#authPhone').value.trim());
  if(otpPending){
   const {error}=await supabase.auth.verifyOtp({phone,token:$('#authOtp').value.trim(),type:'sms'});
   if(error)throw error;
   otpPending=false;$('#authDialog').close();notify('Konti yawe yemejwe neza. Murakaza neza kuri BOHOKA.');return;
  }
  const password=$('#authPassword').value;
  if(authMode==='signup'){
   const username=$('#authName').value.trim();
   if(!/^[A-Za-z0-9_.]{3,30}$/.test(username))throw new Error('Username igomba kugira inyuguti cyangwa imibare 3–30; ushobora gukoresha _ na .');
   const {data,error}=await supabase.auth.signUp({phone,password,options:{data:{username,display_name:username}}});
   if(error)throw error;
   if(data.session){$('#authDialog').close();notify('Konti yawe yafunguwe neza.');}
   else{
    otpPending=true;$('#phoneWrap').hidden=true;$('#nameWrap').hidden=true;$('#passwordWrap').hidden=true;$('#showPassword').closest('label').hidden=true;$('#otpWrap').hidden=false;$('#authOtp').required=true;$('#authSubmit').textContent='Emeza kode';$('#authMessage').textContent='Kode yo kwemeza konti yoherejwe kuri telefone yawe. Yandike hano.';
   }
  }else{
   if(!supabase)throw new Error('Serivisi yo guhuza konti ntiri kuboneka ubu. Reba internet wongere ugerageze.');
   const {error}=await supabase.auth.signInWithPassword({phone,password});
   if(error)throw error;$('#authDialog').close();notify('Winjiye muri BOHOKA.');
  }
 }catch(err){const raw=String(err?.message||'');const low=raw.toLowerCase();$('#authMessage').textContent=low.includes('phone signups are disabled')||low.includes('phone_provider_disabled')?'Kwiyandikisha kuri telefone ntibirafungurwa muri BOHOKA. Haracyasabwa gufungura Phone Provider na SMS muri Supabase.':low.includes('sms')||low.includes('provider')?'Serivisi yo kohereza SMS ntirashyirwaho neza. Ongera ugerageze nyuma y’uko SMS Provider iteguye.':raw||'Habaye ikibazo. Ongera ugerageze.'}
 finally{$('#authSubmit').disabled=false}
});
async function loadStories(){const box=$('#storiesList');if(!supabase){box.innerHTML='<p class="muted">Ntitwashoboye guhuza serivisi y’inkuru. Reba internet wongere ugerageze.</p>';return}try{const {data,error}=await supabase.from('stories').select('id,title,body,anonymous,created_at').eq('status','published').order('created_at',{ascending:false}).limit(10);if(error)throw error;box.replaceChildren();if(!data.length){box.innerHTML='<p class="muted">Nta nkuru irashyirwa ahagaragara. Inkuru zizajya zigaragara nyuma yo gusuzumwa.</p>';return}data.forEach(item=>{const el=document.createElement('article');el.className='feed-item';const title=document.createElement('h3');title.textContent=item.title;const body=document.createElement('p');body.textContent=item.body;const meta=document.createElement('small');meta.textContent=(item.anonymous?'Byasangiwe mu ibanga':'Inkuru yasangijwe')+' · '+new Date(item.created_at).toLocaleDateString('rw-RW');el.append(title,body,meta);box.append(el)})}catch(e){box.innerHTML='<p class="muted">Inkuru ntizibashije kwerekanwa ubu.</p>'}}
async function loadQuestions(){const box=$('#questionsList');if(!supabase){box.innerHTML='<p class="muted">Ntitwashoboye guhuza serivisi y’ibibazo. Reba internet wongere ugerageze.</p>';return}try{const {data,error}=await supabase.from('advice_questions').select('id,title,body,created_at').eq('status','published').order('created_at',{ascending:false}).limit(10);if(error)throw error;box.replaceChildren();if(!data.length){box.innerHTML='<p class="muted">Nta kibazo cyasohotse kirahari.</p>';return}data.forEach(item=>{const el=document.createElement('article');el.className='feed-item';const title=document.createElement('h3');title.textContent=item.title;const body=document.createElement('p');body.textContent=item.body;el.append(title,body);box.append(el)})}catch(e){box.innerHTML='<p class="muted">Ibibazo ntibyabashije kwerekanwa ubu.</p>'}}
async function submitOwned(form,table,fields){form.addEventListener('submit',async e=>{e.preventDefault();if(!supabase){notify('Serivisi ntiri kuboneka. Reba internet wongere ugerageze.');return}try{const {data:{user}}=await supabase.auth.getUser();if(!user){$('#authDialog').showModal();notify('Banza winjire cyangwa wiyandikishe.');return}const values=fields();const {error}=await supabase.from(table).insert({...values,author_id:user.id});if(error)throw error;form.reset();notify('Byakiriwe. Bizasuzumwa mbere yo gushyirwa ahagaragara.')}catch(err){notify('Ntibyoherejwe: '+(err.message||'ongera ugerageze.'))}})}
submitOwned(document.querySelector('#share-story form'),'stories',()=>({title:document.querySelector('#share-story input').value.trim(),body:document.querySelector('#share-story textarea').value.trim(),anonymous:document.querySelector('#share-story input[type=checkbox]').checked}));
submitOwned(document.querySelector('#ask-advice form'),'advice_questions',()=>({title:document.querySelector('#ask-advice input').value.trim(),body:document.querySelector('#ask-advice textarea').value.trim()}));
submitOwned(document.querySelector('#ownerContactForm'),'owner_contact_requests',()=>({message:$('#ownerMessage').value.trim(),preferred_method:$('#ownerMethod').value}));
if(supabase){supabase.auth.onAuthStateChange((_event,session)=>refreshAuthButtons(session));supabase.auth.getSession().then(({data})=>refreshAuthButtons(data.session)).catch(()=>refreshAuthButtons(null));}else{refreshAuthButtons(null);$('#authMessage').textContent='Serivisi yo kwinjira ntiri kuboneka. Reba internet wongere ugerageze.';}
loadStories();loadQuestions();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
