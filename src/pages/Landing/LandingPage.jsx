import React, { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { RingsIcon, BadgeCheckIcon, ArrowBackIcon, ArrowForwardIcon, ResumeIcon } from '../../components/Icons.jsx'
import { getAuthenticatedUser, clearAuthData, getStoredAuthData } from '../../utils/auth.js'
// Hero section images removed as assets - using inline styles or URLs if needed
import Loading from '../../components/Loading';
import CourseModal from '../../components/CourseModal';
import DistillComparisonSection from '../../components/DistillComparisonSection.jsx';
import MentorsLinearCarousel from '../../components/MentorsLinearCarousel';
import GuitarNotebookStrings from '../../components/GuitarNotebookStrings';
import supabase from '../../supabaseClient'
import dashboardImg from '../../assets/images/dashboard.png'
import classroomImg from '../../assets/images/clasroom.png'
import ethicalHackingImg from '../../assets/images/ethicalhacking.jpg'
import featMentors from '../../assets/images/feature-mentors.png'
import featCareer from '../../assets/images/feature-career.png'

import aiVideo from '../../assets/video/ai&machine learning.mp4'
import cyberVideo from '../../assets/video/cybersecurity.mp4'
import dataScienceVideo from '../../assets/video/datascience.mp4'
import digitalMarketingVideo from '../../assets/video/digitalmarketing.mp4'
import heroVideoUrl from '../../assets/video/herovideo.mp4'
// Category data with icons
// Featured Programs Data
const featuredPrograms = [
  {
    id: 'fp-3',
    title: 'Digital Security Specialist',
    category: 'Mobile Template',
    growthStat: '4M+ job shortage',
    badge: 'High Demand',
    ribbon: 'Limited seats — act fast',
    tags: ['Penetration Testing', 'Linux', 'OSINT', 'Firewalls'],
    image: ethicalHackingImg,
    video: cyberVideo,
    accentColor: '#2abfa3'
  },
  {
    id: 'fp-1',
    title: 'Artificial Intelligence & Machine Learning',
    category: 'Future Tech',
    growthStat: '7x job growth',
    badge: 'Most Popular',
    ribbon: 'Free access until 30/06/2026',
    tags: ['Python', 'Neural Nets', 'ChatGPT', 'TensorFlow'],
    image: dashboardImg,
    video: aiVideo,
    accentColor: '#5b8dee'
  },
  {
    id: 'fp-2',
    title: 'Digital Marketing & AI Strategy',
    category: 'AI Strategy',
    growthStat: '443% skill demand growth',
    badge: 'Trending',
    ribbon: 'Enroll before 15/05/2026',
    tags: ['SEO', 'Analytics', 'Ad Campaigns', 'Content AI'],
    image: classroomImg,
    video: digitalMarketingVideo,
    accentColor: '#e05fa0'
  },
  {
    id: 'fp-4',
    title: 'Data Science & Analytics',
    category: 'Data Intelligence',
    growthStat: '35% faster career growth',
    badge: 'New',
    ribbon: 'Batch starting 01/04/2026',
    tags: ['SQL', 'Python', 'Tableau', 'Statistics'],
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    video: dataScienceVideo,
    accentColor: '#f59e42'
  }
]
const stitchFeatures = [
  {
    id: 'feat-1',
    title: '5+ Year Experienced Mentors',
    label: 'EXPERT GUIDANCE',
    type: 'easy-edits',
    description: 'Learn directly from industry experts with 5+ years of hands-on experience in their respective fields.',
    Icon: ResumeIcon,
    size: 'large'
  },
  {
    id: 'feat-2',
    title: '1-on-1 Guidance & Flexibility',
    label: 'PERSONALIZED LEARNING',
    type: 'guidance',
    description: 'Work on real-world projects with personal mentorship to bridge the theory-practice gap.',
    Icon: RingsIcon,
    image: featMentors,
    size: 'small'
  },
  {
    id: 'feat-3',
    title: 'Verified Certificates and Direct Referrals',
    label: 'CAREER ACCELERATION',
    type: 'verified',
    description: 'Earn industry-recognized certificates and personalized referral letters for your career.',
    Icon: BadgeCheckIcon,
    image: null,
    size: 'small'
  },
  {
    id: 'feat-4',
    title: 'Career Support',
    label: 'END-TO-END SUPPORT',
    type: 'accelerator',
    description: 'Get exclusive networking opportunities, mock interview prep, and end-to-end recruitment support.',
    image: featCareer,
    promptBar: true, /* Custom Visual for Stitch Design Mirror */
    size: 'large'
  }
];


const topCourses = [
  {
    id: 1,
    title: 'UX Strategy Masterclass',
    image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2670&auto=format&fit=crop',
    rating: 4.9,
    reviews: '1.2k',
    price: '$49.00',
    type: 'featured'
  },
  {
    id: 2,
    title: 'Creative Coding',
    image: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=2574&auto=format&fit=crop',
    rating: 4.8,
    reviews: '850',
    price: '$35.00',
    type: 'small'
  },
  {
    id: 3,
    title: 'Motion Design',
    image: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?q=80&w=2574&auto=format&fit=crop',
    rating: 4.7,
    reviews: '620',
    price: '$42.00',
    type: 'small'
  }
]
const mentorsList = [
  {
    id: 1,
    mentorId: 1,
    name: "Sarah Jenkins",
    role: "Senior UX Designer",
    company: "Google",
    track: "Product & UX Design",
    accentColor: "#5b8dee",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    rating: "4.9★",
    experience: "8+ Yrs Exp",
    mentees: "120+",
    specialties: ["Design Systems", "User Research", "Accessibility"],
    about:
      "Sarah has over eight years of experience designing intuitive digital experiences for enterprise products used by millions of users worldwide. She specializes in user research, design systems, and accessibility, helping designers create products that are both visually compelling and highly functional."
  },
  {
    id: 2,
    mentorId: 2,
    name: "David Chen",
    role: "Staff Engineer",
    company: "Netflix",
    track: "Distributed Systems",
    accentColor: "#2abfa3",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
    rating: "4.8★",
    experience: "10+ Yrs Exp",
    mentees: "85+",
    specialties: ["System Design", "Microservices", "Scale Architecture"],
    about:
      "David is a seasoned software engineer with more than a decade of experience building highly scalable microservices and distributed systems. He enjoys mentoring developers on system design, backend architecture, and engineering best practices for large-scale applications."
  },
  {
    id: 3,
    mentorId: 3,
    name: "Emily Rodriguez",
    role: "Product Manager",
    company: "Airbnb",
    track: "Product Strategy",
    accentColor: "#e05fa0",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80",
    rating: "4.9★",
    experience: "6+ Yrs Exp",
    mentees: "200+",
    specialties: ["0-to-1 Launch", "A/B Metrics", "PM Interviews"],
    about:
      "Emily is an experienced product leader who has guided cross-functional teams in building customer-centric products from idea to launch. She specializes in product strategy, agile methodologies, and data-driven decision-making, helping aspiring product managers develop impactful careers."
  },
  {
    id: 4,
    mentorId: 4,
    name: "Michael Chang",
    role: "Frontend Lead",
    company: "Meta",
    track: "Frontend Architecture",
    accentColor: "#2563eb",
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=800&q=80",
    rating: "4.7★",
    experience: "7+ Yrs Exp",
    mentees: "150+",
    specialties: ["React Internals", "Performance", "Design Systems"],
    about:
      "Michael has extensive experience leading frontend teams and building scalable web applications using modern JavaScript frameworks. He is passionate about performance optimization, clean architecture, and helping developers master React and frontend engineering principles."
  },
  {
    id: 5,
    mentorId: 5,
    name: "Jessica Lee",
    role: "Data Scientist",
    company: "Amazon",
    track: "Machine Learning",
    accentColor: "#f59e42",
    image: "https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=800&q=80",
    rating: "4.9★",
    experience: "9+ Yrs Exp",
    mentees: "95+",
    specialties: ["Deep Learning", "Causal AI", "Python & SQL"],
    about:
      "Jessica specializes in machine learning, predictive analytics, and big data infrastructure. With nearly a decade of industry experience, she has worked on developing intelligent systems that transform complex data into actionable insights and enjoys mentoring professionals entering the field of data science."
  },
  {
    id: 6,
    mentorId: 6,
    name: "Robert Fox",
    role: "Backend Developer",
    company: "Stripe",
    track: "Backend Infrastructure",
    accentColor: "#0ea5e9",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
    rating: "4.8★",
    experience: "5+ Yrs Exp",
    mentees: "300+",
    specialties: ["Payment APIs", "PostgreSQL", "Concurrency"],
    about:
      "Robert is a backend engineer with deep expertise in designing secure, high-performance APIs and payment infrastructures. He enjoys teaching developers about scalable backend systems, database optimization, and writing clean, maintainable code that can handle millions of transactions reliably."
  }
];


// Deterministic 2D pseudo-random helper for consistent grid accents
const gridHash = (r, c) => {
  const n = Math.sin(r * 127.1 + c * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

// Interactive Particle / Line Grid Component
export const InteractiveGrid = ({ type = "repel", variant = "dots" }) => {
  const canvasRef = useRef(null)
  const mouse = useRef({ x: -1000, y: -1000 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId
    let particles = []
    let cols = 0
    let rows = 0
    let accentSegments = []
    let accentNodes = []
    let viewWidth = 0
    let viewHeight = 0

    const initLinesGrid = (width, height) => {
      const gap = 38
      cols = Math.ceil(width / gap) + 3
      rows = Math.ceil(height / gap) + 3
      particles = new Array(rows * cols)

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = (c - 1) * gap
          const by = (r - 1) * gap
          particles[r * cols + c] = {
            x: bx,
            y: by,
            baseX: bx,
            baseY: by,
            glow: 0
          }
        }
      }

      // Build deterministic sparse accent segments and intersection dots like the reference grid
      accentSegments = []
      accentNodes = []
      const nodeSet = new Set()

      let r = 1
      while (r < rows - 1) {
        let c = 1 + Math.floor(gridHash(r, 99) * 2)
        while (c < cols - 1) {
          const idx = r * cols + c
          if (!nodeSet.has(idx)) {
            nodeSet.add(idx)
            accentNodes.push(idx)

            // Horizontal accent trace extending across 1-4 cells
            const leftExt = 1 + Math.floor(gridHash(r, c + 11) * 2)
            const rightExt = 1 + Math.floor(gridHash(r, c + 23) * 3)
            accentSegments.push({
              dir: 'h',
              fixed: r,
              start: Math.max(0, c - leftExt),
              end: Math.min(cols - 1, c + rightExt)
            })

            // Vertical accent trace on ~65% of active intersections
            if (gridHash(r + 7, c + 31) > 0.35) {
              const upExt = 1 + Math.floor(gridHash(r + 13, c) * 2)
              const downExt = 1 + Math.floor(gridHash(r + 29, c) * 3)
              accentSegments.push({
                dir: 'v',
                fixed: c,
                start: Math.max(0, r - upExt),
                end: Math.min(rows - 1, r + downExt)
              })
            }
          }
          c += 2 + Math.floor(gridHash(r + 3, c + 5) * 4)
        }
        r += 3 + (gridHash(r, 41) > 0.45 ? 1 : 0)
      }
    }

    const initParticles = (width, height) => {
      if (variant === 'lines') {
        initLinesGrid(width, height)
        return
      }

      particles = []
      const gap = 20
      const pRows = Math.ceil(height / gap)
      const pCols = Math.ceil(width / gap)

      for (let i = 0; i < pRows; i++) {
        for (let j = 0; j < pCols; j++) {
          particles.push({
            x: j * gap + gap / 2,
            y: i * gap + gap / 2,
            baseX: j * gap + gap / 2,
            baseY: i * gap + gap / 2,
            size: 1.4, // Consistent base size
            density: Math.random() * 20 + 10
          })
        }
      }
    }

    const resize = () => {
      if (!canvas) return
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()

      if (rect.width > 0 && rect.height > 0) {
        viewWidth = rect.width
        viewHeight = rect.height
        canvas.width = rect.width * dpr
        canvas.height = rect.height * dpr
        canvas.style.width = `${rect.width}px`
        canvas.style.height = `${rect.height}px`
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        initParticles(rect.width, rect.height)
      }
    }

    // Trace a smooth quadratic Bezier spline through displaced grid vertices
    const traceLineSegment = (getPoint, start, end) => {
      if (end <= start) return
      const p0 = getPoint(start)
      ctx.moveTo(p0.x, p0.y)
      if (end - start === 1) {
        const p1 = getPoint(end)
        ctx.lineTo(p1.x, p1.y)
        return
      }
      for (let k = start + 1; k < end; k++) {
        const pk = getPoint(k)
        const pNext = getPoint(k + 1)
        const midX = (pk.x + pNext.x) * 0.5
        const midY = (pk.y + pNext.y) * 0.5
        ctx.quadraticCurveTo(pk.x, pk.y, midX, midY)
      }
      const pLast = getPoint(end)
      ctx.lineTo(pLast.x, pLast.y)
    }

    const animateLines = () => {
      ctx.clearRect(0, 0, viewWidth, viewHeight)

      const mx = mouse.current.x
      const my = mouse.current.y
      const lensRadius = 190
      const lensStrength = 0.44 // Radial convex dome bulge (< 1.25 prevents line folding)
      const hasFocus =
        mx > -lensRadius &&
        mx < viewWidth + lensRadius &&
        my > -lensRadius &&
        my < viewHeight + lensRadius

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        let targetX = p.baseX
        let targetY = p.baseY
        let targetGlow = 0

        if (hasFocus) {
          const dx = p.baseX - mx
          const dy = p.baseY - my
          const distSq = dx * dx + dy * dy

          if (distSq < lensRadius * lensRadius && distSq > 0.001) {
            const dist = Math.sqrt(distSq)
            const u = dist / lensRadius
            const falloff = 1 - u * u
            const bulge = lensStrength * falloff * falloff
            targetX = p.baseX + dx * bulge
            targetY = p.baseY + dy * bulge
            targetGlow = falloff
          }
        }

        p.x += (targetX - p.x) * 0.18
        p.y += (targetY - p.y) * 0.18
        p.glow += (targetGlow - p.glow) * 0.18
      }

      // 1. Base fine square grid lines
      ctx.beginPath()
      for (let r = 0; r < rows; r++) {
        traceLineSegment((c) => particles[r * cols + c], 0, cols - 1)
      }
      for (let c = 0; c < cols; c++) {
        traceLineSegment((r) => particles[r * cols + c], 0, rows - 1)
      }
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.065)'
      ctx.lineWidth = 1
      ctx.stroke()

      // 2. Highlighted horizontal & vertical trace segments (from reference grid)
      ctx.beginPath()
      for (let i = 0; i < accentSegments.length; i++) {
        const seg = accentSegments[i]
        if (seg.dir === 'h') {
          traceLineSegment((c) => particles[seg.fixed * cols + c], seg.start, seg.end)
        } else {
          traceLineSegment((r) => particles[r * cols + seg.fixed], seg.start, seg.end)
        }
      }
      ctx.strokeStyle = 'rgba(124, 108, 224, 0.18)'
      ctx.lineWidth = 1
      ctx.stroke()

      // 3. Convex focus lens highlight over active cursor region
      if (hasFocus) {
        const gap = 38
        const rMin = Math.max(0, Math.floor((my - lensRadius) / gap))
        const rMax = Math.min(rows - 1, Math.ceil((my + lensRadius) / gap) + 2)
        const cMin = Math.max(0, Math.floor((mx - lensRadius) / gap))
        const cMax = Math.min(cols - 1, Math.ceil((mx + lensRadius) / gap) + 2)

        const grad = ctx.createRadialGradient(mx, my, 0, mx, my, lensRadius)
        grad.addColorStop(0, 'rgba(99, 102, 241, 0.24)')
        grad.addColorStop(0.55, 'rgba(139, 92, 246, 0.12)')
        grad.addColorStop(1, 'rgba(99, 102, 241, 0)')

        ctx.beginPath()
        for (let r = rMin; r <= rMax; r++) {
          traceLineSegment((c) => particles[r * cols + c], cMin, cMax)
        }
        for (let c = cMin; c <= cMax; c++) {
          traceLineSegment((r) => particles[r * cols + c], rMin, rMax)
        }
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.15
        ctx.stroke()
      }

      // 4. Sparse intersection dots perched on the grid lines
      ctx.fillStyle = 'rgba(139, 92, 246, 0.45)'
      ctx.beginPath()
      for (let i = 0; i < accentNodes.length; i++) {
        const p = particles[accentNodes[i]]
        if (!p) continue
        const dotR = 1.85 + p.glow * 0.65
        ctx.moveTo(p.x + dotR, p.y)
        ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2)
      }
      ctx.fill()

      animationFrameId = requestAnimationFrame(animateLines)
    }

    const animateDots = () => {
      ctx.clearRect(0, 0, viewWidth, viewHeight)

      particles.forEach(p => {
        let dx = mouse.current.x - p.x
        let dy = mouse.current.y - p.y
        let distance = Math.sqrt(dx * dx + dy * dy)
        let forceDirectionX = dx / (distance || 1)
        let forceDirectionY = dy / (distance || 1)
        let maxDistance = 100
        let force = (maxDistance - distance) / maxDistance
        let directionX = forceDirectionX * force * p.density
        let directionY = forceDirectionY * force * p.density

        if (distance < maxDistance) {
          if (type === "attract") {
            p.x += directionX
            p.y += directionY

            // Draw Constellation Line
            ctx.beginPath()
            ctx.moveTo(mouse.current.x, mouse.current.y)
            ctx.lineTo(p.x, p.y)
            ctx.strokeStyle = `rgba(15, 23, 42, ${0.12 * force})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          } else {
            p.x -= directionX
            p.y -= directionY
          }
        } else {
          if (p.x !== p.baseX) {
            let dx = p.x - p.baseX
            p.x -= dx / 10
          }
          if (p.y !== p.baseY) {
            let dy = p.y - p.baseY
            p.y -= dy / 10
          }
        }
      })

      // Batch draw all particles for extreme performance boost
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)' // Restored to subtle "normal" color
      ctx.beginPath()
      particles.forEach(p => {
        ctx.moveTo(p.x + p.size, p.y)
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      })
      ctx.fill()

      animationFrameId = requestAnimationFrame(animateDots)
    }

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouse.current.x = e.clientX - rect.left
      mouse.current.y = e.clientY - rect.top
    }

    const handleMouseLeave = () => {
      mouse.current.x = -1000
      mouse.current.y = -1000
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        resize() // Force a clean re-draw when coming back
      }
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('mouseleave', handleMouseLeave)
    canvas.addEventListener('mouseleave', handleMouseLeave)

    resize()
    if (variant === 'lines') {
      animateLines()
    } else {
      animateDots()
    }

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      document.removeEventListener('mouseleave', handleMouseLeave)
      canvas.removeEventListener('mouseleave', handleMouseLeave)
      cancelAnimationFrame(animationFrameId)
    }
  }, [type, variant])

  return <canvas ref={canvasRef} className="stitch-canvas-grid" />
}

const StarRating = ({ rating }) => {
  return (
    <div className="star-rating-container" style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fillPercentage = Math.min(Math.max(rating - (star - 1), 0), 1) * 100;
        const gradientId = `star-grad-${star}-${rating}`;

        return (
          <svg key={star} width="16" height="16" viewBox="0 0 24 24" style={{ display: 'block' }}>
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset={`${fillPercentage}%`} stopColor="#FBBF24" />
                <stop offset={`${fillPercentage}%`} stopColor="#E5E7EB" />
              </linearGradient>
            </defs>
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              fill={`url(#${gradientId})`}
            />
          </svg>
        );
      })}
      <span style={{ marginLeft: '6px', fontSize: '0.9rem', fontWeight: '600', color: '#0f172a' }}>
        {rating}
      </span>
    </div>
  );
};

export default function LandingPage({
  onOpenExplore,
  onOpenResources,
  onOpenLogin,
  onMentorClick,
  onBookSession,
  renderStars,
  showNavbar = true
}) {
  const navigate = useNavigate()
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!getStoredAuthData())
  const [userRole, setUserRole] = useState(() => getStoredAuthData()?.role || null)
  // --- BENEFITS SECTION REVEAL ANIMATION ---
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 } // Trigger when 10% of the card is visible
    );

    // Apply observer and set transition delay for stagger effect
    const cards = document.querySelectorAll('.stitch-features-grid .feature-card');
    cards.forEach((card, index) => {
      // Stagger: 0.1s delay per card
      card.style.transitionDelay = `${index * 0.1}s`;
      observer.observe(card);
    });

    return () => observer.disconnect();
  }, []);

  const videoRef = useRef(null)

  useEffect(() => {
    // Force play on mount to handle browser autoplay policies
    const video = videoRef.current;
    if (video) {
      console.log("Attempting to force autoplay...");
      // Explicitly set muted property on the DOM element
      video.muted = true;
      video.playsInline = true;

      const playPromise = video.play();

      if (playPromise !== undefined) {
        playPromise.then(() => {
          console.log("Video playing successfully");
        }).catch(error => {
          console.error("Video autoplay failed:", error);
          // Retry on user interaction if needed, but for now just log
        });
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && videoRef.current) {
        videoRef.current.play().catch(console.error);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    // Scroll to top on mount
    window.scrollTo(0, 0)

    const checkUser = async () => {
      try {
        const authData = await getAuthenticatedUser()
        if (authData) {
          setIsLoggedIn(true)
          setUserRole(authData.role)
        } else {
          setIsLoggedIn(false)
        }
      } catch (error) {
        console.error("Auth check failed:", error)
      }
    }
    checkUser()
  }, [navigate])

  const [activeFaq, setActiveFaq] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);

  const auraRef = useRef(null);
  const coursesCarouselRef = useRef(null);
  const mentorsLinearRef = useRef(null);
  const mentorAccordionRef = useRef(null);

  const scrollMentorAccordion = (direction) => {
    if (mentorAccordionRef.current) {
      const scrollAmount = 240;
      mentorAccordionRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    // Continuous carousel animation handled purely by CSS for smooth performance.
  }, []);



  const handleMouseMove = (e) => {
    if (!auraRef.current) return
    const { clientX, clientY } = e
    auraRef.current.style.left = `${clientX}px`
    auraRef.current.style.top = `${clientY}px`
  }

  const scrollCarousel = (direction) => {
    if (mentorsLinearRef.current) {
      if (direction === 'left') {
        mentorsLinearRef.current.stepPrev();
      } else {
        mentorsLinearRef.current.stepNext();
      }
      return;
    }
    if (!coursesCarouselRef.current) return
    const scrollAmount = 450
    coursesCarouselRef.current.scrollBy({
      left: direction === 'right' ? scrollAmount : -scrollAmount,
      behavior: 'smooth'
    })
  }

  const handleSearch = () => {
    const q = searchTerm.trim().toLowerCase()
    navigate(`/explore?q=${encodeURIComponent(q)}`)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    clearAuthData()
    setIsLoggedIn(false)
    navigate('/')
  }

  const stitchFaqs = [
    {
      id: 1,
      question: "What is Internify?",
      answer: "Internify is a platform that connects students with experienced professionals for 1-on-1 mentorship and internship-based learning, focused on practical skills and real-world experience."
    },
    {
      id: 2,
      question: "Who is this program for?",
      answer: "This program is for students who want to build real skills, work on practical tasks, and gain internship experience. Beginners can join as long as they are willing to learn."
    },
    {
      id: 3,
      question: "Who are the mentors?",
      answer: "Mentors are experienced professionals from different fields with practical industry experience. They guide students through learning, tasks, and projects."
    },
    {
      id: 5,
      question: "How does the internship work?",
      answer: "You will be guided by a mentor, work on tasks or mini projects, and use the platform to track your progress. The focus is on learning by doing."
    },
    {
      id: 6,
      question: "Will I get a certificate?",
      answer: "Yes, you will receive a certificate upon successful completion. Students who perform well may also receive a referral letter from their mentor."
    },
    {
      id: 7,
      question: "Do I need prior experience?",
      answer: "No prior experience is required for beginner-level programs. Basic interest and consistency are enough to get started."
    },
    {
      id: 8,
      question: "Is placement support guaranteed?",
      answer: "Placement is not guaranteed. However, we support you with mock interviews with real HR/recruiters and help in building a strong profile to improve your chances."
    }
  ];

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  // Simplified About Us Section

  return (
    <div className="landing-page-new">

      <nav className="simple-navbar">
        <div className="nav-container-new">
          {/* Logo Section */}
          <div className="nav-logo-group" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <span className="nav-logo-text">Internify</span>
          </div>

          {/* Main Links (Center) */}
          <div className="nav-links-center">
            <a href="/explore" onClick={(e) => { e.preventDefault(); navigate('/explore'); }}>Explore Mentors</a>
            <a href="/explore?tab=courses" onClick={(e) => { e.preventDefault(); navigate('/explore?tab=courses'); }}>Explore Courses</a>
            <a href="/resources" onClick={(e) => { e.preventDefault(); navigate('/resources'); }}>Resources</a>
            <a href="#faq">FAQ</a>
          </div>

          {/* Auxiliary Links (Right) */}
          <div className="nav-links-right">
            {isLoggedIn ? (
              <button className="nav-login-btn-new" onClick={() => navigate(userRole === 'mentor' ? '/mentor-dashboard' : '/dashboard')}>Dashboard</button>
            ) : (
              <>
                <button className="nav-aux-link" onClick={() => navigate('/apply-mentor')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>Apply as Mentor</button>
                <button className="nav-login-btn-new" onClick={() => navigate('/login')}>Log in</button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="landing-main-content">

        <section className="stitch-hero" id="home" onMouseMove={handleMouseMove}>
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="stitch-bg-video"
          >
            <source src={heroVideoUrl} type="video/mp4" />
          </video>
          <InteractiveGrid variant="lines" />

          <div className="stitch-hero-content">
            <h1 className="stitch-hero-heading">
              Launch Your Career With <br /><em>Industry Mentors</em>
            </h1>
            <p className="stitch-hero-subheading">
              Experience real-world projects, get direct referrals,
              and build your professional brand with Internify.
            </p>

            <div className="stitch-search-container">
              <div className="stitch-search-input-wrapper">
                <input
                  type="text"
                  placeholder="What do you want to learn today?"
                  className="stitch-search-field"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#0f172a',
                    width: '100%',
                    outline: 'none',
                    fontSize: '1.2rem'
                  }}
                />
              </div>
              <div className="stitch-search-actions">
                <div className="stitch-search-pills">
                  <span className="stitch-search-pill active" onClick={() => navigate('/explore')} style={{ cursor: 'pointer' }}>All Mentors</span>
                  <span className="stitch-search-pill" onClick={() => navigate('/explore?filter=popular&tab=courses')} style={{ cursor: 'pointer' }}>Popular</span>
                </div>
                <div className="stitch-search-btn-group">
                  <button className="stitch-search-btn" onClick={handleSearch}>
                    <span className="material-symbols-outlined">search</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>



        {/* ── Full-width marquee logo bar ── */}
        {/* <div className="hero-marquee-section">
          <p className="hero-marquee-label">Trusted by 3.7 million companies</p>
          <div className="hero-marquee-track-wrap">
            <div className="hero-marquee-track">
              {[0, 1].map((i) => (
                <div className="hero-marquee-set" key={i}>
                  <div className="hero-logo-item"><svg viewBox="0 0 130 32" height="28"><text x="0" y="24" fontFamily="'Inter',sans-serif" fontWeight="800" fontSize="21" fill="#8a95a3">Salesforce</text></svg></div>
                  <div className="hero-logo-item"><svg viewBox="0 0 115 32" height="28"><text x="0" y="24" fontFamily="'Inter',sans-serif" fontWeight="800" fontSize="21" fill="#8a95a3">Evernote</text></svg></div>
                  <div className="hero-logo-item"><svg viewBox="0 0 125 32" height="28"><text x="0" y="24" fontFamily="'Inter',sans-serif" fontWeight="800" fontSize="21" fill="#8a95a3">Microsoft</text></svg></div>
                  <div className="hero-logo-item"><svg viewBox="0 0 80 32" height="28"><text x="0" y="24" fontFamily="'Inter',sans-serif" fontWeight="800" fontSize="21" fill="#8a95a3">Adobe</text></svg></div>
                  <div className="hero-logo-item"><svg viewBox="0 0 95 32" height="28"><text x="0" y="24" fontFamily="'Inter',sans-serif" fontWeight="800" fontSize="21" fill="#8a95a3">Google</text></svg></div>
                  <div className="hero-logo-item"><svg viewBox="0 0 78 32" height="28"><text x="0" y="24" fontFamily="'Inter',sans-serif" fontWeight="800" fontSize="21" fill="#8a95a3">Slack</text></svg></div>
                  <div className="hero-logo-item"><svg viewBox="0 0 105 32" height="28"><text x="0" y="24" fontFamily="'Inter',sans-serif" fontWeight="800" fontSize="21" fill="#8a95a3">LinkedIn</text></svg></div>
                </div>
              ))}
            </div>
          </div>
        </div> */}

        {/* Popular Courses Section — Distill Comparison + Scanner Design */}
        <DistillComparisonSection
          onCourseClick={(title) => navigate(`/explore?q=${encodeURIComponent(title)}&tab=courses`)}
        >
          <InteractiveGrid variant="lines" />
        </DistillComparisonSection>

        {/* Dark Bento Benefits Section */}
        <div className="premium-bento-transition"></div>
        <section className="premium-bento-section" id="benefits">
          <div className="premium-bento-container">
            <div className="premium-bento-header">
              <h2>Accelerate <em>Your Career</em></h2>
              <p>Experience the future of mentorship and professional growth.</p>
            </div>
            
            <div className="premium-bento-grid">
              {stitchFeatures.map((feat, index) => (
                <div
                  key={feat.id}
                  className={`bento-card bento-${feat.size} feat-${feat.type}`}
                >
                  {/* Cursor Glow Effect */}
                  <div className="bento-glow"></div>
                  
                  {/* Content */}
                  <div className="bento-content">
                    <div className="bento-text">
                      <span className="bento-label">{feat.label}</span>
                      <h3 className="bento-title">{feat.title}</h3>
                      <p className="bento-desc">{feat.description}</p>
                    </div>
                    
                    {/* Architectural Visuals */}
                    <div className="bento-visual">
                      {feat.promptBar ? (
                        <div className="bento-mockup terminal">
                          <div className="terminal-header">
                            <span className="dot red"></span>
                            <span className="dot yellow"></span>
                            <span className="dot green"></span>
                          </div>
                          <div className="terminal-body">
                            <code> init career_accelerator</code>
                            <code className="success">✓ Mock Interviews Prepared</code>
                            <code className="success">✓ Resume Reviewed</code>
                            <code className="cursor-blink">_</code>
                          </div>
                        </div>
                      ) : feat.type === 'easy-edits' ? (
                         <div className="bento-mockup abstract-grid">
                           <div className="glow-orb"></div>
                           <div className="bento-profile-card">
                             <div className="bpc-avatar"></div>
                             <div className="bpc-lines">
                               <div className="bpc-line w-100"></div>
                               <div className="bpc-line w-60"></div>
                             </div>
                           </div>
                         </div>
                      ) : feat.type === 'verified' ? (
                         <div className="bento-mockup glass-certificate">
                           <feat.Icon className="bento-svg-accent" />
                           <div className="glass-lines">
                             <div className="g-line w-80"></div>
                             <div className="g-line w-40"></div>
                           </div>
                         </div>
                      ) : (
                         <div className="bento-mockup floating-nodes">
                           <div className="floating-node n1"><feat.Icon className="bento-svg-small" /></div>
                           <div className="floating-node n2"></div>
                           <div className="floating-node n3"></div>
                           <svg className="connecting-lines" viewBox="0 0 100 100">
                             <path d="M 20 50 Q 50 10 80 80" stroke="rgba(255,255,255,0.1)" fill="none" strokeWidth="2" strokeDasharray="4 4" />
                           </svg>
                         </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── STITCH MENTOR CTA SECTION (Interactive Guitar Notebook Strings) ─── */}
        <section className="stitch-cta-section">
          <GuitarNotebookStrings />
          <div className="cta-aura-wrapper">
            <div className="cta-blob cta-blob-1"></div>
            <div className="cta-blob cta-blob-2"></div>
            <div className="cta-blob cta-blob-3"></div>
            <div className="cta-blob cta-blob-4"></div>
          </div>

          <div className="stitch-cta-content">
            <h2 className="stitch-cta-title">Empower The <em>Next Generation</em></h2>
            <p className="stitch-cta-subtitle">
              Share your industry expertise and help students bridge the gap to their dream careers.
              Join Internify's global network of expert mentors today.
            </p>
            <button className="stitch-cta-btn" onClick={() => navigate('/apply-mentor')}>
              Apply as a Mentor
            </button>
          </div>
        </section>

        {/* ─── MEET OUR MENTORS SECTION (Linear White Card Carousel) ─── */}
        <section className="mentors-linear-section" id="mentors">
          <div className="stitch-courses-header mentors-linear-header">
            <div>
              <p className="distill-eyebrow">EXPERT 1-ON-1 GUIDANCE · MEET OUR MENTORS</p>
              <h2 className="stitch-courses-title">
                Learn Directly From <em>Industry Mentors</em>
              </h2>
              <p className="mentors-linear-desc">
                Book 1-on-1 sessions with senior engineers, AI researchers, and product leaders from top companies for personalized portfolio reviews, mock interviews, and career roadmaps.
              </p>
            </div>
            <div className="stitch-carousel-nav">
              <button className="stitch-nav-btn" onClick={() => scrollCarousel('left')} aria-label="Previous mentor">
                <ArrowBackIcon />
              </button>
              <button className="stitch-nav-btn" onClick={() => scrollCarousel('right')} aria-label="Next mentor">
                <ArrowForwardIcon />
              </button>
            </div>
          </div>

          <MentorsLinearCarousel
            ref={mentorsLinearRef}
            mentors={mentorsList}
            onMentorClick={(id) => navigate(`/mentor/${id}`)}
          />
        </section>







        {/* ─── STITCH FAQ SECTION ─── */}
        <section className="stitch-faq-section" id="faq">
          <div className="stitch-faq-container">
            <h2 className="stitch-faq-title">Questions?</h2>
            <div className="stitch-faq-list">
              {stitchFaqs.map((faq, index) => (
                <div
                  key={faq.id}
                  className={`stitch-faq-item ${activeFaq === index ? 'is-active' : ''}`}
                  onClick={() => toggleFaq(index)}
                >
                  <div className="stitch-faq-header">
                    <h3 className="stitch-faq-q">{faq.question}</h3>
                    <span className="material-symbols-outlined faq-icon">
                      {activeFaq === index ? 'close' : 'add'}
                    </span>
                  </div>
                  {activeFaq === index && (
                    <div className="stitch-faq-body">
                      <p className="stitch-faq-a">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>










      </main >

      <footer className="stitch-footer">
        <div className="stitch-footer-container">
          <div className="stitch-footer-labs">
            <span className="material-symbols-outlined lab-icon">science</span>
            <span className="lab-text">Internify Labs</span>
          </div>
          <div className="stitch-footer-links">
            <a href="/privacy" onClick={(e) => { e.preventDefault(); navigate('/privacy'); }} className="footer-link">Privacy Notice</a>
            <a href="/terms" onClick={(e) => { e.preventDefault(); navigate('/terms'); }} className="footer-link">Terms of Service</a>
            <a href="#faq" className="footer-link">FAQ</a>
            <a href="/contact-us" onClick={(e) => { e.preventDefault(); navigate('/contact-us'); }} className="footer-link">Contact Us</a>
          </div>
        </div>
      </footer>
      <CourseModal isOpen={isCourseModalOpen} onClose={() => setIsCourseModalOpen(false)} />
    </div >
  )
}
