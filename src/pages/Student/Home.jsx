import { useState, useRef, useEffect } from 'react'
import StudentLiveClassroom from './StudentLiveClassroom.jsx'
import CourseDetail from './CourseDetail.jsx'
import MyCourses from './MyCourses.jsx'
import {
  staticEnrolledCourses,
  homeProgressData,
  homeUpcomingSessions
} from '../../data/staticData.js'

import { SearchIcon, CalendarIcon } from '../../components/Icons.jsx'
import adds1 from '../../assets/images/adds1.png'
import adds2 from '../../assets/images/adds2.png'
import adds3 from '../../assets/images/adds3.png'
import bannerImage from '../../assets/images/banner.png'
import Lottie from 'lottie-react'
import educationJson from '../../assets/lottie/banner.json'
import landingIllustration from '../../assets/images/landingpage-illlustration.svg'
import supabase from '../../supabaseClient'
import { useDashboardData } from '../../contexts/DashboardDataContext.jsx'
import { useNavigate } from 'react-router-dom' // Added this import for useNavigate
import Loading from '../../components/Loading'
import JoinAlertModal from '../../components/JoinAlertModal'

function Home({ onNavigate, onMentorClick, setIsCourseDetailActive, setSearchQuery }) {
  const [activeTab, setActiveTab] = useState('My Classes')
  const { userProfile, studentProfile, enrolledCourses: liveEnrolledCourses, scheduledSessions, loading } = useDashboardData()
  const navigate = useNavigate()

  // Search state
  const [searchTerm, setSearchTerm] = useState('')

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      if (setSearchQuery) {
        setSearchQuery(searchTerm.trim())
      }
      if (onNavigate) {
        onNavigate('Explore')
      }
    }
  }

  const handleSearchClick = () => {
    if (setSearchQuery) {
      setSearchQuery(searchTerm.trim())
    }
    if (onNavigate) {
      onNavigate('Explore')
    }
  }

  // Classroom/My Classes state
  const [activeCourseIndex, setActiveCourseIndex] = useState(0)
  const [activeCourse, setActiveCourse] = useState(null)
  const [courseDetails, setCourseDetails] = useState(null)
  const [joinAlert, setJoinAlert] = useState({ isOpen: false, title: '', message: '', type: 'warning' })
  const [showCourseDetail, setShowCourseDetail] = useState(false)
  const [showMyCourses, setShowMyCourses] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const carouselRef = useRef(null)

  useEffect(() => {
    if (setIsCourseDetailActive) {
      setIsCourseDetailActive(showCourseDetail)
    }
  }, [showCourseDetail, setIsCourseDetailActive])
  // Map live enrolled courses via context data
  const liveCourses = liveEnrolledCourses.map((enrollment, idx) => {
    return {
      ...enrollment,
      id: enrollment.id || idx,
      classes: enrollment.sessions || [], // Alias sessions to classes for components expecting both
      assignmentsCount: enrollment.assignments?.length || 0
    }
  })

  const enrolledCourses = liveCourses

  // Get scheduled sessions from context and filter out completed ones
  const allScheduled = scheduledSessions || []
  const liveUpcomingSessions = allScheduled
    .filter(s => !s.is_complete && !s.completed)
    .filter(session => {
      const matchedCourse = enrolledCourses.find((course) => {
        return String(course.course_id) === String(session.course_id) || String(course.id) === String(session.course_id)
      })
      return !matchedCourse || (matchedCourse.status !== 'rejected' && matchedCourse.status !== 'pending')
    })
    .sort((a, b) => new Date(a.scheduled_date) - new Date(b.scheduled_date))
    .slice(0, 10)

  // Upcoming sessions data
  const upcomingSessions = liveUpcomingSessions.length > 0 ? liveUpcomingSessions : []

  // MERGED DATA for Stacked Cards:
  const allCombinedSessions = [
    { id: 't1', title: 'Design discussion', time: '10:30', period: 'AM', mentor: 'Sarah Chen', isToday: true, course: 'UI/UX Design' },
    { id: 't2', title: 'Send demo to PM', time: '06:00', period: 'PM', mentor: 'Mike Ross', isToday: true, course: 'Project Mgmt' },
    ...upcomingSessions.map(s => ({ ...s, isToday: false }))
  ]

  // Progress data - create data for 3 lines: All, Classroom 1, Classroom 2
  const allProgressData = homeProgressData.map(d => ({ week: d.week, value: d.completion }))

  // Generate progress data for Classroom 1 (React Advanced Patterns - currently at 65%)
  const classroom1ProgressData = [
    { week: 'W1', value: 15 },
    { week: 'W2', value: 25 },
    { week: 'W3', value: 35 },
    { week: 'W4', value: 45 },
    { week: 'W5', value: 52 },
    { week: 'W6', value: 58 },
    { week: 'W7', value: 62 },
    { week: 'W8', value: 65 },
  ]

  // Generate progress data for Classroom 2 (UI/UX Design Principles - currently at 40%)
  const classroom2ProgressData = [
    { week: 'W1', value: 8 },
    { week: 'W2', value: 15 },
    { week: 'W3', value: 22 },
    { week: 'W4', value: 28 },
    { week: 'W5', value: 32 },
    { week: 'W6', value: 35 },
    { week: 'W7', value: 38 },
    { week: 'W8', value: 40 },
  ]

  const progressLines = [
    { name: 'All', data: allProgressData, color: '#64748b', gradientId: 'progressGradient' },
    { name: 'Classroom 1', data: classroom1ProgressData, color: '#0ca5e9', gradientId: 'progressGradient1' },
    { name: 'Classroom 2', data: classroom2ProgressData, color: '#bae6fd', gradientId: 'progressGradient2' },
  ]

  const maxValue = 100
  const chartHeight = 180
  const chartWidth = 600
  const padding = { top: 15, right: 20, bottom: 35, left: 40 }
  const graphWidth = chartWidth - padding.left - padding.right
  const graphHeight = chartHeight - padding.top - padding.bottom

  // Upcoming Sessions state
  const [currentSessionIndex, setCurrentSessionIndex] = useState(0)
  const [isDraggingSessions, setIsDraggingSessions] = useState(false)
  const [startYSessions, setStartYSessions] = useState(0)
  const [currentYSessions, setCurrentYSessions] = useState(0)
  const sessionsContainerRef = useRef(null)

  // Featured Sessions Carousel state
  const [currentFeaturedIndex, setCurrentFeaturedIndex] = useState(0)
  const featuredSessionsRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      if (featuredSessionsRef.current) {
        const scrollLeft = featuredSessionsRef.current.scrollLeft
        const width = featuredSessionsRef.current.offsetWidth
        const index = Math.round(scrollLeft / (width * 0.8)) // approx 80% width per card
        setCurrentFeaturedIndex(Math.min(index, 2)) // clamp to 0-2
      }
    }

    const ref = featuredSessionsRef.current
    if (ref) {
      ref.addEventListener('scroll', handleScroll)
    }
    return () => {
      if (ref) {
        ref.removeEventListener('scroll', handleScroll)
      }
    }
  }, [])

  // Ad Banner state
  const ads = [
    { id: 1, image: adds1, title: 'Internify Ad 1' },
    { id: 2, image: adds2, title: 'Internify Ad 2' },
    { id: 3, image: adds3, title: 'Internify Ad 3' },
  ]
  const displayAds = [ads[ads.length - 1], ...ads, ads[0]]
  const [currentAdIndex, setCurrentAdIndex] = useState(1)
  const [isAdTransitioning, setIsAdTransitioning] = useState(true)
  const adCarouselTimerRef = useRef(null)




  // Calendar state
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showAddListForm, setShowAddListForm] = useState(false)
  const [clickedDate, setClickedDate] = useState(null)
  const [showEventDetails, setShowEventDetails] = useState(false)
  const [dateEvents, setDateEvents] = useState([])
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const currentMonth = selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  // Progress graph state - track active line(s)
  const [activeProgressLine, setActiveProgressLine] = useState('All') // 'All' shows all lines, otherwise shows only that line

  // Progress Overview Modal state
  const [showProgressModal, setShowProgressModal] = useState(false)
  const [selectedProgressCard, setSelectedProgressCard] = useState(null) // 'learning-hours', 'assessment-status', 'registered-courses'

  // Home Drawer state (Starts collapsed, then expands)
  const [isHomeDrawerExpanded, setIsHomeDrawerExpanded] = useState(false)

  // Ad Banner auto-play removed for stability
  const [dragY, setDragY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [startY, setStartY] = useState(0)

  // New Modal states
  const [showUpcomingSessionsModal, setShowUpcomingSessionsModal] = useState(false)
  const [showProgressGraphModal, setShowProgressGraphModal] = useState(false)
  const [showComingSoonModal, setShowComingSoonModal] = useState(false)
  const [showRejectedModal, setShowRejectedModal] = useState(false)
  const [rejectedCourseName, setRejectedCourseName] = useState('')
  const [comingSoonData, setComingSoonData] = useState({ title: '', description: '' })

  // Drawer state
  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false)
  const [drawerTouchStart, setDrawerTouchStart] = useState(null)

  const handleDrawerTouchStart = (e) => {
    setDrawerTouchStart(e.touches[0].clientY)
  }

  const handleDrawerTouchEnd = (e) => {
    if (!drawerTouchStart) return
    const touchEnd = e.changedTouches[0].clientY
    const diff = drawerTouchStart - touchEnd

    // Dragged up -> Expand
    if (diff > 50) {
      setIsDrawerExpanded(true)
    }
    // Dragged down -> Collapse
    else if (diff < -50) {
      setIsDrawerExpanded(false)
    }
    setDrawerTouchStart(null)
  }

  const toggleDrawer = () => {
    setIsDrawerExpanded(!isDrawerExpanded)
  }
  const EXPAND_DISTANCE = 80 // Reduced to ensure handle stays reachable

  const handleDrawerDragStart = (e) => {
    setIsDragging(true)
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    setStartY(clientY)
  }

  const handleDrawerDragMove = (e) => {
    if (!isDragging) return
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    const deltaY = clientY - startY

    // Calculate new drag position with bounds
    // If collapsed: can only drag up (negative deltaY)
    // If expanded: can only drag down (positive deltaY)
    if (!isHomeDrawerExpanded) {
      // Collapsed state: deltaY should be <= 0, but no more than -EXPAND_DISTANCE
      setDragY(Math.max(-EXPAND_DISTANCE, Math.min(0, deltaY)))
    } else {
      // Expanded state: deltaY should be >= 0, but no more than EXPAND_DISTANCE
      setDragY(Math.min(EXPAND_DISTANCE, Math.max(0, deltaY)))
    }
  }

  const handleDrawerDragEnd = () => {
    if (!isDragging) return
    setIsDragging(false)

    const threshold = EXPAND_DISTANCE / 3

    if (!isHomeDrawerExpanded) {
      // If we dragged up enough, expand
      if (dragY < -threshold) {
        setIsHomeDrawerExpanded(true)
      }
    } else {
      // If we dragged down enough, collapse
      if (dragY > threshold) {
        setIsHomeDrawerExpanded(false)
      }
    }
    setDragY(0)
  }

  const toggleHomeDrawer = () => setIsHomeDrawerExpanded(!isHomeDrawerExpanded)


  // Calculate session completion progress
  const completedCount = allScheduled.filter(s => s.completed).length
  const totalCount = allScheduled.length
  const sessionProgress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  // Calculate metrics for overview cards
  const activeCourses = enrolledCourses.filter(c => c.status === 'active')
  const overallLearningProgress = activeCourses.length > 0
    ? Math.round(activeCourses.reduce((acc, c) => acc + (c.progress || 0), 0) / activeCourses.length)
    : 0
  const learningHours = enrolledCourses.reduce((total, course) => {
    const hours = (course.classes || []).filter(c => c.completed).reduce((sum, cls) => {
      const match = cls.duration && typeof cls.duration === 'string' ? cls.duration.match(/(\d+)/) : null
      const minutes = match ? parseInt(match[1]) : 0
      return sum + (minutes / 60)
    }, 0)
    return total + hours
  }, 0)
  const totalLearningHours = 20
  const learningHoursProgress = Math.round((learningHours / totalLearningHours) * 100)

  const totalAssessments = enrolledCourses.reduce((total, course) => total + (course.assignmentsCount || 0), 0)
  const completedAssessments = enrolledCourses.reduce((total, course) => {
    const completed = (course.assignments || []).filter(a => a.status === 'Completed' || a.status === 'In Progress').length
    return total + completed
  }, 0)
  const assessmentProgress = totalAssessments > 0 ? Math.round((completedAssessments / totalAssessments) * 100) : 0

  // Ad Banner handlers
  const handleNextAd = () => {
    setIsAdTransitioning(true)
    setCurrentAdIndex((prev) => prev + 1)
  }

  const handlePrevAd = () => {
    setIsAdTransitioning(true)
    setCurrentAdIndex((prev) => prev - 1)
  }

  const handleAdTransitionEnd = () => {
    if (currentAdIndex >= displayAds.length - 1) {
      setIsAdTransitioning(false)
      setCurrentAdIndex(1)
    } else if (currentAdIndex <= 0) {
      setIsAdTransitioning(false)
      setCurrentAdIndex(displayAds.length - 2)
    }
  }

  // Ad Banner handlers (auto-play removed for stability)


  // Upcoming Sessions handlers
  const handleSessionsTouchStart = (e) => {
    setIsDraggingSessions(true)
    setStartYSessions(e.touches[0].clientY)
    setCurrentYSessions(e.touches[0].clientY)
  }

  const handleSessionsTouchMove = (e) => {
    if (!isDraggingSessions) return
    setCurrentYSessions(e.touches[0].clientY)
  }

  const handleSessionsTouchEnd = () => {
    if (!isDraggingSessions) return
    const diff = startYSessions - currentYSessions
    const threshold = 50
    if (Math.abs(diff) > threshold) {
      if (diff > 0 && currentSessionIndex < upcomingSessions.length - 1) {
        setCurrentSessionIndex(prev => prev + 1)
      } else if (diff < 0 && currentSessionIndex > 0) {
        setCurrentSessionIndex(prev => prev - 1)
      }
    }
    setIsDraggingSessions(false)
    setStartYSessions(0)
    setCurrentYSessions(0)
  }

  // Classroom carousel handlers - simple slider
  const handleCarouselScroll = (e) => {
    const container = e.target
    const scrollLeft = container.scrollLeft
    const containerWidth = container.offsetWidth
    const cardWidth = containerWidth / 3.2 // Approximate card width (33.33% minus gap)
    const gap = 16
    const newIndex = Math.round(scrollLeft / (cardWidth + gap))
    const clampedIndex = Math.max(0, Math.min(newIndex, enrolledCourses.length - 1))
    if (clampedIndex !== activeCourseIndex) {
      setActiveCourseIndex(clampedIndex)
    }
  }

  const scrollToCard = (index) => {
    if (carouselRef.current) {
      const container = carouselRef.current
      const containerWidth = container.offsetWidth
      const cardWidth = containerWidth / 3.2
      const gap = 16
      const scrollPosition = index * (cardWidth + gap)
      container.scrollTo({ left: scrollPosition, behavior: 'smooth' })
    }
  }



  const renderStars = (rating) => {
    const full = Math.floor(rating)
    const half = rating - full >= 0.5
    return Array(5).fill('☆').map((star, i) => {
      if (i < full) return '★'
      if (i === full && half) return '½'
      return '☆'
    }).join('')
  }

  // Quick action handlers
  const handleBookSession = () => {
    if (onNavigate) {
      onNavigate('Calendar')
    }
  }

  const handleContinueLearning = () => {
    if (enrolledCourses.length > 0) {
      const courseToContinue = enrolledCourses[activeCourseIndex] || enrolledCourses[0]
      if (courseToContinue && courseToContinue.status !== 'rejected' && courseToContinue.status !== 'pending') {
        setActiveCourse(courseToContinue)
      } else {
        // Find the first active course
        const firstActive = enrolledCourses.find(c => c.status !== 'rejected' && c.status !== 'pending')
        if (firstActive) setActiveCourse(firstActive)
      }
    }
  }

  const handleGiveFeedback = () => {
    if (onNavigate) {
      onNavigate('Notification')
    }
  }

  const handleViewCertifications = () => {
    if (onNavigate) {
      onNavigate('Profile')
    }
  }

  const handleViewStudyMaterials = () => {
    setShowMyCourses(true)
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

  const handleJoinUpcomingSession = (session) => {
    // Try to find a matching enrolled course by title
    const matchedCourse = enrolledCourses.find((course) => {
      const courseTitle = (course?.title || '').toLowerCase()
      const sessionCourse = (session?.course || '').toLowerCase()
      return courseTitle && sessionCourse && (courseTitle.includes(sessionCourse) || sessionCourse.includes(courseTitle))
    })

    if (matchedCourse) {
      if (matchedCourse.status !== 'rejected' && matchedCourse.status !== 'pending') {
        setActiveCourse(matchedCourse)
      } else {
        // Show rejected/pending modal if needed, or do nothing
        if (matchedCourse.status === 'rejected') {
          setRejectedCourseName(matchedCourse.title)
          setShowRejectedModal(true)
        }
      }
    } else if (onNavigate) {
      // Fallback: open full calendar view
      onNavigate('Calendar')
    }
  }

  // Flatten assignments for a compact Tasks view
  const allAssignments = enrolledCourses
    .filter(course => course.status !== 'rejected' && course.status !== 'pending')
    .flatMap((course) =>
    (course.assignments || []).map((assignment) => ({
      ...assignment,
      courseTitle: course.title,
    })),
  )

  const pendingAssignments = allAssignments
    .filter((a) => a.status !== 'Completed')
    .slice(0, 3)

  // Function to get events for a specific date
  const getEventsForDate = (date) => {
    const events = []
    const dateStr = date.toISOString().split('T')[0] // Format: YYYY-MM-DD
    const dayOfMonth = date.getDate()
    const month = date.getMonth()
    const year = date.getFullYear()

    // Check assignments with due dates
    allAssignments.forEach((assignment) => {
      if (assignment.dueDate) {
        const dueDate = new Date(assignment.dueDate)
        if (
          dueDate.getDate() === dayOfMonth &&
          dueDate.getMonth() === month &&
          dueDate.getFullYear() === year
        ) {
          events.push({
            type: 'assignment',
            title: assignment.title,
            course: assignment.courseTitle,
            dueDate: assignment.dueDate,
            status: assignment.status,
            time: '11:59 PM', // Default deadline time
          })
        }
      }
    })

    // Check upcoming sessions (sample dates: 14, 19, 22, 23, 24)
    // In a real app, sessions would have actual dates
    if ([14, 19, 22, 23, 24].includes(dayOfMonth)) {
      if (dayOfMonth === 14) {
        events.push({
          type: 'session',
          title: 'React Advanced Patterns',
          mentor: 'Sarah Chen',
          time: '2:00 PM - 3:00 PM',
          location: 'Classroom 208',
        })
      } else if (dayOfMonth === 19) {
        events.push({
          type: 'session',
          title: 'UI/UX Design Review',
          mentor: 'Michael Torres',
          time: '10:00 AM - 11:00 AM',
          location: 'Classroom 105',
        })
      } else if (dayOfMonth >= 22 && dayOfMonth <= 24) {
        events.push({
          type: 'session',
          title: 'Mobile Application Development',
          mentor: 'Amelie Griffith',
          time: '10:00 AM - 11:30 AM',
          location: 'Classroom 208',
        })
      }
    }

    return events
  }

  // If My Courses screen is shown
  if (showMyCourses) {
    return (
      <MyCourses
        courses={enrolledCourses}
        onBack={() => setShowMyCourses(false)}
        onEnterClassroom={(course) => {
          setActiveCourse(course)
          setShowMyCourses(false)
        }}
        onMentorClick={onMentorClick}
      />
    )
  }

  // If course detail is shown (now handled by Routes, so we skip this block)
  if (false) {
    return (
      <CourseDetail
        course={selectedCourse}
        onBack={() => {
          setShowCourseDetail(false)
          setSelectedCourse(null)
        }}
        onEnterClassroom={(course) => {
          setActiveCourse(course)
          setShowCourseDetail(false)
          setSelectedCourse(null)
        }}
        onMentorClick={onMentorClick}
      />
    )
  }

  // If active course is selected, show LiveClassroom
  if (false) {
    return (
      <StudentLiveClassroom
        course={activeCourse}
        onNavigate={onNavigate}
        onBack={() => {
          setActiveCourse(null)
          if (setIsLiveClassroomActive) setIsLiveClassroomActive(false)
        }}
      />
    )
  }
  // Format current date for the header
  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })

  if (loading) {
    return <Loading fullScreen={true} />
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
            src={studentProfile?.profile_image || `https://ui-avatars.com/api/?name=${encodeURIComponent(studentProfile?.name || 'User')}&background=0D0D0D&color=fff`}
            alt="Profile"
            className="dashboard-profile-img-v2"
          />
          <div className="dashboard-welcome-text-v2">
            <h1>Hi, {studentProfile?.name?.split(' ')[0] || 'Student'}</h1>
            <p className="dashboard-date-v2">{currentDateFormatted}</p>
          </div>
        </div>
      </header>

      <section className="dashboard-search-container-v2">
        <div className="dashboard-search-pill-v2">
          <SearchIcon className="dashboard-search-icon-v2" />
          <input
            type="text"
            className="dashboard-search-input-v2"
            placeholder="Search courses, mentors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleSearch}
          />
          <button 
            className="dashboard-search-btn-v2" 
            onClick={handleSearchClick}
            style={{
              background: '#41568c',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '20px',
              cursor: 'pointer',
              fontWeight: '600',
              marginLeft: '8px'
            }}
          >
            Search
          </button>
        </div>
      </section>


      <section className="dashboard-ad-section-v2">
        <div className="dashboard-ad-card-v2" onClick={() => window.open('https://internify.online/', '_blank')} style={{ cursor: 'pointer' }}>
          <div className="ad-code-banner">
            <div className="ad-content-side">
              <div className="ad-text-group">
                <h2 className="ad-banner-text">Let Internify match you with the right opportunity</h2>
                <p className="ad-banner-subtext">Unlock exclusive internships and job roles tailored to your unique skills and career goals.</p>
                <button className="ad-banner-cta">Explore Now</button>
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
          <h3 className="dashboard-card-title-v2">Upcoming<br />Sessions</h3>
          <span className="material-symbols-outlined dashboard-card-arrow">arrow_outward</span>
        </div>

        <div className="dashboard-glass-card-v2" onClick={() => setShowProgressGraphModal(true)}>
          <div className="dashboard-card-icon-wrapper icon-green-v2">
            <span className="material-symbols-outlined">bar_chart</span>
          </div>
          <h3 className="dashboard-card-title-v2">Learning<br />Progress</h3>
          <span className="material-symbols-outlined dashboard-card-arrow">arrow_outward</span>
        </div>
      </section>



      <section className="dashboard-courses-section-v2">
        <div className="dashboard-section-header-v2">
          <h2 className="dashboard-section-title-v2">My Classes</h2>
          <span className="dashboard-view-all-v2" onClick={() => setShowMyCourses(true)}>View All</span>
        </div>

        <div className="dashboard-carousel-v2">
          {enrolledCourses.length > 0 ? (
            enrolledCourses.map((course, index) => (
              <div
                key={course.id}
                className="dashboard-course-card-v2"
                onClick={() => {
                  if (course.status === 'rejected') {
                    setRejectedCourseName(course.title)
                    setShowRejectedModal(true)
                    return
                  }
                  navigate('/dashboard/course/' + (course.id || course.title.toLowerCase().replace(/\\s+/g, '-')))
                }}
              >
                <div className="course-card-v2" style={{ cursor: 'pointer' }}>
                  <div className="course-thumb-v2" style={{ height: '160px' }}>
                    <img src={course.image} alt={course.title} />
                    <div className="course-tag-v2">{course.skill_level || course.level || 'Course'}</div>
                    {course.status && (course.status === 'pending' || course.status === 'rejected') && (
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: course.status === 'pending' ? 'rgba(245, 158, 11, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        zIndex: 2,
                        backdropFilter: 'blur(4px)',
                        textTransform: 'capitalize'
                      }}>
                        {course.status}
                      </div>
                    )}
                  </div>
                  <div className="course-content-v2">
                    <h3 className="course-name-v2" style={{ fontSize: '1.1rem' }}>{course.title}</h3>
                    <div className="course-meta-v2">
                      <span style={{ fontSize: '0.9rem', color: '#64748b' }}>{course.progress}% Complete</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state-card-v2" style={{
              width: '100%',
              padding: '3rem 2rem',
              textAlign: 'center',
              background: 'rgba(255, 255, 255, 0.5)',
              borderRadius: '24px',
              border: '2px dashed #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '1rem'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '32px', color: '#64748b' }}>school</span>
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1e293b', marginBottom: '0.5rem' }}>No classes yet</h3>
                <p style={{ color: '#64748b', maxWidth: '300px', margin: '0 auto' }}>Enroll in a course to start your learning journey with our expert mentors.</p>
              </div>
              <button
                onClick={() => onNavigate('Explore')}
                style={{
                  marginTop: '0.5rem',
                  padding: '0.75rem 1.5rem',
                  background: '#09090b',
                  color: 'white',
                  borderRadius: '12px',
                  fontWeight: '600',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Browse Courses
              </button>
            </div>
          )}
        </div>
      </section>

      {pendingAssignments.length > 0 && (
        <section className="dashboard-section-v2" style={{ padding: '0 5% 2rem' }}>
          <div className="dashboard-section-header-v2">
            <h2 className="dashboard-section-title-v2">Assignments</h2>
          </div>
          <div className="assignments-list-home">
            {pendingAssignments.map((assignment) => (
              <div key={`${assignment.courseTitle}-${assignment.id}`} className="assignment-card-home" style={{ background: 'white', border: '1px solid #f1f5f9', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                <div className="assignment-header-home">
                  <h3 className="assignment-title-home">{assignment.title}</h3>
                  <span className={`assignment-status-badge-home ${assignment.status.toLowerCase().replace(' ', '-')}`}>
                    {assignment.status}
                  </span>
                </div>
                <p className="assignment-course-home">{assignment.courseTitle}</p>
                {assignment.dueDate && <p className="assignment-due-home">Due: {assignment.dueDate}</p>}
                <button
                  className="btn-secondary btn-small"
                  onClick={() => {
                    const course = enrolledCourses.find((c) => c.title === assignment.courseTitle)
                    if (course) { navigate('/dashboard/course/' + (course.id || course.title.toLowerCase().replace(/\\s+/g, '-'))); }
                    else { setShowMyCourses(true); }
                  }}
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Sessions */}
      <div className="dashboard-section dashboard-featured-section-v2">
        <h2 className="dashboard-section-title-v2" style={{ marginBottom: '1rem' }}>Featured Sessions</h2>
        <div className="featured-sessions-carousel featured-sessions-grid" ref={featuredSessionsRef} style={{ background: 'transparent' }}>
          <div
            className="featured-session-card"
            style={{ background: 'white', cursor: 'pointer' }}
            onClick={() => {
              setComingSoonData({
                title: 'Free Consultation',
                description: 'Get consultation on which career field to choose, which mentor to go with. Our experts will help you navigate your career path and find the perfect mentor to match your goals.'
              })
              setShowComingSoonModal(true)
            }}
          >
            <h3 className="featured-session-title">Free Consultation</h3>
            <p className="featured-session-description">Get consultation on which career field to choose, which mentor to go with.</p>
            <div className="featured-session-footer">
              <span className="featured-session-duration">30 min</span>
              <span className="featured-session-price">Free</span>
            </div>
          </div>
          <div
            className="featured-session-card"
            style={{ background: 'white', cursor: 'pointer' }}
            onClick={() => {
              setComingSoonData({
                title: 'Work Review',
                description: 'Expert look and give you review and feedback on your work. Whether it\'s a design portfolio, a coding project, or a professional document, get insights to excel.'
              })
              setShowComingSoonModal(true)
            }}
          >
            <h3 className="featured-session-title">Work Review</h3>
            <p className="featured-session-description">Expert look and give you review and feedback on your work.</p>
            <div className="featured-session-footer">
              <span className="featured-session-duration">45 min</span>
              <span className="featured-session-price">$89</span>
            </div>
          </div>
          <div
            className="featured-session-card"
            style={{ background: 'white', cursor: 'pointer' }}
            onClick={() => {
              if (setSearchQuery) setSearchQuery('recruiter')
              if (onNavigate) onNavigate('Explore')
            }}
          >
            <h3 className="featured-session-title">Interview Prep</h3>
            <p className="featured-session-description">A mentor with hiring experience will act as a technical interviewer.</p>
            <div className="featured-session-footer">
              <span className="featured-session-duration">60 min</span>
              <span className="featured-session-price">$99</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showUpcomingSessionsModal && (
        <div className="modal-overlay" onClick={() => setShowUpcomingSessionsModal(false)}>
          <div className="modal-content-centered shadow-lg ring-1 ring-black/5" style={{ borderRadius: '24px', border: '1px solid #e2e8f0', maxWidth: '650px', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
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
                <h4>{liveUpcomingSessions.length} sessions upcoming</h4>
                <p>Scheduled for the next few days</p>
              </div>
            </div>

            <div className="sessions-list-elegant">
              {liveUpcomingSessions.length > 0 ? (
                liveUpcomingSessions.map((session) => (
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
                          <span>{session.courses?.title || session.classroom_name || session.course}</span>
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

      {showProgressGraphModal && (
        <div className="modal-overlay" onClick={() => setShowProgressGraphModal(false)}>
          <div className="modal-content-centered shadow-xl ring-1 ring-black/10" style={{ borderRadius: '24px', border: '2px solid #e2e8f0' }} onClick={(e) => e.stopPropagation()}>
            <div className="progress-modal-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 className="modal-title" style={{ margin: 0 }}>Learning Progress</h2>
              <button className="progress-modal-close" onClick={() => setShowProgressGraphModal(false)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '50%' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            {/* Actual Visual Graph Section */}
            <div className="svg-graph-container">
              <svg className="graph-svg" viewBox="0 0 400 120" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="graphGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2a7eff" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#2a7eff" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Stylized Progress Curve */}
                <path
                  className="graph-area"
                  d={`M 0 120 L 0 100 C 100 100, 100 ${110 - (overallLearningProgress * 0.5)}, 200 ${110 - (overallLearningProgress * 0.5)} C 300 ${110 - (overallLearningProgress * 0.5)}, 300 ${110 - (overallLearningProgress * 0.65)}, 400 ${110 - (overallLearningProgress * 0.65)} L 400 120 Z`}
                />
                <path
                  className="graph-path"
                  d={`M 0 100 C 100 100, 100 ${110 - (overallLearningProgress * 0.5)}, 200 ${110 - (overallLearningProgress * 0.5)} C 300 ${110 - (overallLearningProgress * 0.5)}, 300 ${110 - (overallLearningProgress * 0.65)}, 400 ${110 - (overallLearningProgress * 0.65)}`}
                />

                {/* Data Points */}
                <circle className="graph-point" cx="0" cy="100" r="4" style={{ animationDelay: '0.1s' }} />
                <circle className="graph-point" cx="200" cy={110 - (overallLearningProgress * 0.5)} r="4" style={{ animationDelay: '0.3s' }} />
                <circle className="graph-point" cx="400" cy={110 - (overallLearningProgress * 0.65)} r="4" style={{ animationDelay: '0.5s' }} />
              </svg>

              <div style={{ position: 'absolute', top: '0px', right: '48px', textAlign: 'right', zIndex: 10, background: 'rgba(255, 255, 255, 0.9)', padding: '4px 12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '24px', fontWeight: '800', color: '#2a7eff', display: 'block' }}>{overallLearningProgress}%</span>
                <span style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Current Velocity</span>
              </div>
            </div>

            {/* Overall Progress List Section */}
            <div className="comparison-chart-container">
              <div className="modal-summary-text" style={{ marginBottom: '16px' }}>
                <h4 style={{ fontSize: '18px', fontWeight: '700' }}>Overall Progress</h4>
                <p>Average {overallLearningProgress}% completion across active courses</p>
              </div>
              {activeCourses.map((course, idx) => (
                <div key={course.id || idx} className="chart-row">
                  <div className="chart-info">
                    <span className="chart-label">{course.title}</span>
                    <span className="chart-value">{course.progress || 0}%</span>
                  </div>
                  <div className="chart-bar-wrapper">
                    <div className="chart-fill" style={{ width: `${course.progress || 0}%` }}></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="graph-container" style={{ padding: '0 0 20px' }}>
              <h4 style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px', fontWeight: '600' }}>Detailed Session View</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {enrolledCourses.filter(c => c.status === 'active').map((course, idx) => (
                  <div key={course.id || idx} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{course.title}</span>
                      <span style={{ fontSize: '14px', fontWeight: '700', color: '#2a7eff' }}>{course.progress || 0}%</span>
                    </div>
                    <div style={{
                      display: 'flex',
                      gap: '3px',
                      width: '100%',
                      height: '24px',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      {[...Array(40)].map((_, i) => {
                        const isFilled = (course.progress || 0) >= ((i + 1) / 40) * 100;
                        return (
                          <div
                            key={i}
                            style={{
                              flex: 1,
                              maxWidth: '6px',
                              height: '100%',
                              background: isFilled ? 'linear-gradient(180deg, #2a7eff 0%, #06b6d4 100%)' : '#f1f5f9',
                              borderRadius: '3px',
                              transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                              transform: isFilled ? 'scaleY(1)' : 'scaleY(0.6)',
                              boxShadow: isFilled ? '0 2px 8px rgba(42, 126, 255, 0.25)' : 'none',
                              opacity: isFilled ? 1 : 0.4
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      {showComingSoonModal && (
        <div className="modal-overlay" onClick={() => setShowComingSoonModal(false)}>
          <div className="modal-content-centered shadow-xl ring-1 ring-black/10" style={{ borderRadius: '24px', border: '1px solid #e2e8f0', maxWidth: '400px', padding: '40px 30px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #2a7eff 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              boxShadow: '0 10px 20px rgba(42, 126, 255, 0.2)'
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '40px', color: 'white' }}>rocket_launch</span>
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#1e293b', marginBottom: '12px' }}>{comingSoonData.title}</h2>
            <p style={{ color: '#64748b', fontSize: '16px', lineHeight: '1.6', marginBottom: '32px' }}>
              {comingSoonData.description}
            </p>
            <button
              className="btn-primary"
              style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '16px', fontWeight: '700', background: '#94a3b8', cursor: 'default' }}
              onClick={(e) => e.stopPropagation()}
            >
              Coming Soon
            </button>
            <button
              style={{ 
                marginTop: '12px', 
                width: '100%', 
                padding: '14px', 
                borderRadius: '12px', 
                fontSize: '16px', 
                fontWeight: '600', 
                background: '#ffffff', 
                border: '1px solid #e2e8f0', 
                color: '#64748b', 
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f8fafc';
                e.currentTarget.style.color = '#334155';
                e.currentTarget.style.borderColor = '#cbd5e1';
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.04)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#ffffff';
                e.currentTarget.style.color = '#64748b';
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.02)';
              }}
              onClick={() => setShowComingSoonModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
      {showRejectedModal && (
        <div className="modal-overlay" onClick={() => setShowRejectedModal(false)}>
          <div className="modal-content-centered shadow-xl ring-1 ring-black/10" style={{ borderRadius: '24px', border: '1px solid #e2e8f0', maxWidth: '400px', padding: '40px 30px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '40px', color: '#ef4444' }}>dangerous</span>
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#1e293b', marginBottom: '12px' }}>Enrollment Rejected</h2>
            <p style={{ color: '#64748b', fontSize: '16px', lineHeight: '1.6', marginBottom: '32px' }}>
              Your enrollment for <strong>{rejectedCourseName}</strong> has been rejected by the mentor. This could be due to prerequisites not being met or limited availability.
            </p>
            <button
              className="btn-danger"
              style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '16px', fontWeight: '700' }}
              onClick={() => setShowRejectedModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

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

export default Home
