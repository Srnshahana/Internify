import React, { useRef, useState, useEffect, useImperativeHandle, forwardRef } from 'react';

/**
 * 3D Perspective Ring Carousel for Popular Courses — 5 Cards Visible Across Full Width
 * 12 cards on a 360-degree cylinder (step = 30°).
 * At any moment, 5 cards (-60°, -30°, 0°, +30°, +60°) span across the full viewport width,
 * creating a grand circular arc curving into depth on both sides.
 */
const PopularCourses3DRing = forwardRef(function PopularCourses3DRing(
  { programs = [], onCourseClick },
  ref
) {
  const containerRef = useRef(null);
  const ringRef = useRef(null);
  const cardRefs = useRef([]);

  // 12 cards formed by repeating the 4 courses 3 times (Step = 30°)
  const ringItems = [...programs, ...programs, ...programs];
  const N = ringItems.length; // 12
  const STEP = 360 / N; // 30 deg

  // Animation & Physics state
  const stateRef = useRef({
    phase: 0,
    targetPhase: 0,
    isTargeting: false,
    vel: 0,
    isHovered: false,
    isDragging: false,
    dragStartX: 0,
    dragStartPhase: 0,
    lastTime: performance.now(),
  });

  const [activeCourseTitle, setActiveCourseTitle] = useState(
    programs[0]?.title || ''
  );

  // Expose rotatePrev and rotateNext to parent header controls
  useImperativeHandle(ref, () => ({
    rotatePrev: () => {
      const s = stateRef.current;
      s.targetPhase = Math.round((s.phase + STEP) / STEP) * STEP;
      s.isTargeting = true;
    },
    rotateNext: () => {
      const s = stateRef.current;
      s.targetPhase = Math.round((s.phase - STEP) / STEP) * STEP;
      s.isTargeting = true;
    },
    snapTo: (index) => {
      const s = stateRef.current;
      s.targetPhase = -index * STEP;
      s.isTargeting = true;
    }
  }));

  // Update 3D card transforms
  const updateCardTransforms = (phase) => {
    if (!ringRef.current) return;
    const vw = window.innerWidth;
    const PERSPECTIVE_D = 1400; // Matches CSS perspective: 1400px

    // Spread factors:
    // Outer cards (position ±2) span to ~46% of viewport from center,
    // ensuring they bleed past screen edges and eliminate all side whitespace.
    let spread1, spread2;
    if (vw <= 640) {
      spread1 = 0.74;
      spread2 = 1.30;
    } else if (vw <= 1024) {
      spread1 = 0.52;
      spread2 = 0.94;
    } else {
      // Desktop & large screens
      spread1 = 0.48; // Position ±1 sits at ~0.24 * vw
      spread2 = 0.93; // Position ±2 sits at ~0.465 * vw (reaching/crossing edges)
    }

    const B = 2 * (spread2 / 2 - spread1);
    const A = (spread2 / 2) - B;

    let closestDist = Infinity;
    let closestIndex = 0;

    for (let i = 0; i < N; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      // Signed angle: -180 to +180 deg
      const a = ((i * STEP + phase) % 360 + 540) % 360 - 180;
      const absA = Math.abs(a);

      // t is continuous position: 0 is center, ±1 is middle, ±2 is outer edges
      const t = a / STEP;
      const absT = Math.abs(t);
      const signT = Math.sign(t);

      // Show the 5 cards (-2 to +2), smoothly fading out any card exiting beyond ±2.6
      if (absT > 2.65) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        el.style.visibility = 'hidden';
        continue;
      }

      el.style.visibility = 'visible';
      el.style.pointerEvents = 'auto';

      // Normalized index u in [-1, 1] across the 5 cards
      const u = t / 2;
      const absU = Math.abs(u);

      // Calculate desired screen X position across full viewport width
      const screenXFactor = signT * (A * absU + B * absU * absU);
      const targetScreenX = screenXFactor * vw;

      // Subtle 3D depth curve: center card at 0, mid cards at -50px, outer cards at -130px
      const tz = -Math.pow(absT, 1.32) * 50;

      // In CSS 3D (perspective: 1400px), projected X = tx * (d / (d - tz)).
      // Multiplying by ((PERSPECTIVE_D - tz) / PERSPECTIVE_D) cancels perspective narrowing,
      // guaranteeing the outer cards reach the exact full width of the screen.
      const tx = targetScreenX * ((PERSPECTIVE_D - tz) / PERSPECTIVE_D);

      // Inward rotation so cards face the viewer gracefully while staying wide and readable
      const rotY = t * 11.5;

      // Scale hierarchy: center card is focal (1.02), outer cards remain large and prominent (0.88 - 0.94)
      const scale = Math.max(0.72, 1.02 - absT * 0.07);

      // Opacity: outer cards remain vivid (0.88), then smoothly dissolve when exiting beyond ±2
      let opacity = 1.0;
      if (absT <= 2.0) {
        opacity = 1.0 - absT * 0.06;
      } else {
        opacity = Math.max(0, 0.88 * (1 - (absT - 2.0) / 0.65));
      }

      const brightness = Math.max(0.92, 1.0 - absT * 0.04);
      const zIndex = Math.round(50 - absT * 8);

      el.style.transform = `translate3d(${tx.toFixed(2)}px, 0, ${tz.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = `brightness(${brightness.toFixed(3)})`;
      el.style.zIndex = zIndex;

      if (absA < closestDist) {
        closestDist = absA;
        closestIndex = i % programs.length;
      }
    }

    if (programs[closestIndex] && programs[closestIndex].title !== activeCourseTitle) {
      setActiveCourseTitle(programs[closestIndex].title);
    }
  };

  useEffect(() => {
    let animId;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const tick = (now) => {
      const s = stateRef.current;
      const dt = Math.min((now - s.lastTime) / 1000, 0.1);
      s.lastTime = now;

      if (!s.isDragging) {
        if (s.isTargeting) {
          // Smooth spring to target
          const diff = s.targetPhase - s.phase;
          s.phase += diff * Math.min(1, 8 * dt);
          if (Math.abs(diff) < 0.08) {
            s.phase = s.targetPhase;
            s.isTargeting = false;
          }
        } else if (!s.isHovered && !prefersReduced.matches) {
          // Subtle luxury orbit (~2.4 deg/sec)
          s.phase -= 2.4 * dt;
        }
      }

      updateCardTransforms(s.phase);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    const handleResize = () => {
      updateCardTransforms(stateRef.current.phase);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [programs]);

  // Drag / swipe handlers
  const onPointerDown = (e) => {
    const s = stateRef.current;
    s.isDragging = true;
    s.isTargeting = false;
    s.dragStartX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    s.dragStartPhase = s.phase;
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grabbing';
    }
  };

  const onPointerMove = (e) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const deltaX = clientX - s.dragStartX;
    // 0.20 deg per pixel dragged
    s.phase = s.dragStartPhase + deltaX * 0.20;
  };

  const onPointerUp = () => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    s.isDragging = false;
    if (containerRef.current) {
      containerRef.current.style.cursor = 'grab';
    }
    // Snap to nearest 30 deg step
    s.targetPhase = Math.round(s.phase / STEP) * STEP;
    s.isTargeting = true;
  };

  return (
    <div
      className="courses-3d-stage"
      ref={containerRef}
      onMouseEnter={() => { stateRef.current.isHovered = true; }}
      onMouseLeave={() => {
        stateRef.current.isHovered = false;
        onPointerUp();
      }}
      onMouseDown={onPointerDown}
      onMouseMove={onPointerMove}
      onMouseUp={onPointerUp}
      onTouchStart={onPointerDown}
      onTouchMove={onPointerMove}
      onTouchEnd={onPointerUp}
    >
      {/* Perspective floor depth shadow */}
      <div className="courses-3d-floor-aura"></div>

      {/* 3D Ring Container */}
      <div className="courses-3d-ring" ref={ringRef}>
        {ringItems.map((program, index) => {
          const titleWords = program.title.split(' ');
          const firstWord = titleWords[0];
          const restOfTitle = titleWords.slice(1).join(' ');

          return (
            <div
              key={`${program.id}-${index}`}
              className="course-ring-card"
              ref={(el) => (cardRefs.current[index] = el)}
              onClick={() => {
                // Ignore click if user was dragging
                if (Math.abs(stateRef.current.phase - stateRef.current.dragStartPhase) > 3) {
                  return;
                }
                onCourseClick && onCourseClick(program.title);
              }}
            >
              {/* Top Media Showcase */}
              <div className="ring-card-media">
                {program.video ? (
                  <video
                    src={program.video}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="ring-card-video"
                  />
                ) : (
                  <img
                    src={program.image}
                    alt={program.title}
                    className="ring-card-img"
                  />
                )}
                <div className="ring-media-scrim"></div>

                {/* Top Badge */}
                {program.badge && (
                  <div
                    className="ring-badge-pill"
                    style={{ borderColor: program.accentColor }}
                  >
                    <span
                      className="ring-badge-dot"
                      style={{ background: program.accentColor }}
                    ></span>
                    {program.badge}
                  </div>
                )}

                {/* Growth Metric Chip */}
                <div className="ring-growth-chip">
                  <span className="material-symbols-outlined ring-chip-icon">trending_up</span>
                  {program.growthStat}
                </div>
              </div>

              {/* Bottom Content Area */}
              <div className="ring-card-body">
                <div>
                  <span
                    className="ring-card-category"
                    style={{ color: program.accentColor }}
                  >
                    {program.category}
                  </span>
                  <h3 className="ring-card-title">
                    <span style={{ color: program.accentColor }}>{firstWord} </span>
                    <span style={{ color: '#0f172a' }}>{restOfTitle}</span>
                  </h3>
                </div>

                {/* Tags */}
                <div className="ring-tags-wrap">
                  {program.tags?.slice(0, 3).map((tag, ti) => (
                    <span key={ti} className="ring-tag-pill">
                      {tag}
                    </span>
                  ))}
                  {program.tags?.length > 3 && (
                    <span className="ring-tag-pill more">+{program.tags.length - 3}</span>
                  )}
                </div>

                {/* Footer Strip */}
                <div className="ring-card-footer">
                  <span className="ring-ribbon-text">{program.ribbon}</span>
                  <button
                    type="button"
                    className="ring-explore-btn"
                    style={{ background: program.accentColor }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onCourseClick && onCourseClick(program.title);
                    }}
                  >
                    Explore
                    <span className="material-symbols-outlined ring-btn-arrow">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle indicator hint */}
      <div className="courses-3d-hint">
        <span className="material-symbols-outlined">swipe</span>
        <span>Drag to orbit courses</span>
      </div>
    </div>
  );
});

export default PopularCourses3DRing;
