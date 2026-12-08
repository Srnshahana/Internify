import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';

/**
 * Linear Horizontal Conveyor Carousel for Meet Our Mentors
 * Renders white showcase cards in a flat, edge-to-edge linear track
 * with continuous drift, hover pause, drag-to-scrub, and < / > stepping.
 */
const MentorsLinearCarousel = forwardRef(function MentorsLinearCarousel(
  { mentors = [], onMentorClick },
  ref
) {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);

  // Repeat mentors 3x for seamless infinite linear wrap across ultra-wide screens
  const trackItems = [...mentors, ...mentors, ...mentors];
  const N = trackItems.length;

  const stateRef = useRef({
    offset: 0,
    vel: 0,
    targetDelta: 0,
    isHovered: false,
    isDragging: false,
    dragStartX: 0,
    lastX: 0,
    lastTime: performance.now(),
    dragVel: 0,
    movedDist: 0,
    stride: 448,
    cardWidth: 420,
    gap: 28,
  });

  useImperativeHandle(ref, () => ({
    stepPrev: () => {
      const s = stateRef.current;
      s.targetDelta += s.stride;
    },
    stepNext: () => {
      const s = stateRef.current;
      s.targetDelta -= s.stride;
    },
  }));

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || N === 0) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animId;

    const measure = () => {
      const vw = window.innerWidth;
      let cw = 420;
      let gap = 28;
      if (vw <= 640) {
        cw = 295;
        gap = 16;
      } else if (vw <= 1024) {
        cw = 350;
        gap = 22;
      } else if (vw >= 1500) {
        cw = 440;
        gap = 30;
      }
      if (cardRefs.current[0]) {
        const rect = cardRefs.current[0].getBoundingClientRect();
        if (rect.width > 0) cw = rect.width;
      }
      stateRef.current.cardWidth = cw;
      stateRef.current.gap = gap;
      stateRef.current.stride = cw + gap;
    };

    measure();
    window.addEventListener('resize', measure);

    stateRef.current.lastTime = performance.now();

    const tick = (now) => {
      const s = stateRef.current;
      const dt = Math.min((now - s.lastTime) / 1000, 0.1);
      s.lastTime = now;

      const period = N * s.stride;

      if (!s.isDragging) {
        // Apply pending arrow step smoothly
        if (Math.abs(s.targetDelta) > 0.25) {
          const stepMove = s.targetDelta * Math.min(1, 10 * dt);
          s.offset += stepMove;
          s.targetDelta -= stepMove;
        } else if (s.targetDelta !== 0) {
          s.offset += s.targetDelta;
          s.targetDelta = 0;
        }

        // Smooth linear horizontal drift (pauses cleanly on hover)
        const autoSpeed = prefersReduced.matches || s.isHovered ? 0 : -46;
        s.vel += (autoSpeed - s.vel) * Math.min(1, 5 * dt);
        s.offset += s.vel * dt;
      }

      // Linear wrap positions across the full viewport width
      const vw = window.innerWidth;
      for (let i = 0; i < N; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const raw = s.offset + i * s.stride;
        const wrapped = (((raw + s.stride) % period) + period) % period - s.stride;

        // Hide off-screen cards cleanly without visual pop
        if (wrapped < -s.stride * 1.15 || wrapped > vw + s.stride * 0.4) {
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
        } else {
          el.style.visibility = 'visible';
          el.style.pointerEvents = 'auto';
          el.style.transform = `translate3d(${wrapped.toFixed(2)}px, 0, 0)`;
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', measure);
    };
  }, [N]);

  const onPointerDown = (e) => {
    // Allow clicking buttons inside cards directly
    if (e.target.closest('button')) return;
    const s = stateRef.current;
    s.isDragging = true;
    s.dragStartX = e.clientX;
    s.lastX = e.clientX;
    s.lastTime = performance.now();
    s.dragVel = 0;
    s.movedDist = 0;
    s.targetDelta = 0;
    if (stageRef.current) {
      stageRef.current.setPointerCapture(e.pointerId);
      stageRef.current.classList.add('is-dragging');
    }
  };

  const onPointerMove = (e) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    const now = performance.now();
    const dt = Math.max(8, now - s.lastTime);
    const dx = e.clientX - s.lastX;
    s.offset += dx;
    s.movedDist += Math.abs(dx);
    const instantVel = (dx / dt) * 1000;
    s.dragVel = instantVel * 0.75 + s.dragVel * 0.25;
    s.lastX = e.clientX;
    s.lastTime = now;
  };

  const onPointerUp = (e) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    s.isDragging = false;
    s.vel = Math.max(-700, Math.min(700, s.dragVel));
    if (stageRef.current) {
      try {
        stageRef.current.releasePointerCapture(e.pointerId);
      } catch (err) {}
      stageRef.current.classList.remove('is-dragging');
    }
  };

  return (
    <div
      className="mentors-linear-stage"
      ref={stageRef}
      onMouseEnter={() => { stateRef.current.isHovered = true; }}
      onMouseLeave={() => { stateRef.current.isHovered = false; }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="mentors-linear-track">
        {trackItems.map((mentor, index) => {
          const nameParts = mentor.name.split(' ');
          const firstName = nameParts[0];
          const lastName = nameParts.slice(1).join(' ');

          return (
            <div
              key={`${mentor.id}-${index}`}
              className="course-ring-card mentor-linear-card"
              ref={(el) => (cardRefs.current[index] = el)}
              onClick={() => {
                if (stateRef.current.movedDist > 8) return;
                onMentorClick && onMentorClick(mentor.mentorId || mentor.id);
              }}
            >
              {/* Top Portrait Showcase */}
              <div className="ring-card-media">
                <img
                  src={mentor.avatar || mentor.image}
                  alt={mentor.name}
                  className="ring-card-img mentor-card-portrait"
                  draggable={false}
                />
                <div className="ring-media-scrim"></div>

                {/* Company Badge Pill */}
                <div
                  className="ring-badge-pill"
                  style={{ borderColor: mentor.accentColor }}
                >
                  <span
                    className="ring-badge-dot"
                    style={{ background: mentor.accentColor }}
                  ></span>
                  {mentor.company}
                </div>

                {/* Rating & Mentees Chip */}
                <div className="ring-growth-chip">
                  <span className="material-symbols-outlined ring-chip-icon">verified</span>
                  {mentor.rating} · {mentor.mentees} mentees
                </div>
              </div>

              {/* Bottom Content Area */}
              <div className="ring-card-body">
                <div>
                  <span
                    className="ring-card-category"
                    style={{ color: mentor.accentColor }}
                  >
                    {mentor.track}
                  </span>
                  <h3 className="ring-card-title mentor-linear-name">
                    <span style={{ color: mentor.accentColor }}>{firstName} </span>
                    <span style={{ color: '#0f172a' }}>{lastName}</span>
                  </h3>
                  <p className="mentor-linear-role">{mentor.role} @ {mentor.company}</p>
                </div>

                {/* Specialty Tags */}
                <div className="ring-tags-wrap">
                  {mentor.specialties?.slice(0, 3).map((tag, ti) => (
                    <span key={ti} className="ring-tag-pill">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Footer Strip */}
                <div className="ring-card-footer">
                  <span className="ring-ribbon-text">{mentor.experience} · 1-on-1 Sessions</span>
                  <button
                    type="button"
                    className="ring-explore-btn"
                    style={{ background: mentor.accentColor }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMentorClick && onMentorClick(mentor.mentorId || mentor.id);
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
    </div>
  );
});

export default MentorsLinearCarousel;
