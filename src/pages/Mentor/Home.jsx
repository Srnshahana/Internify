import { useState, useRef, useEffect } from 'react'
import Loading from '../../components/Loading'
import MyCourses from './MyCourses.jsx'
import StudentRequests from './StudentRequests.jsx'
import PendingWork from './PendingWork.jsx'
import Messages from './Messages.jsx'
import Assessments from './Assessments.jsx'
import { useNavigate } from 'react-router-dom'
import StudentProfileTemplate from '../../components/StudentProfileTemplate.jsx'
import { useDashboardData } from '../../contexts/DashboardDataContext.jsx'
import supabase from '../../supabaseClient'
import MessageModal from '../../components/shared/MessageModal.jsx'
import JoinAlertModal from '../../components/JoinAlertModal'
import Lottie from 'lottie-react'
import educationJson from '../../assets/lottie/banner.json'
import landingIllustration from '../../assets/images/landingpage-illlustration.svg'
import adds1 from '../../assets/images/adds1.png'
import adds2 from '../../assets/images/adds2.png'
import adds3 from '../../assets/images/adds3.png'
import { SearchIcon, CalendarIcon } from '../../components/Icons.jsx'

const useDragScroll = () => {
  const ref = useRef(null)
  const isDown = useRef(false)
  const startX = useRef(0)
  const scrollLeft = useRef(0)

  const onMouseDown = (e) => {
    isDown.current = true
    ref.current.classList.add('is-dragging')
    startX.current = e.pageX - ref.current.offsetLeft
    scrollLeft.current = ref.current.scrollLeft
  }
  const onMouseLeave = () => {
    isDown.current = false
    ref.current?.classList.remove('is-dragging')
  }
  const onMouseUp = () => {
    isDown.current = false
    ref.current?.classList.remove('is-dragging')
  }
  const onMouseMove = (e) => {
    if (!isDown.current) return
    e.preventDefault()
    const x = e.pageX - ref.current.offsetLeft
    const walk = (x - startX.current) * 2 // Scroll speed multiplier
    ref.current.scrollLeft = scrollLeft.current - walk
  }

  const scroll = (direction) => {
    if (ref.current) {
      const amount = direction === 'left' ? -320 : 320
      ref.current.scrollBy({ left: amount, behavior: 'smooth' })
    }
  }

  return { ref, events: { onMouseDown, onMouseLeave, onMouseUp, onMouseMove }, scroll }
}

function MentorHome({ onNavigate, onEnterClassroom }) {
  const { userProfile, providedCourses, mentorshipEnrollments, scheduledSessions, loading, refetch } = useDashboardData()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('Overview')
  const [showMyCourses, setShowMyCourses] = useState(false)
  const [showStudentRequests, setShowStudentRequests] = useState(false)
  const [showPendingWork, setShowPendingWork] = useState(false)
  const [showMessages, setShowMessages] = useState(false)
  const [showAssessments, setShowAssessments] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [joinAlert, setJoinAlert] = useState({ isOpen: false, title: '', message: '', type: 'warning' })

  // The actual templates the mentor offers (from onboarding)
  const offeredCoursesTemplates = providedCourses || []

  // Active student enrollments (classrooms)
  const activeClassrooms = (mentorshipEnrollments || []).filter(c => c.status === 'active' || c.status === 'pending')

  // Calculate metrics
  const totalStudents = Array.from(new Set(activeClassrooms.map(c => c.student_id))).length
  const avgProgress = activeClassrooms.length > 0
    ? Math.round(activeClassrooms.reduce((acc, c) => acc + (c.progress || 0), 0) / activeClassrooms.length)
    : 0

  // New Modal states
  const [showUpcomingSessionsModal, setShowUpcomingSessionsModal] = useState(false)
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [approvalCourse, setApprovalCourse] = useState(null)
  const [isCompletingSession, setIsCompletingSession] = useState(false)
  const [showStudentProfile, setShowStudentProfile] = useState(false)
  const [viewingStudent, setViewingStudent] = useState(null)
  const [studentProfileData, setStudentProfileData] = useState(null)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [classroomName, setClassroomName] = useState('')
  const [isApprovedSuccessfully, setIsApprovedSuccessfully] = useState(false)
  const [showProgressGraphModal, setShowProgressGraphModal] = useState(false)
  const [showCourseDetailsModal, setShowCourseDetailsModal] = useState(false)
  const [courseDetailsTab, setCourseDetailsTab] = useState('provided') // 'provided' or 'all'
  const [selectedDetailsCourse, setSelectedDetailsCourse] = useState(null)
  const [allCourses, setAllCourses] = useState([])
  const [loadingAllCourses, setLoadingAllCourses] = useState(false)
  const [showStudyMaterialsModal, setShowStudyMaterialsModal] = useState(false)
  const [selectedStudyMaterialCourse, setSelectedStudyMaterialCourse] = useState(null)

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  })

  const showModal = (title, message, type = 'info') => {
    setModalConfig({
      isOpen: true,
      title,
      message,
      type
    })
  }

  // Ad Banner state
  const ads = [
    { id: 1, image: adds1, title: 'Internify Ad 1' },
    { id: 2, image: adds2, title: 'Internify Ad 2' },
    { id: 3, image: adds3, title: 'Internify Ad 3' },
  ]
  const [currentAdIndex, setCurrentAdIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % ads.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [ads.length])

  // Sessions for stacked cards (Mentors see their schedule)
  const allScheduled = scheduledSessions || []
  const allCombinedSessions = allScheduled
    .filter(s => !s.is_complete && !s.completed)
    .sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date))
    .slice(0, 10)
    .map(session => {
      const enrollment = mentorshipEnrollments?.find(e => 
        String(e.course_id) === String(session.course_id) && 
        String(e.student_id) === String(session.student_id)
      )
      return { ...session, enrollmentStatus: enrollment?.status }
    })

  const handleMarkComplete = async (sessionId) => {
    try {
      setIsCompletingSession(true)
      const { error } = await supabase
        .from('scheduled_classes')
        .update({ is_complete: true })
        .eq('id', sessionId)
      
      if (error) throw error
      await refetch() // Refresh the context data so it disappears from upcoming
    } catch (err) {
      console.error('Error marking session complete:', err)
      alert('Failed to mark session as complete. Please try again.')
    } finally {
      setIsCompletingSession(false)
    }
  }

  // Calculate session completion progress
  const completedCount = allScheduled.filter(s => s.is_complete || s.completed).length
  const totalCount = allScheduled.length
  const sessionProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0
  const [currentSessionIndex, setCurrentSessionIndex] = useState(0)
  const [startYSessions, setStartYSessions] = useState(0)

  // Featured items logic
  const [currentFeaturedIndex, setCurrentFeaturedIndex] = useState(0)
  const featuredRef = useRef(null)
  const coursesDrag = useDragScroll()
  const resourcesDrag = useDragScroll()

  useEffect(() => {
    const handleScroll = () => {
      if (featuredRef.current) {
        const scrollLeft = featuredRef.current.scrollLeft
        const width = featuredRef.current.offsetWidth
        const index = Math.round(scrollLeft / (width * 0.8))
        setCurrentFeaturedIndex(Math.min(index, 2))
      }
    }
    const ref = featuredRef.current
    if (ref) ref.addEventListener('scroll', handleScroll)
    return () => ref?.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    async function fetchProfile() {
      if (!viewingStudent?.id || !showStudentProfile) return
      setLoadingProfile(true)
      try {
        const { data, error } = await supabase
          .from('student_details')
          .select('*')
          .eq('student_id', viewingStudent.id)
          .maybeSingle()

        if (error) throw error
        setStudentProfileData(data)
      } catch (err) {
        console.error('Error fetching profile:', err)
      } finally {
        setLoadingProfile(false)
      }
    }
    fetchProfile()
  }, [viewingStudent, showStudentProfile])

  useEffect(() => {
    async function checkTable() {
      try {
        const { data, error } = await supabase.from('classes_enrolled').select('*').limit(1);
        if (data && data[0]) {
          console.log('📊 classes_enrolled columns:', Object.keys(data[0]));
          console.log('📊 Sample data:', data[0]);
        } else if (error) {
          console.error('📊 Error checking classes_enrolled table:', error);
        }
      } catch (e) {
        console.error('📊 Unexpected error checking table:', e);
      }
    }
    checkTable();
  }, [])

  useEffect(() => {
    if (showCourseDetailsModal && courseDetailsTab === 'all' && allCourses.length === 0) {
      fetchAllCourses()
    }
  }, [showCourseDetailsModal, courseDetailsTab])

  const fetchAllCourses = async () => {
    setLoadingAllCourses(true)
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
      if (error) throw error
      setAllCourses(data || [])
    } catch (err) {
      console.error('Error fetching all courses:', err)
      showModal('Error', 'Failed to fetch all courses: ' + err.message, 'error')
    } finally {
      setLoadingAllCourses(false)
    }
  }

  if (loading) {
    return <Loading fullScreen={true} />
  }

  if (showStudentRequests) return <StudentRequests onBack={() => setShowStudentRequests(false)} />
  if (showPendingWork) return <PendingWork onBack={() => setShowPendingWork(false)} />
  if (showMessages) return <Messages onBack={() => setShowMessages(false)} />
  if (showAssessments) return <Assessments onBack={() => setShowAssessments(false)} />
  if (showMyCourses) return <MyCourses onBack={() => setShowMyCourses(false)} />

  // Format current date for the header
  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })

  // Ad Banner handlers
  const handleNextAd = () => {
    setCurrentAdIndex((prev) => (prev + 1) % ads.length)
  }

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      // Implement search logic if needed
      console.log('Search:', searchTerm)
    }
  }


  const handleJoin = (link, scheduledDate) => {
    if (!link) {
      setJoinAlert({
        isOpen: true,
        title: 'Link Unavailable',
        message: 'No join link available for this session yet.',
        type: 'error'
      });
      return
    }

    if (scheduledDate) {
      const now = new Date()
      const sessionStart = new Date(scheduledDate)
      
      const diffMs = sessionStart.getTime() - now.getTime()
      const diffMins = Math.floor(diffMs / 60000)
      
      if (diffMins > 15) {
        setJoinAlert({
          isOpen: true,
          title: 'Session Not Started',
          message: 'This session hasn\'t started yet. You can join 15 minutes before the scheduled time.',
          type: 'warning',
          scheduledDate: scheduledDate
        });
        return
      }
      
      if (diffMins < -60) {
        setJoinAlert({
          isOpen: true,
          title: 'Session Expired',
          message: 'This session has already ended or expired.',
          type: 'error'
        });
        return
      }
    }

    const formattedLink = /^https?:\/\//i.test(link) ? link : `https://${link}`
    window.open(formattedLink, '_blank')
  }

  return (
    <div className="dashboard-page-v2 font-sans">
      <div className="dashboard-background-v2">
        <div className="grain-texture absolute inset-0"></div>
        <div className="dashboard-blob-1"></div>
        <div className="dashboard-blob-2"></div>
      </div>

      <header className="dashboard-header-v2">
        <div className="dashboard-profile-group">
          <img
            src={userProfile?.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile?.name || 'Mentor')}&background=0D0D0D&color=fff`}
            alt="Profile"
            className="dashboard-profile-img-v2"
          />
          <div className="dashboard-welcome-text-v2">
            <h1>Hi, {userProfile?.name?.split(' ')[0] || 'Mentor'}</h1>
            <p className="dashboard-date-v2">{currentDateFormatted}</p>
          </div>
        </div>
      </header>


      <section className="dashboard-ad-section-v2">
        <div className="dashboard-ad-card-v2">
          <div className="ad-code-banner">
            <div className="ad-content-side">
              <div className="ad-text-group">
                <h2 className="ad-banner-text">Provide Mentorship to aspiring developers</h2>
                <p className="ad-banner-subtext">Guide the next generation of talent and share your industry expertise with eager learners.</p>
                <button className="ad-banner-cta" onClick={() => setShowStudentRequests(true)}>View Requests</button>
              </div>
            </div>
            <div className="ad-image-side">
              <img src={landingIllustration} alt="Opportunity" />
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-actions-grid-v2">
        <div className="dashboard-glass-card-v2" onClick={() => setShowUpcomingSessionsModal(true)}>
          <div className="dashboard-card-icon-wrapper icon-sky-v2">
            <CalendarIcon />
          </div>
          <h3 className="dashboard-card-title-v2">Your<br />Schedule</h3>
          <span className="material-symbols-outlined dashboard-card-arrow">arrow_outward</span>
        </div>

        <div className="dashboard-glass-card-v2" onClick={() => setShowPendingWork(true)}>
          <div className="dashboard-card-icon-wrapper icon-orange-v2" style={{ background: '#fff7ed', color: '#ea580c' }}>
            <span className="material-symbols-outlined">assignment_turned_in</span>
          </div>
          <h3 className="dashboard-card-title-v2">Pending<br />Work</h3>
          <span className="material-symbols-outlined dashboard-card-arrow">arrow_outward</span>
        </div>

        <div className="dashboard-glass-card-v2" onClick={() => setShowProgressGraphModal(true)}>
          <div className="dashboard-card-icon-wrapper icon-green-v2">
            <span className="material-symbols-outlined">analytics</span>
          </div>
          <h3 className="dashboard-card-title-v2">Class<br />Progress</h3>
          <span className="material-symbols-outlined dashboard-card-arrow">arrow_outward</span>
        </div>

        <div className="dashboard-glass-card-v2" onClick={() => setShowCourseDetailsModal(true)}>
          <div className="dashboard-card-icon-wrapper icon-purple-v2" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
            <span className="material-symbols-outlined">menu_book</span>
          </div>
          <h3 className="dashboard-card-title-v2">Course<br />Details</h3>
          <span className="material-symbols-outlined dashboard-card-arrow">arrow_outward</span>
        </div>
      </section>

      <section className="dashboard-courses-section-v2">
        <div className="dashboard-section-header-v2">
          <h2 className="dashboard-section-title-v2">Active & Pending Classes</h2>
          <span className="dashboard-view-all-v2" onClick={() => setShowMyCourses(true)}>View All</span>
        </div>

        <div
          className="dashboard-carousel-v2 draggable-carousel"
          ref={coursesDrag.ref}
          {...coursesDrag.events}
        >
          {activeClassrooms.length > 0 ? (
            activeClassrooms.map((course) => (
              <div
                key={course.id || course.classroom_id}
                className="dashboard-course-card-v2"
                onClick={() => navigate('/mentor-dashboard/course/' + (course.id || course.course_id || course.classroom_id))}
              >
                <div className="course-card-v2" style={{ cursor: 'pointer' }}>
                  <div className="course-thumb-v2" style={{ height: '160px' }}>
                    <img src={course.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'} alt={course.title} />
                    <div className="course-tag-v2">{course.level || 'Expert'}</div>
                    {course.status === 'pending' && (
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: 'rgba(245, 158, 11, 0.9)',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        zIndex: 2,
                        backdropFilter: 'blur(4px)'
                      }}>
                        Pending
                      </div>
                    )}
                  </div>
                  <div className="course-content-v2">
                    <h3 className="course-name-v2" style={{ fontSize: '1.1rem' }}>{course.title}</h3>
                    <div className="course-meta-v2">
                      <span style={{ fontSize: '0.9rem', color: '#64748b' }}>★ {course.rating || 4.8} Rating</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="profile-empty-state" style={{ margin: '20px 0', background: 'white' }}>
              <div className="empty-state-icon">
                <span className="material-symbols-outlined">school</span>
              </div>
              <p>No courses taught yet.</p>
            </div>
          )}
        </div>
      </section>

      <div className="dashboard-section dashboard-featured-section-v2">
        <h2 className="dashboard-section-title-v2" style={{ marginBottom: '1rem' }}>Mentor Resources</h2>
        <div
          className="featured-sessions-carousel featured-sessions-grid draggable-carousel"
          ref={resourcesDrag.ref}
          {...resourcesDrag.events}
          style={{ background: 'transparent' }}
        >
          <div className="featured-session-card" style={{ background: 'white' }}>
            <h3 className="featured-session-title">Teaching Guide</h3>
            <p className="featured-session-description">Best practices for hosting engaging live sessions and providing effective feedback.</p>
            <div className="featured-session-footer">
              <span className="featured-session-duration">PDF • 2MB</span>
            </div>
          </div>
          <div className="featured-session-card" style={{ background: 'white' }}>
            <h3 className="featured-session-title">Platform Updates</h3>
            <p className="featured-session-description">New features for mentors to track student progress and manage attendance.</p>
            <div className="featured-session-footer">
              <span className="featured-session-duration">Article • 5m read</span>
            </div>
          </div>
          <div className="featured-session-card" style={{ background: 'white', cursor: 'pointer' }} onClick={() => setShowStudyMaterialsModal(true)}>
            <h3 className="featured-session-title">Study Materials</h3>
            <p className="featured-session-description">Access course-specific resources and uploaded materials.</p>
            <div className="featured-session-footer">
              <span className="featured-session-duration">Materials • Repository</span>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Sessions Modal */}
      {showUpcomingSessionsModal && (
        <div className="modal-overlay" onClick={() => setShowUpcomingSessionsModal(false)}>
          <div className="modal-content-centered" style={{ maxWidth: '650px', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            <div className="progress-modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 className="modal-title" style={{ margin: 0 }}>Upcoming Sessions</h2>
              <button className="progress-modal-close" onClick={() => setShowUpcomingSessionsModal(false)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '50%' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            {/* Progress Graph Section */}
            <div className="modal-stats-summary">
              <div className="mini-stat-circle">
                <span className="material-symbols-outlined" style={{ fontSize: '24px', color: '#2a7eff' }}>calendar_today</span>
              </div>
              <div className="modal-summary-text">
                <h4>{allCombinedSessions.length} sessions upcoming</h4>
                <p>Scheduled for the next few days</p>
              </div>
            </div>

            <div className="sessions-list-elegant">
              {allCombinedSessions.length > 0 ? (
                allCombinedSessions.map((session) => (
                  <div 
                    key={session.id} 
                    className="session-card-elegant" 
                    style={{ transition: 'transform 0.2s, box-shadow 0.2s' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)';
                    }}
                  >
                    <div className="session-main-content">
                      <div className="session-time-box">
                        <span className="time-main">
                          {session.scheduled_date
                            ? new Date(session.scheduled_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            : 'TBA'}
                        </span>
                        <span className="time-sub">
                          {session.scheduled_date
                            ? new Date(session.scheduled_date).toLocaleDateString([], { month: 'short', day: 'numeric' })
                            : ''}
                        </span>
                      </div>

                      <div className="session-info-elegant">
                        <h4 style={{ margin: 0 }}>{session.title}</h4>
                        <div className="session-meta-elegant">
                          <span style={{ fontWeight: '600', color: '#2a7eff' }}>{session.student_details?.name || 'Batch'}</span>
                          <span style={{ margin: '0 8px', opacity: 0.3 }}>•</span>
                          <span>{session.courses?.title || session.courseTitle}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          localStorage.setItem('open_reschedule_session_id', session.id);
                          if (onNavigate) onNavigate('Calendar');
                          setShowUpcomingSessionsModal(false);
                        }}
                        style={{ flex: 1, padding: '10px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '100px', color: '#475569', fontWeight: '600', cursor: 'pointer', fontSize: '14px', transition: 'all 0.2s' }}
                      >
                        Reschedule
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJoin(session.meeting_link || session.joinLink || session.join_link, session.scheduled_date);
                        }}
                        style={{ flex: 1, padding: '10px 16px', background: '#2a7eff', border: 'none', borderRadius: '100px', color: '#fff', fontWeight: '600', cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 12px rgba(42, 126, 255, 0.25)', transition: 'all 0.2s' }}
                      >
                        Join
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '48px', marginBottom: '12px', opacity: 0.5 }}>event_busy</span>
                  <p>No upcoming sessions found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student Approval Modal */}
      {showApprovalModal && approvalCourse && (
        <div className="modal-overlay" onClick={() => setShowApprovalModal(false)}>
          <div className="modal-content-centered" onClick={(e) => e.stopPropagation()}>
            <div className="progress-modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 className="progress-modal-title" style={{ fontSize: '1.25rem', fontWeight: 600 }}>Enrollment Request</h2>
              <button className="progress-modal-close" onClick={() => setShowApprovalModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            {isApprovedSuccessfully ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ width: '64px', height: '64px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: '0 0 8px' }}>Approved!</h3>
                <p style={{ color: '#64748b', fontSize: '1rem', lineHeight: '1.5', margin: '0 0 24px' }}>
                  Student has been enrolled in <br /><strong style={{ color: '#0f172a' }}>{classroomName || approvalCourse.title}</strong>
                </p>
                <button
                  onClick={() => window.location.reload()}
                  style={{
                    width: '100%',
                    background: '#0f172a',
                    color: 'white',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '10px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Return to Dashboard
                </button>
              </div>
            ) : (
              <>
                <div
                  className="mentor-card-elegant"
                  onClick={() => {
                    setViewingStudent({
                      id: approvalCourse.student_id,
                      name: approvalCourse.student_name,
                      image: approvalCourse.student_image
                    })
                    setShowStudentProfile(true)
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    background: '#f8fafc',
                    padding: '16px',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    marginBottom: '24px',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f1f5f9'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#f8fafc'}
                >
                  <img
                    src={approvalCourse.student_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(approvalCourse.student_name || 'Student')}&background=0ea5e9&color=fff`}
                    alt={approvalCourse.student_name || 'Student'}
                    style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>{approvalCourse.student_name || 'Student'}</h4>
                    <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                      Requesting access to: <strong style={{ color: '#0f172a' }}>{approvalCourse.title}</strong>
                    </p>
                  </div>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#475569', marginBottom: '8px' }}>Assign Classroom Name</label>
                  <input
                    type="text"
                    value={classroomName}
                    onChange={(e) => setClassroomName(e.target.value)}
                    placeholder="e.g. React Mastery - Batch A"
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.95rem',
                      outline: 'none',
                      boxSizing: 'border-box',
                      background: '#f8fafc'
                    }}
                  />
                  <p style={{ margin: '6px 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>This will help you and the student identify this classroom.</p>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={async () => {
                      if (!classroomName.trim()) {
                        showModal('Missing Information', 'Please provide a classroom name before approving.', 'error')
                        return
                      }
                      try {
                        const { error } = await supabase
                          .from('classes_enrolled')
                          .update({
                            status: 'active',
                            classroom_name: classroomName
                          })
                          .eq('id', Number(approvalCourse.id))

                        if (error) throw error
                        setIsApprovedSuccessfully(true)
                      } catch (err) {
                        console.error('Error approving:', err)
                        showModal('Error', 'Failed to approve request: ' + (err.message || 'Unknown error'), 'error')
                      }
                    }}
                    disabled={!classroomName.trim()}
                    style={{
                      flex: 1,
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      padding: '12px',
                      borderRadius: '10px',
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      cursor: classroomName.trim() ? 'pointer' : 'not-allowed',
                      transition: 'background 0.2s',
                      opacity: classroomName.trim() ? 1 : 0.6
                    }}
                  >
                    Approve
                  </button>
                  <button
                    onClick={async () => {
                      if (!confirm('Are you sure you want to reject this request?')) return;
                      try {
                        const { error } = await supabase
                          .from('classes_enrolled')
                          .update({ status: 'rejected' })
                          .eq('id', Number(approvalCourse.id))

                        if (error) throw error
                        showModal('Success', 'Request rejected.', 'success')
                        setShowApprovalModal(false)
                        setApprovalCourse(null)
                        window.location.reload()
                      } catch (err) {
                        console.error('Error rejecting:', err)
                        showModal('Error', 'Failed to reject request: ' + (err.message || 'Unknown error'), 'error')
                      }
                    }}
                    style={{
                      flex: 1,
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      padding: '12px',
                      borderRadius: '10px',
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                  >
                    Reject
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Student Profile Detail Modal */}
      {showStudentProfile && viewingStudent && (
        <div className="modal-overlay" onClick={() => setShowStudentProfile(false)}>
          <div className="modal-content-centered" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <div className="progress-modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 className="modal-title" style={{ margin: 0 }}>Student Profile</h2>
              <button className="progress-modal-close" onClick={() => setShowStudentProfile(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            {loadingProfile ? (
              <div style={{ background: 'white', padding: '40px', borderRadius: '16px', textAlign: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '3px solid #f3f3f3', borderTop: '3px solid #2a7eff', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                <p style={{ color: '#64748b' }}>Loading student profile...</p>
              </div>
            ) : (
              <StudentProfileTemplate
                profileData={{ ...viewingStudent, ...studentProfileData }}
                onClose={() => setShowStudentProfile(false)}
              />
            )}
          </div>
        </div>
      )}

      {/* Redesigned Class Progress Graph Modal */}
      {showProgressGraphModal && (
        <div className="modal-overlay" onClick={() => setShowProgressGraphModal(false)}>
          <div className="modal-content-centered"
            style={{
              maxWidth: '1000px',
              width: '95%',
              padding: '40px',
              background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(25px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
              borderRadius: '32px'
            }}
            onClick={(e) => e.stopPropagation()}>

            <div className="progress-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: 0 }}>Classroom Analytics</h2>
                <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>Real-time student progress tracking across all active programs</p>
              </div>
              <button onClick={() => setShowProgressGraphModal(false)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', transition: 'all 0.2s' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: '32px', alignItems: 'start' }}>
              {/* Left Column: Visual Graph & Main Stat */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ background: '#ffffff', padding: '32px', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', margin: 0 }}>Progress Overview</h3>
                      <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Cumulative learning trajectory</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '32px', fontWeight: '800', color: '#2a7eff', display: 'block', lineHeight: '1' }}>{avgProgress}%</span>
                      <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Avg. Completion</span>
                    </div>
                  </div>

                  <div className="svg-graph-container" style={{ margin: '0', background: 'transparent', height: '180px' }}>
                    <svg className="graph-svg" viewBox="0 0 400 120" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="graphGradientMentorNew" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2a7eff" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="#2a7eff" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path
                        d={`M 0 120 L 0 100 C 100 100, 100 ${110 - (avgProgress * 0.8)}, 200 ${110 - (avgProgress * 0.8)} C 300 ${110 - (avgProgress * 0.8)}, 300 ${100 - (avgProgress * 0.9)}, 400 ${100 - (avgProgress * 0.9)} L 400 120 Z`}
                        fill="url(#graphGradientMentorNew)"
                      />
                      <path
                        d={`M 0 100 C 100 100, 100 ${110 - (avgProgress * 0.8)}, 200 ${110 - (avgProgress * 0.8)} C 300 ${110 - (avgProgress * 0.8)}, 300 ${100 - (avgProgress * 0.9)}, 400 ${100 - (avgProgress * 0.9)}`}
                        fill="none"
                        stroke="#2a7eff"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                      <circle cx="200" cy={110 - (avgProgress * 0.8)} r="6" fill="#ffffff" stroke="#2a7eff" strokeWidth="3" />
                      <circle cx="400" cy={100 - (avgProgress * 0.9)} r="6" fill="#ffffff" stroke="#2a7eff" strokeWidth="3" />
                    </svg>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.6)', padding: '20px', borderRadius: '20px', border: '1px solid #ffffff' }}>
                    <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Active Classes</span>
                    <h4 style={{ margin: '8px 0 0', fontSize: '24px', fontWeight: '800', color: '#1e293b' }}>{activeClassrooms.filter(c => c.status === 'active').length}</h4>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.6)', padding: '20px', borderRadius: '20px', border: '1px solid #ffffff' }}>
                    <span style={{ fontSize: '11px', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Total Students</span>
                    <h4 style={{ margin: '8px 0 0', fontSize: '24px', fontWeight: '800', color: '#1e293b' }}>{totalStudents}</h4>
                  </div>
                </div>
              </div>

              {/* Right Column: Detailed Breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%', maxHeight: '420px', overflowY: 'auto', paddingRight: '8px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#2a7eff' }}>bar_chart</span>
                  Course Breakdown
                </h3>

                {activeClassrooms.filter(c => c.status === 'active').length > 0 ? (
                  activeClassrooms.filter(c => c.status === 'active').map((course, idx) => (
                    <div key={course.id || idx} style={{ background: '#ffffff', padding: '20px', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>{course.title}</span>
                        <span style={{ fontSize: '14px', fontWeight: '800', color: '#2a7eff' }}>{course.progress || 0}%</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: '#f1f5f9', borderRadius: '100px', overflow: 'hidden' }}>
                        <div style={{ width: `${course.progress || 0}%`, height: '100%', background: 'linear-gradient(90deg, #2a7eff, #6366f1)', borderRadius: '100px', transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' }}></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', background: 'rgba(255,255,255,0.4)', borderRadius: '24px', border: '1px dashed #cbd5e1' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '32px', marginBottom: '8px' }}>analytics</span>
                    <p style={{ fontSize: '14px', margin: 0 }}>No active classes to track</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Course Details Modal Redesign */}
      {showCourseDetailsModal && (
        <div className="modal-overlay" onClick={() => setShowCourseDetailsModal(false)}>
          <div className="study-materials-modal-v2" onClick={(e) => e.stopPropagation()}>
            <header className="live-classroom-header-v2" style={{
              background: 'linear-gradient(to right, #faf5ff, #f3e8ff)',
              padding: '1.5rem 32px',
              borderBottom: '1px solid rgba(255,255,255,0.5)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h2 className="live-header-title-v2" style={{ margin: 0, fontSize: '22px' }}>Course Details</h2>
                <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#64748b' }}>
                  {selectedDetailsCourse ? `Sessions for ${selectedDetailsCourse.title}` : 'Overview of all courses on the platform'}
                </p>
              </div>
              <button
                className="progress-modal-close"
                onClick={() => setShowCourseDetailsModal(false)}
                style={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748b',
                  transition: 'all 0.2s'
                }}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            {!selectedDetailsCourse && (
              <div className="premium-tabs-v2">
                <button
                  onClick={() => { setCourseDetailsTab('provided'); setSelectedDetailsCourse(null); }}
                  className={`premium-tab-btn-v2 ${courseDetailsTab === 'provided' ? 'active' : ''}`}
                >
                  Courses Provided
                </button>
                <button
                  onClick={() => { setCourseDetailsTab('all'); setSelectedDetailsCourse(null); }}
                  className={`premium-tab-btn-v2 ${courseDetailsTab === 'all' ? 'active' : ''}`}
                >
                  All Platform Courses
                </button>
              </div>
            )}

            <div className="modal-scrollable-content" style={{ maxHeight: 'calc(90vh - 160px)', overflowY: 'auto' }}>
              <div className="course-details-content-v2">
                {courseDetailsTab === 'provided' ? (
                  <div style={{ animation: 'fadeIn 0.3s ease' }}>
                    {selectedDetailsCourse ? (
                      <div className="detailed-list-v2">
                        <button
                          className="materials-back-btn-v2"
                          onClick={() => setSelectedDetailsCourse(null)}
                          style={{ margin: '0 0 20px 0' }}
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_back</span>
                          Back to Course List
                        </button>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {scheduledSessions?.filter(s => s.course_id === selectedDetailsCourse.id || s.courses?.id === selectedDetailsCourse.id).length > 0 ? (
                            scheduledSessions
                              .filter(s => s.course_id === selectedDetailsCourse.id || s.courses?.id === selectedDetailsCourse.id)
                              .map(session => (
                                <div key={session.id} className="material-item-v2">
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <div className="material-type-icon-v2" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                                      <span className="material-symbols-outlined">event</span>
                                    </div>
                                    <div className="material-info-v2">
                                      <h4>{session.title}</h4>
                                      <p>{session.scheduled_date ? new Date(session.scheduled_date).toLocaleString('en-US', {
                                        weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                      }) : 'Schedule TBA'}</p>
                                    </div>
                                  </div>
                                  <button className="live-back-btn-v2" style={{ padding: '8px', borderRadius: '10px' }}>
                                    <span className="material-symbols-outlined">chevron_right</span>
                                  </button>
                                </div>
                              ))
                          ) : (
                            <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '16px', color: '#64748b' }}>
                              <span className="material-symbols-outlined" style={{ fontSize: '40px', opacity: 0.3 }}>event_busy</span>
                              <p style={{ marginTop: '12px' }}>No sessions found for this course.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="detailed-list-v2">
                        {offeredCoursesTemplates.map(course => (
                          <div
                            key={course.id}
                            className="material-item-v2"
                            onClick={() => setSelectedDetailsCourse(course)}
                            style={{ cursor: 'pointer' }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                              <div className="material-type-icon-v2" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                                <span className="material-symbols-outlined">menu_book</span>
                              </div>
                              <div className="material-info-v2">
                                <h4>{course.title}</h4>
                                <p>{course.students_count || 0} Students Enrolled</p>
                              </div>
                            </div>
                            <span className="material-symbols-outlined" style={{ color: '#94a3b8' }}>chevron_right</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ animation: 'fadeIn 0.3s ease' }}>
                    {loadingAllCourses ? (
                      <div style={{ textAlign: 'center', padding: '60px' }}>
                        <div style={{ width: '40px', height: '40px', border: '3px solid #f3f3f3', borderTop: '3px solid #7c3aed', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
                        <p style={{ color: '#64748b' }}>Discovering courses...</p>
                      </div>
                    ) : (
                      <div className="detailed-list-v2">
                        {allCourses.map(course => (
                          <div
                            key={course.id}
                            className="material-item-v2"
                            style={{ alignItems: 'flex-start' }}
                          >
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                              <div className="material-type-icon-v2" style={{ background: '#f5f3ff', color: '#7c3aed', marginTop: '4px' }}>
                                <span className="material-symbols-outlined">school</span>
                              </div>
                              <div className="material-info-v2">
                                <h4>{course.title}</h4>
                                <p style={{ marginTop: '4px', lineHeight: '1.5', fontSize: '13px' }}>
                                  {course.description ? (course.description.length > 120 ? `${course.description.substring(0, 120)}...` : course.description) : 'No description available.'}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Study Materials Modal Redesign */}
      {showStudyMaterialsModal && (
        <div className="modal-overlay" onClick={() => setShowStudyMaterialsModal(false)}>
          <div className="study-materials-modal-v2" onClick={(e) => e.stopPropagation()}>
            <header className="live-classroom-header-v2" style={{
              background: 'linear-gradient(to right, #eff6ff, #dbeafe)',
              padding: '1.5rem 32px',
              borderBottom: '1px solid rgba(255,255,255,0.5)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h2 className="live-header-title-v2" style={{ margin: 0, fontSize: '22px' }}>Study Materials</h2>
                <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#64748b' }}>
                  {selectedStudyMaterialCourse ? `Materials for ${selectedStudyMaterialCourse.title}` : 'Select a course to view resources'}
                </p>
              </div>
              <button
                className="progress-modal-close"
                onClick={() => setShowStudyMaterialsModal(false)}
                style={{
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#64748b',
                  transition: 'all 0.2s'
                }}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            <div className="modal-scrollable-content" style={{ maxHeight: 'calc(90vh - 100px)', overflowY: 'auto' }}>
              {selectedStudyMaterialCourse ? (
                <div style={{ animation: 'fadeIn 0.3s ease' }}>
                  <button
                    className="materials-back-btn-v2"
                    onClick={() => setSelectedStudyMaterialCourse(null)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>arrow_back</span>
                    Back to Course Selection
                  </button>

                  <div className="materials-list-v2">
                    <div className="material-item-v2">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div className="material-type-icon-v2 type-pdf-v2">
                          <span className="material-symbols-outlined">picture_as_pdf</span>
                        </div>
                        <div className="material-info-v2">
                          <h4>Course Syllabus & Curriculum</h4>
                          <p>PDF Document • 1.2 MB</p>
                        </div>
                      </div>
                      <button className="live-back-btn-v2" style={{ padding: '8px', borderRadius: '10px' }}>
                        <span className="material-symbols-outlined">download</span>
                      </button>
                    </div>

                    <div className="material-item-v2">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div className="material-type-icon-v2 type-doc-v2">
                          <span className="material-symbols-outlined">description</span>
                        </div>
                        <div className="material-info-v2">
                          <h4>Lecture Notes - Module 1</h4>
                          <p>Word Doc • 850 KB</p>
                        </div>
                      </div>
                      <button className="live-back-btn-v2" style={{ padding: '8px', borderRadius: '10px' }}>
                        <span className="material-symbols-outlined">visibility</span>
                      </button>
                    </div>

                    <div className="material-item-v2">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div className="material-type-icon-v2 type-link-v2">
                          <span className="material-symbols-outlined">link</span>
                        </div>
                        <div className="material-info-v2">
                          <h4>Project Repository (GitHub)</h4>
                          <p>External Resource • github.com</p>
                        </div>
                      </div>
                      <button className="live-back-btn-v2" style={{ padding: '8px', borderRadius: '10px' }}>
                        <span className="material-symbols-outlined">open_in_new</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="materials-grid-v2">
                  {offeredCoursesTemplates.map(course => (
                    <div
                      key={course.id}
                      className="material-course-card-v2"
                      onClick={() => setSelectedStudyMaterialCourse(course)}
                    >
                      <div className="course-icon-v2">
                        <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>folder_open</span>
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 className="course-card-title-v2">{course.title}</h3>
                        <p style={{ fontSize: '13px', color: '#64748b', marginTop: '6px' }}>
                          {course.materials_count || '0'} materials available
                        </p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <span className="material-symbols-outlined" style={{ color: '#2a7eff' }}>arrow_forward</span>
                      </div>
                    </div>
                  ))}
                  {offeredCoursesTemplates.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.2 }}>auto_stories</span>
                      <p style={{ marginTop: '16px', fontSize: '16px' }}>No courses found to display materials.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <MessageModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />

      <JoinAlertModal
        isOpen={joinAlert.isOpen}
        title={joinAlert.title}
        message={joinAlert.message}
        type={joinAlert.type}
        scheduledDate={joinAlert.scheduledDate}
        onClose={() => setJoinAlert({ ...joinAlert, isOpen: false })}
      />
    </div>
  )
}

export default MentorHome
