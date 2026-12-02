const roles = [
    'Développement web full-stack',
    'Ingénierie des logiciels complexes',
    'SekeniApp : startup et PFE'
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
  
  typeEffect();
  
  const navbar = document.querySelector('.navbar');
  
  function handleScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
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
    glow.style.transform = `translate(${event.clientX - 250}px, ${event.clientY - 250}px)`;
  });
  
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  const colors = ['255,46,154', '176,38,255', '45,124,255'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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