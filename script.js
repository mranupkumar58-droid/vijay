/* =========================================================
   VIJAY KUMAR MANJHI — PORTFOLIO INTERACTIVITY & ANIMATIONS
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initScrollProgressBar();
  initThreeWaveBackground();
  initNavigation();
  initThemeToggle();
  initTypingAnimation();
  initSkillsSection();
  initTiltCards();
  initEditableProjectLinks();
  initContactForm();
  initGSAPAnimations();

  document.getElementById('currentYear').textContent = new Date().getFullYear();
});

/* ---------------------------------------------------------
   1. PRELOADER WITH VM INITIALS
   --------------------------------------------------------- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const progress = document.getElementById('loaderProgress');
  let width = 0;

  const interval = setInterval(() => {
    width += Math.floor(Math.random() * 25) + 15;
    if (width >= 100) {
      width = 100;
      progress.style.width = '100%';
      clearInterval(interval);
      setTimeout(() => {
        preloader.classList.add('hidden');
      }, 300);
    } else {
      progress.style.width = `${width}%`;
    }
  }, 110);
}

/* ---------------------------------------------------------
   2. TOP SCROLL PROGRESS BAR ANIMATION
   --------------------------------------------------------- */
function initScrollProgressBar() {
  const bar = document.getElementById('scrollProgressBar');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, scrolled))}%`;
  });
}

/* ---------------------------------------------------------
   3. 3D WAVE MESH & STARFIELD BACKGROUND
   --------------------------------------------------------- */
function initThreeWaveBackground() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 6, 26);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 1. 3D Wireframe Terrain / Wave Plane
  const planeWidth = 70;
  const planeDepth = 50;
  const segX = 64;
  const segY = 46;
  const planeGeo = new THREE.PlaneGeometry(planeWidth, planeDepth, segX, segY);
  planeGeo.rotateX(-Math.PI * 0.44);

  const originalY = new Float32Array(planeGeo.attributes.position.count);
  const posAttr = planeGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    originalY[i] = posAttr.getY(i);
  }

  const planeMat = new THREE.MeshBasicMaterial({
    color: 0x00d4ff,
    wireframe: true,
    transparent: true,
    opacity: 0.14
  });

  const waveMesh = new THREE.Mesh(planeGeo, planeMat);
  waveMesh.position.set(0, -6.5, -4);
  scene.add(waveMesh);

  // 2. Floating Starfield Particles Above the Wave
  const starCount = 520;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    starPositions[i3] = (Math.random() - 0.5) * 68;
    starPositions[i3 + 1] = (Math.random() - 0.25) * 28;
    starPositions[i3 + 2] = (Math.random() - 0.5) * 48;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));

  const starMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.18,
    transparent: true,
    opacity: 0.65
  });

  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  function handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / Math.max(h, 1);

    camera.aspect = aspect;
    const scaleFactor = THREE.MathUtils.clamp(1.28 / Math.pow(aspect, 0.25), 0.9, 1.5);
    camera.position.z = 26 * scaleFactor;
    camera.updateProjectionMatrix();

    renderer.setSize(w, h);
    waveMesh.scale.set(
      THREE.MathUtils.clamp(aspect * 0.72, 0.8, 1.35),
      1,
      THREE.MathUtils.clamp(1.1 / Math.sqrt(aspect), 0.85, 1.2)
    );
  }

  handleResize();
  window.addEventListener('resize', handleResize);

  let targetX = 0, targetY = 0;
  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function animate(time) {
    requestAnimationFrame(animate);
    const t = time * 0.0012;
    const scrollRatio = Math.min(window.scrollY / Math.max(document.body.scrollHeight - window.innerHeight, 1), 1);

    const currentPos = planeGeo.attributes.position;
    for (let i = 0; i < currentPos.count; i++) {
      const x = currentPos.getX(i);
      const z = currentPos.getZ(i);
      const wave =
        Math.sin(x * 0.16 + t) * 1.15 +
        Math.cos(z * 0.2 + t * 0.85) * 0.95;
      currentPos.setY(i, originalY[i] + wave);
    }
    currentPos.needsUpdate = true;

    stars.rotation.y = t * 0.04 + scrollRatio * 0.7;
    stars.position.y = Math.sin(t * 0.5) * 0.45;

    camera.position.x += (targetX * 3.2 - camera.position.x) * 0.04;
    camera.position.y += ((6 - targetY * 2.2 - scrollRatio * 4.5) - camera.position.y) * 0.04;
    camera.lookAt(0, -1.5 - scrollRatio * 2, -2);

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

/* ---------------------------------------------------------
   4. NAVBAR, MOBILE MENU, ACTIVE LINKS & BACK TO TOP
   --------------------------------------------------------- */
function initNavigation() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const backToTop = document.getElementById('backToTop');

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    backToTop.classList.toggle('visible', scrollY > 450);

    sections.forEach((sec) => {
      const top = sec.offsetTop - 130;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach((lnk) => {
          lnk.classList.toggle('active', lnk.getAttribute('href') === `#${id}`);
        });
      }
    });
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------------------------------------------------------
   5. DARK / LIGHT THEME TOGGLE
   --------------------------------------------------------- */
function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const html = document.documentElement;

  const savedTheme = localStorage.getItem('vm-theme') || 'dark';
  html.setAttribute('data-theme', savedTheme);
  themeIcon.className = savedTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';

  toggleBtn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('vm-theme', next);
    themeIcon.className = next === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  });
}

/* ---------------------------------------------------------
   6. HERO TYPING ANIMATION
   --------------------------------------------------------- */
function initTypingAnimation() {
  const typedEl = document.getElementById('typedText');
  if (!typedEl) return;

  const roles = [
    'Full Stack Developer',
    'MERN Stack Developer',
    'Programmer',
    'Tech Enthusiast'
  ];

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function typeLoop() {
    const currentRole = roles[roleIdx];
    if (isDeleting) {
      typedEl.textContent = currentRole.substring(0, charIdx - 1);
      charIdx--;
    } else {
      typedEl.textContent = currentRole.substring(0, charIdx + 1);
      charIdx++;
    }

    let delay = isDeleting ? 45 : 85;

    if (!isDeleting && charIdx === currentRole.length) {
      delay = 1600;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      delay = 350;
    }

    setTimeout(typeLoop, delay);
  }

  typeLoop();
}

/* ---------------------------------------------------------
   7. TECHNICAL SKILLS DATA, FILTERING & PROGRESS BARS
   --------------------------------------------------------- */
function initSkillsSection() {
  const skillsData = [
    { name: 'C', category: 'languages', label: 'Language', level: 85, icon: 'fa-solid fa-code' },
    { name: 'C++', category: 'languages', label: 'Language', level: 88, icon: 'fa-solid fa-laptop-code' },
    { name: 'Python', category: 'languages', label: 'Language', level: 90, icon: 'fa-brands fa-python' },
    { name: 'SQL', category: 'languages', label: 'Query Language', level: 84, icon: 'fa-solid fa-database' },
    { name: 'JavaScript', category: 'languages', label: 'Language', level: 88, icon: 'fa-brands fa-js' },
    { name: 'Java', category: 'languages', label: 'Language', level: 80, icon: 'fa-brands fa-java' },

    { name: 'Pandas', category: 'frameworks', label: 'Data Library', level: 86, icon: 'fa-solid fa-table' },
    { name: 'NumPy', category: 'frameworks', label: 'Scientific Computing', level: 85, icon: 'fa-solid fa-calculator' },
    { name: 'Scikit-learn', category: 'frameworks', label: 'ML Library', level: 80, icon: 'fa-solid fa-brain' },
    { name: 'Matplotlib', category: 'frameworks', label: 'Plotting Library', level: 82, icon: 'fa-solid fa-chart-area' },
    { name: 'Seaborn', category: 'frameworks', label: 'Statistical Viz', level: 80, icon: 'fa-solid fa-chart-column' },
    { name: 'React', category: 'frameworks', label: 'Frontend Library', level: 88, icon: 'fa-brands fa-react' },
    { name: 'Node.js', category: 'frameworks', label: 'Runtime', level: 85, icon: 'fa-brands fa-node-js' },
    { name: 'Express.js', category: 'frameworks', label: 'Backend Framework', level: 84, icon: 'fa-solid fa-server' },

    { name: 'Tableau', category: 'dataviz', label: 'BI & Analytics', level: 84, icon: 'fa-solid fa-chart-pie' },
    { name: 'Power BI', category: 'dataviz', label: 'BI & Analytics', level: 85, icon: 'fa-solid fa-chart-bar' },
    { name: 'ggplot2', category: 'dataviz', label: 'R Visualization', level: 78, icon: 'fa-solid fa-chart-line' },
    { name: 'Plotly', category: 'dataviz', label: 'Interactive Charts', level: 80, icon: 'fa-solid fa-wave-square' },
    { name: 'Excel', category: 'dataviz', label: 'Spreadsheet Analytics', level: 90, icon: 'fa-solid fa-file-excel' },

    { name: 'MySQL', category: 'databases', label: 'Relational DB', level: 85, icon: 'fa-solid fa-database' },
    { name: 'MongoDB', category: 'databases', label: 'NoSQL DB', level: 87, icon: 'fa-solid fa-leaf' },

    { name: 'Git', category: 'tools', label: 'Version Control', level: 88, icon: 'fa-brands fa-git-alt' },
    { name: 'GitHub', category: 'tools', label: 'Code Hosting', level: 90, icon: 'fa-brands fa-github' },
    { name: 'Jupyter', category: 'tools', label: 'Notebook IDE', level: 88, icon: 'fa-solid fa-book-open' },
    { name: 'VS Code', category: 'tools', label: 'Code Editor', level: 94, icon: 'fa-solid fa-terminal' },
    { name: 'Google Analytics', category: 'tools', label: 'Web Analytics', level: 80, icon: 'fa-solid fa-magnifying-glass-chart' },
    { name: 'MongoDB Atlas', category: 'tools', label: 'Cloud Database', level: 84, icon: 'fa-solid fa-cloud' },
    { name: 'Render', category: 'tools', label: 'Cloud Deployment', level: 84, icon: 'fa-solid fa-rocket' },
    { name: 'npm', category: 'tools', label: 'Package Manager', level: 88, icon: 'fa-brands fa-npm' },

    { name: 'Critical Thinking', category: 'soft', label: 'Soft Skill', level: 92, icon: 'fa-solid fa-lightbulb' },
    { name: 'Communication', category: 'soft', label: 'Soft Skill', level: 90, icon: 'fa-solid fa-comments' },
    { name: 'Teamwork', category: 'soft', label: 'Soft Skill', level: 92, icon: 'fa-solid fa-users' },
    { name: 'Time Management', category: 'soft', label: 'Soft Skill', level: 89, icon: 'fa-solid fa-clock' },
    { name: 'Problem Solving', category: 'soft', label: 'Soft Skill', level: 93, icon: 'fa-solid fa-puzzle-piece' }
  ];

  const grid = document.getElementById('skillsGrid');
  const tabs = document.querySelectorAll('.skill-tab');

  function renderSkills(filterCategory = 'all') {
    const filtered = filterCategory === 'all'
      ? skillsData
      : skillsData.filter((s) => s.category === filterCategory);

    grid.innerHTML = filtered.map((skill, idx) => `
      <div class="skill-card glass-card" style="animation-delay: ${Math.min(idx * 30, 300)}ms">
        <div class="skill-card-top">
          <div class="skill-info">
            <div class="skill-icon"><i class="${skill.icon}"></i></div>
            <div>
              <div class="skill-name">${skill.name}</div>
              <div class="skill-cat-tag">${skill.label}</div>
            </div>
          </div>
          <span class="skill-percent">${skill.level}%</span>
        </div>
        <div class="skill-bar-track">
          <div class="skill-bar-fill" data-level="${skill.level}"></div>
        </div>
      </div>
    `).join('');

    requestAnimationFrame(() => {
      document.querySelectorAll('.skill-bar-fill').forEach((bar) => {
        bar.style.width = `${bar.dataset.level}%`;
      });
    });
  }

  renderSkills('all');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderSkills(tab.dataset.category);
    });
  });
}

/* ---------------------------------------------------------
   8. 3D TILT HOVER EFFECT ON PROJECT CARDS
   --------------------------------------------------------- */
function initTiltCards() {
  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y / rect.height) - 0.5) * -10;
      const rotateY = ((x / rect.width) - 0.5) * 10;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });
}

/* ---------------------------------------------------------
   9. EDITABLE PROJECT LINKS (NO INVENTED URLS)
   --------------------------------------------------------- */
function initEditableProjectLinks() {
  const links = document.querySelectorAll('.editable-link');
  const modal = document.getElementById('linkModal');
  const modalTitle = document.getElementById('modalTitle');
  const urlInput = document.getElementById('customUrlInput');
  const saveBtn = document.getElementById('saveUrlBtn');
  const cancelBtn = document.getElementById('cancelUrlBtn');
  const closeBtn = document.getElementById('closeModalBtn');

  let activeLink = null;

  links.forEach((link) => {
    const key = `vm-link-${link.dataset.label}`;
    const saved = localStorage.getItem(key);
    if (saved) link.setAttribute('href', saved);

    link.addEventListener('click', (e) => {
      const currentHref = link.getAttribute('href');
      if (!currentHref || currentHref === '#') {
        e.preventDefault();
        activeLink = link;
        modalTitle.textContent = `Set URL: ${link.dataset.label}`;
        urlInput.value = '';
        modal.classList.add('open');
        urlInput.focus();
      }
    });
  });

  const closeModal = () => modal.classList.remove('open');

  saveBtn.addEventListener('click', () => {
    const val = urlInput.value.trim();
    if (val && activeLink) {
      const formatted = val.startsWith('http://') || val.startsWith('https://') ? val : `https://${val}`;
      activeLink.setAttribute('href', formatted);
      activeLink.setAttribute('target', '_blank');
      activeLink.setAttribute('rel', 'noopener noreferrer');
      localStorage.setItem(`vm-link-${activeLink.dataset.label}`, formatted);
      closeModal();
      window.open(formatted, '_blank', 'noopener,noreferrer');
    }
  });

  cancelBtn.addEventListener('click', closeModal);
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

/* ---------------------------------------------------------
   10. CONTACT FORM VALIDATION & DIRECT GMAIL DELIVERY
   --------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  if (!form || !feedback) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const name = document.getElementById('senderName')?.value.trim() || '';
    const email = document.getElementById('senderEmail')?.value.trim() || '';
    const subject = document.getElementById('senderSubject')?.value.trim() || '';
    const message = document.getElementById('senderMessage')?.value.trim() || '';

    if (!name || !email || !subject || !message) {
      feedback.style.color = '#ef4444';
      feedback.textContent = 'Please fill in all required fields.';
      return;
    }

    if (!emailRegex.test(email)) {
      feedback.style.color = '#ef4444';
      feedback.textContent = 'Please enter a valid email address (e.g., name@gmail.com).';
      document.getElementById('senderEmail')?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    feedback.style.color = '#38bdf8';
    feedback.textContent = 'Sending message to Gmail...';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: '972fff75-2c2f-4f2c-b409-b94c4c4873d7',
          from_name: 'Portfolio Contact Form',
          name,
          email,
          subject,
          message
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        feedback.style.color = '#10b981';
        feedback.textContent = `Thank you, ${name}! Your message has been send.`;
        form.reset();
      } else {
        feedback.style.color = '#ef4444';
        feedback.textContent = data.message || 'Could not send message. Check your Web3Forms access key.';
      }
    } catch (error) {
      feedback.style.color = '#ef4444';
      feedback.textContent = 'Network error. Please try again later.';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

/* ---------------------------------------------------------
   11. GSAP & SCROLLTRIGGER ANIMATIONS
   --------------------------------------------------------- */
function initGSAPAnimations() {
  if (typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.from('.hero-anim', {
    y: 28,
    opacity: 0,
    duration: 0.85,
    stagger: 0.12,
    ease: 'power3.out',
    delay: 0.45
  });

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        toggleActions: 'play none none none'
      },
      y: 30,
      opacity: 0,
      duration: 0.75,
      ease: 'power2.out'
    });
  });
}