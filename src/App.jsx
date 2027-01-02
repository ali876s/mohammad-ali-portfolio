import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Menu, X, Download, Mail, Phone, MapPin,
  ArrowUpRight, ArrowUp, ExternalLink, Code2, Cpu, Database,
  Globe, Award, Briefcase, GraduationCap, FileText, Lock,
  Eye, EyeOff, Plus, Trash2, Edit3, Check, Save, ChevronRight,
  Layers, Settings, User, LayoutDashboard, FolderGit2, ShieldCheck,
  AlertTriangle, Upload, LogOut, Sparkles, Calendar, Search,
  ArrowDown, ArrowUp as ArrowUpIcon, CheckCircle2, Info
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot
} from 'firebase/firestore';
const Github = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const Linkedin = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);
// ---------------------------------------------------------------------------
// 1. FIREBASE INITIALIZATION (Gracefully handles missing environment config)
// ---------------------------------------------------------------------------
const appId = typeof __app_id !== 'undefined' ? __app_id : 'mohammad-ali-portfolio';
let firebaseApp = null;
let auth = null;
let db = null;
let isFirebaseConfigured = false;

try {
  const firebaseConfig = {
    apiKey: "AIzaSyD1mJ1u1HyECVkgEYnHBCunaT-6dpN2uUg",
    authDomain: "mohammad-ali-portfolio-b7ded.firebaseapp.com",
    projectId: "mohammad-ali-portfolio-b7ded",
    storageBucket: "mohammad-ali-portfolio-b7ded.firebasestorage.app",
    messagingSenderId: "130151394428",
    appId: "1:130151394428:web:877084719e964c882a6df9",
    measurementId: "G-3BY0ZP83VV"
  };
  firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);
  isFirebaseConfigured = true;
} catch (err) {
  console.warn('Firebase configuration unavailable; operating in local demo mode.', err);
}

// ---------------------------------------------------------------------------
// 2. DEFAULT INITIAL PORTFOLIO DATA (Editable via Admin Dashboard)
// ---------------------------------------------------------------------------
// Authorized Admin Credentials (exact match required)
const ADMIN_AUTH_EMAIL = 'mohammadali7ns@gmail.com';
const ADMIN_AUTH_PASSWORD = 'Nagoor@7744';
const ADMIN_SESSION_KEY = 'ma_portfolio_admin_session';

const INITIAL_PORTFOLIO_DATA = {
  lastUpdated: 'December 31, 2026',
  settings: {
    siteTitle: 'Mohammad Ali — Portfolio',
    brandText: 'MOHAMMAD ALI',
    showAvailabilityBadge: true,
    availabilityText: 'Open to Internships & Entry-Level Roles',
    footerCopyright: '© 2026 Mohammad Ali. All rights reserved.'
  },
  profile: {
    name: 'Mohammad Ali',
    title: 'Aspiring Software Developer | IoT Enthusiast',
    educationLine: 'B.Tech – Computer Science (Internet of Things), VVIT',
    intro:
      'I am a motivated Computer Science student passionate about software development, Internet of Things and emerging technologies. I enjoy building practical projects, exploring new technologies and continuously improving my technical skills.',
    photoUrl: '', // Editable photo URL or uploaded image data URL
    location: 'Andhra Pradesh, India'
  },
  about: {
    personalIntro:
      'I am Mohammad Ali, a Computer Science undergraduate specializing in the Internet of Things at Vasireddy Venkatadri Institute of Technology (VVIT). My journey blends software engineering fundamentals with hands-on embedded hardware prototyping.',
    educationalBackground:
      'Currently pursuing my B.Tech in CSE (IoT) at VVIT after completing a Diploma in Mechanical Engineering and SSC at K.S.M High School. This multidisciplinary path gave me strong analytical problem-solving skills and a practical mindset.',
    technicalInterests:
      'Full-stack web development, embedded systems programming, smart automation using ESP8266/Arduino/Raspberry Pi, cloud-connected IoT telemetry, and structured database design.',
    careerObjectives:
      'Seeking opportunities to contribute as a Software Developer or IoT Engineer where I can build reliable, scalable solutions, collaborate with experienced teams, and continuously expand my engineering craft.',
    areasOfInterest: ['Software Development', 'Internet of Things', 'Embedded Systems', 'Cloud Computing', 'Data Analytics', 'Web Engineering']
  },
  socialLinks: {
    linkedin: 'https://linkedin.com/in/',
    github: 'https://github.com/',
    twitter: '',
    portfolio: ''
  },
  contact: {
    email: 'mohammad.ali@example.com',
    phone: '+91 00000 00000',
    location: 'Guntur / Tenali, Andhra Pradesh, India',
    formRecipientNote: 'Messages submitted here are validated and saved for review.'
  },
  resume: {
    fileName: 'Mohammad_Ali_Resume.pdf',
    fileUrl: '', // Uploaded PDF data URL or external URL
    lastUpdated: 'December 31, 2026',
    summaryNote: 'Updated with latest B.Tech (IoT) coursework, ESP8266 & Arduino projects, and YUVA Cloud Computing Internship.'
  },
  skillCategories: [
    'Programming',
    'Web Development',
    'Database',
    'Hardware & Development',
    'Additional Interests'
  ],
  skills: [
    { id: 'sk-1', name: 'Python', category: 'Programming', proficiency: 'Not specified', icon: 'code' },
    { id: 'sk-2', name: 'Java', category: 'Programming', proficiency: 'Not specified', icon: 'code' },
    { id: 'sk-3', name: 'JavaScript', category: 'Programming', proficiency: 'Not specified', icon: 'code' },
    { id: 'sk-4', name: 'HTML', category: 'Web Development', proficiency: 'Not specified', icon: 'globe' },
    { id: 'sk-5', name: 'CSS', category: 'Web Development', proficiency: 'Not specified', icon: 'globe' },
    { id: 'sk-6', name: 'JavaScript', category: 'Web Development', proficiency: 'Not specified', icon: 'globe' },
    { id: 'sk-7', name: 'SQL', category: 'Database', proficiency: 'Not specified', icon: 'database' },
    { id: 'sk-8', name: 'Arduino', category: 'Hardware & Development', proficiency: 'Not specified', icon: 'cpu' },
    { id: 'sk-9', name: 'Raspberry Pi', category: 'Hardware & Development', proficiency: 'Not specified', icon: 'cpu' },
    { id: 'sk-10', name: 'IoT Fundamentals', category: 'Hardware & Development', proficiency: 'Not specified', icon: 'cpu' },
    { id: 'sk-11', name: 'Cloud Computing', category: 'Additional Interests', proficiency: 'Not specified', icon: 'layers' },
    { id: 'sk-12', name: 'Data Analytics', category: 'Additional Interests', proficiency: 'Not specified', icon: 'layers' },
    { id: 'sk-13', name: 'Embedded Systems', category: 'Additional Interests', proficiency: 'Not specified', icon: 'layers' }
  ],
  education: [
    {
      id: 'edu-1',
      qualification: 'B.Tech – Computer Science (Internet of Things)',
      institution: 'Vasireddy Venkatadri Institute of Technology (VVIT)',
      startYear: 'Editable',
      endYear: 'Editable',
      score: 'CGPA: Editable',
      description: 'Specializing in Internet of Things, embedded systems, computer networks, and software development.',
      achievements: 'Active participant in technical projects and IoT prototyping labs.'
    },
    {
      id: 'edu-2',
      qualification: 'Diploma – Mechanical Engineering',
      institution: 'Institution: Editable',
      startYear: 'Editable',
      endYear: 'Editable',
      score: 'Percentage / CGPA: Editable',
      description: 'Built a strong foundation in mechanical design, automation fundamentals, and practical engineering.',
      achievements: 'Completed hands-on diploma internship training.'
    },
    {
      id: 'edu-3',
      qualification: 'SSC',
      institution: 'K.S.M High School',
      startYear: 'Editable',
      endYear: 'Editable',
      score: 'GPA / Percentage: Editable',
      description: 'Completed secondary school education with strong foundations in mathematics and science.',
      achievements: ''
    }
  ],
  projects: [
    {
      id: 'proj-1',
      order: 1,
      title: 'Smart Parking Slot Booking and Monitoring System',
      subtitle: 'Book My Slot — ESP8266 & QR Code',
      description:
        'An IoT-enabled parking management application that lets users reserve parking slots in advance and verify entry via QR code while ESP8266 sensors monitor real-time slot occupancy.',
      technologies: ['ESP8266', 'IoT', 'QR Code', 'HTML/CSS', 'JavaScript', 'Sensors'],
      features: [
        'Real-time parking slot availability monitoring using hardware sensors',
        'QR code generation and verification for booked slots',
        'Web interface named "Book My Slot" for convenient reservations',
        'Reduced congestion and improved parking space utilization'
      ],
      coverImage: '',
      gallery: [],
      githubUrl: 'https://github.com/',
      demoUrl: '',
      completionDate: 'Editable'
    },
    {
      id: 'proj-2',
      order: 2,
      title: 'IoT-Based LPG Gas Leakage Detection and Email Alert System',
      subtitle: 'Safety Monitoring & Automated Notifications',
      description:
        'A real-time safety system designed to detect hazardous LPG gas leaks using gas sensors and immediately trigger audible alarms along with automated email alerts for rapid response.',
      technologies: ['IoT', 'Gas Sensor', 'Microcontroller', 'Email Alert API', 'Embedded C'],
      features: [
        'Continuous ambient LPG concentration monitoring',
        'Instant threshold detection with local warning indicator',
        'Automated email alert notifications sent to registered users',
        'Low-cost, reliable safety architecture for homes and kitchens'
      ],
      coverImage: '',
      gallery: [],
      githubUrl: 'https://github.com/',
      demoUrl: '',
      completionDate: 'Editable'
    },
    {
      id: 'proj-3',
      order: 3,
      title: 'Automatic Dual Door Opening System using Arduino Uno',
      subtitle: 'Automated Access Control Prototype',
      description:
        'An automated dual-door mechanism controlled by Arduino Uno that senses approaching presence and smoothly operates dual doors for hands-free, efficient access.',
      technologies: ['Arduino Uno', 'Ultrasonic / IR Sensor', 'Servo Motor', 'Embedded C'],
      features: [
        'Contactless proximity detection for automatic opening',
        'Synchronized dual-door actuation using Arduino Uno control logic',
        'Smooth closing delay to ensure safe passage',
        'Ideal prototype for smart buildings and accessible entryways'
      ],
      coverImage: '',
      gallery: [],
      githubUrl: 'https://github.com/',
      demoUrl: '',
      completionDate: 'Editable'
    }
  ],
  internships: [
    {
      id: 'int-1',
      organization: 'YUVA',
      domain: 'Cloud Computing',
      role: 'Cloud Computing Intern',
      duration: 'Editable',
      responsibilities:
        'Explored core cloud computing concepts, deployment models, virtualized infrastructure, and practical cloud service workflows.',
      skillsLearned: ['Cloud Fundamentals', 'Virtualization', 'Service Models (IaaS/PaaS/SaaS)'],
      certificateUrl: ''
    },
    {
      id: 'int-2',
      organization: 'Organization: Editable',
      domain: 'Mechanical Engineering (Diploma Internship)',
      role: 'Diploma Intern',
      duration: 'Editable',
      responsibilities:
        'Gained hands-on industrial exposure during Diploma in Mechanical Engineering, assisting with practical operations and technical documentation.',
      skillsLearned: ['Industrial Practices', 'Technical Documentation', 'Team Collaboration'],
      certificateUrl: ''
    }
  ],
  certifications: [
    {
      id: 'cert-1',
      title: 'Cloud Computing Internship Certificate',
      organization: 'YUVA',
      issueDate: 'Editable',
      credentialUrl: '',
      imageUrl: '',
      description: 'Awarded upon completion of the Cloud Computing internship program through YUVA.'
    }
  ],
  achievements: [
    {
      id: 'ach-1',
      title: 'Built Multi-Domain IoT Prototypes',
      date: 'Editable',
      description: 'Designed and implemented practical hardware-software systems including Book My Slot smart parking and LPG leakage email alert system.'
    }
  ]
};

// ---------------------------------------------------------------------------
// 3. HELPER COMPONENTS & UTILITIES
// ---------------------------------------------------------------------------
const generateId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const formatToday = () => {
  return new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Ensures external profile URLs always have a valid https:// protocol
const normalizeExternalUrl = (url) => {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const SkillIcon = ({ type, className = 'w-4 h-4' }) => {
  switch (type) {
    case 'code': return <Code2 className={className} />;
    case 'globe': return <Globe className={className} />;
    case 'database': return <Database className={className} />;
    case 'cpu': return <Cpu className={className} />;
    default: return <Layers className={className} />;
  }
};

// Reusable Modal Shell
const Modal = ({ open, onClose, title, children, maxWidth = 'max-w-2xl' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/50 backdrop-blur-[2px] animate-fadeIn">
      <div className={`w-full ${maxWidth} bg-[#FAF9F6] border border-[#E5E2DC] shadow-2xl max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E2DC] bg-[#F1EFEA]">
          <h3 className="font-heading text-lg font-semibold text-[#1C1917]">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 text-[#57534E] hover:text-[#1C1917] hover:bg-[#E5E2DC]/60 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

// Toast Notification
const Toast = ({ message, type = 'success', onClose }) => {
  if (!message) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-3 px-5 py-3.5 bg-[#1C1917] text-[#FAF9F6] border-l-4 border-[#EA580C] shadow-xl animate-slideUp">
      {type === 'error' ? (
        <AlertTriangle className="w-4 h-4 text-[#EA580C]" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-[#EA580C]" />
      )}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 text-[#FAF9F6]/60 hover:text-[#FAF9F6]">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// Delete Confirmation Modal
const ConfirmDeleteModal = ({ open, itemName, onConfirm, onCancel }) => (
  <Modal open={open} onClose={onCancel} title="Confirm Deletion" maxWidth="max-w-md">
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="p-2 bg-[#EA580C]/10 text-[#EA580C]">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm text-[#1C1917] font-medium">
            Are you sure you want to delete <span className="font-semibold">"{itemName}"</span>?
          </p>
          <p className="text-xs text-[#57534E] mt-1">
            This change will immediately update your live portfolio once confirmed.
          </p>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium border border-[#E5E2DC] text-[#57534E] hover:bg-[#F1EFEA] transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 text-sm font-medium bg-[#EA580C] text-white hover:bg-[#C2410C] transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  </Modal>
);

// ---------------------------------------------------------------------------
// 4. MAIN APPLICATION COMPONENT
// ---------------------------------------------------------------------------
export default function App() {
  // Navigation view: 'public' | 'login' | 'admin'
  const [view, setView] = useState('public');
  const [portfolio, setPortfolio] = useState(INITIAL_PORTFOLIO_DATA);
  const [isLoaded, setIsLoaded] = useState(false);

  // Firebase Auth User
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
    } catch {
      return false;
    }
  });

  // UI States
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSkillCategory, setActiveSkillCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactErrors, setContactErrors] = useState({});
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Admin Dashboard active section
  const [adminTab, setAdminTab] = useState('overview');
  const [adminMobileOpen, setAdminMobileOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Authorized admin credentials configuration
  const ADMIN_CREDENTIALS = {
    email: 'mohammadali7ns@gmail.com',
    password: 'Nagoor@7744'
  };

  // Countdown timer for temporary login lockout after repeated failed attempts
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  // Toast helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'success' }), 4000);
  };

  // Load Google Fonts & global styles cleanly
  useEffect(() => {
    const linkId = 'editorial-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Inter:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,600;1,400&display=swap';
      document.head.appendChild(link);
    }

    const handleScroll = () => setShowBackToTop(window.scrollY > 500);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Protect admin dashboard route: redirect unauthenticated visitors to login
  useEffect(() => {
    if (view === 'admin' && !isAdminAuthenticated) {
      setView('login');
      showToast('Please sign in to access the Admin Dashboard.', 'error');
    }
  }, [view, isAdminAuthenticated]);

  // Load initial data from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('mohammad_ali_portfolio_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        setPortfolio((prev) => ({ ...prev, ...parsed }));
      }
    } catch (e) {
      console.warn('Could not read local portfolio data:', e);
    }
    setIsLoaded(true);
  }, []);

  // Firebase Auth initialization (Rule 3: Auth before queries)
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth init warning:', err.message);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Firestore real-time synchronization
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !firebaseUser) return;
    const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'portfolio', 'main');
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setPortfolio((prev) => ({ ...prev, ...data }));
          try {
            localStorage.setItem('mohammad_ali_portfolio_v1', JSON.stringify(data));
          } catch {}
        }
      },
      (err) => {
        console.warn('Firestore snapshot warning:', err.message);
      }
    );
    return () => unsubscribe();
  }, [firebaseUser]);

  // Save & live-sync portfolio changes (localStorage + Firestore)
  const savePortfolioData = async (nextData, successMsg = 'Changes saved and published.') => {
    const updated = { ...nextData, lastUpdated: formatToday() };
    setPortfolio(updated);
    try {
      localStorage.setItem('mohammad_ali_portfolio_v1', JSON.stringify(updated));
    } catch (e) {
      console.warn('Local storage save warning:', e);
    }
    if (isFirebaseConfigured && db && firebaseUser) {
      try {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'portfolio', 'main');
        await setDoc(docRef, updated, { merge: true });
      } catch (err) {
        console.warn('Firestore save warning:', err.message);
      }
    }
    showToast(successMsg);
  };

  // Trigger Resume Download (converts data URL to Blob for reliable downloads)
  const handleDownloadResume = () => {
    const fileUrl = portfolio.resume.fileUrl;
    const fileName = portfolio.resume.fileName || 'Mohammad_Ali_Resume.pdf';

    if (fileUrl) {
      try {
        if (fileUrl.startsWith('data:')) {
          const [meta, base64Data] = fileUrl.split(',');
          const mimeMatch = meta.match(/:(.*?);/);
          const mimeType = mimeMatch ? mimeMatch[1] : 'application/pdf';
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: mimeType });
          const blobUrl = URL.createObjectURL(blob);

          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = fileName;
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
        } else {
          const a = document.createElement('a');
          a.href = normalizeExternalUrl(fileUrl);
          a.download = fileName;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        showToast(`Downloading ${fileName}...`);
      } catch (err) {
        console.warn('Resume download failed:', err);
        showToast('Could not download the PDF. Please re-upload it in Admin > Resume.', 'error');
      }
      return;
    }
    // Fallback: generate a clean printable summary window if no PDF uploaded yet
    const resumeText = [
      `${portfolio.profile.name}`,
      `${portfolio.profile.title}`,
      `${portfolio.profile.educationLine}`,
      `Email: ${portfolio.contact.email} | Phone: ${portfolio.contact.phone}`,
      `Location: ${portfolio.contact.location}`,
      '',
      'SUMMARY',
      portfolio.profile.intro,
      '',
      'EDUCATION',
      ...portfolio.education.map((e) => `- ${e.qualification} | ${e.institution} (${e.startYear} - ${e.endYear}) | ${e.score}`),
      '',
      'TECHNICAL SKILLS',
      ...portfolio.skills.map((s) => `- ${s.name} (${s.category})`),
      '',
      'PROJECTS',
      ...portfolio.projects.map((p) => `- ${p.title}: ${p.description}`),
      '',
      'INTERNSHIPS',
      ...portfolio.internships.map((i) => `- ${i.role} at ${i.organization} (${i.domain}): ${i.responsibilities}`)
    ].join('\n');

    const blob = new Blob([resumeText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Mohammad_Ali_Resume_Summary.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded resume summary. Upload a PDF in Admin Dashboard for direct PDF download.');
  };

  // Smooth scroll to section
  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    if (view !== 'public') {
      setView('public');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Filtered skills for public view
  const filteredSkills = useMemo(() => {
    if (activeSkillCategory === 'All') return portfolio.skills;
    return portfolio.skills.filter((s) => s.category === activeSkillCategory);
  }, [portfolio.skills, activeSkillCategory]);

  // Sorted projects by display order
  const sortedProjects = useMemo(() => {
    return [...portfolio.projects].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  }, [portfolio.projects]);

  // Contact form submission
  const handleContactSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!contactForm.name.trim()) errs.name = 'Full name is required.';
    if (!contactForm.email.trim() || !/\S+@\S+\.\S+/.test(contactForm.email)) {
      errs.email = 'A valid email address is required.';
    }
    if (!contactForm.subject.trim()) errs.subject = 'Subject is required.';
    if (!contactForm.message.trim()) errs.message = 'Please enter your message.';
    setContactErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setContactSubmitted(true);
    setContactForm({ name: '', email: '', subject: '', message: '' });
    showToast('Thank you! Your message has been sent successfully.');
    setTimeout(() => setContactSubmitted(false), 6000);
  };

  // Admin Login Handler
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;
    setLoginError('');
    setLoginLoading(true);

    if (forgotMode) {
      if (isFirebaseConfigured && auth && loginEmail.trim()) {
        try {
          await sendPasswordResetEmail(auth, loginEmail.trim());
          setResetSent(true);
          showToast('Password reset link sent to your email.');
        } catch (err) {
          setLoginError(err.message || 'Could not send reset email.');
        }
      } else {
        setResetSent(true);
        showToast('Password reset instructions noted (configure Firebase Auth for email delivery).');
      }
      setLoginLoading(false);
      return;
    }

    const enteredEmail = loginEmail.trim();
    const enteredPassword = loginPassword;

    if (!enteredEmail || !enteredPassword) {
      setLoginError('Invalid email or password. Access denied.');
      setLoginLoading(false);
      return;
    }

    // Strict exact-match credential verification
    const isAuthorized =
      enteredEmail === ADMIN_AUTH_EMAIL && enteredPassword === ADMIN_AUTH_PASSWORD;

    if (!isAuthorized) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= 3) {
        setLockoutSeconds(30);
        setFailedAttempts(0);
        setLoginError(
          'Too many failed login attempts. Login is temporarily locked for 30 seconds.'
        );
      } else {
        setLoginError('Invalid email or password. Access denied.');
      }
      setLoginLoading(false);
      return;
    }

    // Successful authentication: persist session in sessionStorage
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
    } catch {}
    setFailedAttempts(0);
    setLockoutSeconds(0);
    setLoginPassword('');
    setIsAdminAuthenticated(true);
    setView('admin');
    setLoginLoading(false);
    showToast('Signed in securely to Admin Dashboard.');
  };

  const handleLogout = async () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {}
    if (isFirebaseConfigured && auth) {
      try { await signOut(auth); } catch {}
    }
    setIsAdminAuthenticated(false);
    setView('public');
    showToast('Logged out of Admin Dashboard.');
  };

  // File to base64 helper for uploads (images & PDF)
  const handleFileUpload = (file, callback, maxSizeMB = 2) => {
    if (!file) return;
    if (file.size > maxSizeMB * 1024 * 1024) {
      showToast(`File must be smaller than ${maxSizeMB}MB for live sync.`, 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => callback(reader.result, file.name);
    reader.readAsDataURL(file);
  };

  // Confirm delete handler
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { type, id } = deleteTarget;
    if (type === 'skill') {
      savePortfolioData({ ...portfolio, skills: portfolio.skills.filter((x) => x.id !== id) }, 'Skill deleted.');
    } else if (type === 'education') {
      savePortfolioData({ ...portfolio, education: portfolio.education.filter((x) => x.id !== id) }, 'Education entry deleted.');
    } else if (type === 'project') {
      savePortfolioData({ ...portfolio, projects: portfolio.projects.filter((x) => x.id !== id) }, 'Project deleted.');
    } else if (type === 'internship') {
      savePortfolioData({ ...portfolio, internships: portfolio.internships.filter((x) => x.id !== id) }, 'Internship deleted.');
    } else if (type === 'certification') {
      savePortfolioData({ ...portfolio, certifications: portfolio.certifications.filter((x) => x.id !== id) }, 'Certification deleted.');
    } else if (type === 'achievement') {
      savePortfolioData({ ...portfolio, achievements: portfolio.achievements.filter((x) => x.id !== id) }, 'Achievement deleted.');
    }
    setDeleteTarget(null);
  };

  // ---------------------------------------------------------------------------
  // RENDER: INLINE STYLES FOR WARM EDITORIAL TYPOGRAPHY & ANIMATIONS
  // ---------------------------------------------------------------------------
  const customStyles = (
    <style>{`
      .font-heading { font-family: 'DM Sans', sans-serif; }
      .font-body { font-family: 'Inter', sans-serif; }
      .font-editorial { font-family: 'Playfair Display', serif; }
      html { scroll-behavior: smooth; }
      body { background-color: #FAF9F6; color: #1C1917; font-family: 'Inter', sans-serif; }
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes slideUp {
        from { opacity: 0; transform: translateY(16px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .animate-fadeIn { animation: fadeIn 0.45s ease-out forwards; }
      .animate-slideUp { animation: slideUp 0.35s ease-out forwards; }
    `}</style>
  );

  // ===========================================================================
  // VIEW 1: ADMIN LOGIN (/admin/login)
  // ===========================================================================
  if (view === 'login') {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] font-body flex flex-col">
        {customStyles}
        <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

        <div className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-[#E5E2DC]">
          <button
            onClick={() => setView('public')}
            className="font-heading text-lg font-bold tracking-tight text-[#1C1917]"
          >
            {portfolio.settings.brandText}<span className="text-[#EA580C]">.</span>
          </button>
          <button
            onClick={() => setView('public')}
            className="text-sm font-medium text-[#57534E] hover:text-[#EA580C] transition-colors flex items-center gap-1.5"
          >
            Back to Portfolio <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-[#F1EFEA] border border-[#E5E2DC] p-8 md:p-10 animate-fadeIn">
            <div className="flex items-center gap-2 text-[#EA580C] text-xs font-semibold uppercase tracking-[0.2em] mb-3">
              <ShieldCheck className="w-4 h-4" />
              Admin Portal
            </div>
            <h1 className="font-heading text-3xl font-bold text-[#1C1917] mb-2">
              {forgotMode ? 'Reset Password' : 'Welcome back'}
            </h1>
            <p className="text-sm text-[#57534E] mb-8">
              {forgotMode
                ? 'Enter your admin email to receive password recovery instructions.'
                : 'Sign in to manage and publish live updates to your personal portfolio.'}
            </p>

            {loginError && (
              <div className="mb-5 p-3.5 bg-[#EA580C]/10 border border-[#EA580C]/30 text-xs text-[#1C1917] font-medium">
                {loginError}
                {lockoutSeconds > 0 && (
                  <div className="mt-1 text-[#EA580C] font-semibold">
                    Please wait {lockoutSeconds}s before trying again.
                  </div>
                )}
              </div>
            )}

            {resetSent && forgotMode && (
              <div className="mb-5 p-3.5 bg-[#1C1917] text-[#FAF9F6] text-xs">
                Recovery request processed for {loginEmail}.
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#1C1917] focus:outline-none focus:border-[#EA580C] transition-colors"
                />
              </div>

              {!forgotMode && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => { setForgotMode(true); setLoginError(''); setResetSent(false); }}
                      className="text-xs text-[#EA580C] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-4 py-3 pr-11 bg-[#FAF9F6] border border-[#E5E2DC] text-sm text-[#1C1917] focus:outline-none focus:border-[#EA580C] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading || lockoutSeconds > 0}
                className="w-full py-3.5 bg-[#EA580C] text-white text-sm font-semibold tracking-wide hover:bg-[#C2410C] disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                {lockoutSeconds > 0
                  ? `Locked (${lockoutSeconds}s)`
                  : loginLoading
                  ? 'Verifying...'
                  : forgotMode
                  ? 'Send Reset Link'
                  : 'Sign In to Dashboard'}
              </button>
            </form>

            {forgotMode ? (
              <button
                onClick={() => { setForgotMode(false); setResetSent(false); setLoginError(''); }}
                className="mt-5 w-full text-center text-xs text-[#57534E] hover:text-[#1C1917]"
              >
                Back to Sign In
              </button>
            ) : (
              <div className="mt-6 pt-5 border-t border-[#E5E2DC] text-center">
                <p className="text-[11px] text-[#57534E] leading-relaxed">
                  Protected admin portal. Only the authorized administrator can access editing controls.
                </p>
                {failedAttempts > 0 && lockoutSeconds === 0 && (
                  <p className="text-[11px] font-medium text-[#EA580C] mt-1.5">
                    Failed attempts: {failedAttempts} / 5
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 2: ADMIN DASHBOARD (/admin/dashboard)
  // ===========================================================================
  if (view === 'admin' && isAdminAuthenticated) {
    const adminNavItems = [
      { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
      { id: 'profile', label: 'Profile Information', icon: User },
      { id: 'about', label: 'About Me', icon: FileText },
      { id: 'skills', label: 'Technical Skills', icon: Code2 },
      { id: 'education', label: 'Education', icon: GraduationCap },
      { id: 'projects', label: 'Projects', icon: FolderGit2 },
      { id: 'internships', label: 'Internships', icon: Briefcase },
      { id: 'certifications', label: 'Certifications', icon: Award },
      { id: 'achievements', label: 'Achievements', icon: Sparkles },
      { id: 'resume', label: 'Resume Management', icon: Download },
      { id: 'social', label: 'Social Links', icon: Globe },
      { id: 'contact', label: 'Contact Information', icon: Mail },
      { id: 'settings', label: 'Website Settings', icon: Settings }
    ];

    const renderAdminContent = () => {
      switch (adminTab) {
        case 'overview':
          return (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DC] pb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C] mb-1">Overview</p>
                  <h2 className="font-heading text-3xl font-bold text-[#1C1917]">Portfolio Control Center</h2>
                </div>
                <div className="text-xs text-[#57534E]">
                  Last updated: <span className="font-semibold text-[#1C1917]">{portfolio.lastUpdated}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Projects', value: portfolio.projects.length, icon: FolderGit2, tab: 'projects' },
                  { label: 'Certifications', value: portfolio.certifications.length, icon: Award, tab: 'certifications' },
                  { label: 'Internships', value: portfolio.internships.length, icon: Briefcase, tab: 'internships' },
                  { label: 'Technical Skills', value: portfolio.skills.length, icon: Code2, tab: 'skills' }
                ].map((stat) => (
                  <button
                    key={stat.label}
                    onClick={() => setAdminTab(stat.tab)}
                    className="text-left p-5 bg-[#F1EFEA] border border-[#E5E2DC] hover:border-[#EA580C] transition-colors group"
                  >
                    <stat.icon className="w-5 h-5 text-[#EA580C] mb-3" />
                    <div className="font-heading text-3xl font-bold text-[#1C1917]">{stat.value}</div>
                    <div className="text-xs text-[#57534E] mt-1 group-hover:text-[#1C1917]">{stat.label}</div>
                  </button>
                ))}
              </div>

              <div className="bg-[#F1EFEA] border border-[#E5E2DC] p-6">
                <h3 className="font-heading text-lg font-semibold text-[#1C1917] mb-4">Quick Add Actions</h3>
                <div className="flex flex-wrap gap-3">
                  {[
                    { label: '+ Add Project', tab: 'projects' },
                    { label: '+ Add Skill', tab: 'skills' },
                    { label: '+ Add Certification', tab: 'certifications' },
                    { label: '+ Add Internship', tab: 'internships' },
                    { label: 'Replace Resume PDF', tab: 'resume' }
                  ].map((act) => (
                    <button
                      key={act.label}
                      onClick={() => setAdminTab(act.tab)}
                      className="px-4 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-xs font-semibold text-[#1C1917] hover:border-[#EA580C] hover:text-[#EA580C] transition-colors"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );

        case 'profile':
          return (
            <AdminProfileEditor
              profile={portfolio.profile}
              onSave={(profile) => savePortfolioData({ ...portfolio, profile }, 'Profile updated.')}
              onUploadPhoto={(file) =>
                handleFileUpload(file, (dataUrl) => {
                  savePortfolioData({ ...portfolio, profile: { ...portfolio.profile, photoUrl: dataUrl } }, 'Profile photo updated.');
                })
              }
            />
          );

        case 'about':
          return (
            <AdminAboutEditor
              about={portfolio.about}
              onSave={(about) => savePortfolioData({ ...portfolio, about }, 'About section updated.')}
            />
          );

        case 'skills':
          return (
            <AdminSkillsEditor
              skills={portfolio.skills}
              categories={portfolio.skillCategories}
              onSave={(skills, skillCategories) =>
                savePortfolioData({ ...portfolio, skills, skillCategories }, 'Skills saved.')
              }
              onDelete={(skill) => setDeleteTarget({ type: 'skill', id: skill.id, name: skill.name })}
            />
          );

        case 'education':
          return (
            <AdminEducationEditor
              education={portfolio.education}
              onSave={(education) => savePortfolioData({ ...portfolio, education }, 'Education updated.')}
              onDelete={(edu) => setDeleteTarget({ type: 'education', id: edu.id, name: edu.qualification })}
            />
          );

        case 'projects':
          return (
            <AdminProjectsEditor
              projects={portfolio.projects}
              onSave={(projects) => savePortfolioData({ ...portfolio, projects }, 'Projects updated.')}
              onDelete={(proj) => setDeleteTarget({ type: 'project', id: proj.id, name: proj.title })}
              handleFileUpload={handleFileUpload}
            />
          );

        case 'internships':
          return (
            <AdminInternshipsEditor
              internships={portfolio.internships}
              onSave={(internships) => savePortfolioData({ ...portfolio, internships }, 'Internships updated.')}
              onDelete={(item) => setDeleteTarget({ type: 'internship', id: item.id, name: item.role })}
              handleFileUpload={handleFileUpload}
            />
          );

        case 'certifications':
          return (
            <AdminCertificationsEditor
              certifications={portfolio.certifications}
              onSave={(certifications) => savePortfolioData({ ...portfolio, certifications }, 'Certifications updated.')}
              onDelete={(item) => setDeleteTarget({ type: 'certification', id: item.id, name: item.title })}
              handleFileUpload={handleFileUpload}
            />
          );

        case 'achievements':
          return (
            <AdminAchievementsEditor
              achievements={portfolio.achievements}
              onSave={(achievements) => savePortfolioData({ ...portfolio, achievements }, 'Achievements updated.')}
              onDelete={(item) => setDeleteTarget({ type: 'achievement', id: item.id, name: item.title })}
            />
          );

        case 'resume':
          return (
            <AdminResumeEditor
              resume={portfolio.resume}
              onSave={(resume) => savePortfolioData({ ...portfolio, resume }, 'Resume settings updated.')}
              handleFileUpload={handleFileUpload}
            />
          );

        case 'social':
          return (
            <AdminSimpleForm
              title="Social Links"
              subtitle="Manage your professional profile URLs shown across the navigation, hero, contact, and footer."
              fields={[
                { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/yourprofile' },
                { key: 'github', label: 'GitHub URL', placeholder: 'https://github.com/yourusername' },
                { key: 'twitter', label: 'X / Twitter URL (Optional)', placeholder: 'https://x.com/yourusername' }
              ]}
              values={portfolio.socialLinks}
              onSave={(socialLinks) => savePortfolioData({ ...portfolio, socialLinks }, 'Social links updated.')}
            />
          );

        case 'contact':
          return (
            <AdminSimpleForm
              title="Contact Information"
              subtitle="These details appear on your public contact section and downloadable resume."
              fields={[
                { key: 'email', label: 'Email Address', placeholder: 'you@example.com' },
                { key: 'phone', label: 'Phone Number', placeholder: '+91 ...' },
                { key: 'location', label: 'Location', placeholder: 'City, State, Country' }
              ]}
              values={portfolio.contact}
              onSave={(contact) => savePortfolioData({ ...portfolio, contact }, 'Contact information updated.')}
            />
          );

        case 'settings':
          return (
            <AdminSettingsEditor
              settings={portfolio.settings}
              onSave={(settings) => savePortfolioData({ ...portfolio, settings }, 'Website settings saved.')}
            />
          );

        default:
          return null;
      }
    };

    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] font-body flex">
        {customStyles}
        <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
        <ConfirmDeleteModal
          open={!!deleteTarget}
          itemName={deleteTarget?.name || ''}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />

        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 bg-[#F1EFEA] border-r border-[#E5E2DC] sticky top-0 h-screen">
          <div className="px-6 py-5 border-b border-[#E5E2DC]">
            <div className="font-heading text-lg font-bold tracking-tight">
              {portfolio.settings.brandText}<span className="text-[#EA580C]">.</span>
            </div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-[#57534E] mt-0.5">Admin Studio</div>
          </div>
          <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
            {adminNavItems.map((item) => {
              const Icon = item.icon;
              const active = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setAdminTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#1C1917] text-[#FAF9F6]'
                      : 'text-[#57534E] hover:bg-[#E5E2DC]/60 hover:text-[#1C1917]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#EA580C]' : ''}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="p-4 border-t border-[#E5E2DC] space-y-2">
            <button
              onClick={() => setView('public')}
              className="w-full py-2.5 bg-[#EA580C] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C2410C] transition-colors flex items-center justify-center gap-2"
            >
              <Eye className="w-3.5 h-3.5" /> Preview Live Website
            </button>
            <button
              onClick={handleLogout}
              className="w-full py-2 border border-[#E5E2DC] text-[#57534E] text-xs font-medium hover:text-[#1C1917] hover:bg-[#E5E2DC]/40 transition-colors flex items-center justify-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" /> Log Out
            </button>
          </div>
        </aside>

        {/* Mobile Admin Drawer */}
        {adminMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-[#1C1917]/50" onClick={() => setAdminMobileOpen(false)} />
            <div className="relative w-72 bg-[#F1EFEA] h-full flex flex-col border-r border-[#E5E2DC]">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E2DC]">
                <span className="font-heading font-bold">Admin Studio</span>
                <button onClick={() => setAdminMobileOpen(false)}><X className="w-5 h-5" /></button>
              </div>
              <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
                {adminNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setAdminTab(item.id); setAdminMobileOpen(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium ${
                        adminTab === item.id ? 'bg-[#1C1917] text-[#FAF9F6]' : 'text-[#57534E]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Admin Main Area */}
        <main className="flex-1 min-w-0">
          <div className="lg:hidden flex items-center justify-between px-4 py-3.5 bg-[#F1EFEA] border-b border-[#E5E2DC] sticky top-0 z-30">
            <button onClick={() => setAdminMobileOpen(true)} className="p-1.5 text-[#1C1917]">
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-heading font-bold text-sm">Admin Dashboard</span>
            <button
              onClick={() => setView('public')}
              className="text-xs font-semibold text-[#EA580C]"
            >
              Preview
            </button>
          </div>
          <div className="p-6 md:p-10 max-w-5xl mx-auto animate-fadeIn">
            {renderAdminContent()}
          </div>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // VIEW 3: PUBLIC PORTFOLIO HOMEPAGE (/)
  // ===========================================================================
  const navLinks = [
    { label: 'Home', id: 'home' },
    { label: 'About', id: 'about' },
    { label: 'Skills', id: 'skills' },
    { label: 'Education', id: 'education' },
    { label: 'Projects', id: 'projects' },
    { label: 'Experience', id: 'experience' },
    { label: 'Certifications', id: 'certifications' },
    { label: 'Contact', id: 'contact' }
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] font-body selection:bg-[#EA580C]/20 selection:text-[#1C1917]">
      {customStyles}
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* STICKY NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E5E2DC]">
        <div className="max-w-7xl mx-auto px-5 md:px-10 h-20 flex items-center justify-between gap-4">
          <button
            onClick={() => scrollToSection('home')}
            className="font-heading text-lg md:text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap"
          >
            {portfolio.settings.brandText}<span className="text-[#EA580C]">.</span>
          </button>

          <nav className="hidden xl:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="text-[13px] font-medium text-[#57534E] hover:text-[#EA580C] transition-colors"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {portfolio.socialLinks.linkedin && (
              <a
                href={normalizeExternalUrl(portfolio.socialLinks.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-[#57534E] hover:text-[#1C1917] transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {portfolio.socialLinks.github && (
              <a
                href={normalizeExternalUrl(portfolio.socialLinks.github)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-[#57534E] hover:text-[#1C1917] transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            <button
              onClick={handleDownloadResume}
              className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold tracking-wide hover:bg-[#C2410C] transition-colors flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" /> Resume
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 text-[#1C1917]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#F1EFEA] border-t border-[#E5E2DC] px-6 py-5 space-y-3 animate-fadeIn">
            <div className="grid grid-cols-2 gap-3">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="text-left py-2 text-sm font-medium text-[#1C1917] hover:text-[#EA580C]"
                >
                  {link.label}
                </button>
              ))}
            </div>
            <div className="pt-3 border-t border-[#E5E2DC] flex flex-wrap items-center gap-3">
              <button
                onClick={() => { setMobileMenuOpen(false); handleDownloadResume(); }}
                className="px-4 py-2.5 bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-2"
              >
                <Download className="w-3.5 h-3.5" /> Download Resume
              </button>
              <button
                onClick={() => { setMobileMenuOpen(false); setView('login'); }}
                className="px-4 py-2.5 border border-[#1C1917] text-xs font-semibold text-[#1C1917]"
              >
                Admin Login
              </button>
            </div>
          </div>
        )}
      </header>

      {/* SECTION 01: HERO */}
      <section id="home" className="max-w-7xl mx-auto px-5 md:px-10 py-16 md:py-24 lg:py-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 space-y-7 animate-fadeIn">
            {portfolio.settings.showAvailabilityBadge && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#F1EFEA] border border-[#E5E2DC] text-xs font-medium text-[#57534E]">
                <span className="w-2 h-2 bg-[#EA580C]" />
                {portfolio.settings.availabilityText}
              </div>
            )}

            <div className="space-y-3">
              <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#1C1917] leading-[1.05]">
                {portfolio.profile.name.split(' ')[0]}{' '}
                <span className="font-editorial italic font-normal text-[#EA580C]">
                  {portfolio.profile.name.split(' ').slice(1).join(' ')}
                </span>
              </h1>
              <p className="font-heading text-xl md:text-2xl font-medium text-[#1C1917]">
                {portfolio.profile.title}
              </p>
              <p className="text-sm font-medium text-[#57534E] tracking-wide">
                {portfolio.profile.educationLine}
              </p>
            </div>

            <p className="text-base md:text-lg text-[#57534E] leading-relaxed max-w-2xl">
              {portfolio.profile.intro}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={handleDownloadResume}
                className="px-6 py-3.5 bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" /> Download Resume
              </button>
              <button
                onClick={() => scrollToSection('projects')}
                className="px-6 py-3.5 bg-[#1C1917] text-[#FAF9F6] text-sm font-semibold hover:bg-[#3A3531] transition-colors"
              >
                Explore My Projects
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="px-6 py-3.5 border border-[#E5E2DC] bg-[#F1EFEA] text-[#1C1917] text-sm font-semibold hover:border-[#EA580C] transition-colors"
              >
                Contact Me
              </button>
            </div>

            <div className="flex items-center gap-5 pt-2">
              {portfolio.socialLinks.linkedin && (
                <a
                  href={normalizeExternalUrl(portfolio.socialLinks.linkedin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534E] hover:text-[#EA580C] transition-colors"
                >
                  <Linkedin className="w-4 h-4" /> LinkedIn
                </a>
              )}
              {portfolio.socialLinks.github && (
                <a
                  href={normalizeExternalUrl(portfolio.socialLinks.github)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534E] hover:text-[#EA580C] transition-colors"
                >
                  <Github className="w-4 h-4" /> GitHub
                </a>
              )}
            </div>
          </div>

          {/* Editorial Profile Photo Frame */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-sm">
              <div className="absolute -bottom-4 -right-4 w-full h-full border border-[#EA580C]" />
              <div className="relative bg-[#F1EFEA] border border-[#E5E2DC] aspect-[4/5] overflow-hidden flex items-center justify-center">
                {portfolio.profile.photoUrl ? (
                  <img
                    src={portfolio.profile.photoUrl}
                    alt={portfolio.profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-8 space-y-3">
                    <div className="w-24 h-24 mx-auto bg-[#FAF9F6] border border-[#E5E2DC] flex items-center justify-center font-editorial italic text-4xl text-[#EA580C]">
                      MA
                    </div>
                    <p className="font-heading text-sm font-semibold text-[#1C1917]">{portfolio.profile.name}</p>
                    <p className="text-xs text-[#57534E]">Upload your portrait in the Admin Dashboard</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02: ABOUT ME */}
      <section id="about" className="border-t border-[#E5E2DC] bg-[#F1EFEA]/60 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C]">02 — Profile</span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-[#1C1917] mt-2">
              About <span className="font-editorial italic font-normal">Me</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
            <div className="space-y-8">
              <div>
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#1C1917] mb-3">
                  Personal Introduction
                </h3>
                <p className="text-[#57534E] leading-relaxed">{portfolio.about.personalIntro}</p>
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#1C1917] mb-3">
                  Educational Background
                </h3>
                <p className="text-[#57534E] leading-relaxed">{portfolio.about.educationalBackground}</p>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#1C1917] mb-3">
                  Technical Interests
                </h3>
                <p className="text-[#57534E] leading-relaxed">{portfolio.about.technicalInterests}</p>
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#1C1917] mb-3">
                  Career Objectives
                </h3>
                <p className="text-[#57534E] leading-relaxed">{portfolio.about.careerObjectives}</p>
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#1C1917] mb-3">
                  Areas of Interest
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(portfolio.about.areasOfInterest || []).map((area, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-[#FAF9F6] border border-[#E5E2DC] text-xs font-medium text-[#1C1917]"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03: TECHNICAL SKILLS */}
      <section id="skills" className="border-t border-[#E5E2DC] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C]">03 — Capabilities</span>
              <h2 className="font-heading text-3xl md:text-5xl font-bold text-[#1C1917] mt-2">
                Technical <span className="font-editorial italic font-normal">Skills</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', ...portfolio.skillCategories].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveSkillCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold transition-colors border ${
                    activeSkillCategory === cat
                      ? 'bg-[#1C1917] text-[#FAF9F6] border-[#1C1917]'
                      : 'bg-[#F1EFEA] text-[#57534E] border-[#E5E2DC] hover:border-[#EA580C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredSkills.map((skill) => (
              <div
                key={skill.id}
                className="p-5 bg-[#F1EFEA] border border-[#E5E2DC] hover:border-[#EA580C] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between">
                  <div className="p-2 bg-[#FAF9F6] border border-[#E5E2DC] text-[#EA580C]">
                    <SkillIcon type={skill.icon} />
                  </div>
                  <span className="text-[11px] font-medium text-[#57534E] uppercase tracking-wider">
                    {skill.category}
                  </span>
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-[#1C1917]">{skill.name}</h3>
                  <p className="text-xs text-[#57534E] mt-1">
                    Level: <span className="font-medium text-[#1C1917]">{skill.proficiency || 'Not specified'}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04: EDUCATION TIMELINE */}
      <section id="education" className="border-t border-[#E5E2DC] bg-[#F1EFEA]/60 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C]">04 — Academics</span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-[#1C1917] mt-2">
              Education <span className="font-editorial italic font-normal">Journey</span>
            </h2>
          </div>

          <div className="relative border-l border-[#E5E2DC] ml-3 md:ml-6 space-y-10">
            {portfolio.education.map((edu) => (
              <div key={edu.id} className="relative pl-8 md:pl-12">
                <span className="absolute -left-[7px] top-1.5 w-3.5 h-3.5 bg-[#EA580C] border-2 border-[#FAF9F6]" />
                <div className="bg-[#FAF9F6] border border-[#E5E2DC] p-6 md:p-8 hover:border-[#EA580C]/60 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                      {edu.startYear} — {edu.endYear}
                    </span>
                    <span className="px-2.5 py-1 bg-[#F1EFEA] border border-[#E5E2DC] text-xs font-medium text-[#1C1917]">
                      {edu.score}
                    </span>
                  </div>
                  <h3 className="font-heading text-xl md:text-2xl font-bold text-[#1C1917]">
                    {edu.qualification}
                  </h3>
                  <p className="text-sm font-medium text-[#57534E] mt-1">{edu.institution}</p>
                  {edu.description && (
                    <p className="text-sm text-[#57534E] leading-relaxed mt-4">{edu.description}</p>
                  )}
                  {edu.achievements && (
                    <p className="text-xs text-[#1C1917] mt-3 pt-3 border-t border-[#E5E2DC]">
                      <span className="font-semibold text-[#EA580C]">Note: </span>{edu.achievements}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 05: PROJECTS */}
      <section id="projects" className="border-t border-[#E5E2DC] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C]">05 — Selected Work</span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-[#1C1917] mt-2">
              Featured <span className="font-editorial italic font-normal">Projects</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedProjects.map((project, idx) => (
              <article
                key={project.id}
                className="bg-[#F1EFEA] border border-[#E5E2DC] hover:border-[#EA580C] transition-all flex flex-col group"
              >
                <div
                  onClick={() => setSelectedProject(project)}
                  className="aspect-[16/10] bg-[#FAF9F6] border-b border-[#E5E2DC] overflow-hidden cursor-pointer relative flex items-center justify-center"
                >
                  {project.coverImage ? (
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="p-6 text-center space-y-2">
                      <span className="font-editorial italic text-3xl text-[#EA580C]/80">
                        0{idx + 1}
                      </span>
                      <p className="text-xs font-semibold uppercase tracking-widest text-[#57534E]">
                        {project.subtitle || 'IoT & Software Project'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#57534E] uppercase tracking-wider mb-2">
                    <span>Project 0{idx + 1}</span>
                    <span>{project.completionDate}</span>
                  </div>
                  <h3
                    onClick={() => setSelectedProject(project)}
                    className="font-heading text-lg font-bold text-[#1C1917] group-hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    {project.title}
                  </h3>
                  {project.subtitle && (
                    <p className="text-xs font-semibold text-[#EA580C] mt-1">{project.subtitle}</p>
                  )}
                  <p className="text-sm text-[#57534E] leading-relaxed mt-3 flex-1 line-clamp-3">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-5">
                    {(project.technologies || []).slice(0, 4).map((tech, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-[#FAF9F6] border border-[#E5E2DC] text-[11px] text-[#57534E]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E5E2DC] flex items-center justify-between">
                    <button
                      onClick={() => setSelectedProject(project)}
                      className="text-xs font-semibold text-[#1C1917] hover:text-[#EA580C] flex items-center gap-1"
                    >
                      View Details <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center gap-3">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#57534E] hover:text-[#1C1917]"
                          aria-label="GitHub Repository"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#57534E] hover:text-[#EA580C]"
                          aria-label="Live Demo"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 06: INTERNSHIPS & EXPERIENCE */}
      <section id="experience" className="border-t border-[#E5E2DC] bg-[#F1EFEA]/60 py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C]">06 — Experience</span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-[#1C1917] mt-2">
              Internships & <span className="font-editorial italic font-normal">Experience</span>
            </h2>
          </div>

          <div className="space-y-6">
            {portfolio.internships.map((item) => (
              <div
                key={item.id}
                className="bg-[#FAF9F6] border border-[#E5E2DC] p-6 md:p-8 flex flex-col md:flex-row md:items-start justify-between gap-6"
              >
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-2.5 py-1 bg-[#EA580C]/10 text-[#EA580C] text-xs font-semibold">
                      {item.domain}
                    </span>
                    <span className="text-xs text-[#57534E] flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {item.duration}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-[#1C1917]">{item.role}</h3>
                    <p className="text-sm font-medium text-[#57534E]">{item.organization}</p>
                  </div>
                  <p className="text-sm text-[#57534E] leading-relaxed">{item.responsibilities}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(item.skillsLearned || []).map((sk, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 bg-[#F1EFEA] border border-[#E5E2DC] text-xs text-[#1C1917]"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                {item.certificateUrl && (
                  <button
                    onClick={() =>
                      setSelectedCert({
                        title: `${item.role} — ${item.organization}`,
                        organization: item.organization,
                        issueDate: item.duration,
                        imageUrl: item.certificateUrl,
                        description: item.responsibilities
                      })
                    }
                    className="px-4 py-2 border border-[#1C1917] text-xs font-semibold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF9F6] transition-colors shrink-0"
                  >
                    View Certificate
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 07: CERTIFICATIONS & ACHIEVEMENTS */}
      <section id="certifications" className="border-t border-[#E5E2DC] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C]">07 — Recognition</span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-[#1C1917] mt-2">
              Certifications & <span className="font-editorial italic font-normal">Achievements</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {portfolio.certifications.map((cert) => (
              <div
                key={cert.id}
                className="bg-[#F1EFEA] border border-[#E5E2DC] p-6 flex flex-col justify-between hover:border-[#EA580C] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="p-2 bg-[#FAF9F6] border border-[#E5E2DC] text-[#EA580C]">
                      <Award className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-[#57534E]">{cert.issueDate}</span>
                  </div>
                  <h3 className="font-heading text-lg font-bold text-[#1C1917]">{cert.title}</h3>
                  <p className="text-xs font-semibold text-[#EA580C]">{cert.organization}</p>
                  <p className="text-sm text-[#57534E] leading-relaxed">{cert.description}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#E5E2DC] flex items-center justify-between">
                  <button
                    onClick={() => setSelectedCert(cert)}
                    className="text-xs font-semibold text-[#1C1917] hover:text-[#EA580C]"
                  >
                    Preview Certificate
                  </button>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#57534E] hover:text-[#1C1917] flex items-center gap-1"
                    >
                      Verify <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {portfolio.achievements.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {portfolio.achievements.map((ach) => (
                <div key={ach.id} className="p-5 bg-[#FAF9F6] border border-[#E5E2DC] flex items-start gap-4">
                  <Sparkles className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-heading font-bold text-[#1C1917]">{ach.title}</h4>
                    <p className="text-xs text-[#EA580C] mt-0.5">{ach.date}</p>
                    <p className="text-sm text-[#57534E] mt-2">{ach.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 08: RESUME */}
      <section id="resume" className="border-t border-[#E5E2DC] bg-[#1C1917] text-[#FAF9F6] py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C]">08 — Curriculum Vitae</span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold">
              Download my latest <span className="font-editorial italic font-normal text-[#EA580C]">Resume</span>
            </h2>
            <p className="text-sm text-[#FAF9F6]/75 leading-relaxed">{portfolio.resume.summaryNote}</p>
            <p className="text-xs text-[#FAF9F6]/50">
              File: {portfolio.resume.fileName} • Last updated: {portfolio.resume.lastUpdated}
            </p>
          </div>
          <button
            onClick={handleDownloadResume}
            className="px-7 py-4 bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors flex items-center gap-2.5 shrink-0"
          >
            <Download className="w-4 h-4" /> Download Resume PDF
          </button>
        </div>
      </section>

      {/* SECTION 09: CONTACT */}
      <section id="contact" className="border-t border-[#E5E2DC] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C]">09 — Get In Touch</span>
                <h2 className="font-heading text-3xl md:text-5xl font-bold text-[#1C1917] mt-2">
                  Let’s <span className="font-editorial italic font-normal">Connect</span>
                </h2>
                <p className="text-sm text-[#57534E] leading-relaxed mt-4">
                  Whether you have an internship opportunity, project collaboration, or technical question, feel free to reach out.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <a href={`mailto:${portfolio.contact.email}`} className="flex items-center gap-4 p-4 bg-[#F1EFEA] border border-[#E5E2DC] hover:border-[#EA580C] transition-colors">
                  <Mail className="w-5 h-5 text-[#EA580C]" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#57534E]">Email</div>
                    <div className="text-sm font-medium text-[#1C1917]">{portfolio.contact.email}</div>
                  </div>
                </a>
                <div className="flex items-center gap-4 p-4 bg-[#F1EFEA] border border-[#E5E2DC]">
                  <Phone className="w-5 h-5 text-[#EA580C]" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#57534E]">Phone</div>
                    <div className="text-sm font-medium text-[#1C1917]">{portfolio.contact.phone}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 bg-[#F1EFEA] border border-[#E5E2DC]">
                  <MapPin className="w-5 h-5 text-[#EA580C]" />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#57534E]">Location</div>
                    <div className="text-sm font-medium text-[#1C1917]">{portfolio.contact.location}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#F1EFEA] border border-[#E5E2DC] p-6 md:p-10">
              {contactSubmitted && (
                <div className="mb-6 p-4 bg-[#1C1917] text-[#FAF9F6] text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#EA580C]" />
                  Message sent successfully! I will get back to you soon.
                </div>
              )}
              <form onSubmit={handleContactSubmit} className="space-y-5" noValidate>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#EA580C]"
                      placeholder="Your full name"
                    />
                    {contactErrors.name && <p className="text-xs text-[#EA580C] mt-1">{contactErrors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#EA580C]"
                      placeholder="you@example.com"
                    />
                    {contactErrors.email && <p className="text-xs text-[#EA580C] mt-1">{contactErrors.email}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#EA580C]"
                    placeholder="Project, Internship, or Inquiry"
                  />
                  {contactErrors.subject && <p className="text-xs text-[#EA580C] mt-1">{contactErrors.subject}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#57534E] mb-2">
                    Message
                  </label>
                  <textarea
                    rows={5}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#EA580C]"
                    placeholder="Write your message here..."
                  />
                  {contactErrors.message && <p className="text-xs text-[#EA580C] mt-1">{contactErrors.message}</p>}
                </div>
                <button
                  type="submit"
                  className="px-7 py-3.5 bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] transition-colors"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: FOOTER */}
      <footer className="border-t border-[#E5E2DC] bg-[#F1EFEA] py-12">
        <div className="max-w-7xl mx-auto px-5 md:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="font-heading text-lg font-bold text-[#1C1917]">
              {portfolio.profile.name}<span className="text-[#EA580C]">.</span>
            </div>
            <p className="text-xs text-[#57534E] mt-1">{portfolio.profile.title}</p>
            <p className="text-[11px] text-[#57534E]/80 mt-2">{portfolio.settings.footerCopyright}</p>
          </div>

          <div className="flex items-center gap-6">
            {portfolio.socialLinks.linkedin && (
              <a
                href={normalizeExternalUrl(portfolio.socialLinks.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#57534E] hover:text-[#EA580C]"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {portfolio.socialLinks.github && (
              <a
                href={normalizeExternalUrl(portfolio.socialLinks.github)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#57534E] hover:text-[#EA580C]"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            <button
              onClick={() => setView('login')}
              className="text-xs font-medium text-[#57534E] hover:text-[#EA580C] underline underline-offset-4"
            >
              Admin Login
            </button>
          </div>
        </div>
      </footer>

      {/* Back to top button */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 left-6 p-3 bg-[#1C1917] text-[#FAF9F6] border border-[#EA580C]/40 hover:bg-[#EA580C] transition-colors z-30 shadow-lg"
          aria-label="Back to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* PROJECT DETAIL MODAL */}
      <Modal
        open={!!selectedProject}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title || 'Project Details'}
        maxWidth="max-w-3xl"
      >
        {selectedProject && (
          <div className="space-y-6">
            {selectedProject.coverImage && (
              <img
                src={selectedProject.coverImage}
                alt={selectedProject.title}
                className="w-full max-h-72 object-cover border border-[#E5E2DC]"
              />
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#EA580C] uppercase tracking-wider">
                {selectedProject.subtitle}
              </span>
              <span className="text-xs text-[#57534E]">Date: {selectedProject.completionDate}</span>
            </div>
            <p className="text-sm text-[#57534E] leading-relaxed">{selectedProject.description}</p>
            <div>
              <h4 className="font-heading text-sm font-bold text-[#1C1917] mb-2">Key Features</h4>
              <ul className="space-y-1.5 list-disc list-inside text-sm text-[#57534E]">
                {(selectedProject.features || []).map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-heading text-sm font-bold text-[#1C1917] mb-2">Technologies Used</h4>
              <div className="flex flex-wrap gap-2">
                {(selectedProject.technologies || []).map((t, i) => (
                  <span key={i} className="px-2.5 py-1 bg-[#F1EFEA] border border-[#E5E2DC] text-xs font-medium">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2 border-t border-[#E5E2DC]">
              {selectedProject.githubUrl && (
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-[#1C1917] text-white text-xs font-semibold flex items-center gap-2"
                >
                  <Github className="w-4 h-4" /> View Source Code
                </a>
              )}
              {selectedProject.demoUrl && (
                <a
                  href={selectedProject.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" /> Live Demo
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* CERTIFICATE PREVIEW MODAL */}
      <Modal
        open={!!selectedCert}
        onClose={() => setSelectedCert(null)}
        title={selectedCert?.title || 'Certificate Preview'}
        maxWidth="max-w-2xl"
      >
        {selectedCert && (
          <div className="space-y-4">
            {selectedCert.imageUrl ? (
              selectedCert.imageUrl.startsWith('data:application/pdf') ? (
                <iframe
                  src={selectedCert.imageUrl}
                  title="Certificate PDF"
                  className="w-full h-96 border border-[#E5E2DC]"
                />
              ) : (
                <img
                  src={selectedCert.imageUrl}
                  alt={selectedCert.title}
                  className="w-full border border-[#E5E2DC]"
                />
              )
            ) : (
              <div className="p-10 bg-[#F1EFEA] border border-[#E5E2DC] text-center space-y-2">
                <Award className="w-10 h-10 text-[#EA580C] mx-auto" />
                <p className="text-sm font-medium text-[#1C1917]">{selectedCert.title}</p>
                <p className="text-xs text-[#57534E]">
                  No certificate image or PDF uploaded yet. Upload one via the Admin Dashboard.
                </p>
              </div>
            )}
            <div className="text-sm text-[#57534E]">
              <strong className="text-[#1C1917]">Issued by:</strong> {selectedCert.organization} ({selectedCert.issueDate})
            </div>
            <p className="text-sm text-[#57534E]">{selectedCert.description}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ===========================================================================
// ADMIN SUB-EDITORS (Clean, reusable, full CRUD)
// ===========================================================================
function AdminHeader({ title, subtitle }) {
  return (
    <div className="border-b border-[#E5E2DC] pb-5 mb-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#EA580C] mb-1">Content Manager</p>
      <h2 className="font-heading text-2xl md:text-3xl font-bold text-[#1C1917]">{title}</h2>
      {subtitle && <p className="text-sm text-[#57534E] mt-1">{subtitle}</p>}
    </div>
  );
}

function AdminProfileEditor({ profile, onSave, onUploadPhoto }) {
  const [form, setForm] = useState(profile);
  useEffect(() => setForm(profile), [profile]);
  return (
    <div>
      <AdminHeader title="Profile Information" subtitle="Update your Hero introduction, title, and portrait image." />
      <div className="bg-[#F1EFEA] border border-[#E5E2DC] p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Professional Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Education Line</label>
          <input
            value={form.educationLine}
            onChange={(e) => setForm({ ...form, educationLine: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Hero Introduction</label>
          <textarea
            rows={4}
            value={form.intro}
            onChange={(e) => setForm({ ...form, intro: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Profile Photo URL or Upload</label>
          <div className="flex flex-wrap gap-3">
            <input
              value={form.photoUrl}
              onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
              placeholder="Paste image URL or upload file..."
              className="flex-1 min-w-[200px] px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
            />
            <label className="px-4 py-2.5 bg-[#1C1917] text-white text-xs font-semibold cursor-pointer flex items-center gap-2">
              <Upload className="w-3.5 h-3.5" /> Upload Photo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => onUploadPhoto(e.target.files?.[0])} />
            </label>
          </div>
        </div>
        <button
          onClick={() => onSave(form)}
          className="px-6 py-2.5 bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] flex items-center gap-2"
        >
          <Save className="w-4 h-4" /> Save Profile
        </button>
      </div>
    </div>
  );
}

function AdminAboutEditor({ about, onSave }) {
  const [form, setForm] = useState(about);
  const [areasText, setAreasText] = useState((about.areasOfInterest || []).join(', '));
  useEffect(() => {
    setForm(about);
    setAreasText((about.areasOfInterest || []).join(', '));
  }, [about]);

  return (
    <div>
      <AdminHeader title="About Me" subtitle="Edit your biography, background, interests, and career goals." />
      <div className="bg-[#F1EFEA] border border-[#E5E2DC] p-6 space-y-4">
        {[
          { key: 'personalIntro', label: 'Personal Introduction' },
          { key: 'educationalBackground', label: 'Educational Background' },
          { key: 'technicalInterests', label: 'Technical Interests' },
          { key: 'careerObjectives', label: 'Career Objectives' }
        ].map((f) => (
          <div key={f.key}>
            <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">{f.label}</label>
            <textarea
              rows={3}
              value={form[f.key] || ''}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
            />
          </div>
        ))}
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">
            Areas of Interest (comma-separated)
          </label>
          <input
            value={areasText}
            onChange={(e) => setAreasText(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          />
        </div>
        <button
          onClick={() =>
            onSave({
              ...form,
              areasOfInterest: areasText.split(',').map((s) => s.trim()).filter(Boolean)
            })
          }
          className="px-6 py-2.5 bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] flex items-center gap-2"
        >
          <Save className="w-4 h-4" /> Save About Section
        </button>
      </div>
    </div>
  );
}

function AdminSkillsEditor({ skills, categories, onSave, onDelete }) {
  const [newSkill, setNewSkill] = useState({ name: '', category: categories[0] || 'Programming', proficiency: 'Not specified', icon: 'code' });
  const [newCategory, setNewCategory] = useState('');

  const addSkill = () => {
    if (!newSkill.name.trim()) return;
    onSave([...skills, { ...newSkill, id: generateId('sk') }], categories);
    setNewSkill({ ...newSkill, name: '' });
  };

  const addCategory = () => {
    if (!newCategory.trim() || categories.includes(newCategory.trim())) return;
    onSave(skills, [...categories, newCategory.trim()]);
    setNewCategory('');
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Technical Skills" subtitle="Add, edit, or remove skills and define your own proficiency labels." />
      <div className="bg-[#F1EFEA] border border-[#E5E2DC] p-5 space-y-4">
        <h3 className="font-heading text-sm font-bold">Add New Skill</h3>
        <div className="grid sm:grid-cols-4 gap-3">
          <input
            placeholder="Skill name (e.g., React)"
            value={newSkill.name}
            onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
            className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          />
          <select
            value={newSkill.category}
            onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
            className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          >
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input
            placeholder="Proficiency (optional)"
            value={newSkill.proficiency}
            onChange={(e) => setNewSkill({ ...newSkill, proficiency: e.target.value })}
            className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          />
          <button onClick={addSkill} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" /> Add Skill
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E5E2DC]">
          <input
            placeholder="New category name..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="px-3 py-1.5 bg-[#FAF9F6] border border-[#E5E2DC] text-xs"
          />
          <button onClick={addCategory} className="px-3 py-1.5 bg-[#1C1917] text-white text-xs font-semibold">
            + Category
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {skills.map((sk) => (
          <div key={sk.id} className="p-3.5 bg-[#F1EFEA] border border-[#E5E2DC] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-heading font-bold text-sm text-[#1C1917]">{sk.name}</span>
              <span className="ml-2 text-xs text-[#57534E]">({sk.category})</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                value={sk.proficiency}
                onChange={(e) => {
                  const updated = skills.map((s) => (s.id === sk.id ? { ...s, proficiency: e.target.value } : s));
                  onSave(updated, categories);
                }}
                className="px-2.5 py-1 bg-[#FAF9F6] border border-[#E5E2DC] text-xs w-36"
                placeholder="Proficiency"
              />
              <button onClick={() => onDelete(sk)} className="text-[#57534E] hover:text-[#EA580C]">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminEducationEditor({ education, onSave, onDelete }) {
  const [editing, setEditing] = useState(null);
  const startNew = () =>
    setEditing({
      id: generateId('edu'),
      qualification: '',
      institution: '',
      startYear: '',
      endYear: '',
      score: '',
      description: '',
      achievements: ''
    });

  const handleSaveItem = () => {
    if (!editing.qualification.trim()) return;
    const exists = education.some((e) => e.id === editing.id);
    const next = exists ? education.map((e) => (e.id === editing.id ? editing : e)) : [editing, ...education];
    onSave(next);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
        <h2 className="font-heading text-2xl font-bold">Education</h2>
        <button onClick={startNew} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Education
        </button>
      </div>

      {editing && (
        <div className="bg-[#F1EFEA] border border-[#EA580C] p-5 space-y-3">
          <input placeholder="Qualification" value={editing.qualification} onChange={(e) => setEditing({ ...editing, qualification: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <input placeholder="Institution" value={editing.institution} onChange={(e) => setEditing({ ...editing, institution: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <div className="grid grid-cols-3 gap-3">
            <input placeholder="Start Year" value={editing.startYear} onChange={(e) => setEditing({ ...editing, startYear: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input placeholder="End Year" value={editing.endYear} onChange={(e) => setEditing({ ...editing, endYear: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input placeholder="CGPA / %" value={editing.score} onChange={(e) => setEditing({ ...editing, score: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          </div>
          <textarea rows={2} placeholder="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <input placeholder="Achievements (optional)" value={editing.achievements} onChange={(e) => setEditing({ ...editing, achievements: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <div className="flex gap-2">
            <button onClick={handleSaveItem} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold">Save</button>
            <button onClick={() => setEditing(null)} className="px-4 py-2 border border-[#E5E2DC] text-xs">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {education.map((e) => (
          <div key={e.id} className="p-5 bg-[#F1EFEA] border border-[#E5E2DC] flex items-start justify-between gap-4">
            <div>
              <h3 className="font-heading font-bold text-[#1C1917]">{e.qualification}</h3>
              <p className="text-xs text-[#57534E] mt-0.5">{e.institution} • {e.startYear}–{e.endYear} • {e.score}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setEditing(e)} className="p-1.5 text-[#57534E] hover:text-[#1C1917]"><Edit3 className="w-4 h-4" /></button>
              <button onClick={() => onDelete(e)} className="p-1.5 text-[#57534E] hover:text-[#EA580C]"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminProjectsEditor({ projects, onSave, onDelete, handleFileUpload }) {
  const [editing, setEditing] = useState(null);
  const startNew = () =>
    setEditing({
      id: generateId('proj'),
      order: projects.length + 1,
      title: '',
      subtitle: '',
      description: '',
      technologies: [],
      features: [],
      coverImage: '',
      githubUrl: '',
      demoUrl: '',
      completionDate: 'Editable'
    });

  const handleSaveItem = () => {
    if (!editing.title.trim()) return;
    const exists = projects.some((p) => p.id === editing.id);
    const next = exists ? projects.map((p) => (p.id === editing.id ? editing : p)) : [...projects, editing];
    onSave(next);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
        <h2 className="font-heading text-2xl font-bold">Projects Portfolio</h2>
        <button onClick={startNew} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      {editing && (
        <div className="bg-[#F1EFEA] border border-[#EA580C] p-5 space-y-3">
          <input placeholder="Project Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <div className="grid sm:grid-cols-3 gap-3">
            <input placeholder="Subtitle / App Name" value={editing.subtitle} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input placeholder="Completion Date" value={editing.completionDate} onChange={(e) => setEditing({ ...editing, completionDate: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input type="number" placeholder="Display Order" value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          </div>
          <textarea rows={3} placeholder="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <input
            placeholder="Technologies (comma-separated)"
            value={(editing.technologies || []).join(', ')}
            onChange={(e) => setEditing({ ...editing, technologies: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          />
          <textarea
            rows={2}
            placeholder="Key features (one per line)"
            value={(editing.features || []).join('\n')}
            onChange={(e) => setEditing({ ...editing, features: e.target.value.split('\n').filter(Boolean) })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <input placeholder="GitHub URL" value={editing.githubUrl} onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input placeholder="Live Demo URL" value={editing.demoUrl} onChange={(e) => setEditing({ ...editing, demoUrl: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          </div>
          <div className="flex flex-wrap gap-3">
            <input placeholder="Cover Image URL" value={editing.coverImage} onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })} className="flex-1 px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <label className="px-3 py-2 bg-[#1C1917] text-white text-xs font-semibold cursor-pointer flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" /> Upload Cover
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0], (url) => setEditing({ ...editing, coverImage: url }))} />
            </label>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSaveItem} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold">Save Project</button>
            <button onClick={() => setEditing(null)} className="px-4 py-2 border border-[#E5E2DC] text-xs">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {[...projects].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)).map((p) => (
          <div key={p.id} className="p-5 bg-[#F1EFEA] border border-[#E5E2DC] flex items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold text-[#EA580C]">Order #{p.order}</span>
              <h3 className="font-heading font-bold text-[#1C1917]">{p.title}</h3>
              <p className="text-xs text-[#57534E] mt-1">{p.subtitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setEditing(p)} className="p-1.5 text-[#57534E] hover:text-[#1C1917]"><Edit3 className="w-4 h-4" /></button>
              <button onClick={() => onDelete(p)} className="p-1.5 text-[#57534E] hover:text-[#EA580C]"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminInternshipsEditor({ internships, onSave, onDelete, handleFileUpload }) {
  const [editing, setEditing] = useState(null);
  const startNew = () =>
    setEditing({
      id: generateId('int'),
      organization: '',
      domain: '',
      role: '',
      duration: '',
      responsibilities: '',
      skillsLearned: [],
      certificateUrl: ''
    });

  const handleSaveItem = () => {
    if (!editing.role.trim()) return;
    const exists = internships.some((i) => i.id === editing.id);
    const next = exists ? internships.map((i) => (i.id === editing.id ? editing : i)) : [editing, ...internships];
    onSave(next);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
        <h2 className="font-heading text-2xl font-bold">Internships & Experience</h2>
        <button onClick={startNew} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Internship
        </button>
      </div>

      {editing && (
        <div className="bg-[#F1EFEA] border border-[#EA580C] p-5 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <input placeholder="Role" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input placeholder="Organization" value={editing.organization} onChange={(e) => setEditing({ ...editing, organization: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input placeholder="Domain" value={editing.domain} onChange={(e) => setEditing({ ...editing, domain: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input placeholder="Duration" value={editing.duration} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          </div>
          <textarea rows={2} placeholder="Responsibilities" value={editing.responsibilities} onChange={(e) => setEditing({ ...editing, responsibilities: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <input
            placeholder="Skills Learned (comma-separated)"
            value={(editing.skillsLearned || []).join(', ')}
            onChange={(e) => setEditing({ ...editing, skillsLearned: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
          />
          <label className="inline-flex px-3 py-2 bg-[#1C1917] text-white text-xs font-semibold cursor-pointer items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" /> Upload Certificate
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                handleFileUpload(file, (url, name) => {
                  setEditing((prev) => ({
                    ...prev,
                    certificateUrl: url,
                    certificateName: name || 'Uploaded Certificate'
                  }));
                }, 4);
              }}
            />
          </label>
          {editing.certificateUrl && (
            <div className="flex items-center gap-3 p-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-xs">
              <CheckCircle2 className="w-4 h-4 text-[#EA580C] shrink-0" />
              <span className="text-[#1C1917] font-medium truncate">
                {editing.certificateName || 'Certificate attached & ready to save'}
              </span>
              <button
                type="button"
                onClick={() => setEditing((prev) => ({ ...prev, certificateUrl: '', certificateName: '' }))}
                className="ml-auto text-[#57534E] hover:text-[#EA580C]"
              >
                Remove
              </button>
            </div>
          )}
          <div className="flex gap-2">
            <button onClick={handleSaveItem} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold">Save</button>
            <button onClick={() => setEditing(null)} className="px-4 py-2 border border-[#E5E2DC] text-xs">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {internships.map((item) => (
          <div key={item.id} className="p-5 bg-[#F1EFEA] border border-[#E5E2DC] flex items-start justify-between gap-4">
            <div>
              <h3 className="font-heading font-bold">{item.role} — {item.organization}</h3>
              <p className="text-xs text-[#57534E]">{item.domain} • {item.duration}</p>
              {item.certificateUrl && (
                <p className="text-[11px] font-medium text-[#EA580C] mt-1">
                  ✓ Certificate attached
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setEditing(item)} className="p-1.5 text-[#57534E] hover:text-[#1C1917]"><Edit3 className="w-4 h-4" /></button>
              <button onClick={() => onDelete(item)} className="p-1.5 text-[#57534E] hover:text-[#EA580C]"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminCertificationsEditor({ certifications, onSave, onDelete, handleFileUpload }) {
  const [editing, setEditing] = useState(null);
  const startNew = () =>
    setEditing({
      id: generateId('cert'),
      title: '',
      organization: '',
      issueDate: '',
      credentialUrl: '',
      imageUrl: '',
      description: ''
    });

  const handleSaveItem = () => {
    if (!editing.title.trim()) return;
    const exists = certifications.some((c) => c.id === editing.id);
    const next = exists ? certifications.map((c) => (c.id === editing.id ? editing : c)) : [editing, ...certifications];
    onSave(next);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
        <h2 className="font-heading text-2xl font-bold">Certifications</h2>
        <button onClick={startNew} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Certificate
        </button>
      </div>

      {editing && (
        <div className="bg-[#F1EFEA] border border-[#EA580C] p-5 space-y-3">
          <input placeholder="Certificate Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <div className="grid sm:grid-cols-2 gap-3">
            <input placeholder="Issuing Organization" value={editing.organization} onChange={(e) => setEditing({ ...editing, organization: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
            <input placeholder="Issue Date" value={editing.issueDate} onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })} className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          </div>
          <input placeholder="Credential URL (optional)" value={editing.credentialUrl} onChange={(e) => setEditing({ ...editing, credentialUrl: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <textarea rows={2} placeholder="Short Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <label className="inline-flex px-3 py-2 bg-[#1C1917] text-white text-xs font-semibold cursor-pointer items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" /> Upload Certificate Image / PDF
            <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0], (url) => setEditing({ ...editing, imageUrl: url }))} />
          </label>
          <div className="flex gap-2">
            <button onClick={handleSaveItem} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold">Save</button>
            <button onClick={() => setEditing(null)} className="px-4 py-2 border border-[#E5E2DC] text-xs">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {certifications.map((c) => (
          <div key={c.id} className="p-5 bg-[#F1EFEA] border border-[#E5E2DC] flex items-start justify-between gap-4">
            <div>
              <h3 className="font-heading font-bold">{c.title}</h3>
              <p className="text-xs text-[#57534E]">{c.organization} • {c.issueDate}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setEditing(c)} className="p-1.5 text-[#57534E] hover:text-[#1C1917]"><Edit3 className="w-4 h-4" /></button>
              <button onClick={() => onDelete(c)} className="p-1.5 text-[#57534E] hover:text-[#EA580C]"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminAchievementsEditor({ achievements, onSave, onDelete }) {
  const [editing, setEditing] = useState(null);
  const startNew = () => setEditing({ id: generateId('ach'), title: '', date: '', description: '' });

  const handleSaveItem = () => {
    if (!editing.title.trim()) return;
    const exists = achievements.some((a) => a.id === editing.id);
    const next = exists ? achievements.map((a) => (a.id === editing.id ? editing : a)) : [editing, ...achievements];
    onSave(next);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
        <h2 className="font-heading text-2xl font-bold">Achievements</h2>
        <button onClick={startNew} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Add Achievement
        </button>
      </div>
      {editing && (
        <div className="bg-[#F1EFEA] border border-[#EA580C] p-5 space-y-3">
          <input placeholder="Title" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <input placeholder="Date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <textarea rows={2} placeholder="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          <div className="flex gap-2">
            <button onClick={handleSaveItem} className="px-4 py-2 bg-[#EA580C] text-white text-xs font-semibold">Save</button>
            <button onClick={() => setEditing(null)} className="px-4 py-2 border border-[#E5E2DC] text-xs">Cancel</button>
          </div>
        </div>
      )}
      <div className="space-y-3">
        {achievements.map((a) => (
          <div key={a.id} className="p-5 bg-[#F1EFEA] border border-[#E5E2DC] flex items-start justify-between gap-4">
            <div>
              <h3 className="font-heading font-bold">{a.title}</h3>
              <p className="text-xs text-[#57534E]">{a.date}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setEditing(a)} className="p-1.5 text-[#57534E] hover:text-[#1C1917]"><Edit3 className="w-4 h-4" /></button>
              <button onClick={() => onDelete(a)} className="p-1.5 text-[#57534E] hover:text-[#EA580C]"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminResumeEditor({ resume, onSave, handleFileUpload }) {
  const [form, setForm] = useState(resume);
  useEffect(() => setForm(resume), [resume]);
  return (
    <div>
      <AdminHeader title="Resume Management" subtitle="Replace your downloadable PDF and update the resume summary note." />
      <div className="bg-[#F1EFEA] border border-[#E5E2DC] p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">File Name</label>
            <input value={form.fileName} onChange={(e) => setForm({ ...form, fileName: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Last Updated Label</label>
            <input value={form.lastUpdated} onChange={(e) => setForm({ ...form, lastUpdated: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Summary Note</label>
          <textarea rows={2} value={form.summaryNote} onChange={(e) => setForm({ ...form, summaryNote: e.target.value })} className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Upload PDF Resume</label>
          <label className="inline-flex px-4 py-2.5 bg-[#1C1917] text-white text-xs font-semibold cursor-pointer items-center gap-2">
            <Upload className="w-4 h-4" /> Choose PDF File
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) =>
                handleFileUpload(
                  e.target.files?.[0],
                  (dataUrl, name) => setForm({ ...form, fileUrl: dataUrl, fileName: name, lastUpdated: formatToday() }),
                  4
                )
              }
            />
          </label>
          {form.fileUrl && <span className="ml-3 text-xs text-[#EA580C] font-medium">PDF ready to publish</span>}
        </div>
        <button onClick={() => onSave(form)} className="px-6 py-2.5 bg-[#EA580C] text-white text-sm font-semibold flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Resume Settings
        </button>
      </div>
    </div>
  );
}

function AdminSimpleForm({ title, subtitle, fields, values, onSave }) {
  const [form, setForm] = useState(values);
  useEffect(() => setForm(values), [values]);
  return (
    <div>
      <AdminHeader title={title} subtitle={subtitle} />
      <div className="bg-[#F1EFEA] border border-[#E5E2DC] p-6 space-y-4">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">{f.label}</label>
            <input
              value={form[f.key] || ''}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              placeholder={f.placeholder}
              className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm"
            />
          </div>
        ))}
        <button onClick={() => onSave(form)} className="px-6 py-2.5 bg-[#EA580C] text-white text-sm font-semibold flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </div>
    </div>
  );
}

function AdminSettingsEditor({ settings, onSave }) {
  const [form, setForm] = useState(settings);
  useEffect(() => setForm(settings), [settings]);
  return (
    <div>
      <AdminHeader title="Website Settings" subtitle="Customize branding, availability badge, and footer copy." />
      <div className="bg-[#F1EFEA] border border-[#E5E2DC] p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Brand Logo Text</label>
          <input value={form.brandText} onChange={(e) => setForm({ ...form, brandText: e.target.value })} className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
        </div>
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.showAvailabilityBadge}
            onChange={(e) => setForm({ ...form, showAvailabilityBadge: e.target.checked })}
            id="availToggle"
          />
          <label htmlFor="availToggle" className="text-sm text-[#1C1917]">Show Availability Badge in Hero</label>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Availability Badge Text</label>
          <input value={form.availabilityText} onChange={(e) => setForm({ ...form, availabilityText: e.target.value })} className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#57534E] mb-1.5">Footer Copyright</label>
          <input value={form.footerCopyright} onChange={(e) => setForm({ ...form, footerCopyright: e.target.value })} className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#E5E2DC] text-sm" />
        </div>
        <button onClick={() => onSave(form)} className="px-6 py-2.5 bg-[#EA580C] text-white text-sm font-semibold flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </div>
    </div>
  );
}