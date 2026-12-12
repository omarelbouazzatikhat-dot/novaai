const $ = id => document.getElementById(id);
let history = JSON.parse(localStorage.getItem('nova-chat-history') || '[]');

function setStatus(message, error=false) {
  const el = $('status');
  if (!el) return;
  el.textContent = message;
  el.className = error ? 'status error' : 'status';
}

document.querySelectorAll('.tab').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.tab,.page').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  $(button.dataset.page).classList.add('active');
}));

function addBubble(text, role) {
  const bubble = document.createElement('div');
  bubble.className = 'bubble ' + role;
  bubble.textContent = text;
  $('messages').appendChild(bubble);
  $('messages').scrollTop = $('messages').scrollHeight;
  return bubble;
}
history.forEach(message => addBubble(message.content, message.role));

async function ask(messages, model) {
  return window.nova.chat({ messages, model });
}

$('chatForm').addEventListener('submit', async event => {
  event.preventDefault();
  const prompt = $('chatInput').value.trim();
  if (!prompt) return;
  $('chatInput').value = '';
  document.querySelector('.welcome')?.remove();
  addBubble(prompt, 'user');
  history.push({ role: 'user', content: prompt });
  history = history.slice(-40);
  localStorage.setItem('nova-chat-history', JSON.stringify(history));
  const pending = addBubble('NovaAI denkt na…', 'assistant');
  try {
    const answer = await ask(history, $('chatModel').value);
    pending.textContent = answer;
    history.push({ role: 'assistant', content: answer });
    history = history.slice(-40);
    localStorage.setItem('nova-chat-history', JSON.stringify(history));
  } catch (error) {
    pending.textContent = 'Fout: ' + error.message;
  }
});
$('chatInput').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    $('chatForm').requestSubmit();
  }
});

$('duelBtn').addEventListener('click', async () => {
  const prompt = $('duelPrompt').value.trim();
  if (!prompt) return;
  const modelA = $('modelA').value;
  const modelB = $('modelB').value;
  $('labelA').textContent = modelA;
  $('labelB').textContent = modelB;
  $('answerA').textContent = 'Model A denkt na…';
  $('answerB').textContent = 'Model B denkt na…';
  $('answerA').classList.remove('muted');
  $('answerB').classList.remove('muted');
  $('duelBtn').disabled = true;
  const messages = [{ role: 'user', content: prompt }];
  const results = await Promise.allSettled([ask(messages, modelA), ask(messages, modelB)]);
  $('answerA').textContent = results[0].status === 'fulfilled' ? results[0].value : 'Fout: ' + results[0].reason.message;
  $('answerB').textContent = results[1].status === 'fulfilled' ? results[1].value : 'Fout: ' + results[1].reason.message;
  $('duelBtn').disabled = false;
});

$('saveKey').addEventListener('click', async () => {
  try {
    await window.nova.saveKey($('apiKey').value);
    $('apiKey').value = '';
    setStatus('OpenRouter-key veilig opgeslagen.');
  } catch (error) {
    setStatus(error.message, true);
  }
});
$('apiKey').value = '';
$('opacity').addEventListener('input', event => window.nova.opacity(Number(event.target.value) / 100));
$('top').addEventListener('change', event => window.nova.alwaysOnTop(event.target.checked));
['hide', 'hide2'].forEach(id => $(id).addEventListener('click', () => window.nova.hide()));
$('min').addEventListener('click', () => window.nova.minimize());
$('close').addEventListener('click', () => window.nova.close());

const browser = $('webview');
const url = $('url');
function navigate() {
  let value = url.value.trim();
  if (!value) return;
  if (!/^https?:\/\//i.test(value)) {
    value = value.includes('.') && !value.includes(' ') ? 'https://' + value : 'https://www.google.com/search?q=' + encodeURIComponent(value);
  }
  browser.src = value;
  url.value = value;
}
$('go').addEventListener('click', navigate);
url.addEventListener('keydown', event => { if (event.key === 'Enter') navigate(); });
$('back').addEventListener('click', () => { if (browser.canGoBack()) browser.goBack(); });
$('forward').addEventListener('click', () => { if (browser.canGoForward()) browser.goForward(); });
$('reload').addEventListener('click', () => browser.reload());
browser.addEventListener('did-navigate', event => { url.value = event.url; });

$('modelA').addEventListener('change', () => $('labelA').textContent = $('modelA').value);
$('modelB').addEventListener('change', () => $('labelB').textContent = $('modelB').value);