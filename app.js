const screens = [...document.querySelectorAll('.screen')];
const canvas = document.getElementById('card-canvas');
const cardPreview = document.getElementById('card-preview');
const ctx = canvas.getContext('2d');
const MAX_MESSAGE_LENGTH = 500;

const FONT_FAMILY = '"Pretendard", -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
const FONT_LOAD_SPEC = '400 34px "Pretendard"';

const assets = {
  lace: {
    src: 'assets/card-lace.png',
    recipient: { x: 176, y: 372, size: 38, maxWidth: 420 },
    body: { x: 175, y: 433, w: 730, h: 850, font: 34 },
    sender: { x: 900, y: 1550, size: 38, maxWidth: 420 }
  },
  envelope: {
    src: 'assets/card-envelope.png',
    recipient: { x: 176, y: 344, size: 38, maxWidth: 420 },
    body: { x: 175, y: 383, w: 730, h: 850, font: 34 },
    sender: { x: 900, y: 1550, size: 38, maxWidth: 420 }
  }
};

let selectedDesign = 'lace';

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
  window.scrollTo({ top: 0, behavior: 'instant' });
}

document.getElementById('start-button').addEventListener('click', () => showScreen('design-screen'));
document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => showScreen(button.dataset.go));
});
document.querySelectorAll('.choose-button').forEach(button => {
  button.addEventListener('click', () => {
    selectedDesign = button.dataset.design;
    document.getElementById('form-error').textContent = '';
    showScreen('write-screen');
  });
});

const messageInput = document.getElementById('message');
const charCount = document.getElementById('char-count');
messageInput.addEventListener('input', () => {
  charCount.value = `${messageInput.value.length.toLocaleString('ko-KR')} / ${MAX_MESSAGE_LENGTH.toLocaleString('ko-KR')}자`;
});

function splitLongText(text, maxWidth) {
  const paragraphs = text.replace(/\r/g, '').split('\n');
  const lines = [];
  for (const paragraph of paragraphs) {
    if (paragraph.length === 0) {
      lines.push('');
      continue;
    }
    let line = '';
    for (const char of paragraph) {
      const next = line + char;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = char;
      } else {
        line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}

async function ensureFontReady(text = '') {
  try {
    if (document.fonts && document.fonts.load) {
      const uniqueChars = [...new Set(text.replace(/\s/g, ''))].join('') || '가나다';
      await Promise.race([
        Promise.all([
          document.fonts.load(FONT_LOAD_SPEC, uniqueChars),
          document.fonts.load(`400 38px "Pretendard"`, uniqueChars)
        ]),
        new Promise(resolve => setTimeout(resolve, 4000))
      ]);
      await document.fonts.ready;
    }
  } catch (_) {}
}

function loadImage(src, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => {
      img.src = '';
      reject(new Error(`배경 이미지 로딩 시간이 초과됐어요. (${src})`));
    }, timeoutMs);

    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error(`배경 이미지를 불러오지 못했어요. (${src})`));
    };
    img.src = src;
  });
}

async function drawCard({ recipient, message, sender }) {
  const design = assets[selectedDesign];
  await ensureFontReady(`${recipient}${message}${sender}`);
  const background = await loadImage(design.src);

  ctx.clearRect(0, 0, 1080, 1920);
  ctx.drawImage(background, 0, 0, 1080, 1920);

  ctx.fillStyle = '#111111';
  ctx.textBaseline = 'alphabetic';

  // 받는 사람
  ctx.textAlign = 'left';
  ctx.font = `400 ${design.recipient.size}px ${FONT_FAMILY}`;
  ctx.fillText(recipient, design.recipient.x, design.recipient.y, design.recipient.maxWidth);

  // 본문
  const area = design.body;
  let chosenSize = area.font;
  let lines = [];
  let lineHeight = 0;

  for (let size = area.font; size >= 14; size -= 1) {
    ctx.font = `400 ${size}px ${FONT_FAMILY}`;
    const candidate = splitLongText(message, area.w);
    const leading = size * 1.62;
    if (candidate.length * leading <= area.h) {
      chosenSize = size;
      lines = candidate;
      lineHeight = leading;
      break;
    }
  }

  if (!lines.length) {
    chosenSize = 14;
    ctx.font = `400 ${chosenSize}px ${FONT_FAMILY}`;
    lines = splitLongText(message, area.w);
    lineHeight = chosenSize * 1.5;
  }

  ctx.font = `400 ${chosenSize}px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  const totalHeight = lines.length * lineHeight;
  let y = area.y + Math.max(0, (area.h - totalHeight) / 2) + chosenSize;
  const centerX = area.x + area.w / 2;

  for (const line of lines) {
    ctx.fillText(line, centerX, y, area.w);
    y += lineHeight;
  }

  // 보내는 사람
  ctx.textAlign = 'right';
  ctx.font = `400 ${design.sender.size}px ${FONT_FAMILY}`;
  ctx.fillText(sender, design.sender.x, design.sender.y, design.sender.maxWidth);

  cardPreview.src = canvas.toDataURL('image/jpeg', 0.94);
}

document.getElementById('letter-form').addEventListener('submit', async event => {
  event.preventDefault();
  const recipient = document.getElementById('recipient').value.trim();
  const message = messageInput.value.trim();
  const sender = document.getElementById('sender').value.trim();
  const error = document.getElementById('form-error');

  if (!recipient || !message || !sender) {
    error.textContent = '받는 사람, 내용, 보내는 사람을 모두 입력해 주세요.';
    return;
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    error.textContent = `내용은 최대 ${MAX_MESSAGE_LENGTH.toLocaleString('ko-KR')}자까지 작성할 수 있어요.`;
    return;
  }

  error.textContent = '연하장을 만들고 있어요…';
  const submitBtn = event.submitter || event.target.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  try {
    await drawCard({ recipient, message, sender });
    error.textContent = '';
    showScreen('result-screen');
  } catch (err) {
    console.error(err);
    error.textContent = err?.message || '이미지를 만드는 중 문제가 생겼어요.';
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

document.getElementById('restart-button').addEventListener('click', () => {
  document.getElementById('letter-form').reset();
  charCount.value = `0 / ${MAX_MESSAGE_LENGTH.toLocaleString('ko-KR')}자`;
  document.getElementById('form-error').textContent = '';
  cardPreview.removeAttribute('src');
  selectedDesign = 'lace';
  showScreen('home');
});
