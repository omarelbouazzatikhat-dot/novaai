const $=id=>document.getElementById(id);
let apiKey='';
let history=[];
try{history=JSON.parse(localStorage.getItem('nova-web-history')||'[]');if(!Array.isArray(history))history=[];}catch{history=[];}
function saveHistory(){try{localStorage.setItem('nova-web-history',JSON.stringify(history.slice(-80)));}catch{}}
function setStatus(message,error=false){$('status').textContent=message;$('status').style.color=error?'#ff9b9b':'#72d7a7';}
function keyState(){ $('keyDot').classList.toggle('ready',!!apiKey);$('keyState').textContent=apiKey?'API-key actief':'API-key niet ingesteld';}
function showPage(name){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===name));document.querySelectorAll('.nav[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===name));$('headerLabel').textContent=({chat:'Chat',write:'Auto Write',browser:'Web zoeken',settings:'Instellingen'})[name]||'Nova AI';}
document.querySelectorAll('.nav[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
function bubble(content,role){const el=document.createElement('div');el.className='bubble '+role;el.textContent=content;$('messages').appendChild(el);$('messages').scrollTop=$('messages').scrollHeight;return el;}
function renderHistory(){if(!history.length)return;document.querySelector('.welcome')?.remove();history.slice(-80).forEach(m=>bubble(m.content,m.role));}
renderHistory();
async function ask(messages,system='Je bent Nova AI, een behulpzame assistent. Antwoord in de taal van de gebruiker.'){
 if(!apiKey)throw new Error('Vul eerst je OpenAI API-key in bij Instellingen.');
 const response=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Authorization':'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-4o-mini',messages:[{role:'system',content:system},...messages.slice(-30)],temperature:.7})});
 let data={};try{data=await response.json();}catch{}
 if(!response.ok)throw new Error(data.error?.message||'API-fout ('+response.status+')');
 return data.choices?.[0]?.message?.content||'Geen antwoord ontvangen.';
}
async function sendChat(text){if(!text.trim())return;if(!apiKey){showPage('settings');setStatus('Voer eerst je API-key in.');return;}
 document.querySelector('.welcome')?.remove();bubble(text,'user');history.push({role:'user',content:text});saveHistory();const wait=bubble('Nova denkt na…','assistant');
 try{const answer=await ask(history);wait.textContent=answer;history.push({role:'assistant',content:answer});saveHistory();}
 catch(e){wait.textContent='Fout: '+e.message;}}
$('chatForm').addEventListener('submit',e=>{e.preventDefault();const value=$('chatInput').value.trim();$('chatInput').value='';sendChat(value);});
$('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('chatForm').requestSubmit();}});
document.querySelectorAll('[data-prompt]').forEach(b=>b.addEventListener('click',()=>{$('chatInput').value=b.dataset.prompt;$('chatInput').focus();}));
$('newChat').onclick=()=>{history=[];saveHistory();$('messages').innerHTML='<div class="welcome"><div class="welcome-logo">✦</div><h1>Waarmee kan ik je helpen?</h1><p>Vraag Nova AI iets of begin met schrijven.</p></div>';showPage('chat');};
$('writeBtn').onclick=async()=>{const prompt=$('writePrompt').value.trim();if(!prompt)return;if(!apiKey){showPage('settings');setStatus('Voer eerst je API-key in.');return;}
 $('writeBtn').disabled=true;$('writeResult').value='Nova schrijft…';try{$('writeResult').value=await ask([{role:'user',content:'Schrijf een tekst op basis van deze opdracht: '+prompt+'. Schrijfstijl: '+$('writeStyle').value+'.'}],'Je bent een uitstekende schrijfassistent. Geef alleen de gevraagde tekst.');}catch(e){$('writeResult').value='Fout: '+e.message;}finally{$('writeBtn').disabled=false;}};
$('copyWrite').onclick=async()=>{try{await navigator.clipboard.writeText($('writeResult').value);$('copyWrite').textContent='Gekopieerd!';}catch{$('writeResult').focus();$('writeResult').select();setStatus('Selecteer en kopieer de tekst handmatig.');}};
$('toggleKey').onclick=()=>{const input=$('apiKey');input.type=input.type==='password'?'text':'password';$('toggleKey').textContent=input.type==='password'?'Toon':'Verberg';};
$('saveKey').onclick=()=>{const value=$('apiKey').value.trim();if(!value){setStatus('Vul eerst je API-key in.',true);return;}if(!value.startsWith('sk-')){setStatus('Controleer of dit een geldige OpenAI API-key is.',true);return;}apiKey=value;$('apiKey').value='';setStatus('API-key is actief in dit tabblad.');keyState();};
$('searchForm').addEventListener('submit',e=>{e.preventDefault();const q=$('searchInput').value.trim();if(q)window.open('https://www.google.com/search?q='+encodeURIComponent(q),'_blank','noopener');});
window.addEventListener('beforeunload',()=>{apiKey='';});
keyState();