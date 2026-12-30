// ===== Telegram Web App =====
const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.setHeaderColor('#fff7f9');
    tg.setBackgroundColor('#fff7f9');
}

const card = document.querySelector('.card-tilt');
const screen1 = document.getElementById('screen-1');
const screen2 = document.getElementById('screen-2');
const screen3 = document.getElementById('screen-3');
const screen4 = document.getElementById('screen-4');
const btnNext = document.getElementById('btn-next');
const letterCard = document.getElementById('letter-card');

// ===== 3D-наклон карточки =====
let isTouching = false;
let autoTiltTimer = null;
let lastInteraction = 0;

function handleMove(x, y) {
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateY = ((x - centerX) / rect.width) * 9;
    const rotateX = ((y - centerY) / rect.height) * -9;
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
}

function resetTilt() {
    if (card) card.style.transform = 'rotateX(0) rotateY(0) scale(1)';
}

document.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
document.addEventListener('mouseleave', resetTilt);

document.addEventListener('touchstart', () => {
    isTouching = true;
    lastInteraction = Date.now();
}, { passive: true });

document.addEventListener('touchmove', (e) => {
    if (!e.touches[0]) return;
    handleMove(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

document.addEventListener('touchend', () => {
    isTouching = false;
    resetTilt();
});

function autoTilt() {
    if (card && !isTouching && Date.now() - lastInteraction > 2000) {
        const t = Date.now() / 1000;
        const rx = Math.sin(t * 0.7) * 2.5;
        const ry = Math.cos(t * 0.5) * 3.5;
        card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    }
    autoTiltTimer = requestAnimationFrame(autoTilt);
}

window.addEventListener('load', () => {
    setTimeout(() => {
        autoTiltTimer = requestAnimationFrame(autoTilt);
    }, 400);
});

// ===== Переход 1 → 2 =====
if (btnNext) {
    btnNext.addEventListener('click', () => {
        if (autoTiltTimer) cancelAnimationFrame(autoTiltTimer);
        if (card) card.classList.add('fly-away');

        setTimeout(() => {
            if (screen1) screen1.classList.remove('active');
            if (screen2) {
                screen2.classList.add('active');
                screen2.scrollTop = 0;
            }
        }, 500);
    });
}

// ===== ЛАЙТБОКС =====
let lightbox = document.getElementById('lightbox');
if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
        <button class="lightbox-close" id="lightbox-close">×</button>
        <img src="" alt="" class="lightbox-img" id="lightbox-img">
    `;
    document.body.appendChild(lightbox);
}

const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');

function openLightbox(src) {
    if (!src) return;
    lightboxImg.src = src;
    lightbox.classList.add('open');
    if (screen2) screen2.classList.add('no-scroll');
}

function closeLightbox() {
    lightbox.classList.remove('open');
    if (screen2) screen2.classList.remove('no-scroll');
    setTimeout(() => {
        lightboxImg.src = '';
    }, 300);
}

document.addEventListener('click', (e) => {
    const target = e.target.closest('.photo');
    if (target) {
        const fullSrc = target.getAttribute('data-full') || target.src;
        openLightbox(fullSrc);
    }
});

if (lightboxClose) {
    lightboxClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeLightbox();
    });
}

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lightboxImg) closeLightbox();
});

let touchStartY = 0;
lightbox.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
}, { passive: true });

lightbox.addEventListener('touchend', (e) => {
    const touchEndY = e.changedTouches[0].clientY;
    if (touchEndY - touchStartY > 80) closeLightbox();
}, { passive: true });

// ================= МУЗЫКА =================
const audio = document.getElementById('bg-music');
const musicBtn = document.getElementById('music-btn');
const musicIcon = document.getElementById('music-icon');
const musicLabel = document.getElementById('music-label');

let musicStarted = false;

function updateMusicBtn() {
    if (!audio || !musicBtn) return;
    if (audio.paused) {
        musicBtn.classList.remove('playing');
        musicLabel.textContent = musicStarted ? 'музыка на паузе' : 'включить музыку';
        musicIcon.textContent = '♪';
    } else {
        musicBtn.classList.add('playing');
        musicLabel.textContent = 'выключить музыку';
        musicIcon.textContent = '♪';
    }
}

if (musicBtn && audio) {
    musicBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        try {
            if (audio.paused) {
                await audio.play();
                musicStarted = true;
            } else {
                audio.pause();
            }
        } catch (err) {
            console.log('Не удалось включить музыку:', err);
        }
        updateMusicBtn();
    });

    audio.addEventListener('play', updateMusicBtn);
    audio.addEventListener('pause', updateMusicBtn);
    audio.addEventListener('error', () => {
        musicLabel.textContent = 'нет музыки';
    });
}

function toggleMusicBtnVisibility(show) {
    if (!musicBtn) return;
    if (show) musicBtn.classList.remove('hidden');
    else musicBtn.classList.add('hidden');
}
toggleMusicBtnVisibility(false);

// ================= КНИГА =================

const bookPagesData = [
    { lyric: "И я целую тебя", photo: "img/1.jpg", pos: "pos-top-center" },
    { lyric: "дым от сигарет,<br>я твой — ты моя", photo: "img/11.jpg", pos: "pos-bottom-right" },
    { lyric: "В моём сердце<br>так темно", photo: "img/2.jpg", pos: "pos-top-right" },
    { lyric: "я схожу с ума", photo: "img/12.jpg", pos: "pos-bottom-left" },
    { lyric: "И в моём сердце<br>круглый год<br>вечная зима", photo: "img/3.jpg", pos: "pos-center" },
    { lyric: "Я просыпаюсь,<br>засыпаю,<br>чтоб увидеть тебя", photo: "img/13.jpg", pos: "pos-bottom-center" },
    { lyric: "Много открытых ран,<br>между нами война", photo: "img/8.jpg", pos: "pos-top-left" },
    { lyric: "И с каждым разом<br>всё сильнее<br>кругом голова", photo: "img/20.jpg", pos: "pos-bottom-right" },
    { lyric: "Я чувствую,<br>как ты стреляешь<br>в меня из АК", photo: "img/15.jpg", pos: "pos-top-right" },
    { lyric: "И я, засыпая,<br>снова вижу,<br>где я", photo: "img/16.jpg", pos: "pos-bottom-left" },
    { lyric: "где я целую тебя", photo: null, final: true, solo: true, pos: "pos-center" }
];

// ===== ПРЕДЗАГРУЗКА ВСЕХ КАРТИНОК КНИГИ =====
// Создаём скрытые img для всех фото книги, чтобы браузер скачал их сразу
(function preloadBookPhotos() {
    bookPagesData.forEach((page) => {
        if (page.photo) {
            const img = new Image();
            img.src = page.photo;
        }
    });
})();

const coverEl = document.getElementById('cover');
const bookEl = document.getElementById('book');
const dotsContainer = document.getElementById('book-dots');
const finalDecor = document.getElementById('final-decor');

let isBookOpen = false;
let currentSpread = 0;

// ===== Генератор декора =====
function addDecor(container, count = 12) {
    if (!container) return;
    const layer = document.createElement('div');
    layer.className = 'decor-layer';

    const items = [
        { ch: '♥', cls: 'heart' },
        { ch: '♡', cls: 'heart-rose' },
        { ch: '♥', cls: 'heart-lav' },
        { ch: '♡', cls: 'heart' },
        { ch: '✦', cls: 'star' },
        { ch: '✧', cls: 'sparkle' },
        { ch: '·', cls: 'dot' },
        { ch: '☁', cls: 'cloud' },
        { ch: '✿', cls: 'heart-rose' },
        { ch: '❀', cls: 'heart-lav' }
    ];

    for (let i = 0; i < count; i++) {
        const it = items[Math.floor(Math.random() * items.length)];
        const el = document.createElement('span');
        el.className = 'decor-item ' + it.cls;
        el.textContent = it.ch;

        const size = 12 + Math.random() * 22;
        const top = Math.random() * 90 + 3;
        const left = Math.random() * 90 + 3;
        const rot = Math.random() * 50 - 25;
        const opacity = 0.55 + Math.random() * 0.4;

        el.style.fontSize = size + 'px';
        el.style.top = top + '%';
        el.style.left = left + '%';
        el.style.setProperty('--o', opacity);
        el.style.transform = `rotate(${rot}deg)`;
        el.style.animationDelay = (Math.random() * 5) + 's';
        el.style.animationDuration = (5 + Math.random() * 5) + 's';

        layer.appendChild(el);
    }

    container.appendChild(layer);
}

// Взрыв сердечек
function heartBurst() {
    const emojis = ['♥', '♡', '✦', '❀', '✿'];
    const colors = ['#ff8fb0', '#ffc2d4', '#c4a8ff', '#ffd88a', '#ff9bb8'];

    for (let i = 0; i < 24; i++) {
        const h = document.createElement('span');
        h.className = 'heart-burst';
        h.textContent = emojis[i % emojis.length];
        h.style.color = colors[i % colors.length];

        const angle = (Math.PI * 2 * i) / 24 + Math.random() * 0.4;
        const dist = 120 + Math.random() * 160;

        h.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        h.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
        h.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
        h.style.setProperty('--s', (1 + Math.random() * 1.2).toFixed(2));

        h.style.fontSize = (18 + Math.random() * 16) + 'px';
        h.style.animationDelay = (Math.random() * 0.2) + 's';

        document.body.appendChild(h);

        setTimeout(() => h.remove(), 1400);
    }
}

function createPageElement(pageData, side) {
    const page = document.createElement('div');
    page.className = `book-page ${side}`;
    if (pageData.solo) page.classList.add('solo');
    if (pageData.final) page.classList.add('final-page');

    addDecor(page, pageData.final ? 22 : 14);

    const inner = document.createElement('div');
    inner.className = 'page-inner';

    if (pageData.final) {
        const heart = document.createElement('div');
        heart.className = 'final-heart-book';
        heart.textContent = '♥';
        inner.appendChild(heart);

        const lyric = document.createElement('p');
        lyric.className = 'page-lyric page-lyric-final';
        lyric.innerHTML = pageData.lyric;
        inner.appendChild(lyric);

        const sub = document.createElement('div');
        sub.className = 'final-sub-book';
        sub.textContent = 'целую тебя';
        inner.appendChild(sub);

        const btn = document.createElement('button');
        btn.className = 'btn-thanks';
        btn.id = 'btn-thanks';
        btn.textContent = 'спасибо';
        inner.appendChild(btn);
    } else {
        if (pageData.photo) {
            const photos = document.createElement('div');
            photos.className = 'page-photos';
            const img = document.createElement('img');
            img.src = pageData.photo;
            img.className = 'page-photo';
            img.onerror = () => { img.style.display = 'none'; };
            photos.appendChild(img);
            inner.appendChild(photos);
        }

        if (pageData.lyric) {
            const lyric = document.createElement('p');
            lyric.className = 'page-lyric ' + (pageData.pos || 'pos-bottom-center');
            lyric.innerHTML = pageData.lyric;
            inner.appendChild(lyric);
        }
    }

    page.appendChild(inner);
    return page;
}

function buildBookPages() {
    if (!bookEl) return;
    bookEl.innerHTML = '';

    const total = bookPagesData.length;
    const spreadsCount = Math.ceil(total / 2);

    for (let s = 0; s < spreadsCount; s++) {
        const leftIndex = s * 2;
        const rightIndex = leftIndex + 1;

        const spread = document.createElement('div');
        spread.className = 'book-spread';
        spread.dataset.spreadIndex = s;
        spread.style.display = (s === 0) ? 'flex' : 'none';

        const leftData = bookPagesData[leftIndex];
        const rightData = bookPagesData[rightIndex];

        if (!rightData) {
            spread.classList.add('solo-spread');
            leftData.solo = true;
            spread.appendChild(createPageElement(leftData, 'solo'));
        } else {
            spread.appendChild(createPageElement(leftData, 'left'));
            spread.appendChild(createPageElement(rightData, 'right'));
        }

        bookEl.appendChild(spread);
    }

    const btnThanks = document.getElementById('btn-thanks');
    if (btnThanks) {
        btnThanks.addEventListener('click', (e) => {
            e.stopPropagation();
            heartBurst();
            setTimeout(() => {
                goToFinalScreen();
            }, 450);
        });
    }
}

if (coverEl) addDecor(coverEl, 18);
if (finalDecor) addDecor(finalDecor, 24);

function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';

    const spreadsCount = Math.ceil(bookPagesData.length / 2);
    for (let i = 0; i < spreadsCount; i++) {
        const dot = document.createElement('span');
        dot.className = 'dot-indicator';
        dot.addEventListener('click', () => {
            if (!isBookOpen) openBook();
            currentSpread = i;
            renderSpread();
        });
        dotsContainer.appendChild(dot);
    }
}

function renderSpread() {
    const spreads = Array.from(bookEl.querySelectorAll('.book-spread'));
    spreads.forEach((spread, i) => {
        spread.style.display = (i === currentSpread) ? 'flex' : 'none';
    });

    const dots = dotsContainer ? Array.from(dotsContainer.children) : [];
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSpread);
    });
}

function openBook() {
    isBookOpen = true;
    coverEl.classList.add('hidden');
    bookEl.classList.remove('hidden');
    currentSpread = 0;
    renderSpread();
}

function nextSpread() {
    if (!isBookOpen) {
        openBook();
        return;
    }
    const spreadsCount = Math.ceil(bookPagesData.length / 2);
    if (currentSpread < spreadsCount - 1) {
        currentSpread++;
        renderSpread();
    }
}

function prevSpread() {
    if (!isBookOpen) return;
    if (currentSpread > 0) {
        currentSpread--;
        renderSpread();
    } else {
        isBookOpen = false;
        bookEl.classList.add('hidden');
        coverEl.classList.remove('hidden');
        const dots = dotsContainer ? Array.from(dotsContainer.children) : [];
        dots.forEach((dot, i) => dot.classList.toggle('active', i === 0));
    }
}

// Свайпы
let touchStartX = 0;
let touchStartYBook = 0;
let isSwiping = false;

function handleSwipeStart(x, y) {
    touchStartX = x;
    touchStartYBook = y;
    isSwiping = true;
}

function handleSwipeEnd(x, y) {
    if (!isSwiping) return;
    isSwiping = false;
    const dx = x - touchStartX;
    const dy = y - touchStartYBook;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
        if (dx < 0) nextSpread();
        else prevSpread();
    }
}

if (bookEl) {
    bookEl.addEventListener('touchstart', (e) => {
        handleSwipeStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    bookEl.addEventListener('touchend', (e) => {
        handleSwipeEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }, { passive: true });
}

if (coverEl) {
    coverEl.addEventListener('touchstart', (e) => {
        handleSwipeStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    coverEl.addEventListener('touchend', (e) => {
        handleSwipeEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }, { passive: true });

    coverEl.addEventListener('click', openBook);
}

// Мышь для ПК
let mouseDownX = null;

function handleMouseDown(e) {
    mouseDownX = e.clientX;
}

function handleMouseUp(e) {
    if (mouseDownX === null) return;
    const dx = e.clientX - mouseDownX;
    mouseDownX = null;
    if (Math.abs(dx) > 40) {
        if (dx < 0) nextSpread();
        else prevSpread();
    }
}

if (bookEl) {
    bookEl.addEventListener('mousedown', handleMouseDown);
    bookEl.addEventListener('mouseup', handleMouseUp);
}

if (coverEl) {
    coverEl.addEventListener('mousedown', handleMouseDown);
    coverEl.addEventListener('mouseup', handleMouseUp);
}

// ===== Переход 2 → 3 =====
function goToBook() {
    if (letterCard) letterCard.classList.add('fly-away');

    toggleMusicBtnVisibility(true);

    if (audio && audio.paused && !musicStarted) {
        audio.play().then(() => {
            musicStarted = true;
            updateMusicBtn();
        }).catch(() => {
            updateMusicBtn();
        });
    }

    setTimeout(() => {
        if (screen2) screen2.classList.remove('active');
        if (screen3) {
            screen3.classList.add('active');
            isBookOpen = false;
            currentSpread = 0;
            coverEl.classList.remove('hidden');
            bookEl.classList.add('hidden');
            buildBookPages();
            buildDots();
            renderSpread();
        }
        if (letterCard) letterCard.classList.remove('fly-away');
    }, 550);
}

// ===== Переход 3 → 4 =====
function goToFinalScreen() {
    if (screen3) screen3.classList.remove('active');
    if (screen4) screen4.classList.add('active');
}

const btnYes = document.getElementById('btn-yes');
const btnOfcourse = document.getElementById('btn-ofcourse');

if (btnYes) btnYes.addEventListener('click', goToBook);
if (btnOfcourse) btnOfcourse.addEventListener('click', goToBook);
