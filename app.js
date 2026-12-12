const screens = [...document.querySelectorAll('.screen')];
const canvas = document.getElementById('card-canvas');
const ctx = canvas.getContext('2d');
const MAX_MESSAGE_LENGTH = 500;
const assets = {
  lace: { src: 'assets/card-lace.png', recipient: {x:176,y:378}, body: {x:175,y:430,w:730,h:850}, sender: {x:900,y:1410}, font: 34 },
  envelope: { src: 'assets/card-envelope.png', recipient: {x:176,y:350}, body: {x:175,y:380,w:730,h:850}, sender: {x:900,y:1335}, font: 34 }
};
let selectedDesign = 'lace';
let currentCardUrl = null;
let cardReady = false;

function showScreen(id){
  screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
  window.scrollTo({top:0,behavior:'instant'});
}

document.getElementById('start-button').addEventListener('click', () => showScreen('design-screen'));
document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => showScreen(button.dataset.go)));
document.querySelectorAll('.choose-button').forEach(button => button.addEventListener('click', () => {
  selectedDesign = button.dataset.design;
  document.getElementById('form-error').textContent = '';
  showScreen('write-screen');
}));

const messageInput = document.getElementById('message');
const charCount = document.getElementById('char-count');
messageInput.addEventListener('input', () => {
  charCount.value = `${messageInput.value.length.toLocaleString('ko-KR')} / ${MAX_MESSAGE_LENGTH.toLocaleString('ko-KR')}자`;
});

function splitLongText(text, fontSize, maxWidth){
  const paragraphs = text.replace(/\r/g,'').split('\n');
  const lines = [];
  for(const paragraph of paragraphs){
    if(paragraph.length === 0){ lines.push(''); continue; }
    let line = '';
    for(const char of paragraph){
      const next = line + char;
      if(line && ctx.measureText(next).width > maxWidth){ lines.push(line); line = char; }
      else line = next;
    }
    lines.push(line);
  }
  return lines;
}

async function ensureFontReady(){
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.race([
        Promise.all([
          document.fonts.load('500 34px "KoPub Batang"'),
          document.fonts.load('500 38px "KoPub Batang"')
        ]),
        new Promise(resolve => setTimeout(resolve, 2500))
      ]);
      await document.fonts.ready;
    }
  } catch (_) {
    // 외부 폰트 로딩에 실패해도 기본 serif 폰트로 계속 진행
  }
}

function loadImage(src){
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`배경 이미지를 불러오지 못했어요. (${src})`));
    img.src = src;
  });
}

async function drawCard({recipient, message, sender}){
  const design = assets[selectedDesign];
  await ensureFontReady();
  const background = await loadImage(design.src);

  ctx.clearRect(0, 0, 1080, 1920);
  ctx.drawImage(background, 0, 0, 1080, 1920);
  ctx.fillStyle = '#111111';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = '500 38px "KoPub Batang", serif';
  ctx.fillText(recipient, design.recipient.x, design.recipient.y, 420);

  const area = design.body;
  let chosenSize = design.font;
  let lines = [];
  let lineHeight = 0;
  for(let size = design.font; size >= 14; size -= 1){
    ctx.font = `500 ${size}px "KoPub Batang", serif`;
    const candidate = splitLongText(message, size, area.w);
    const leading = size * 1.62;
    if(candidate.length * leading <= area.h){ chosenSize = size; lines = candidate; lineHeight = leading; break; }
  }
  if(!lines.length){
    chosenSize = 14;
    ctx.font = `500 ${chosenSize}px "KoPub Batang", serif`;
    lines = splitLongText(message, chosenSize, area.w);
    lineHeight = chosenSize * 1.5;
  }
  ctx.font = `500 ${chosenSize}px "KoPub Batang", serif`;
  ctx.textAlign = 'center';
  const totalHeight = lines.length * lineHeight;
  let y = area.y + Math.max(0, (area.h - totalHeight) / 2) + chosenSize;
  for(const line of lines){ ctx.fillText(line, 540, y, area.w); y += lineHeight; }

  ctx.textAlign = 'right';
  ctx.font = '500 38px "KoPub Batang", serif';
  ctx.fillText(sender, design.sender.x, design.sender.y, 420);

  currentCardUrl = canvas.toDataURL('image/jpeg', 0.94);
  cardReady = true;
}

document.getElementById('letter-form').addEventListener('submit', async event => {
  event.preventDefault();
  const recipient = document.getElementById('recipient').value.trim();
  const message = messageInput.value.trim();
  const sender = document.getElementById('sender').value.trim();
  const error = document.getElementById('form-error');
  if(!recipient || !message || !sender){ error.textContent='받는 사람, 내용, 보내는 사람을 모두 입력해 주세요.'; return; }
  if(message.length > MAX_MESSAGE_LENGTH){ error.textContent=`내용은 최대 ${MAX_MESSAGE_LENGTH.toLocaleString('ko-KR')}자까지 작성할 수 있어요.`; return; }
  error.textContent='연하장을 만들고 있어요…';
  try{
    await drawCard({recipient, message, sender});
    error.textContent='';
    document.getElementById('download-note').textContent='';
    showScreen('result-screen');
  }catch(err){
    error.textContent = err.message || '이미지를 만드는 중 문제가 생겼어요.';
  }
});

document.getElementById('download-button').addEventListener('click', () => {
  if(!cardReady || !currentCardUrl) return;
  const link = document.createElement('a');
  link.href = currentCardUrl;
  link.download = '새해-한장-연하장.jpg';
  document.body.appendChild(link);
  link.click();
  link.remove();
  document.getElementById('download-note').textContent='JPG 저장을 시작했어요.';
});

document.getElementById('restart-button').addEventListener('click', () => {
  document.getElementById('letter-form').reset();
  charCount.value=`0 / ${MAX_MESSAGE_LENGTH.toLocaleString('ko-KR')}자`;
  document.getElementById('form-error').textContent='';
  document.getElementById('download-note').textContent='';
  currentCardUrl = null;
  cardReady = false;
  selectedDesign = 'lace';
  showScreen('home');
});
