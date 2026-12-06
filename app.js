(async function(){
async function loadSupabaseLibrary(){
 if(window.supabase?.createClient)return true;
 const urls=['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0','https://unpkg.com/@supabase/supabase-js@2.120.0'];
 for(const src of urls){
  try{await new Promise((resolve,reject)=>{const script=document.createElement('script');let settled=false;const timeout=setTimeout(()=>{if(settled)return;settled=true;script.remove();reject(new Error('Library timeout'));},8000);script.src=src;script.async=true;script.onload=()=>{if(settled)return;settled=true;clearTimeout(timeout);resolve();};script.onerror=()=>{if(settled)return;settled=true;clearTimeout(timeout);reject(new Error('Library load failed'));};document.head.appendChild(script);});if(window.supabase?.createClient)return true;}catch(_){}
 }
 return !!window.supabase?.createClient;
}
const SUPABASE_URL='https://zvaphdmxnokzrtvxwoom.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_eoSRwwJiuk-pEwXI2a6n9Q_OG2qDFGw';
let supabase=null;
const supabaseReady=loadSupabaseLibrary().then(()=>{
 const createClient=window.supabase?.createClient;
 if(createClient)supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:true}});
 return supabase;
}).catch(()=>null);
async function authRest(path,payload){const response=await fetch(SUPABASE_URL+'/auth/v1/'+path,{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify(payload)});const data=await response.json().catch(()=>({}));if(!response.ok){const error=new Error(data.msg||data.message||data.error_description||data.error||'Serivisi yo kwinjira yanze.');error.status=response.status;error.code=data.code||data.error_code;throw error;}return data;}
const $=s=>document.querySelector(s);const toast=$('#toast');let timer;let authMode='login';
function notify(msg){toast.textContent=msg;toast.style.display='block';clearTimeout(timer);timer=setTimeout(()=>toast.style.display='none',5000)}
$('#year').textContent=new Date().getFullYear();
document.querySelectorAll('[data-topic-open]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();openTopic(link.dataset.topicOpen);}));
function openTopic(name){if(name==='dating')setTimeout(initDatingArea,0);document.querySelectorAll('.topic-page').forEach(p=>p.hidden=true);const page=$('#topic-'+name);if(!page)return;$('#socialHome').hidden=true;document.querySelectorAll('.primary-intro,.primary-cards,.hero,.secondary-links,.forms,.safety').forEach(el=>el.hidden=true);page.hidden=false;history.replaceState(null,'','#topic-'+name);window.scrollTo({top:0,behavior:'smooth'});}
function closeTopic(){document.querySelectorAll('.topic-page').forEach(p=>p.hidden=true);$('#socialHome').hidden=false;document.querySelectorAll('.primary-intro,.primary-cards,.hero,.secondary-links,.forms,.safety').forEach(el=>el.hidden=false);history.replaceState(null,'',location.pathname);window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('[data-topic-back]').forEach(b=>b.addEventListener('click',closeTopic));
$('#menuBtn').addEventListener('click',()=>{const opened=$('#nav').classList.toggle('open');$('#menuBtn').setAttribute('aria-expanded',String(opened));});
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');}));
document.querySelectorAll('[data-auth]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();setAuthMode('login');$('#authDialog').showModal()}));
let currentSession=null;
async function updateQuickAvatar(session){
 const wrap=$('#quickAvatar'),img=$('#quickAvatarImage'),fallback=$('#quickAvatarFallback');
 if(!wrap||!img||!fallback)return;
 if(!session){img.hidden=true;fallback.hidden=false;fallback.textContent='B';return;}
 const {data}=await supabase.from('profiles').select('avatar_url').eq('id',session.user.id).maybeSingle();
 if(data?.avatar_url){img.src=data.avatar_url;img.hidden=false;fallback.hidden=true;}
 else{img.hidden=true;fallback.hidden=false;fallback.textContent='B';}
}
$('#quickAvatar').addEventListener('click',openProfile);
function refreshAuthButtons(session){
 currentSession=session;
 document.body.classList.remove('auth-pending');document.body.classList.toggle('auth-locked',!session);
 const loginBtn=$('#loginTop'),signupBtn=$('#signupTop');
 if(loginBtn)loginBtn.hidden=!!session;
 if(signupBtn)signupBtn.hidden=!!session;
 document.querySelectorAll('[data-auth-action]').forEach(btn=>{btn.hidden=!!session;});
 document.querySelectorAll('[data-auth]').forEach(btn=>btn.textContent=session?'Konti yanjye':'Iyandikishe');
 const close=$('#closeAuth');if(close)close.hidden=!session;
 if(session){updateQuickAvatar(session);const dialog=$('#authDialog');if(dialog.open)dialog.close();}
 else{setAuthMode('login');openAuthDialog();}
}
document.querySelectorAll('[data-auth-action]').forEach(b=>b.addEventListener('click',e=>{
 e.preventDefault();$('#nav').classList.remove('open');$('#menuBtn').setAttribute('aria-expanded','false');
 setAuthMode(b.dataset.authAction);
 openAuthDialog();
}));
$('#closeAuth').addEventListener('click',()=>{if(currentSession)$('#authDialog').close();});
$('#authDialog').addEventListener('cancel',e=>{if(!currentSession)e.preventDefault();});
function openAuthDialog(){const d=$('#authDialog');if(typeof d.showModal==='function'){if(d.open&&d.matches?.(':modal'))return;if(d.open)d.close();d.showModal();}else{d.setAttribute('open','');d.style.display='block';}}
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
 $('#closeAuth').hidden=!currentSession;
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
   if(data.session){refreshAuthButtons(data.session);$('#authDialog').close();notify('Konti yawe yafunguwe neza.');}
   else{$('#authForm').hidden=true;$('#authToggle').hidden=true;$('#authTitle').textContent='Emeza email yawe';$('#authMessage').textContent='Kwiyandikisha byakiriwe neza. Twohereje email yo kwemeza konti yawe. Fungura email yawe, ukande ku murongo wo kwemeza, hanyuma ugaruke kuri BOHOKA winjire. Nta kindi usabwa hano.';notify('Reba muri email yawe kugira ngo wemeze konti.');}
  }else{
   const {error}=supabase?await supabase.auth.signInWithPassword({email,password}):{error:null,...(await authRest('token?grant_type=password',{email,password}))};
   if(error)throw error;const {data:{session}}=await supabase.auth.getSession();refreshAuthButtons(session);$('#authDialog').close();notify('Winjiye muri BOHOKA.');
  }
 }catch(err){const raw=String(err?.message||'');const low=raw.toLowerCase();$('#authMessage').textContent=low.includes('invalid login credentials')?'Email cyangwa ijambo ry’ibanga si byo. Ongera ugerageze.':low.includes('email not confirmed')?'Banza wemeze konti ukoresheje email twakwoherereje.':low.includes('user already registered')?'Iyi email isanzwe ifite konti. Hitamo Injira cyangwa ukoreshe indi email.':low.includes('redirect_to')?'Aderesi BOHOKA igarukiraho ntiremererwa muri Supabase. Turimo kuyitunganya; gerageza nyuma.':low.includes('email rate limit')?'BOHOKA yohereje email nyinshi mu gihe gito. Tegereza gato wongere ugerageze.':low.includes('failed to fetch')||low.includes('network')?'Internet cyangwa serivisi yo kwinjira ntiboneka. Fungura Chrome, genzura internet wongere ugerageze.':raw||'Habaye ikibazo. Ongera ugerageze.'}
 finally{$('#authSubmit').disabled=false}
});

async function initDatingArea(){
 await supabaseReady;
 const session=await requireSession();if(!session)return;
 const ageGate=$('#datingAgeGate'),options=$('#datingOptions');
 ageGate.hidden=true;options.hidden=true;
 $('#datingOwnPanel').hidden=true;$('#datingWantedPanel').hidden=true;
 const {data:profile,error}=await supabase.from('profiles').select('birth_date').eq('id',session.user.id).maybeSingle();
 if(error){notify('Ntitwashoboye kugenzura imyaka yawe.');return;}
 let birthDate=profile?.birth_date||null;
 let age=null;
 if(birthDate){const born=new Date(birthDate+'T00:00:00');const now=new Date();age=now.getFullYear()-born.getFullYear();if(now.getMonth()<born.getMonth()||(now.getMonth()===born.getMonth()&&now.getDate()<born.getDate()))age--;}
 const metadataAge=Number(session.user.user_metadata?.age||0);
 if(age===null&&metadataAge>=18){
  const d=new Date();d.setFullYear(d.getFullYear()-metadataAge);
  birthDate=d.toISOString().slice(0,10);
  const {error:updateError}=await supabase.from('profiles').update({birth_date:birthDate}).eq('id',session.user.id);
  if(updateError){console.error(updateError);notify('Ntibyashobotse kwemeza imyaka ya konti yawe.');return;}
  age=metadataAge;
 }
 if(age===null){
  ageGate.hidden=false;
  $('#datingAgeForm').onsubmit=async e=>{
   e.preventDefault();const value=$('#datingBirthDate').value;
   if(!value){notify('Hitamo itariki wavukiyeho.');return;}
   const born=new Date(value+'T00:00:00'),today=new Date();
   let enteredAge=today.getFullYear()-born.getFullYear();
   if(today.getMonth()<born.getMonth()||(today.getMonth()===born.getMonth()&&today.getDate()<born.getDate()))enteredAge--;
   if(!Number.isFinite(enteredAge)||enteredAge<18||born>today){notify('Iki gice kigenewe abantu bafite imyaka 18 kuzamura.');return;}
   const {error:updateError}=await supabase.from('profiles').update({birth_date:value}).eq('id',session.user.id);
   if(updateError){notify('Ntibyashobotse kubika imyaka. Ongera ugerageze.');return;}
   const {error:metaError}=await supabase.auth.updateUser({data:{age:enteredAge}});
   if(metaError)console.warn('Could not update age metadata:',metaError);
   ageGate.hidden=true;options.hidden=false;$('#datingAgeDisplay').value=enteredAge+'';await loadDatingProfile(session.user.id);
  };
  return;
 }
 if(age<18){ageGate.hidden=false;ageGate.innerHTML='<div class="age-gate-icon">18+</div><div><h2>Iki gice kigenewe abantu bakuru</h2><p>Gushaka umukunzi kuri BOHOKA bigenewe abantu bafite imyaka 18 kuzamura.</p></div>';return;}
 options.hidden=false;
 $('#datingAgeDisplay').value=age+'';
 await loadDatingProfile(session.user.id);
}
async function loadDatingProfile(userId){
 const {data,error}=await supabase.from('dating_profiles').select('*').eq('user_id',userId).maybeSingle();
 if(error){console.error(error);notify('Ntitwashoboye kuzana imyirondoro yawe.');return;}
 $('#datingDiscoverPanel').hidden=!data;
 if(data){
  $('#datingGender').value=data.gender||'';$('#datingCity').value=data.city||data.region||'';$('#datingBio').value=data.bio||'';$('#datingInterests').value=data.interests||'';
  $('#datingEmployment').value=data.employment_status||'';$('#datingHeight').value=data.height_m==null?'':String(Number(data.height_m).toFixed(2));$('#datingWeight').value=data.weight_kg==null?'':String(Number(data.weight_kg));$('#datingRelationship').value=data.relationship_status||'';$('#datingGoal').value=data.relationship_goal||'';$('#datingColor').value=data.favorite_color||'';
  $('#datingChildren').value=data.has_children===null?'':String(data.has_children);$('#datingAlcohol').value=data.drinks_alcohol===null?'':String(data.drinks_alcohol);$('#datingSmoking').value=data.smokes===null?'':String(data.smokes);
  $('#datingPreferredGender').value=data.preferred_gender||'';$('#datingMinAge').value=data.min_age||18;$('#datingMaxAge').value=data.max_age||100;$('#datingPreferredLocation').value=data.preferred_location||'';$('#datingPreferredHeightMin').value=data.preferred_height_min==null?'':String(Number(data.preferred_height_min).toFixed(2));$('#datingPreferredHeightMax').value=data.preferred_height_max==null?'':String(Number(data.preferred_height_max).toFixed(2));$('#datingPreferredEmployment').value=data.preferred_employment||'';$('#datingPreferredRelationship').value=data.preferred_relationship_status||'';$('#datingPreferredChildren').value=data.preferred_has_children===null?'':String(data.preferred_has_children);$('#datingPreferredAlcohol').value=data.preferred_drinks_alcohol===null?'':String(data.preferred_drinks_alcohol);$('#datingPreferredSmoking').value=data.preferred_smokes===null?'':String(data.preferred_smokes);$('#datingPreferredEducation').value=data.preferred_education||'';$('#datingPreferredGoal').value=data.preferred_relationship_goal||'';setChoiceGroup('datingPreferredInterestChoices',data.preferred_interests||'');setChoiceGroup('datingPreferredTraitChoices',data.preferred_traits||'');if(!data.relationship_goal){$('#datingOwnPanel').hidden=false;$('#datingDiscoverPanel').hidden=true;notify('Banza uhitemo intego y’umubano ushaka kugira ngo tuguhuza neza.');}
 }
}
document.querySelectorAll('[data-dating-form]').forEach(button=>button.addEventListener('click',async()=>{
 const session=await requireSession();if(!session)return;
 await initDatingArea();
 if($('#datingOptions').hidden)return;
 $('#datingOwnPanel').hidden=button.dataset.datingForm!=='own';$('#datingWantedPanel').hidden=button.dataset.datingForm!=='wanted';
 (button.dataset.datingForm==='own'?$('#datingOwnPanel'):$('#datingWantedPanel')).scrollIntoView({behavior:'smooth',block:'start'});
}));
async function saveDatingProfile(values,form){
 const session=await requireSession();if(!session)return;
 const meta=session.user.user_metadata||{};
 const payload={user_id:session.user.id,display_name:meta.display_name||meta.username||'Umunyamuryango wa BOHOKA',...values,updated_at:new Date().toISOString()};if(form.id==='datingOwnForm')payload.visible=true;const {error}=await supabase.from('dating_profiles').upsert(payload,{onConflict:'user_id'});
 if(error){console.error(error);notify('Ntibyashobotse kubika umwirondoro. Ongera ugerageze.');return;}
 notify('Umwirondoro wabitswe neza.');form.querySelector('button[type="submit"]').blur();if(form.id==='datingOwnForm'){$('#datingOwnPanel').hidden=true;$('#datingDiscoverPanel').hidden=false;$('#datingOptions').scrollIntoView({behavior:'smooth',block:'start'});}
}
$('#datingOwnForm').addEventListener('submit',async e=>{e.preventDefault();await saveDatingProfile({gender:$('#datingGender').value,city:$('#datingCity').value,bio:$('#datingBio').value.trim(),interests:$('#datingInterests').value.trim(),employment_status:$('#datingEmployment').value,height_m:$('#datingHeight').value?Number($('#datingHeight').value):null,weight_kg:$('#datingWeight').value?Number($('#datingWeight').value):null,relationship_status:$('#datingRelationship').value,relationship_goal:$('#datingGoal').value,favorite_color:$('#datingColor').value,has_children:$('#datingChildren').value===''||$('#datingChildren').value==='unknown'?null:$('#datingChildren').value==='true',drinks_alcohol:$('#datingAlcohol').value===''||$('#datingAlcohol').value==='unknown'?null:$('#datingAlcohol').value==='true',smokes:$('#datingSmoking').value===''||$('#datingSmoking').value==='unknown'?null:$('#datingSmoking').value==='true'},e.currentTarget);});
function optionalPreferenceBool(value){return value===''?'unknown':value;}
 function setChoiceGroup(id,stored){const selected=new Set(String(stored||'').split(',').map(v=>v.trim()).filter(Boolean));document.querySelectorAll('#'+id+' input[type="checkbox"]').forEach(input=>input.checked=selected.has(input.value));}
 function getChoiceGroup(id){return Array.from(document.querySelectorAll('#'+id+' input[type="checkbox"]:checked')).map(input=>input.value).join(', ');}
$('#datingWantedForm').addEventListener('submit',async e=>{e.preventDefault();const min=Number($('#datingMinAge').value),max=Number($('#datingMaxAge').value);const hmin=$('#datingPreferredHeightMin').value?Number($('#datingPreferredHeightMin').value):null,hmax=$('#datingPreferredHeightMax').value?Number($('#datingPreferredHeightMax').value):null;if(min<18||max>100||min>max){notify('Imyaka igomba kuba hagati ya 18 na 100, kandi imyaka yo hasi ntirenze iyo hejuru.');return;}if(hmin!==null&&hmax!==null&&hmin>hmax){notify('Uburebure bwo hasi ntibushobora kurenga ubwo hejuru.');return;}const boolPref=id=>$('#'+id).value===''?null:$('#'+id).value==='true';await saveDatingProfile({preferred_gender:$('#datingPreferredGender').value,min_age:min,max_age:max,preferred_location:$('#datingPreferredLocation').value.trim(),preferred_height_min:hmin,preferred_height_max:hmax,preferred_employment:$('#datingPreferredEmployment').value,preferred_relationship_status:$('#datingPreferredRelationship').value,preferred_has_children:boolPref('datingPreferredChildren'),preferred_drinks_alcohol:boolPref('datingPreferredAlcohol'),preferred_smokes:boolPref('datingPreferredSmoking'),preferred_education:$('#datingPreferredEducation').value,preferred_relationship_goal:$('#datingPreferredGoal').value,preferred_interests:getChoiceGroup('datingPreferredInterestChoices'),preferred_traits:getChoiceGroup('datingPreferredTraitChoices')},e.currentTarget);});

async function loadDatingMatches(){
 const box=$('#datingMatchesList');if(!box)return;box.replaceChildren();
 const {data,error}=await supabase.rpc('dating_my_matches');
 if(error){console.warn(error);return;}
 if(!data?.length)return;
 const title=document.createElement('h3');title.textContent='Mwamaze guhuzwa ❤️';box.append(title);
 data.forEach(person=>{const row=document.createElement('div');row.className='dating-match-row';
  const img=document.createElement('img');img.alt='';img.src=person.avatar_url||'./icon.svg';
  const name=document.createElement('b');name.textContent=person.display_name||'Umunyamuryango';
  const city=document.createElement('small');city.textContent=person.city||'';
  const info=document.createElement('div');info.append(name,city);const chat=document.createElement('button');chat.type='button';chat.className='outline';chat.textContent='Ganira';chat.addEventListener('click',async()=>{openDialog('messagesDialog');await loadMessageDirectory();await loadConversations();await selectChat(person.user_id,name.textContent);});row.append(img,info,chat);box.append(row);
 });
}
async function loadDatingCandidates(){
 const box=$('#datingCandidatesList');if(!box)return;box.innerHTML='<p class="muted">Turimo gushaka abantu mwahuye...</p>';
 const {data,error}=await supabase.rpc('dating_candidates');
 if(error){console.error(error);box.textContent='Ntitwashoboye kubona abantu mwahuye. Banza wuzuze kandi ubike imyirondoro yanyu yombi.';return;}
 const passed=new Set(JSON.parse(localStorage.getItem('bohoka-dating-passed')||'[]'));
 const people=(data||[]).filter(p=>!passed.has(p.user_id));
 box.replaceChildren();
 if(!people.length){box.innerHTML='<p class="muted">Nta muntu uhuye n’ibyo mwifuza bombi uraboneka ubu. Ongera ugerageze nyuma.</p>';return;}
 people.forEach(person=>{
  const card=document.createElement('article');card.className='dating-candidate-card';
  const photo=document.createElement('img');photo.className='dating-candidate-photo';photo.alt='Ifoto y’umwirondoro';photo.src=person.avatar_url||'./icon.svg';
  const details=document.createElement('div');details.className='dating-candidate-details';
  const heading=document.createElement('h3');heading.textContent=(person.display_name||'Umunyamuryango')+' · '+person.age;
  const place=document.createElement('p');place.className='muted';place.textContent=[person.city,person.employment_status,person.relationship_status].filter(Boolean).join(' · ');
  const bio=document.createElement('p');bio.textContent=person.bio||'Nta bisobanuro yanditse.';
  const interests=document.createElement('small');interests.textContent=person.interests?'Akunda: '+person.interests:'';
  const score=document.createElement('span');score.className='dating-score';score.textContent='Ibyo muhuriyeho: '+person.match_score+' amanota';
  const actions=document.createElement('div');actions.className='dating-candidate-actions';
  const like=document.createElement('button');like.type='button';like.className='btn';like.textContent='❤️ Kunda';
  const pass=document.createElement('button');pass.type='button';pass.className='outline';pass.textContent='Simbuka';
  like.addEventListener('click',async()=>{like.disabled=true;const {data,error}=await supabase.rpc('dating_like_member',{target_user_id:person.user_id});if(error){console.error(error);notify('Like ntiyoherejwe. Ongera ugerageze.');like.disabled=false;return;}card.remove();notify(data?'Murahuye! Nawe yagukunze. ❤️':'Like yoherejwe. Niba nawe agukunze, muzahuzwa.');await loadDatingMatches();});
  pass.addEventListener('click',()=>{passed.add(person.user_id);localStorage.setItem('bohoka-dating-passed',JSON.stringify([...passed]));card.remove();});
  actions.append(like,pass);details.append(heading,place,bio,interests,score,actions);card.append(photo,details);box.append(card);
 });
}
$('#datingDiscoverBtn')?.addEventListener('click',async()=>{const session=await requireSession();if(!session)return;await loadDatingCandidates();await loadDatingMatches();});

async function loadSocialFeed(){
 await supabaseReady;
 const box=$('#socialFeed'),bubbles=$('#socialStories');
 if(!supabase){box.innerHTML='<div class="feed-loading">Kugera ku nkuru ntibyashobotse. Ongera ugerageze.</div>';return;}
 try{
  const {data,error}=await supabase.from('stories').select('id,title,body,anonymous,created_at,author_id,media_urls,story_likes(count),story_comments(count)').eq('status','published').order('created_at',{ascending:false}).limit(30);
  if(error)throw error;
  const {data:{session}}=await supabase.auth.getSession();
  const authorIds=[...new Set(data.map(x=>x.author_id).filter(Boolean))];
  let profileMap={};
  if(authorIds.length){const profiles=await supabase.from('public_member_directory').select('id,display_name,username,avatar_url').in('id',authorIds);if(profiles.error)throw profiles.error;(profiles.data||[]).forEach(p=>profileMap[p.id]=p);}
  const likedIds=new Set();
  if(session&&data.length){const ids=data.map(x=>x.id);const r=await supabase.from('story_likes').select('story_id').eq('user_id',session.user.id).in('story_id',ids);(r.data||[]).forEach(x=>likedIds.add(x.story_id));}
  box.replaceChildren();bubbles.replaceChildren();
  if(!data.length){box.innerHTML='<div class="feed-loading">Nta nkuru irashyirwa ahagaragara ubu. Ba uwa mbere usangize BOHOKA inkuru yawe.</div>';bubbles.innerHTML='<span class="muted">Inkuru zizagaragara hano.</span>';return;}
  data.slice(0,8).forEach(x=>{const el=document.createElement('div');el.className='story-mini';el.textContent=(x.anonymous?'Inkuru mu ibanga · ':'')+((x.body||x.title||'Inkuru nshya').slice(0,58));bubbles.append(el);});
  data.forEach(item=>{
   const post=document.createElement('article');post.className='social-post';post.dataset.storyId=item.id;
   const meta=document.createElement('div');meta.className='post-meta';
   const avatar=document.createElement('div');avatar.className='post-avatar';if(item.anonymous){avatar.textContent='?';}else{const authorProfile=profileMap[item.author_id];if(authorProfile?.avatar_url){const pic=document.createElement('img');pic.src=authorProfile.avatar_url;pic.alt='';avatar.append(pic);}else{avatar.textContent='B';}}
   const by=document.createElement('div');const name=document.createElement('div');name.className='post-by';name.textContent=item.anonymous?'Umunyamuryango wa BOHOKA':(profileMap[item.author_id]?.display_name||profileMap[item.author_id]?.username||'Umunyamuryango wa BOHOKA');const time=document.createElement('div');time.className='post-time';time.textContent=new Date(item.created_at).toLocaleString('rw-RW',{dateStyle:'medium',timeStyle:'short'});by.append(name,time);meta.append(avatar,by);
   const title=document.createElement('h3');title.className='post-title';title.textContent=item.title;
   const body=document.createElement('p');body.className='post-body';body.textContent=item.body;
   const stats=document.createElement('div');stats.className='post-stats';stats.innerHTML='<span>♡ '+(item.story_likes?.[0]?.count||0)+' bakunze</span><span>'+(item.story_comments?.[0]?.count||0)+' ibitekerezo</span>';
   const actions=document.createElement('div');actions.className='post-actions';
   const like=document.createElement('button');like.type='button';like.className=likedIds.has(item.id)?'liked':'';like.dataset.action='like';like.textContent=likedIds.has(item.id)?'♥ Wakunze':'♡ Kunda';
   const comment=document.createElement('button');comment.type='button';comment.dataset.action='comments';comment.textContent='▢ Tanga igitekerezo';
   const share=document.createElement('button');share.type='button';share.dataset.action='share';share.textContent='↗ Sangiza';
   if(session?.user?.id===item.author_id){const del=document.createElement('button');del.type='button';del.dataset.action='delete';del.className='delete-post-btn';del.textContent='Siba post';actions.append(like,comment,share,del);}else{actions.append(like,comment,share);}post.append(meta,title);if(item.body){post.append(body);}
   const media=Array.isArray(item.media_urls)?item.media_urls:[];
   if(media.length){const gallery=document.createElement('div');gallery.className='post-media-grid';media.forEach(file=>{if(!file?.url)return;let node;if(file.type==='video'){node=document.createElement('video');node.controls=true;node.preload='metadata';node.playsInline=true;}else{node=document.createElement('img');node.alt='Ifoto yasangijwe';node.loading='lazy';}node.src=file.url;gallery.append(node);});if(gallery.childElementCount)post.append(gallery);}
   post.append(stats,actions);box.append(post);
  });
 }catch(e){box.innerHTML='<div class="feed-loading">Inkuru ntizabashije kugaragara ubu.</div>';console.error(e);}
}
$('#quickPrompt').addEventListener('click',()=>{const composer=$('#socialComposer');composer.classList.add('is-open');composer.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>$('#socialBody').focus(),250);});
function openStoryComposer(){const composer=$('#socialComposer');composer.classList.add('is-open');composer.scrollIntoView({behavior:'smooth',block:'center'});}
function chooseStoryMedia(kind){openStoryComposer();const input=$('#storyMediaInput');input.accept=kind==='image'?'image/*':kind==='video'?'video/*':'image/*,video/*';input.click();}
document.querySelectorAll('[data-media-kind]').forEach(btn=>btn.addEventListener('click',()=>chooseStoryMedia(btn.dataset.mediaKind)));
document.querySelectorAll('.media-shortcut').forEach(btn=>btn.addEventListener('click',()=>chooseStoryMedia(btn.classList.contains('photo-shortcut')?'image':'video')));
$('#startStory').addEventListener('click',()=>{$('#socialBody').focus();window.scrollTo({top:$('#socialComposer').getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'});});
$('#startStory').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#socialBody').focus();}});
let selectedStoryMedia=[];
function renderStoryMediaPreview(){
 const box=$('#storyMediaPreview');box.replaceChildren();
 selectedStoryMedia.forEach((file,index)=>{const item=document.createElement('div');item.className='media-preview-item';let preview;if(file.type.startsWith('video/')){preview=document.createElement('video');preview.muted=true;preview.playsInline=true;preview.src=URL.createObjectURL(file);}else{preview=document.createElement('img');preview.alt='Ifoto wahisemo';preview.src=URL.createObjectURL(file);}const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Kuraho dosiye');remove.addEventListener('click',()=>{selectedStoryMedia.splice(index,1);renderStoryMediaPreview();});item.append(preview,remove);box.append(item);});
 box.hidden=!selectedStoryMedia.length;
}
$('#storyMediaInput').addEventListener('change',e=>{
 const incoming=Array.from(e.target.files||[]);const combined=[...selectedStoryMedia,...incoming];
 const images=combined.filter(f=>f.type.startsWith('image/'));const videos=combined.filter(f=>f.type.startsWith('video/'));
 if(combined.some(f=>!f.type.startsWith('image/')&&!f.type.startsWith('video/'))){notify('Hitamo amafoto cyangwa video gusa.');}
 if(images.length>6||videos.length>2||combined.length>8){notify('Hitamo amafoto atarenze 6 na video zitarenze 2.');e.target.value='';return;}
 const tooLarge=combined.find(f=>f.size>50*1024*1024);
 if(tooLarge){notify('Buri foto cyangwa video ntigomba kurenza 50 MB.');e.target.value='';return;}
 selectedStoryMedia=combined.filter(f=>f.type.startsWith('image/')||f.type.startsWith('video/'));
 renderStoryMediaPreview();e.target.value='';
});
$('#socialComposer').addEventListener('submit',async e=>{
 e.preventDefault();await supabaseReady;
 if(!supabase){notify('Serivisi ntiri kuboneka ubu.');return;}
 const {data:{user}}=await supabase.auth.getUser();
 if(!user){openAuthDialog();setAuthMode('login');notify('Banza winjire kugira ngo usangize inkuru.');return;}
 const body=$('#socialBody').value.trim();if(!body&&!selectedStoryMedia.length){notify('Andika inkuru cyangwa uhitemo ifoto/video.');return;}
 const btn=e.submitter;btn.disabled=true;
 try{
  const uploaded=[];
  for(let i=0;i<selectedStoryMedia.length;i++){
   const file=selectedStoryMedia[i];const ext=(file.name.split('.').pop()||'file').toLowerCase().replace(/[^a-z0-9]/g,'');
   const path=user.id+'/'+Date.now()+'-'+i+'-'+crypto.randomUUID()+'.'+ext;
   const {error:uploadError}=await supabase.storage.from('bohoka-media').upload(path,file,{contentType:file.type,upsert:false});
   if(uploadError)throw uploadError;
   const {data:publicData}=supabase.storage.from('bohoka-media').getPublicUrl(path);
   uploaded.push({url:publicData.publicUrl,type:file.type.startsWith('video/')?'video':'image',name:file.name});
  }
  const {error}=await supabase.from('stories').insert({author_id:user.id,title:(body||'Amafoto na video').slice(0,80),body,anonymous:$('#socialAnonymous').checked,status:'published',media_urls:uploaded});
  if(error)throw error;
  $('#socialComposer').reset();selectedStoryMedia=[];renderStoryMediaPreview();$('#socialComposer').classList.remove('is-open');notify('Inkuru yawe n’amafoto/video byashyizwe ahagaragara neza!');await loadSocialFeed();
 }catch(err){notify('Ntibyoherejwe: '+(err.message||'ongera ugerageze.'));}
 finally{btn.disabled=false;}
});
$('#socialFeed').addEventListener('click',async e=>{
 const btn=e.target.closest('button[data-action]');if(!btn)return;
 const post=btn.closest('.social-post'),id=post.dataset.storyId,action=btn.dataset.action;
 if(action==='share'){if(navigator.share){try{await navigator.share({title:'BOHOKA',text:post.querySelector('.post-body')?.textContent||'Inkuru kuri BOHOKA',url:location.href});}catch(_){}}else{try{await navigator.clipboard.writeText(location.href);notify('Linki ya BOHOKA yakoporowe.')}catch(_){notify('Koporora linki ntibyashobotse.')}}return;}
 const {data:{user}}=await supabase.auth.getUser();
 if(action==='delete'){
  if(!user||!confirm('Urashaka gusiba iyi nkuru burundu?'))return;
  btn.disabled=true;
  try{
   const {data:owned,error}=await supabase.from('stories').select('id,media_urls').eq('id',id).eq('author_id',user.id).maybeSingle();
   if(error)throw error;if(!owned){notify('Ntibyashobotse gusiba inkuru.');return;}
   const {data:deleted,error:deleteError}=await supabase.from('stories').delete().eq('id',id).eq('author_id',user.id).select('id');
   if(deleteError)throw deleteError;if(!deleted?.length){notify('Ntibyashobotse gusiba inkuru.');return;}
   const paths=(Array.isArray(owned.media_urls)?owned.media_urls:[]).map(file=>{try{return decodeURIComponent(new URL(file.url).pathname.split('/bohoka-media/')[1]||'');}catch(_){return '';}}).filter(Boolean);
   if(paths.length){const {error:storageError}=await supabase.storage.from('bohoka-media').remove(paths);if(storageError)console.warn('Post media cleanup failed:',storageError);}
   notify('Inkuru yawe yasibwe.');await loadSocialFeed();
  }catch(err){console.error(err);notify('Ntibyashobotse gusiba inkuru.');}
  finally{btn.disabled=false;}
  return;
 }
 if(!user){openAuthDialog();setAuthMode('login');notify('Banza winjire kugira ngo ukunde cyangwa utange igitekerezo.');return;}
 if(action==='like'){
  const liked=btn.classList.contains('liked');
  const result=liked?await supabase.from('story_likes').delete().eq('story_id',id).eq('user_id',user.id):await supabase.from('story_likes').insert({story_id:id,user_id:user.id});
  if(result.error){notify('Ntibyashobotse. Ongera ugerageze.');return;}await loadSocialFeed();return;
 }
 if(action==='comments'){
  let area=post.querySelector('.comments-area');if(area){area.remove();return;}
  area=document.createElement('div');area.className='comments-area';area.innerHTML='<div class="comment-list">Turimo kuzana ibitekerezo...</div><form class="comment-form"><input maxlength="2000" required placeholder="Andika igitekerezo..."><button type="submit">Ohereza</button></form>';post.append(area);
  const {data}=await supabase.from('story_comments').select('body,created_at').eq('story_id',id).order('created_at',{ascending:true}).limit(30);
  const list=area.querySelector('.comment-list');list.replaceChildren();
  if(!data?.length){list.textContent='Nta gitekerezo kiratangwa.';}else data.forEach(c=>{const row=document.createElement('div');row.className='comment-row';row.textContent=c.body;list.append(row);});
  area.querySelector('form').addEventListener('submit',async ev=>{ev.preventDefault();const input=ev.currentTarget.querySelector('input');const text=input.value.trim();if(!text)return;const {error}=await supabase.from('story_comments').insert({story_id:id,user_id:user.id,body:text});if(error){notify('Igitekerezo nticyoherejwe.');return;}await loadSocialFeed();});
 }
});

async function loadStories(){await supabaseReady;const box=$('#storiesList');if(!supabase){box.innerHTML='<p class="muted">Ntitwashoboye guhuza serivisi y’inkuru. Reba internet wongere ugerageze.</p>';return}try{const {data,error}=await supabase.from('stories').select('id,title,body,anonymous,created_at').eq('status','published').order('created_at',{ascending:false}).limit(10);if(error)throw error;box.replaceChildren();if(!data.length){box.innerHTML='<p class="muted">Nta nkuru irashyirwa ahagaragara.</p>';return}data.forEach(item=>{const el=document.createElement('article');el.className='feed-item';const title=document.createElement('h3');title.textContent=item.title;const body=document.createElement('p');body.textContent=item.body;const meta=document.createElement('small');meta.textContent=(item.anonymous?'Byasangiwe mu ibanga':'Inkuru yasangijwe')+' · '+new Date(item.created_at).toLocaleDateString('rw-RW');el.append(title,body,meta);box.append(el)})}catch(e){box.innerHTML='<p class="muted">Inkuru ntizibashije kwerekanwa ubu.</p>'}}
async function loadQuestions(){await supabaseReady;const box=$('#questionsList');if(!supabase){box.innerHTML='<p class="muted">Ntitwashoboye guhuza serivisi y’ibibazo. Reba internet wongere ugerageze.</p>';return}try{const {data,error}=await supabase.from('advice_questions').select('id,title,body,created_at').eq('status','published').order('created_at',{ascending:false}).limit(10);if(error)throw error;box.replaceChildren();if(!data.length){box.innerHTML='<p class="muted">Nta kibazo cyasohotse kirahari.</p>';return}data.forEach(item=>{const el=document.createElement('article');el.className='feed-item';const title=document.createElement('h3');title.textContent=item.title;const body=document.createElement('p');body.textContent=item.body;el.append(title,body);box.append(el)})}catch(e){box.innerHTML='<p class="muted">Ibibazo ntibyabashije kwerekanwa ubu.</p>'}}
async function submitOwned(form,table,fields){form.addEventListener('submit',async e=>{e.preventDefault();await supabaseReady;if(!supabase){notify('Serivisi ntiri kuboneka. Reba internet wongere ugerageze.');return}try{const {data:{user}}=await supabase.auth.getUser();if(!user){$('#authDialog').showModal();notify('Banza winjire cyangwa wiyandikishe.');return}const values=fields();const {error}=await supabase.from(table).insert({...values,author_id:user.id,...(table==='stories'?{status:'published'}:{})});if(error)throw error;form.reset();notify(table==='stories'?'Inkuru yawe yashyizwe ahagaragara.':'Byakiriwe. Bizasuzumwa mbere yo gushyirwa ahagaragara.')}catch(err){notify('Ntibyoherejwe: '+(err.message||'ongera ugerageze.'))}})}
submitOwned(document.querySelector('#share-story form'),'stories',()=>({title:document.querySelector('#share-story input').value.trim(),body:document.querySelector('#share-story textarea').value.trim(),anonymous:document.querySelector('#share-story input[type=checkbox]').checked}));
submitOwned(document.querySelector('#ask-advice form'),'advice_questions',()=>({title:document.querySelector('#ask-advice input').value.trim(),body:document.querySelector('#ask-advice textarea').value.trim()}));
submitOwned(document.querySelector('#ownerContactForm'),'owner_contact_requests',()=>({message:$('#ownerMessage').value.trim(),preferred_method:$('#ownerMethod').value}));

let activeChatUser=null,liveChannels=[];
function openDialog(id){const d=$('#'+id);if(d&&typeof d.showModal==='function'){if(!d.open)d.showModal();}else if(d){d.setAttribute('open','');d.style.display='block';}}
function closeDialog(id){const d=$('#'+id);if(d?.open)d.close();else if(d){d.removeAttribute('open');d.style.display='';}}
document.querySelectorAll('[data-close-dialog]').forEach(b=>b.addEventListener('click',()=>closeDialog(b.dataset.closeDialog)));
$('#appsMenuBtn').addEventListener('click',()=>{const m=$('#appsMenu');m.hidden=!m.hidden;$('#appsMenuBtn').setAttribute('aria-expanded',String(!m.hidden));});
document.addEventListener('click',e=>{if(!e.target.closest('#appsMenu')&&!e.target.closest('#appsMenuBtn')){$('#appsMenu').hidden=true;$('#appsMenuBtn').setAttribute('aria-expanded','false');}});
$('#appsMenu').addEventListener('click',e=>{const b=e.target.closest('button[data-menu-action]');if(!b)return;$('#appsMenu').hidden=true;$('#appsMenuBtn').setAttribute('aria-expanded','false');const a=b.dataset.menuAction;if(a==='home'){closeTopic();window.scrollTo({top:0,behavior:'smooth'});}else if(['stories','advice','dating'].includes(a))openTopic(a);else if(a==='write'){$('#socialComposer').classList.add('is-open');$('#socialComposer').scrollIntoView({behavior:'smooth'});$('#socialBody').focus();}else if(a==='profile')openProfile();});
$('#messagesBtn').addEventListener('click',async()=>{openDialog('messagesDialog');await loadMessageDirectory();await loadConversations();});
$('#notificationsBtn').addEventListener('click',async()=>{openDialog('notificationsDialog');await loadNotifications();});
$('#profileBtn').addEventListener('click',openProfile);
async function requireSession(){await supabaseReady;if(!supabase){notify('Serivisi ntiri kuboneka ubu.');return null;}const {data:{session}}=await supabase.auth.getSession();if(!session){openAuthDialog();setAuthMode('login');notify('Banza winjire muri BOHOKA.');return null;}return session;}
let selectedAvatarFile=null;
async function openProfile(){
 const session=await requireSession();if(!session)return;
 const {data:profile}=await supabase.from('profiles').select('display_name,username,avatar_url').eq('id',session.user.id).maybeSingle();
 const meta=session.user.user_metadata||{};
 const name=document.createElement('b');name.textContent=profile?.display_name||meta.display_name||meta.username||'Umunyamuryango wa BOHOKA';
 const email=document.createElement('p');email.textContent=session.user.email||'';
 const uname=document.createElement('small');uname.textContent=profile?.username?'@'+profile.username:(meta.username?'@'+meta.username:'');
 $('#profileDetails').replaceChildren(name,email,uname);
 $('#profileAvatarPreview').src=profile?.avatar_url||'./icon.svg';
 $('#profileAvatarInput').value='';selectedAvatarFile=null;$('#uploadAvatarBtn').disabled=true;$('#avatarUploadStatus').textContent='';
 openDialog('profileDialog');
}
$('#profileAvatarInput').addEventListener('change',e=>{
 const file=e.target.files?.[0];selectedAvatarFile=file||null;
 if(!file){$('#uploadAvatarBtn').disabled=true;return;}
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)){notify('Hitamo ifoto ya JPG, PNG cyangwa WEBP.');e.target.value='';selectedAvatarFile=null;return;}
 if(file.size>5*1024*1024){notify('Ifoto igomba kuba munsi ya 5 MB.');e.target.value='';selectedAvatarFile=null;return;}
 $('#profileAvatarPreview').src=URL.createObjectURL(file);$('#uploadAvatarBtn').disabled=false;$('#avatarUploadStatus').textContent='Ifoto wahisemo iriteguye koherezwa.';
});
$('#uploadAvatarBtn').addEventListener('click',async()=>{
 const session=await requireSession();if(!session||!selectedAvatarFile)return;
 const btn=$('#uploadAvatarBtn');btn.disabled=true;btn.textContent='Birimo koherezwa...';$('#avatarUploadStatus').textContent='Tegereza gato...';
 try{
  const ext=selectedAvatarFile.type==='image/png'?'png':selectedAvatarFile.type==='image/webp'?'webp':'jpg';
  const path=session.user.id+'/avatar.'+ext;
  const {error:uploadError}=await supabase.storage.from('bohoka-avatars').upload(path,selectedAvatarFile,{upsert:true,contentType:selectedAvatarFile.type,cacheControl:'3600'});
  if(uploadError)throw uploadError;
  const {data:{publicUrl}}=supabase.storage.from('bohoka-avatars').getPublicUrl(path);
  const avatarUrl=publicUrl+'?v='+Date.now();
  const {error:updateError}=await supabase.from('profiles').update({avatar_url:avatarUrl}).eq('id',session.user.id);
  if(updateError)throw updateError;
  $('#profileAvatarPreview').src=avatarUrl;$('#quickAvatarImage').src=avatarUrl;$('#quickAvatarImage').hidden=false;$('#quickAvatarFallback').hidden=true;$('#avatarUploadStatus').textContent='Ifoto yawe yahinduwe neza!';
  selectedAvatarFile=null;$('#profileAvatarInput').value='';btn.textContent='Ifoto yahinduwe';await loadSocialFeed();
 }catch(err){console.error(err);$('#avatarUploadStatus').textContent='Ifoto ntiyoherejwe. Ongera ugerageze.';notify('Kohereza ifoto ntibyashobotse.');}
 finally{btn.disabled=!selectedAvatarFile;btn.textContent=selectedAvatarFile?'Ohereza ifoto':'Oherejwe';}
});

$('#logoutBtn').addEventListener('click',async()=>{if(!supabase)return;const {error}=await supabase.auth.signOut();if(error){notify('Gusohoka ntibyashobotse.');return;}closeDialog('profileDialog');refreshAuthButtons(null);notify('Wasohotse muri konti yawe.');});
async function loadMessageDirectory(){const session=await requireSession();if(!session)return;const select=$('#messageRecipient');select.innerHTML='<option value="">Hitamo umuntu wo kuganira na we</option>';const {data,error}=await supabase.from('public_member_directory').select('id,display_name,username').neq('id',session.user.id).order('display_name').limit(100);if(error){notify('Abanyamuryango ntibashoboye kuboneka.');return;}for(const p of data||[]){const o=document.createElement('option');o.value=p.id;o.textContent=p.display_name||p.username||'Umunyamuryango';select.append(o);}}
async function loadConversations(){const session=await requireSession();if(!session)return;const box=$('#conversationList');box.replaceChildren();const {data,error}=await supabase.from('private_messages').select('sender_id,recipient_id,body,created_at').or('sender_id.eq.'+session.user.id+',recipient_id.eq.'+session.user.id).order('created_at',{ascending:false}).limit(100);if(error){box.textContent='Ubutumwa ntibubashije kuboneka.';return;}const ids=[...new Set((data||[]).map(m=>m.sender_id===session.user.id?m.recipient_id:m.sender_id))];if(!ids.length){box.textContent='Nta kiganiro uratangira.';return;}const profiles=await supabase.from('public_member_directory').select('id,display_name,username').in('id',ids);const names=new Map((profiles.data||[]).map(p=>[p.id,p.display_name||p.username||'Umunyamuryango']));ids.forEach(id=>{const b=document.createElement('button');b.className='conversation-item';b.textContent=names.get(id)||'Umunyamuryango wa BOHOKA';b.addEventListener('click',()=>selectChat(id,b.textContent));box.append(b);});}
$('#messageRecipient').addEventListener('change',e=>{const id=e.target.value;if(!id)return;const name=e.target.selectedOptions[0]?.textContent||'Umunyamuryango';selectChat(id,name);});
async function selectChat(userId,name){const session=await requireSession();if(!session)return;activeChatUser=userId;$('#chatHeading').textContent='Ikiganiro na '+name;$('#messageText').disabled=false;$('#sendMessageForm button').disabled=false;document.querySelectorAll('.conversation-item').forEach(b=>b.classList.toggle('active',b.textContent===name));await loadChatMessages();$('#messageRecipient').value=userId;}
async function loadChatMessages(){if(!activeChatUser||!supabase)return;const session=await supabase.auth.getSession();const uid=session.data.session?.user.id;if(!uid)return;const {data,error}=await supabase.from('private_messages').select('id,sender_id,recipient_id,body,created_at').or('and(sender_id.eq.'+uid+',recipient_id.eq.'+activeChatUser+'),and(sender_id.eq.'+activeChatUser+',recipient_id.eq.'+uid+')').order('created_at',{ascending:true}).limit(100);const box=$('#chatMessages');box.replaceChildren();if(error){box.textContent='Ubutumwa ntibubashije kwerekanwa.';return;}for(const m of data||[]){const b=document.createElement('div');b.className='chat-bubble'+(m.sender_id===uid?' mine':'');b.textContent=m.body;const t=document.createElement('small');t.textContent=new Date(m.created_at).toLocaleString('rw-RW',{dateStyle:'short',timeStyle:'short'});b.append(t);box.append(b);}box.scrollTop=box.scrollHeight;}
$('#sendMessageForm').addEventListener('submit',async e=>{e.preventDefault();const session=await requireSession();if(!session||!activeChatUser)return;const input=$('#messageText'),body=input.value.trim();if(!body)return;const btn=e.submitter;btn.disabled=true;const {error}=await supabase.from('private_messages').insert({sender_id:session.user.id,recipient_id:activeChatUser,body});btn.disabled=false;if(error){notify('Ubutumwa ntibwoherejwe.');return;}input.value='';await loadChatMessages();await loadConversations();});
async function loadNotifications(){const session=await requireSession();if(!session)return;const box=$('#notificationsList');box.replaceChildren();const {data,error}=await supabase.from('notifications').select('id,actor_id,type,title,body,entity_id,is_read,created_at').order('created_at',{ascending:false}).limit(50);if(error){box.textContent='Imenyesha ntiribashije kuboneka.';return;}if(!data?.length){box.textContent='Nta menyesha urabona.';updateBadges(0);return;}for(const n of data){const item=document.createElement('div');item.className='notification-item'+(n.is_read?'':' unread');const content=document.createElement('div'),title=document.createElement('b'),body=document.createElement('p'),time=document.createElement('small');title.textContent=n.title;body.textContent=n.body;time.textContent=new Date(n.created_at).toLocaleString('rw-RW',{dateStyle:'medium',timeStyle:'short'});content.append(title,body,time);item.append(content);item.addEventListener('click',async()=>{if(!n.is_read)await supabase.from('notifications').update({is_read:true}).eq('id',n.id);if(n.type==='message'){closeDialog('notificationsDialog');openDialog('messagesDialog');await loadMessageDirectory();await selectChat(n.actor_id,'Umunyamuryango');}else{closeDialog('notificationsDialog');if(n.entity_id){const post=document.querySelector('[data-story-id="'+n.entity_id+'"]');post?.scrollIntoView({behavior:'smooth',block:'center'});}}await updateNotificationBadge();});box.append(item);}updateBadges(data.filter(n=>!n.is_read).length);}
async function updateNotificationBadge(){if(!supabase)return;const {data:{session}}=await supabase.auth.getSession();if(!session)return;const {count}=await supabase.from('notifications').select('id',{count:'exact',head:true}).eq('is_read',false);updateBadges(count||0);}
function updateBadges(count){const b=$('#notificationBadge');b.hidden=!count;b.textContent=count>9?'9+':String(count||'');}
$('#markAllRead').addEventListener('click',async()=>{const session=await requireSession();if(!session)return;const {error}=await supabase.from('notifications').update({is_read:true}).eq('recipient_id',session.user.id);if(error){notify('Ntibyashobotse.');return;}await loadNotifications();});
async function refreshRealtime(){liveChannels.forEach(c=>supabase.removeChannel(c));liveChannels=[];const session=await supabase.auth.getSession();const uid=session.data.session?.user.id;if(!uid)return;const channel=supabase.channel('bohoka-user-'+uid).on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'recipient_id=eq.'+uid},payload=>{updateNotificationBadge();notify(payload.new.title||'Ubonye imenyesha rishya.');if($('#notificationsDialog').open)loadNotifications();}).on('postgres_changes',{event:'INSERT',schema:'public',table:'private_messages',filter:'recipient_id=eq.'+uid},payload=>{notify('Ubonye ubutumwa bushya.');if($('#messagesDialog').open){loadConversations();if(activeChatUser===payload.new.sender_id)loadChatMessages();}}).subscribe();liveChannels.push(channel);await updateNotificationBadge();}
const originalRefreshAuthButtons=refreshAuthButtons;
refreshAuthButtons=function(session){originalRefreshAuthButtons(session);if(session){refreshRealtime();}else{liveChannels.forEach(c=>supabase?.removeChannel(c));liveChannels=[];updateBadges(0);}};
document.querySelector('.search-btn').addEventListener('click',()=>{const term=window.prompt('Shakisha inkuru kuri BOHOKA:');if(!term)return;const q=term.toLocaleLowerCase();let found=0;document.querySelectorAll('.social-post').forEach(post=>{const match=post.textContent.toLocaleLowerCase().includes(q);post.hidden=!match;if(match)found++;});notify(found?found+' inkuru zabonetse.':'Nta nkuru ihuye n’icyo washakishije.');});

supabaseReady.then(client=>{if(client){client.auth.onAuthStateChange((_event,session)=>{setTimeout(()=>{try{refreshAuthButtons(session);}catch(err){console.error('BOHOKA auth state error:',err);refreshAuthButtons(null);}},0);});}else{refreshAuthButtons(null);$('#authMessage').textContent='Serivisi yo kwinjira ntiri kuboneka. Reba internet wongere ugerageze.';}});
loadStories();loadQuestions();loadSocialFeed();

const installAppButton=$('#installAppBtn');
let deferredInstallPrompt=null;
const isIOSDevice=/iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandaloneApp=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
if(installAppButton){
 if(isStandaloneApp)installAppButton.hidden=true;
 installAppButton.addEventListener('click',async()=>{
  if(isStandaloneApp){notify('BOHOKA yamaze gushyirwa muri telefoni yawe.');return;}
  if(deferredInstallPrompt){
   deferredInstallPrompt.prompt();
   const choice=await deferredInstallPrompt.userChoice;
   deferredInstallPrompt=null;
   if(choice?.outcome==='accepted'){installAppButton.hidden=true;notify('BOHOKA iri gushyirwa muri telefoni yawe.');}
   return;
  }
  if(isIOSDevice){
   alert('Kugira ngo ushyire BOHOKA muri iPhone/iPad: kanda Share (agasanduku karimo umwambi), uhitemo “Add to Home Screen”, hanyuma ukande Add.');
  }else{
   alert('Kugira ngo ushyire BOHOKA muri telefoni: fungura menu ya Chrome (utudomo dutatu ⋮), uhitemo “Install app” cyangwa “Add to Home screen”, ukurikize amabwiriza.');
  }
 });
}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 deferredInstallPrompt=event;
 if(installAppButton&&!isStandaloneApp)installAppButton.hidden=false;
});
window.addEventListener('appinstalled',()=>{
 deferredInstallPrompt=null;
 if(installAppButton)installAppButton.hidden=true;
 notify('BOHOKA yashyizwe muri telefoni neza!');
});

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=57',{updateViaCache:'none'}).catch(()=>{}));
})();
