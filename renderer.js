const $ = id => document.getElementById(id);
let history = JSON.parse(localStorage.getItem('nova-chat-history') || '[]');
function saveHistory(){ localStorage.setItem('nova-chat-history', JSON.stringify(history)); }
function status(msg, error=false){$('status').textContent=msg;$('status').className=error?'status error':'status';}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{
 document.querySelectorAll('.tab,.page').forEach(x=>x.classList.remove('active'));
 b.classList.add('active');$(b.dataset.page).classList.add('active');
}));
function addBubble(text, role){const box=document.createElement('div');box.className='bubble '+role;box.textContent=text;$('messages').appendChild(box);$('messages').scrollTop=$('messages').scrollHeight;return box;}
history.forEach(message => addBubble(message.content, message.role));
async function ask(messages, system){return window.nova.chat({messages,system});}
$('chatForm').addEventListener('submit',async e=>{
 e.preventDefault();const text=$('chatInput').value.trim();if(!text)return;
 $('chatInput').value='';document.querySelector('.welcome')?.remove();addBubble(text,'user');history.push({role:'user',content:text});saveHistory();
 const wait=addBubble('Nova denkt na…','assistant');
 try{const answer=await ask(history);wait.textContent=answer;history.push({role:'assistant',content:answer});saveHistory();}
 catch(err){wait.textContent='Fout: '+err.message;history.push({role:'assistant',content:'Fout: '+err.message});saveHistory();}
});
$('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('chatForm').requestSubmit();}});
$('writeBtn').addEventListener('click',async()=>{
 const prompt=$('writePrompt').value.trim();if(!prompt)return;
 $('writeBtn').disabled=true;$('writeResult').value='Nova schrijft…';
 try{$('writeResult').value=await ask([{role:'user',content:`Schrijf een tekst op basis van deze opdracht: ${prompt}. Schrijfstijl: ${$('writeStyle').value}.`}],'Je bent een uitstekende schrijfassistent. Geef alleen de gevraagde tekst.');}
 catch(e){$('writeResult').value='Fout: '+e.message;}finally{$('writeBtn').disabled=false;}
});
$('copyWrite').onclick=async()=>{await navigator.clipboard.writeText($('writeResult').value);$('copyWrite').textContent='Gekopieerd!';};
$('saveKey').onclick=async()=>{try{await window.nova.saveKey($('apiKey').value);$('apiKey').value='';status('API-key opgeslagen.');}catch(e){status(e.message,true);}};
$('apiKey').value='';
$('opacity').addEventListener('input',e=>window.nova.opacity(Number(e.target.value)/100));
$('top').addEventListener('change',e=>window.nova.alwaysOnTop(e.target.checked));
['hide','hide2'].forEach(id=>$(id).onclick=()=>window.nova.hide());
$('min').onclick=()=>window.nova.minimize();$('close').onclick=()=>window.nova.close();
const view=$('webview'), url=$('url');
function navigate(){let value=url.value.trim();if(!/^https?:\\/\\//i.test(value))value='https://'+value;view.src=value;url.value=value;}
$('go').onclick=navigate;url.addEventListener('keydown',e=>{if(e.key==='Enter')navigate();});
$('back').onclick=()=>{if(view.canGoBack())view.goBack();};
$('forward').onclick=()=>{if(view.canGoForward())view.goForward();};
$('reload').onclick=()=>view.reload();
view.addEventListener('did-navigate',e=>url.value=e.url);
