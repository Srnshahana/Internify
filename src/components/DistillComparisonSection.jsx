import React, { useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

// 6 Flagship Industry Courses displayed in the Distill scanner belt
const COURSE_CARDS = [
  {
    id: 'ai-ml',
    title: 'Artificial Intelligence & Machine Learning',
    track: 'Future Tech',
    badge: 'Most Popular',
    level: 'Beginner to Pro',
    projects: '4 Capstone Builds',
    format: 'Live + 1-on-1 Mentor',
    stat1Val: '7x',
    stat1Lbl: 'Job Growth',
    stat2Val: '12 Wks',
    stat2Lbl: 'Live Cohort',
    stat3Val: '4.9★',
    stat3Lbl: 'Course Rating',
    original: 74280,
    distilled: 5910,
    saved: 68370,
    pct: 92,
    url: 'internify.com/courses/ai-ml',
    bg: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    summary: 'Build production neural networks, LLM agents, RAG workflows, and TensorFlow models from scratch.',
    modules: ['Python & ML Math', 'Transformers & LLMs', 'RAG & TensorFlow Serving'],
    tagline: 'Free access until 30/06/2026',
    menu: ['PYTHON', 'NEURAL NETS', 'TENSORFLOW'],
    activeMenu: 'PYTHON',
    html: `<course id="ai-ml" track="Future Tech">
  <h1>Artificial Intelligence & Machine Learning</h1>
  <p>Hands-on AI engineering cohort covering Python, deep
learning architectures, RAG pipelines, and multi-agent
workflows ready for production deployment.</p>
  <h2>Program Metrics</h2>
  <ul>
    <li>Market Demand: 7x global AI job growth</li>
    <li>Duration: 12-week mentor-led live cohort</li>
    <li>Projects: 4 Production AI Capstone Builds</li>
    <li>Rating: 4.9 / 5.0 (420+ graduates)</li>
  </ul>
  <h2>Syllabus Modules</h2>
  <ul>
    <li>Python & Linear Algebra Foundations</li>
    <li>Neural Networks & Transformer Architecture</li>
    <li>LLM Agents, ChatGPT APIs & TensorFlow Serving</li>
  </ul>
  <a href="/explore?q=Artificial+Intelligence&tab=courses">Explore Course</a>
</course>`
  },
  {
    id: 'cyber-security',
    title: 'Digital Security Specialist',
    track: 'Cyber Defense',
    badge: 'High Demand',
    level: 'Intermediate',
    projects: '6 Live Attack Labs',
    format: 'Sandbox + Mentor',
    stat1Val: '4M+',
    stat1Lbl: 'Job Shortage',
    stat2Val: '10 Wks',
    stat2Lbl: 'Lab Sprints',
    stat3Val: '4.9★',
    stat3Lbl: 'Course Rating',
    original: 88140,
    distilled: 6180,
    saved: 81960,
    pct: 93,
    url: 'internify.com/courses/security',
    bg: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&w=1200&q=80',
    summary: 'Master offensive penetration testing, Linux privilege escalation, OSINT intelligence, and zero-trust defense.',
    modules: ['Pentesting & Audits', 'Linux Hardening', 'OSINT & Firewalls'],
    tagline: 'Limited seats — act fast',
    menu: ['PENTESTING', 'LINUX', 'FIREWALLS'],
    activeMenu: 'PENTESTING',
    html: `<course id="digital-security" track="Cyber Defense">
  <h1>Digital Security Specialist</h1>
  <p>Real-world cybersecurity lab curriculum focused on
ethical hacking, threat hunting, network reconnaissance,
and enterprise cloud defense drills.</p>
  <h2>Program Metrics</h2>
  <ul>
    <li>Industry Gap: 4M+ unfilled security roles</li>
    <li>Duration: 10 weeks of live lab sprints</li>
    <li>Hands-On: 6 Live Red/Blue Team Attack Labs</li>
    <li>Rating: 4.9 / 5.0 satisfaction score</li>
  </ul>
  <h2>Syllabus Modules</h2>
  <ul>
    <li>Penetration Testing & Vulnerability Audits</li>
    <li>Linux Privilege Escalation & Hardening</li>
    <li>OSINT Intelligence & Zero-Trust Firewalls</li>
  </ul>
  <a href="/explore?q=Digital+Security+Specialist&tab=courses">Explore Course</a>
</course>`
  },
  {
    id: 'data-science',
    title: 'Data Science & Analytics',
    track: 'Data Intelligence',
    badge: 'New Batch',
    level: 'Beginner Friendly',
    projects: '5 Case Studies',
    format: 'Live + SQL Drills',
    stat1Val: '35%',
    stat1Lbl: 'Faster Growth',
    stat2Val: '12 Wks',
    stat2Lbl: 'Real Datasets',
    stat3Val: '4.8★',
    stat3Lbl: 'Course Rating',
    original: 62510,
    distilled: 5490,
    saved: 57020,
    pct: 91,
    url: 'internify.com/courses/data-science',
    bg: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    summary: 'Turn messy enterprise datasets into causal A/B experiments, predictive models, and executive BI dashboards.',
    modules: ['SQL Window Functions', 'Python & A/B Inference', 'Executive Tableau BI'],
    tagline: 'Batch starting 01/04/2026',
    menu: ['SQL & PYTHON', 'TABLEAU', 'STATISTICS'],
    activeMenu: 'SQL & PYTHON',
    html: `<course id="data-science" track="Data Intelligence">
  <h1>Data Science & Analytics</h1>
  <p>Transform raw multi-million row datasets into automated
executive dashboards, causal experiments, and predictive
revenue models using SQL, Python, and Tableau.</p>
  <h2>Program Metrics</h2>
  <ul>
    <li>Career Velocity: 35% faster promotion trajectory</li>
    <li>Duration: 12-week portfolio-first sprint</li>
    <li>Projects: 5 Enterprise Analytics Case Studies</li>
    <li>Rating: 4.8 / 5.0 learner score</li>
  </ul>
  <h2>Syllabus Modules</h2>
  <ul>
    <li>Advanced SQL Querying & Window Functions</li>
    <li>Python Pandas, Statistical Inference & A/B Tests</li>
    <li>Executive Tableau & Forecasting Storytelling</li>
  </ul>
  <a href="/explore?q=Data+Science&tab=courses">Explore Course</a>
</course>`
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing & AI Strategy',
    track: 'AI Strategy',
    badge: 'Trending',
    level: 'All Levels',
    projects: '4 Live Campaigns',
    format: 'Cohort + Audits',
    stat1Val: '443%',
    stat1Lbl: 'Skill Demand',
    stat2Val: '8 Wks',
    stat2Lbl: 'Campaign Labs',
    stat3Val: '4.9★',
    stat3Lbl: 'Course Rating',
    original: 51940,
    distilled: 6230,
    saved: 45710,
    pct: 88,
    url: 'internify.com/courses/ai-marketing',
    bg: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
    summary: 'Automate programmatic SEO growth loops, multi-channel GA4 attribution, paid ads, and AI content engines.',
    modules: ['Programmatic SEO', 'GA4 Attribution', 'AI Ad Optimization'],
    tagline: 'Enroll before 15/05/2026',
    menu: ['SEO GROWTH', 'ANALYTICS', 'CONTENT AI'],
    activeMenu: 'SEO GROWTH',
    html: `<course id="digital-marketing" track="AI Strategy">
  <h1>Digital Marketing & AI Strategy</h1>
  <p>Modern growth engineering combining technical SEO,
full-funnel attribution analytics, high-ROAS ad campaigns,
and generative content workflows.</p>
  <h2>Program Metrics</h2>
  <ul>
    <li>Market Surge: 443% AI marketing demand growth</li>
    <li>Duration: 8 weeks of live growth campaigns</li>
    <li>Hands-On: 4 Real Ad & SEO Campaign Launches</li>
    <li>Rating: 4.9 / 5.0 cohort rating</li>
  </ul>
  <h2>Syllabus Modules</h2>
  <ul>
    <li>Programmatic SEO & Search Intent Architecture</li>
    <li>GA4 Attribution, Funnels & Conversion Analytics</li>
    <li>Autonomous Ad Testing & Content AI Workflows</li>
  </ul>
  <a href="/explore?q=Digital+Marketing&tab=courses">Explore Course</a>
</course>`
  },
  {
    id: 'fullstack-cloud',
    title: 'Full-Stack System Architecture',
    track: 'Cloud & Backend',
    badge: 'Career Track',
    level: 'Intermediate',
    projects: '3 SaaS Builds',
    format: 'Code Reviews + AWS',
    stat1Val: '3.2x',
    stat1Lbl: 'Hiring Rate',
    stat2Val: '14 Wks',
    stat2Lbl: 'Production',
    stat3Val: '4.9★',
    stat3Lbl: 'Course Rating',
    original: 69120,
    distilled: 6410,
    saved: 62710,
    pct: 91,
    url: 'internify.com/courses/fullstack',
    bg: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
    summary: 'Engineer scalable React UIs, high-concurrency Node.js APIs, indexed PostgreSQL, and AWS CI/CD clusters.',
    modules: ['React Architecture', 'PostgreSQL & APIs', 'Docker & AWS CI/CD'],
    tagline: 'Weekly senior engineering code reviews',
    menu: ['REACT & NODE', 'POSTGRESQL', 'AWS CLOUD'],
    activeMenu: 'REACT & NODE',
    html: `<course id="fullstack-architecture" track="Cloud & Backend">
  <h1>Full-Stack System Architecture</h1>
  <p>Engineer end-to-end scalable SaaS applications from
React state architectures down to distributed Node.js APIs,
PostgreSQL indexing, and AWS infrastructure.</p>
  <h2>Program Metrics</h2>
  <ul>
    <li>Outcome: 3.2x interview conversion rate</li>
    <li>Duration: 14-week production build track</li>
    <li>Projects: 3 Deployed SaaS Production Systems</li>
    <li>Rating: 4.9 / 5.0 mentor reviewed</li>
  </ul>
  <h2>Syllabus Modules</h2>
  <ul>
    <li>Modern React Architecture & State Engines</li>
    <li>High-Concurrency APIs & PostgreSQL Tuning</li>
    <li>Docker, CI/CD Pipelines & AWS Deployment</li>
  </ul>
  <a href="/explore?q=Full-Stack&tab=courses">Explore Course</a>
</course>`
  },
  {
    id: 'ux-product',
    title: 'UX Strategy & Product Design',
    track: 'Product Design',
    badge: 'Studio Track',
    level: 'Beginner to Pro',
    projects: '3 Portfolio Decks',
    format: 'Studio Critiques',
    stat1Val: '94%',
    stat1Lbl: 'Placement',
    stat2Val: '10 Wks',
    stat2Lbl: 'Case Studies',
    stat3Val: '4.9★',
    stat3Lbl: 'Course Rating',
    original: 57680,
    distilled: 5820,
    saved: 51860,
    pct: 90,
    url: 'internify.com/courses/ux-strategy',
    bg: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80',
    summary: 'Craft enterprise Figma token design systems, usability research studies, and executive portfolio case decks.',
    modules: ['User Discovery', 'Figma Design Systems', 'Interactive Prototypes'],
    tagline: 'Direct design critique from Staff Designers',
    menu: ['FIGMA', 'SYSTEMS', 'RESEARCH'],
    activeMenu: 'FIGMA',
    html: `<course id="ux-strategy" track="Product Design">
  <h1>UX Strategy & Product Design</h1>
  <p>Studio-format product design track focused on end-to-end
user discovery, token-driven Figma component libraries, and
executive-ready portfolio storytelling.</p>
  <h2>Program Metrics</h2>
  <ul>
    <li>Placement: 94% portfolio review pass rate</li>
    <li>Duration: 10 weeks with 1-on-1 design critiques</li>
    <li>Projects: 3 Hiring-Ready Case Study Decks</li>
    <li>Rating: 4.9 / 5.0 rating</li>
  </ul>
  <h2>Syllabus Modules</h2>
  <ul>
    <li>Discovery Interviews & Journey Mapping</li>
    <li>Multi-Brand Figma Tokens & Design Systems</li>
    <li>Interactive Prototyping & Case Study Pitching</li>
  </ul>
  <a href="/explore?q=UX+Strategy&tab=courses">Explore Course</a>
</course>`
  }
]

// Deterministic hash for dithered canvas particle dissolve
function hash(a, b, c) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (((h ^ (h >>> 16)) >>> 0) / 4294967296);
}

const PALETTE = ['#1D4ED8', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE', '#EFF6FF'];

export default function DistillComparisonSection({ onCourseClick, children }) {
  const navigate = useNavigate();
  const beltWrapRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const badgeNumRef = useRef(null);
  const badgePctRef = useRef(null);

  const cardRefs = useRef([]);
  const codeRefs = useRef([]);

  const stateRef = useRef({
    off: 0,
    vel: 0,
    hover: 0,
    isHovered: false,
    isDragging: false,
    lastX: 0,
    lastT: 0,
    dragVel: 0,
    movedDist: 0,
    sparks: [],
    currentTokenTarget: COURSE_CARDS[0].saved,
    displayedTokens: COURSE_CARDS[0].saved,
    currentCrossingIndex: -1
  });

  useEffect(() => {
    const beltWrap = beltWrapRef.current;
    const canvas = fxCanvasRef.current;
    if (!beltWrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let cw = 0;
    let ch = 0;
    let gap = 0;
    let span = 0;
    let period = 0;
    let Lx = W * 0.25;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      Lx = W * 0.25;

      if (cardRefs.current[0]) {
        const rect = cardRefs.current[0].getBoundingClientRect();
        cw = rect.width;
        ch = rect.height;
      } else {
        cw = W > 767 ? W * 0.46 : W * 0.84;
        ch = W > 767 ? H * 0.52 : W * 0.54;
      }

      gap = W > 767 ? W * 0.0475 : W * 0.07;
      span = cw + gap;
      period = span * COURSE_CARDS.length;

      const beltRect = beltWrap.getBoundingClientRect();
      canvas.width = beltRect.width * dpr;
      canvas.height = beltRect.height * dpr;
      if (ctx.resetTransform) ctx.resetTransform();
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    // Initial offset so first course card crosses the 25% scanner line moving left-to-right
    stateRef.current.off = (W * 0.25) - (0.35 * (cw || 600));

    const handlePointerEnter = () => { stateRef.current.isHovered = true; };
    const handlePointerLeave = () => { stateRef.current.isHovered = false; };

    const handlePointerDown = (e) => {
      stateRef.current.isDragging = true;
      beltWrap.classList.add('is-dragging');
      beltWrap.setPointerCapture(e.pointerId);
      stateRef.current.lastX = e.clientX;
      stateRef.current.lastT = performance.now();
      stateRef.current.dragVel = 0;
      stateRef.current.movedDist = 0;
    };

    const handlePointerMove = (e) => {
      if (!stateRef.current.isDragging) return;
      const now = performance.now();
      const dt = Math.max(8, now - stateRef.current.lastT);
      const dx = e.clientX - stateRef.current.lastX;
      stateRef.current.off += dx;
      stateRef.current.movedDist += Math.abs(dx);

      const instantVel = (dx / dt) * 1000;
      stateRef.current.dragVel = instantVel * 0.8 + stateRef.current.dragVel * 0.2;

      stateRef.current.lastX = e.clientX;
      stateRef.current.lastT = now;
    };

    const handlePointerUp = (e) => {
      if (!stateRef.current.isDragging) return;
      stateRef.current.isDragging = false;
      beltWrap.classList.remove('is-dragging');
      try { beltWrap.releasePointerCapture(e.pointerId); } catch (err) {}
      stateRef.current.vel = stateRef.current.dragVel;
    };

    const handleWheel = (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        stateRef.current.vel -= e.deltaX * 6;
      }
    };

    beltWrap.addEventListener('pointerenter', handlePointerEnter);
    beltWrap.addEventListener('pointerleave', handlePointerLeave);
    beltWrap.addEventListener('pointerdown', handlePointerDown);
    beltWrap.addEventListener('pointermove', handlePointerMove);
    beltWrap.addEventListener('pointerup', handlePointerUp);
    beltWrap.addEventListener('pointercancel', handlePointerUp);
    beltWrap.addEventListener('wheel', handleWheel, { passive: false });

    let lastFrameTime = performance.now();

    const render = (now) => {
      const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
      lastFrameTime = now;
      const t = now / 1000;
      const s = stateRef.current;

      // Left-to-right flow: scraped <course> HTML enters on the left, crosses the 25% scanner, and emerges as a full card on the right
      const autoSpeed = prefersReducedMotion ? 0 : (0.075 * W);
      const targetHover = s.isHovered ? 1 : 0;
      s.hover += (targetHover - s.hover) * (1 - Math.exp(-4 * dt));
      const targetSpeed = autoSpeed * (1 - 0.65 * s.hover);

      if (!s.isDragging) {
        s.vel += (targetSpeed - s.vel) * (1 - Math.exp(-2.2 * dt));
        s.off += s.vel * dt;
      }

      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

      let activeCrossing = null;

      COURSE_CARDS.forEach((card, i) => {
        const cardEl = cardRefs.current[i];
        const codeEl = codeRefs.current[i];
        if (!cardEl || !codeEl) return;

        const x = (((s.off + i * span + span) % period) + period) % period - span;
        const cut = Math.min(Math.max(Lx - x, 0), cw);

        cardEl.style.transform = `translate3d(${x}px, 0, 0)`;
        codeEl.style.transform = `translate3d(${x}px, 0, 0)`;

        if (cut > 0 && cut < cw) {
          activeCrossing = { card, cut, progress: 1 - (cut / cw), index: i };
        }

        if (cut > 0) {
          cardEl.style.clipPath = `inset(0 0 0 ${cut}px round 0 1.6vw 1.6vw 0)`;
          cardEl.style.maskImage = `linear-gradient(90deg, transparent ${cut}px, #000 ${cut + 26}px)`;
          cardEl.style.webkitMaskImage = `linear-gradient(90deg, transparent ${cut}px, #000 ${cut + 26}px)`;

          codeEl.style.visibility = 'visible';
          codeEl.style.clipPath = `inset(0 ${cw - cut}px 0 0)`;
        } else {
          cardEl.style.clipPath = 'none';
          cardEl.style.maskImage = 'none';
          cardEl.style.webkitMaskImage = 'none';

          codeEl.style.visibility = 'hidden';
        }

        if (cut > 0 && (x + cw) > Lx) {
          const topY = 70;
          const R = 0.3 * cw;

          const hazeWidth = Math.min(150, Math.max(0, (x + cw) - Lx));
          if (hazeWidth > 0) {
            const grad = ctx.createLinearGradient(Lx, 0, Lx + 150, 0);
            grad.addColorStop(0, 'rgba(37, 99, 235, 0.45)');
            grad.addColorStop(1, 'rgba(37, 99, 235, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(Lx, topY, hazeWidth, ch);
          }

          const startGx = Math.max(0, Math.floor(cut / 3));
          const endGx = Math.min(Math.floor(cw / 3), Math.floor((cut + R) / 3));
          const rows = Math.floor(ch / 3);

          for (let gx = startGx; gx <= endGx; gx++) {
            const sx = x + gx * 3;
            const d = sx - Lx;
            if (d < 0) continue;

            const p = Math.pow(Math.max(0, 1 - (d / R)), 1.7);

            for (let row = -5; row <= rows + 5; row++) {
              const isInside = (row >= 0 && row <= rows);
              const thresh = isInside ? (p * 0.92) : (p * 0.16 * (1 - Math.abs(row < 0 ? row : row - rows) / 5));

              if (hash(gx, row, i) >= thresh) continue;
              if (!prefersReducedMotion && hash(gx, row, Math.floor(t * 9) + 97) < 0.22) continue;

              const h2 = hash(row, gx, i + 31);
              let color;
              if (d <= 10) {
                color = PALETTE[4 + Math.floor(h2 * 3)];
              } else {
                color = PALETTE[Math.min(6, Math.floor(h2 * h2 * 7))];
              }

              const size = 1.1 + h2 * 1.7;
              const jx = prefersReducedMotion ? 0 : (hash(gx + 17, row, 1) - 0.5) * 1.6;
              const jy = prefersReducedMotion ? 0 : (hash(row + 19, gx, 2) - 0.5) * 1.6;

              ctx.fillStyle = color;
              ctx.fillRect(sx + jx, topY + row * 3 + jy, size, size);
            }
          }

          if (!prefersReducedMotion) {
            for (let sp = 0; sp < 3; sp++) {
              if (Math.random() < 0.70) {
                s.sparks.push({
                  x: Lx + Math.random() * 30,
                  y: topY - 10 + Math.random() * (ch + 20),
                  vx: -30 + Math.random() * 70 + (s.vel * 0.6),
                  vy: (Math.random() - 0.5) * 50,
                  size: 0.8 + Math.random() * 1.8,
                  color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
                  life: 0.3 + Math.random() * 0.8,
                  maxLife: 1.1
                });
              }
            }
          }
        }
      });

      for (let k = s.sparks.length - 1; k >= 0; k--) {
        const spark = s.sparks[k];
        spark.life -= dt;
        if (spark.life <= 0) {
          s.sparks.splice(k, 1);
          continue;
        }
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        const alpha = Math.min(1, spark.life * 2.2);

        ctx.fillStyle = spark.color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(spark.x, spark.y, spark.size, spark.size);
      }
      ctx.globalAlpha = 1;

      if (activeCrossing) {
        if (s.currentCrossingIndex !== activeCrossing.index) {
          s.currentCrossingIndex = activeCrossing.index;
          if (badgePctRef.current) {
            badgePctRef.current.textContent = `${activeCrossing.card.pct}% less`;
          }
        }
        s.currentTokenTarget = Math.round(activeCrossing.card.saved * activeCrossing.progress);
      }

      s.displayedTokens += (s.currentTokenTarget - s.displayedTokens) * (dt * 14);
      if (badgeNumRef.current) {
        badgeNumRef.current.textContent = `−${Math.max(0, Math.round(s.displayedTokens)).toLocaleString('en-US')}`;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      beltWrap.removeEventListener('pointerenter', handlePointerEnter);
      beltWrap.removeEventListener('pointerleave', handlePointerLeave);
      beltWrap.removeEventListener('pointerdown', handlePointerDown);
      beltWrap.removeEventListener('pointermove', handlePointerMove);
      beltWrap.removeEventListener('pointerup', handlePointerUp);
      beltWrap.removeEventListener('pointercancel', handlePointerUp);
      beltWrap.removeEventListener('wheel', handleWheel);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleCardClick = (title) => {
    if (stateRef.current.movedDist > 8) return;
    if (onCourseClick) {
      onCourseClick(title);
    } else {
      navigate(`/explore?q=${encodeURIComponent(title)}&tab=courses`);
    }
  };

  return (
    <section className="distill-mentors-section distill-courses-section" id="courses">
      {/* Continuous interactive line grid backdrop */}
      {children}

      {/* Header Copy */}
      <div className="distill-header-container">
        <div className="distill-left-col">
          <p className="distill-eyebrow">HIGH-DEMAND TRACKS · INDUSTRY CURRICULUM</p>
          <h2 className="distill-headline">
            Get Started with<br />
            <em>Popular Courses</em>
          </h2>
        </div>

        <div className="distill-right-col">
          <p className="distill-lead">
            Master job-ready AI, cybersecurity, data science, and full-stack engineering through real-world projects, structured sprints, and token-light syllabus blueprints.
          </p>
          <button
            type="button"
            className="distill-btn-explore"
            onClick={() => navigate('/explore?tab=courses')}
          >
            Explore All Courses
          </button>
        </div>
      </div>

      {/* The Conveyor Belt */}
      <div className="distill-belt-wrap" ref={beltWrapRef}>
        {/* Layer 1: Code Behind (revealed by scanner) */}
        <div className="distill-layer-codes">
          {COURSE_CARDS.map((card, i) => (
            <div
              key={`code-${card.id}`}
              className="distill-code-item"
              ref={el => codeRefs.current[i] = el}
            >
              <pre className="distill-code-html">{card.html}</pre>
              <pre className="distill-code-meta">
                {`<!-- distilled: ${card.distilled.toLocaleString('en-US')} tokens -->\n<!-- original: ${card.original.toLocaleString('en-US')} tokens -->\n<!-- ${card.url} -->`}
              </pre>
            </div>
          ))}
        </div>

        {/* Layer 2: The Real Course Cards */}
        <div className="distill-layer-cards">
          {COURSE_CARDS.map((card, i) => (
            <div
              key={`card-${card.id}`}
              className={`distill-card-item card-${card.id}`}
              ref={el => cardRefs.current[i] = el}
              onClick={() => handleCardClick(card.title)}
            >
              {/* Soft subtle background image that never overpowers text */}
              {card.bg && (
                <>
                  <img
                    src={card.bg}
                    alt=""
                    aria-hidden="true"
                    className="distill-card-bg-img"
                    draggable={false}
                  />
                  <div className="distill-card-light-wash"></div>
                </>
              )}

              {/* Card Header */}
              <div className="distill-k-nav">
                <div className="distill-k-logo-group">
                  <span className="mentor-badge-company">{card.badge}</span>
                  <span className="mentor-verified-check material-symbols-outlined">auto_awesome</span>
                </div>
                {card.menu && (
                  <ul className="distill-k-menu">
                    {card.menu.map((item, mi) => (
                      <li key={mi} className={item === card.activeMenu ? 'pill-active' : ''}>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Course Content */}
              <div className="distill-mentor-bottom">
                <div className="distill-course-top-block">
                  <div className="distill-course-head">
                    <span className="distill-course-track">{card.track}</span>
                    {card.level && <span className="distill-course-level">{card.level}</span>}
                  </div>
                  <h3 className="distill-course-title">{card.title}</h3>
                  {card.summary && (
                    <p className="distill-course-summary">{card.summary}</p>
                  )}
                </div>

                {card.modules && card.modules.length > 0 && (
                  <div className="distill-course-modules">
                    {card.modules.map((mod, idx) => (
                      <span key={idx} className="distill-course-module-pill">
                        <span className="distill-module-check">✓</span> {mod}
                      </span>
                    ))}
                  </div>
                )}

                {(card.projects || card.format) && (
                  <div className="distill-course-meta-row">
                    {card.projects && (
                      <span className="distill-course-meta-item">
                        <span className="material-symbols-outlined">stacks</span>
                        {card.projects}
                      </span>
                    )}
                    {card.format && (
                      <span className="distill-course-meta-item">
                        <span className="material-symbols-outlined">groups</span>
                        {card.format}
                      </span>
                    )}
                  </div>
                )}

                <div className="distill-course-bottom-block">
                  <div className="stats-group">
                    <div className="stat-box">
                      <span className="stat-val">{card.stat1Val}</span>
                      <span className="stat-lbl">{card.stat1Lbl}</span>
                    </div>
                    <div className="stats-divider"></div>
                    <div className="stat-box">
                      <span className="stat-val">{card.stat2Val}</span>
                      <span className="stat-lbl">{card.stat2Lbl}</span>
                    </div>
                    <div className="stats-divider"></div>
                    <div className="stat-box">
                      <span className="stat-val">{card.stat3Val}</span>
                      <span className="stat-lbl">{card.stat3Lbl}</span>
                    </div>
                  </div>

                  <div className="distill-course-footer">
                    <div className="home-tagline">{card.tagline}</div>
                    <span className="distill-course-cta">
                      Explore <span className="material-symbols-outlined">arrow_forward</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Layer 3: 2D Particle Canvas FX */}
        <canvas className="distill-layer-fx" ref={fxCanvasRef} />

        {/* Center Glowing Scanner Line */}
        <div className="distill-scan">
          <div className="distill-scan-core"></div>
          <div className="distill-scan-halo"></div>
        </div>

        {/* Floating Token Reduction Counter Badge */}
        <div className="distill-badge">
          <span className="distill-badge-label">Token reduction</span>
          <div className="distill-badge-pill">
            <div className="distill-badge-num" ref={badgeNumRef}>−68,370</div>
            <div className="distill-badge-pct" ref={badgePctRef}>92% less</div>
          </div>
        </div>
      </div>
    </section>
  );
}
