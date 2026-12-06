const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const roles = [
  'Développement web full-stack',
  'Vos idées deviennent des produits',
  'API sécurisées, paiements fiables',
  'Du premier commit à la production'
];

const typingElement = document.getElementById('typing');
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeEffect() {
  const current = roles[roleIndex];
  typingElement.textContent = current.substring(0, charIndex);

  let delay = isDeleting ? 35 : 70;

  if (!isDeleting && charIndex === current.length) {
    isDeleting = true;
    delay = 1600;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    delay = 400;
  }

  charIndex += isDeleting ? -1 : 1;
  setTimeout(typeEffect, delay);
}

if (typingElement) {
  typeEffect();
}

const navbar = document.querySelector('.navbar');

function handleScroll() {
  if (navbar) {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }
}

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const navLinks = document.querySelectorAll('.nav-links a');
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  },
  { rootMargin: '-45% 0px -50% 0px' }
);

document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

const glow = document.querySelector('.cursor-glow');

window.addEventListener('mousemove', (event) => {
  if (glow) {
    glow.style.transform = `translate(${event.clientX - 250}px, ${event.clientY - 250}px)`;
  }
});

let lightboxElement = null;
let lightboxImage = null;
let lightboxApi = null;

function showLightboxImage() {
  const slide = lightboxApi.slides[lightboxApi.getIndex()];
  lightboxImage.src = slide.currentSrc || slide.src;
  lightboxImage.alt = slide.alt;
}

function stepLightbox(delta) {
  lightboxApi.goTo(lightboxApi.getIndex() + delta);
  showLightboxImage();
}

function closeLightbox() {
  if (!lightboxElement) {
    return;
  }
  lightboxElement.classList.remove('open');
  document.body.classList.remove('no-scroll');
}

function buildLightbox() {
  lightboxElement = document.createElement('div');
  lightboxElement.className = 'lightbox';
  lightboxElement.setAttribute('role', 'dialog');
  lightboxElement.setAttribute('aria-modal', 'true');
  lightboxElement.setAttribute('aria-label', 'Image agrandie');
  lightboxElement.innerHTML =
    '<button class="lightbox-btn lightbox-close" type="button" aria-label="Fermer">&times;</button>' +
    '<button class="lightbox-btn prev" type="button" aria-label="Capture précédente">&#8249;</button>' +
    '<img class="lightbox-image" alt="">' +
    '<button class="lightbox-btn next" type="button" aria-label="Capture suivante">&#8250;</button>';
  document.body.appendChild(lightboxElement);

  lightboxImage = lightboxElement.querySelector('.lightbox-image');

  lightboxElement.addEventListener('click', (event) => {
    if (event.target === lightboxElement) {
      closeLightbox();
    }
  });

  lightboxElement.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  lightboxElement.querySelector('.prev').addEventListener('click', () => stepLightbox(-1));
  lightboxElement.querySelector('.next').addEventListener('click', () => stepLightbox(1));
}

function openLightbox(api) {
  if (!lightboxElement) {
    buildLightbox();
  }
  lightboxApi = api;
  showLightboxImage();
  lightboxElement.classList.add('open');
  document.body.classList.add('no-scroll');
}

document.addEventListener('keydown', (event) => {
  if (!lightboxElement || !lightboxElement.classList.contains('open')) {
    return;
  }
  if (event.key === 'Escape') {
    closeLightbox();
  } else if (event.key === 'ArrowLeft') {
    stepLightbox(-1);
  } else if (event.key === 'ArrowRight') {
    stepLightbox(1);
  }
});

document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('.carousel-track');
  const slides = Array.from(track.querySelectorAll('.carousel-slide'));
  const total = slides.length;
  const prevButton = carousel.querySelector('.carousel-btn.prev');
  const nextButton = carousel.querySelector('.carousel-btn.next');
  const dotsBox = carousel.querySelector('.carousel-dots');
  const counter = carousel.querySelector('.carousel-counter');
  const thumbs = carousel.dataset.thumbs
    ? Array.from(document.querySelectorAll(`${carousel.dataset.thumbs} button`))
    : [];
  const autoplayDelay = parseInt(carousel.dataset.autoplay || '0', 10);
  const dots = [];
  let index = 0;
  let timer = null;
  let touchStartX = null;

  function goTo(target) {
    index = (target + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;

    dots.forEach((dot, position) => dot.classList.toggle('active', position === index));
    thumbs.forEach((thumb, position) => thumb.classList.toggle('active', position === index));

    if (counter) {
      counter.textContent = `${index + 1} / ${total}`;
    }

    const activeThumb = thumbs[index];
    if (activeThumb) {
      const box = activeThumb.parentElement;
      box.scrollTo({
        left: activeThumb.offsetLeft - box.clientWidth / 2 + activeThumb.clientWidth / 2,
        behavior: 'smooth'
      });
    }
  }

  function startAutoplay() {
    if (autoplayDelay > 0 && !reduceMotion && timer === null) {
      timer = setInterval(() => goTo(index + 1), autoplayDelay);
    }
  }

  function stopAutoplay() {
    clearInterval(timer);
    timer = null;
  }

  if (dotsBox) {
    slides.forEach((slide, position) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Capture ${position + 1}`);
      dot.addEventListener('click', () => goTo(position));
      dotsBox.appendChild(dot);
      dots.push(dot);
    });
  }

  if (prevButton) {
    prevButton.addEventListener('click', (event) => {
      event.preventDefault();
      goTo(index - 1);
    });
  }

  if (nextButton) {
    nextButton.addEventListener('click', (event) => {
      event.preventDefault();
      goTo(index + 1);
    });
  }

  thumbs.forEach((thumb, position) => thumb.addEventListener('click', () => goTo(position)));

  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
  carousel.addEventListener('focusin', stopAutoplay);
  carousel.addEventListener('focusout', startAutoplay);

  carousel.addEventListener(
    'touchstart',
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  carousel.addEventListener(
    'touchend',
    (event) => {
      if (touchStartX === null) {
        return;
      }
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 40) {
        goTo(index + (delta < 0 ? 1 : -1));
      }
      touchStartX = null;
    },
    { passive: true }
  );

  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      goTo(index - 1);
    } else if (event.key === 'ArrowRight') {
      goTo(index + 1);
    }
  });

  if (carousel.hasAttribute('data-lightbox')) {
    const api = { slides, goTo, getIndex: () => index };
    slides.forEach((slide) => slide.addEventListener('click', () => openLightbox(api)));
  }

  goTo(0);
  startAutoplay();
});

const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
const colors = ['255,46,154', '176,38,255', '45,124,255'];
const mouse = { x: null, y: null };
let width = 0;
let height = 0;
let particles = [];

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(110, Math.floor((width * height) / 14000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.4,
    vy: (Math.random() - 0.5) * 0.4,
    radius: Math.random() * 1.6 + 0.6,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
}

function drawFrame() {
  ctx.clearRect(0, 0, width, height);

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];

    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color},0.9)`;
    ctx.fill();

    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j];
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 130) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(${p.color},${(1 - distance / 130) * 0.35})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    if (mouse.x !== null) {
      const mx = p.x - mouse.x;
      const my = p.y - mouse.y;
      const mouseDistance = Math.sqrt(mx * mx + my * my);

      if (mouseDistance < 160) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(${p.color},${(1 - mouseDistance / 160) * 0.6})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  if (!reduceMotion) {
    requestAnimationFrame(drawFrame);
  }
}

window.addEventListener('resize', resizeCanvas);

window.addEventListener('mousemove', (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});

window.addEventListener('mouseout', () => {
  mouse.x = null;
  mouse.y = null;
});

resizeCanvas();
drawFrame();