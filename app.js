import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const SUPABASE_URL='https://zvaphdmxnokzrtvxwoom.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_eoSRwwJiuk-pEwXI2a6n9Q_OG2qDFGw';
const supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const $=s=>document.querySelector(s);const toast=$('#toast');let timer;let authMode='login';
function notify(msg){toast.textContent=msg;toast.style.display='block';clearTimeout(timer);timer=setTimeout(()=>toast.style.display='none',5000)}
$('#year').textContent=new Date().getFullYear();
$('#menuBtn').addEventListener('click',()=>$('#nav').classList.toggle('open'));
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>$('#nav').classList.remove('open')));
document.querySelectorAll('[data-auth]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();$('#authDialog').showModal()}));
$('#closeAuth').addEventListener('click',()=>$('#authDialog').close());
function setAuthMode(mode){authMode=mode;$('#authTitle').textContent=mode==='login'?'Injira kuri BOHOKA':'Fungura konti ya BOHOKA';$('#authSubmit').textContent=mode==='login'?'Injira':mode==='signup'?'Iyandikishe':'Bika ijambo ry’ibanga';$('#nameWrap').hidden=mode!=='signup';$('#authName').required=mode==='signup';$('#emailWrap').hidden=mode==='recovery';$('#authEmail').required=mode!=='recovery';$('#authToggle').hidden=mode==='recovery';$('#forgotPassword').hidden=mode!=='login';$('#authToggle').textContent=mode==='login'?'Nta konti ufite? Iyandikishe':'Usanzwe ufite konti? Injira';$('#authMessage').textContent=''}
$('#authToggle').addEventListener('click',()=>setAuthMode(authMode==='login'?'signup':'login'));
$('#showPassword').addEventListener('change',e=>{$('#authPassword').type=e.target.checked?'text':'password'});
$('#forgotPassword').addEventListener('click',async()=>{
  const email=$('#authEmail').value.trim();
  if(!email){$('#authMessage').textContent='Banza wandike email yawe, hanyuma wongere ukande.';$('#authEmail').focus();return}
  $('#forgotPassword').disabled=true;
  $('#authMessage').textContent='Turimo kohereza ubutumwa bwo guhindura ijambo ry’ibanga...';
  try{
    const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
    if(error)throw error;
    $('#authMessage').textContent='Niba iyi email ifite konti, ubutumwa bwo guhindura ijambo ry’ibanga burayoherezwa. Reba muri inbox cyangwa spam.';
  }catch(err){$('#authMessage').textContent=err.message||'Ntibyashobotse kohereza ubutumwa.'}
  finally{$('#forgotPassword').disabled=false}
});
$('#authForm').addEventListener('submit',async e=>{e.preventDefault();const email=$('#authEmail').value.trim();const password=$('#authPassword').value;$('#authSubmit').disabled=true;$('#authMessage').textContent='Turimo kugenzura...';try{if(authMode==='signup'){const {data,error}=await supabase.auth.signUp({email,password,options:{data:{display_name:$('#authName').value.trim()},emailRedirectTo:location.origin+location.pathname}});if(error)throw error;$('#authMessage').textContent=data.session?'Konti yawe yafunguwe neza.':'Reba email yawe wemeze konti ya BOHOKA, hanyuma winjire.';if(data.session){$('#authDialog').close();notify('Winjiye muri BOHOKA.')}}else if(authMode==='recovery'){const {error}=await supabase.auth.updateUser({password});if(error)throw error;$('#authDialog').close();notify('Ijambo ry’ibanga rishya ryabitswe neza.')}else{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;$('#authDialog').close();notify('Winjiye muri BOHOKA.')}}catch(err){$('#authMessage').textContent=err.message||'Habaye ikibazo. Ongera ugerageze.'}finally{$('#authSubmit').disabled=false}});
async function loadStories(){const box=$('#storiesList');try{const {data,error}=await supabase.from('stories').select('id,title,body,anonymous,created_at').eq('status','published').order('created_at',{ascending:false}).limit(10);if(error)throw error;box.replaceChildren();if(!data.length){box.innerHTML='<p class="muted">Nta nkuru irashyirwa ahagaragara. Inkuru zizajya zigaragara nyuma yo gusuzumwa.</p>';return}data.forEach(item=>{const el=document.createElement('article');el.className='feed-item';const title=document.createElement('h3');title.textContent=item.title;const body=document.createElement('p');body.textContent=item.body;const meta=document.createElement('small');meta.textContent=(item.anonymous?'Byasangiwe mu ibanga':'Inkuru yasangijwe')+' · '+new Date(item.created_at).toLocaleDateString('rw-RW');el.append(title,body,meta);box.append(el)})}catch(e){box.innerHTML='<p class="muted">Inkuru ntizibashije kwerekanwa ubu.</p>'}}
async function loadQuestions(){const box=$('#questionsList');try{const {data,error}=await supabase.from('advice_questions').select('id,title,body,created_at').eq('status','published').order('created_at',{ascending:false}).limit(10);if(error)throw error;box.replaceChildren();if(!data.length){box.innerHTML='<p class="muted">Nta kibazo cyasohotse kirahari.</p>';return}data.forEach(item=>{const el=document.createElement('article');el.className='feed-item';const title=document.createElement('h3');title.textContent=item.title;const body=document.createElement('p');body.textContent=item.body;el.append(title,body);box.append(el)})}catch(e){box.innerHTML='<p class="muted">Ibibazo ntibyabashije kwerekanwa ubu.</p>'}}
async function submitOwned(form,table,fields){form.addEventListener('submit',async e=>{e.preventDefault();const {data:{user}}=await supabase.auth.getUser();if(!user){$('#authDialog').showModal();notify('Banza winjire cyangwa wiyandikishe.');return}const values=fields();try{const {error}=await supabase.from(table).insert({...values,author_id:user.id});if(error)throw error;form.reset();notify('Byakiriwe. Bizasuzumwa mbere yo gushyirwa ahagaragara.')}catch(err){notify('Ntibyoherejwe: '+(err.message||'ongera ugerageze.'))}})}
submitOwned(document.querySelector('#share-story form'),'stories',()=>({title:document.querySelector('#share-story input').value.trim(),body:document.querySelector('#share-story textarea').value.trim(),anonymous:document.querySelector('#share-story input[type=checkbox]').checked}));
submitOwned(document.querySelector('#ask-advice form'),'advice_questions',()=>({title:document.querySelector('#ask-advice input').value.trim(),body:document.querySelector('#ask-advice textarea').value.trim()}));
submitOwned(document.querySelector('#ownerContactForm'),'owner_contact_requests',()=>({message:$('#ownerMessage').value.trim(),preferred_method:$('#ownerMethod').value}));
supabase.auth.onAuthStateChange((event,session)=>{document.querySelectorAll('[data-auth]').forEach(btn=>btn.textContent=session?'Konti yanjye':'Injira / Iyandikishe');if(event==='PASSWORD_RECOVERY'){setAuthMode('recovery');$('#authTitle').textContent='Shyiraho ijambo ry’ibanga rishya';$('#authDialog').showModal()}});
loadStories();loadQuestions();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
