'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { FiSearch, FiMic, FiMapPin, FiClock, FiDollarSign, FiStar, FiBriefcase, FiUser, FiUsers, FiMessageSquare, FiHome, FiSettings, FiFlag, FiCheck, FiX, FiChevronLeft, FiChevronRight, FiPlus, FiPhone, FiMail, FiGlobe } from 'react-icons/fi'
import { MdPlumbing, MdElectricalServices, MdLocalShipping, MdCleaningServices, MdSecurity, MdRestaurant, MdYard, MdFormatPaint, MdCarpenter, MdWork } from 'react-icons/md'
import { BsStarFill, BsChatDots, BsBellFill, BsGeoAltFill } from 'react-icons/bs'

// ---- CONSTANTS ----
const AGENT_IDS = {
  JOB_SEARCH: '699dd15b312228fd8d64d91e',
  JOB_POSTING: '699dd15b312228fd8d64d920',
  ADMIN_INSIGHTS: '699dd15bd6de05974a3c6d15',
} as const

const THEME_VARS = {
  '--background': '35 29% 95%',
  '--foreground': '30 22% 14%',
  '--card': '35 29% 92%',
  '--card-foreground': '30 22% 14%',
  '--primary': '27 61% 26%',
  '--primary-foreground': '35 29% 98%',
  '--secondary': '35 20% 88%',
  '--secondary-foreground': '30 22% 18%',
  '--accent': '43 75% 38%',
  '--accent-foreground': '35 29% 98%',
  '--destructive': '0 84% 60%',
  '--muted': '35 15% 85%',
  '--muted-foreground': '30 20% 45%',
  '--border': '27 61% 26%',
  '--input': '35 15% 75%',
  '--ring': '27 61% 26%',
} as const

const LANGUAGES = [
  { code: 'en-IN', label: 'English', short: 'EN' },
  { code: 'hi-IN', label: 'Hindi', short: 'HI' },
  { code: 'ta-IN', label: 'Tamil', short: 'TA' },
  { code: 'te-IN', label: 'Telugu', short: 'TE' },
  { code: 'bn-IN', label: 'Bengali', short: 'BN' },
  { code: 'mr-IN', label: 'Marathi', short: 'MR' },
]

// ---- TYPE DEFINITIONS ----
type Role = 'none' | 'worker' | 'employer' | 'admin'
type WorkerTab = 'home' | 'applications' | 'chat' | 'profile'
type EmployerTab = 'home' | 'myjobs' | 'chat' | 'profile'
type AdminSection = 'dashboard' | 'users' | 'jobs' | 'reviews' | 'insights'

interface JobListing {
  id: string
  title: string
  employer: string
  category: string
  pay: string
  distance: string
  rating: number
  location: string
  status: 'active' | 'closed'
  applicants: number
  description: string
  postedDate: string
  duration: string
}

interface WorkerProfile {
  id: string
  name: string
  phone: string
  location: string
  skills: string[]
  experience: string
  rating: number
  available: boolean
  avatar: string
}

interface Application {
  id: string
  jobTitle: string
  employer: string
  status: 'pending' | 'accepted' | 'rejected'
  appliedDate: string
}

interface ChatThread {
  id: string
  name: string
  lastMessage: string
  timestamp: string
  unread: number
  avatar: string
}

interface AdminUser {
  id: string
  name: string
  role: 'worker' | 'employer'
  phone: string
  status: 'active' | 'suspended' | 'pending'
  joinDate: string
  location: string
}

interface JobSearchResult {
  job_type?: string
  skills?: string[]
  location_intent?: string
  urgency?: string
  pay_preference?: string
  original_language?: string
  translated_query?: string
  search_summary?: string
}

interface JobPostingResult {
  job_title?: string
  job_category?: string
  description?: string
  required_skills?: string[]
  working_hours?: string
  payment?: string
  job_duration?: string
  workers_needed?: string
  location_description?: string
  original_language?: string
  missing_info?: string[]
  posting_summary?: string
}

interface AdminInsightsResult {
  insight_title?: string
  summary?: string
  key_metrics?: string[]
  details?: string
  recommendations?: string[]
  data_limitations?: string
}

// ---- MOCK DATA ----
const MOCK_JOBS: JobListing[] = [
  { id: '1', title: 'Plumber for Bathroom Repair', employer: 'Sharma Construction', category: 'plumber', pay: '800-1200/day', distance: '2.3 km', rating: 4.5, location: 'Lajpat Nagar, Delhi', status: 'active', applicants: 5, description: 'Need experienced plumber for bathroom pipe repair and fixture installation.', postedDate: '2 hours ago', duration: 'one_time' },
  { id: '2', title: 'Electrician for Office Wiring', employer: 'Gupta Enterprises', category: 'electrician', pay: '1000-1500/day', distance: '4.1 km', rating: 4.2, location: 'Nehru Place, Delhi', status: 'active', applicants: 3, description: 'Complete office rewiring for a 2000 sq ft commercial space.', postedDate: '5 hours ago', duration: 'weekly' },
  { id: '3', title: 'Driver for Delivery Route', employer: 'QuickShip Logistics', category: 'driver', pay: '15000/month', distance: '6.5 km', rating: 4.7, location: 'Okhla Industrial Area', status: 'active', applicants: 12, description: 'Full time delivery driver needed with valid license and experience.', postedDate: '1 day ago', duration: 'permanent' },
  { id: '4', title: 'House Help - Full Time', employer: 'Mrs. Verma', category: 'house_help', pay: '12000/month', distance: '1.8 km', rating: 4.8, location: 'Greater Kailash, Delhi', status: 'active', applicants: 8, description: 'Full-time house helper for cooking, cleaning, and general household tasks.', postedDate: '3 hours ago', duration: 'permanent' },
  { id: '5', title: 'Sweeper for Society Complex', employer: 'Green Valley RWA', category: 'sweeper', pay: '10000/month', distance: '3.2 km', rating: 4.0, location: 'Vasant Kunj, Delhi', status: 'active', applicants: 4, description: 'Daily sweeping and cleaning for residential society complex.', postedDate: '6 hours ago', duration: 'monthly' },
  { id: '6', title: 'Night Watchman Required', employer: 'Mahindra Warehouse', category: 'watchman', pay: '11000/month', distance: '8.0 km', rating: 3.9, location: 'Manesar, Gurugram', status: 'active', applicants: 6, description: 'Night shift security guard for warehouse complex. 10 PM - 6 AM.', postedDate: '1 day ago', duration: 'permanent' },
  { id: '7', title: 'Cook for Restaurant', employer: 'Dilli Tadka Restaurant', category: 'cook', pay: '18000/month', distance: '5.5 km', rating: 4.6, location: 'Connaught Place, Delhi', status: 'active', applicants: 7, description: 'Experienced cook for North Indian cuisine restaurant.', postedDate: '12 hours ago', duration: 'permanent' },
  { id: '8', title: 'Gardener for Bungalow', employer: 'Mr. Kapoor', category: 'gardener', pay: '600/day', distance: '3.7 km', rating: 4.3, location: 'Defence Colony, Delhi', status: 'active', applicants: 2, description: 'Weekly gardening and lawn maintenance for a large bungalow garden.', postedDate: '2 days ago', duration: 'weekly' },
  { id: '9', title: 'Painter for 3BHK Flat', employer: 'Singh Properties', category: 'painting', pay: '900-1400/day', distance: '4.9 km', rating: 4.1, location: 'Dwarka Sector 12, Delhi', status: 'active', applicants: 9, description: 'Interior painting for a 3BHK apartment. Walls and ceiling.', postedDate: '4 hours ago', duration: 'one_time' },
  { id: '10', title: 'Carpenter for Furniture', employer: 'HomeStyle Interiors', category: 'carpentry', pay: '1200-1800/day', distance: '7.2 km', rating: 4.4, location: 'Saket, Delhi', status: 'active', applicants: 3, description: 'Custom wardrobe and kitchen cabinet construction.', postedDate: '1 day ago', duration: 'weekly' },
]

const MOCK_APPLICATIONS: Application[] = [
  { id: '1', jobTitle: 'Plumber for Bathroom Repair', employer: 'Sharma Construction', status: 'accepted', appliedDate: '2 days ago' },
  { id: '2', jobTitle: 'Electrician for Office Wiring', employer: 'Gupta Enterprises', status: 'pending', appliedDate: '1 day ago' },
  { id: '3', jobTitle: 'Driver for Delivery Route', employer: 'QuickShip Logistics', status: 'rejected', appliedDate: '3 days ago' },
  { id: '4', jobTitle: 'House Help - Full Time', employer: 'Mrs. Verma', status: 'pending', appliedDate: '5 hours ago' },
]

const MOCK_CHATS: ChatThread[] = [
  { id: '1', name: 'Sharma Construction', lastMessage: 'Can you come tomorrow at 9 AM?', timestamp: '10:30 AM', unread: 2, avatar: 'SC' },
  { id: '2', name: 'Mrs. Verma', lastMessage: 'Thank you for applying!', timestamp: 'Yesterday', unread: 0, avatar: 'MV' },
  { id: '3', name: 'QuickShip Logistics', lastMessage: 'We need your documents.', timestamp: '2 days ago', unread: 1, avatar: 'QL' },
]

const MOCK_ADMIN_USERS: AdminUser[] = [
  { id: '1', name: 'Rajesh Kumar', role: 'worker', phone: '+91 98765 43210', status: 'active', joinDate: '15 Jan 2025', location: 'Delhi' },
  { id: '2', name: 'Priya Sharma', role: 'employer', phone: '+91 87654 32109', status: 'active', joinDate: '20 Jan 2025', location: 'Gurugram' },
  { id: '3', name: 'Amit Singh', role: 'worker', phone: '+91 76543 21098', status: 'pending', joinDate: '22 Jan 2025', location: 'Noida' },
  { id: '4', name: 'Neha Gupta', role: 'employer', phone: '+91 65432 10987', status: 'suspended', joinDate: '10 Jan 2025', location: 'Delhi' },
  { id: '5', name: 'Suresh Yadav', role: 'worker', phone: '+91 54321 09876', status: 'active', joinDate: '18 Jan 2025', location: 'Faridabad' },
  { id: '6', name: 'Meena Devi', role: 'worker', phone: '+91 43210 98765', status: 'active', joinDate: '25 Jan 2025', location: 'Ghaziabad' },
]

const MOCK_WORKER_PROFILE: WorkerProfile = {
  id: '1',
  name: 'Ravi Prasad',
  phone: '+91 98765 43210',
  location: 'Lajpat Nagar, New Delhi',
  skills: ['Plumbing', 'Pipe Fitting', 'Bathroom Installation'],
  experience: '8 years',
  rating: 4.6,
  available: true,
  avatar: 'RP',
}

// ---- CATEGORY MAPPING ----
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  all: <MdWork className="w-5 h-5" />,
  plumber: <MdPlumbing className="w-5 h-5" />,
  electrician: <MdElectricalServices className="w-5 h-5" />,
  driver: <MdLocalShipping className="w-5 h-5" />,
  house_help: <FiHome className="w-5 h-5" />,
  sweeper: <MdCleaningServices className="w-5 h-5" />,
  watchman: <MdSecurity className="w-5 h-5" />,
  cook: <MdRestaurant className="w-5 h-5" />,
  gardener: <MdYard className="w-5 h-5" />,
  painting: <MdFormatPaint className="w-5 h-5" />,
  carpentry: <MdCarpenter className="w-5 h-5" />,
}

const CATEGORY_LABELS: Record<string, string> = {
  all: 'All',
  plumber: 'Plumber',
  electrician: 'Electrician',
  driver: 'Driver',
  house_help: 'House Help',
  sweeper: 'Sweeper',
  watchman: 'Watchman',
  cook: 'Cook',
  gardener: 'Gardener',
  painting: 'Painter',
  carpentry: 'Carpenter',
}

// ---- HELPERS ----
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function renderStars(rating: number) {
  const stars = []
  const fullStars = Math.floor(rating)
  for (let i = 0; i < 5; i++) {
    stars.push(
      <BsStarFill
        key={i}
        className={`w-3.5 h-3.5 ${i < fullStars ? 'text-[hsl(43,75%,38%)]' : 'text-muted-foreground/30'}`}
      />
    )
  }
  return <div className="flex items-center gap-0.5">{stars}<span className="text-xs text-muted-foreground ml-1">{rating.toFixed(1)}</span></div>
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'accepted':
    case 'active': return 'bg-green-100 text-green-800 border-green-300'
    case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    case 'rejected':
    case 'suspended': return 'bg-red-100 text-red-800 border-red-300'
    case 'closed':
    case 'removed': return 'bg-gray-100 text-gray-600 border-gray-300'
    case 'flagged': return 'bg-orange-100 text-orange-800 border-orange-300'
    default: return 'bg-gray-100 text-gray-600 border-gray-300'
  }
}

function getCategoryIcon(category: string) {
  return CATEGORY_ICONS[category] ?? <MdWork className="w-5 h-5" />
}

// ---- ERROR BOUNDARY ----
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- ROLE SELECTION SCREEN ----
function RoleSelection({ onSelect, language, setLanguage, showLangPicker, setShowLangPicker }: {
  onSelect: (role: Role) => void
  language: string
  setLanguage: (l: string) => void
  showLangPicker: boolean
  setShowLangPicker: (v: boolean) => void
}) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4 border-b border-border/40">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <FiBriefcase className="w-5 h-5 text-primary-foreground" />
          </div>
          <h1 className="font-serif text-xl font-semibold tracking-tight text-foreground">JobSaathi</h1>
        </div>
        <div className="relative">
          <Button variant="outline" size="sm" onClick={() => setShowLangPicker(!showLangPicker)} className="gap-1.5 text-xs">
            <FiGlobe className="w-3.5 h-3.5" />
            {LANGUAGES.find(l => l.code === language)?.short ?? 'EN'}
          </Button>
          {showLangPicker && (
            <div className="absolute right-0 top-full mt-1 bg-card border border-border rounded-lg shadow-lg z-50 py-1 min-w-[140px]">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { setLanguage(lang.code); setShowLangPicker(false) }}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-secondary transition-colors ${language === lang.code ? 'font-semibold bg-secondary/60' : ''}`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-12">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mb-3">Welcome to JobSaathi</h2>
          <p className="text-muted-foreground text-base max-w-md mx-auto leading-relaxed">Connecting workers and employers across India. Find work or find workers -- simply and quickly.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl mb-10">
          {/* Worker Card */}
          <Card className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-2 border-transparent hover:border-primary/40" onClick={() => onSelect('worker')}>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
                <FiUser className="w-10 h-10 text-primary" />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2 text-foreground">I am a Worker</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Find jobs near you -- plumbing, electrical, driving, cooking, and more. Search by voice in your language.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                <Badge variant="secondary" className="text-xs">Plumber</Badge>
                <Badge variant="secondary" className="text-xs">Driver</Badge>
                <Badge variant="secondary" className="text-xs">Cook</Badge>
                <Badge variant="secondary" className="text-xs">More</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Employer Card */}
          <Card className="cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-2 border-transparent hover:border-primary/40" onClick={() => onSelect('employer')}>
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-[hsl(43,75%,38%)]/10 flex items-center justify-center mx-auto mb-5">
                <FiUsers className="w-10 h-10 text-[hsl(43,75%,38%)]" />
              </div>
              <h3 className="font-serif text-xl font-semibold mb-2 text-foreground">I Need a Worker</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Post jobs in your own words or voice. Our AI structures your listing and connects you with skilled workers.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                <Badge variant="secondary" className="text-xs">Post Jobs</Badge>
                <Badge variant="secondary" className="text-xs">Find Workers</Badge>
                <Badge variant="secondary" className="text-xs">Manage</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Link */}
        <button onClick={() => onSelect('admin')} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
          <FiSettings className="w-4 h-4" />
          <span>Admin Portal</span>
        </button>
      </div>

      {/* Footer */}
      <footer className="text-center py-4 px-5 border-t border-border/40">
        <p className="text-xs text-muted-foreground">JobSaathi -- Connecting skilled workers with opportunities across India</p>
      </footer>
    </div>
  )
}

// ---- WORKER DASHBOARD ----
function WorkerDashboard({ language, onBack, sampleMode }: { language: string; onBack: () => void; sampleMode: boolean }) {
  const [activeTab, setActiveTab] = useState<WorkerTab>('home')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isListening, setIsListening] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchResult, setSearchResult] = useState<JobSearchResult | null>(null)
  const [searchError, setSearchError] = useState('')
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const recognitionRef = useRef<any>(null)

  const filteredJobs = MOCK_JOBS.filter(j => {
    if (selectedCategory !== 'all' && j.category !== selectedCategory) return false
    if (searchResult?.job_type && searchResult.job_type !== 'all') {
      const normalizedType = searchResult.job_type.toLowerCase().replace(/\s+/g, '_')
      if (j.category !== normalizedType && !j.title.toLowerCase().includes(searchResult.job_type.toLowerCase())) return false
    }
    return true
  })

  const startListening = useCallback(() => {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (!SpeechRecognition) {
        setSearchError('Speech recognition is not supported in this browser.')
        return
      }
      const recognition = new SpeechRecognition()
      recognition.lang = language
      recognition.interimResults = false
      recognition.maxAlternatives = 1
      recognition.onstart = () => setIsListening(true)
      recognition.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript ?? ''
        if (transcript) {
          setSearchQuery(transcript)
          handleSearch(transcript)
        }
      }
      recognition.onerror = () => {
        setIsListening(false)
        setSearchError('Could not recognize speech. Please try again.')
      }
      recognition.onend = () => setIsListening(false)
      recognitionRef.current = recognition
      recognition.start()
    } catch {
      setSearchError('Speech recognition is not available.')
    }
  }, [language])

  const handleSearch = async (query: string) => {
    if (!query.trim()) return
    setSearchLoading(true)
    setSearchError('')
    setSearchResult(null)
    setActiveAgentId(AGENT_IDS.JOB_SEARCH)
    try {
      const result = await callAIAgent(query, AGENT_IDS.JOB_SEARCH)
      if (result?.success) {
        const data = result?.response?.result
        setSearchResult({
          job_type: data?.job_type ?? '',
          skills: Array.isArray(data?.skills) ? data.skills : [],
          location_intent: data?.location_intent ?? '',
          urgency: data?.urgency ?? '',
          pay_preference: data?.pay_preference ?? '',
          original_language: data?.original_language ?? '',
          translated_query: data?.translated_query ?? '',
          search_summary: data?.search_summary ?? '',
        })
      } else {
        setSearchError(result?.error ?? 'Search failed. Please try again.')
      }
    } catch {
      setSearchError('Search failed. Please try again.')
    } finally {
      setSearchLoading(false)
      setActiveAgentId(null)
    }
  }

  useEffect(() => {
    if (sampleMode && !searchResult) {
      setSearchQuery('Mujhe paas mein plumber ka kaam chahiye')
      setSearchResult({
        job_type: 'plumber',
        skills: ['pipe fitting', 'bathroom repair', 'plumbing'],
        location_intent: 'nearby',
        urgency: 'immediate',
        pay_preference: '',
        original_language: 'Hindi',
        translated_query: 'I need a plumbing job nearby',
        search_summary: 'Looking for plumbing work nearby with immediate availability. Showing plumber jobs in your area.',
      })
      setSelectedCategory('plumber')
    }
    if (!sampleMode && searchResult) {
      setSearchResult(null)
      setSearchQuery('')
      setSelectedCategory('all')
    }
  }, [sampleMode])

  // Job Detail View
  if (selectedJob) {
    return (
      <div className="flex flex-col min-h-screen">
        <header className="flex items-center gap-3 px-4 py-3 border-b border-border/40">
          <button onClick={() => setSelectedJob(null)} className="p-2 -ml-2 rounded-lg hover:bg-secondary transition-colors">
            <FiChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="font-serif text-lg font-semibold truncate">{selectedJob.title}</h2>
        </header>
        <ScrollArea className="flex-1">
          <div className="p-5 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">{getCategoryIcon(selectedJob.category)}</div>
              <div>
                <h3 className="font-semibold text-lg">{selectedJob.title}</h3>
                <p className="text-sm text-muted-foreground">{selectedJob.employer}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1"><FiDollarSign className="w-3 h-3" />{selectedJob.pay}</Badge>
              <Badge variant="secondary" className="gap-1"><FiMapPin className="w-3 h-3" />{selectedJob.distance}</Badge>
              <Badge variant="secondary" className="gap-1"><FiClock className="w-3 h-3" />{selectedJob.duration}</Badge>
            </div>
            <div className="flex items-center gap-3">
              <BsGeoAltFill className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{selectedJob.location}</span>
            </div>
            {renderStars(selectedJob.rating)}
            <Separator />
            <div>
              <h4 className="font-semibold text-sm mb-2">Job Description</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{selectedJob.description}</p>
            </div>
            <div className="text-xs text-muted-foreground">Posted {selectedJob.postedDate} -- {selectedJob.applicants} applicants</div>
            <Button className="w-full h-12 text-base font-medium">Apply Now</Button>
          </div>
        </ScrollArea>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border/40">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-secondary transition-colors"><FiChevronLeft className="w-5 h-5" /></button>
          <h1 className="font-serif text-lg font-semibold">JobSaathi</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs gap-1"><FiGlobe className="w-3 h-3" />{LANGUAGES.find(l => l.code === language)?.short ?? 'EN'}</Badge>
          <div className="relative">
            <BsBellFill className="w-5 h-5 text-muted-foreground" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-destructive rounded-full" />
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        {activeTab === 'home' && (
          <div className="p-4 space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <div className="flex items-center gap-2 bg-card border border-border/60 rounded-xl p-1.5 shadow-sm">
                <FiSearch className="w-5 h-5 text-muted-foreground ml-2" />
                <Input
                  placeholder="Search for jobs... (type or speak)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(searchQuery) }}
                  className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent h-10 text-sm"
                />
                <button
                  onClick={startListening}
                  className={`p-2.5 rounded-lg transition-all ${isListening ? 'bg-destructive text-white animate-pulse' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}
                >
                  <FiMic className="w-5 h-5" />
                </button>
              </div>
              {isListening && <p className="text-xs text-destructive mt-1 text-center animate-pulse">Listening... speak now</p>}
            </div>

            {/* Category Chips */}
            <div className="overflow-x-auto -mx-4 px-4">
              <div className="flex gap-2 pb-1" style={{ minWidth: 'max-content' }}>
                {Object.keys(CATEGORY_LABELS).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap ${selectedCategory === cat ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-card border border-border/60 text-foreground hover:bg-secondary'}`}
                  >
                    {getCategoryIcon(cat)}
                    {CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Loading */}
            {searchLoading && (
              <Card className="border-primary/20">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm text-muted-foreground">Finding jobs...</span>
                </CardContent>
              </Card>
            )}

            {/* Search Error */}
            {searchError && (
              <Card className="border-destructive/30 bg-destructive/5">
                <CardContent className="p-4 flex items-center gap-3">
                  <FiX className="w-5 h-5 text-destructive flex-shrink-0" />
                  <span className="text-sm text-destructive">{searchError}</span>
                </CardContent>
              </Card>
            )}

            {/* Search Result Summary */}
            {searchResult && !searchLoading && (
              <Card className="border-[hsl(43,75%,38%)]/30 bg-[hsl(43,75%,38%)]/5">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <FiSearch className="w-4 h-4 text-[hsl(43,75%,38%)] mt-0.5 flex-shrink-0" />
                    <div className="space-y-2 flex-1">
                      {searchResult.search_summary && <p className="text-sm font-medium">{searchResult.search_summary}</p>}
                      <div className="flex flex-wrap gap-1.5">
                        {searchResult.job_type && <Badge variant="secondary" className="text-xs">Type: {searchResult.job_type}</Badge>}
                        {searchResult.urgency && <Badge variant="secondary" className="text-xs">Urgency: {searchResult.urgency}</Badge>}
                        {searchResult.location_intent && <Badge variant="secondary" className="text-xs gap-1"><FiMapPin className="w-3 h-3" />{searchResult.location_intent}</Badge>}
                        {searchResult.pay_preference && <Badge variant="secondary" className="text-xs gap-1"><FiDollarSign className="w-3 h-3" />{searchResult.pay_preference}</Badge>}
                      </div>
                      {Array.isArray(searchResult.skills) && searchResult.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          <span className="text-xs text-muted-foreground">Skills:</span>
                          {searchResult.skills.map((skill, i) => <Badge key={i} variant="outline" className="text-xs">{skill}</Badge>)}
                        </div>
                      )}
                      {searchResult.original_language && searchResult.translated_query && searchResult.original_language !== 'English' && (
                        <p className="text-xs text-muted-foreground italic">Translated from {searchResult.original_language}: &quot;{searchResult.translated_query}&quot;</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Job Listings */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-base font-semibold">{searchResult ? 'Matching Jobs' : 'Available Jobs'}</h3>
                <span className="text-xs text-muted-foreground">{filteredJobs.length} jobs</span>
              </div>
              {filteredJobs.length === 0 ? (
                <Card><CardContent className="p-8 text-center"><FiBriefcase className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No jobs found in this category. Try a different search or category.</p></CardContent></Card>
              ) : (
                filteredJobs.map(job => (
                  <Card key={job.id} className="cursor-pointer transition-all duration-200 hover:shadow-md active:scale-[0.98]" onClick={() => setSelectedJob(job)}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-xl bg-primary/8 flex items-center justify-center flex-shrink-0">{getCategoryIcon(job.category)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-semibold text-sm truncate">{job.title}</h4>
                            <Badge variant="outline" className="text-xs flex-shrink-0 gap-1"><FiMapPin className="w-2.5 h-2.5" />{job.distance}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{job.employer}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs font-medium text-[hsl(43,75%,38%)] flex items-center gap-1"><FiDollarSign className="w-3 h-3" />{job.pay}</span>
                            {renderStars(job.rating)}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><BsGeoAltFill className="w-2.5 h-2.5" />{job.location}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'applications' && (
          <div className="p-4 space-y-3">
            <h3 className="font-serif text-base font-semibold mb-2">My Applications</h3>
            {(sampleMode ? MOCK_APPLICATIONS : []).length === 0 ? (
              <Card><CardContent className="p-8 text-center"><FiBriefcase className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No applications yet. Search for jobs and apply to get started.</p></CardContent></Card>
            ) : (
              (sampleMode ? MOCK_APPLICATIONS : []).map(app => (
                <Card key={app.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-sm truncate">{app.jobTitle}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">{app.employer}</p>
                        <p className="text-xs text-muted-foreground mt-1">Applied {app.appliedDate}</p>
                      </div>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full border capitalize ${getStatusColor(app.status)}`}>{app.status}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="p-4 space-y-3">
            <h3 className="font-serif text-base font-semibold mb-2">Messages</h3>
            {(sampleMode ? MOCK_CHATS : []).length === 0 ? (
              <Card><CardContent className="p-8 text-center"><FiMessageSquare className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No messages yet. Apply to jobs to start conversations with employers.</p></CardContent></Card>
            ) : (
              (sampleMode ? MOCK_CHATS : []).map(chat => (
                <Card key={chat.id} className="cursor-pointer hover:shadow-sm transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary flex-shrink-0">{chat.avatar}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-sm truncate">{chat.name}</h4>
                          <span className="text-xs text-muted-foreground flex-shrink-0">{chat.timestamp}</span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className="text-xs text-muted-foreground truncate">{chat.lastMessage}</p>
                          {chat.unread > 0 && <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center flex-shrink-0">{chat.unread}</span>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="p-4 space-y-4">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-2xl font-bold text-primary">{MOCK_WORKER_PROFILE.avatar}</div>
              <h3 className="font-serif text-xl font-semibold mt-3">{sampleMode ? MOCK_WORKER_PROFILE.name : 'Your Name'}</h3>
              {sampleMode && <p className="text-sm text-muted-foreground flex items-center justify-center gap-1 mt-1"><FiPhone className="w-3 h-3" />{MOCK_WORKER_PROFILE.phone}</p>}
            </div>
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2"><BsGeoAltFill className="w-4 h-4 text-muted-foreground" /><span className="text-sm">{sampleMode ? MOCK_WORKER_PROFILE.location : 'Set your location'}</span></div>
                <Separator />
                <div>
                  <Label className="text-xs text-muted-foreground">Skills</Label>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {sampleMode ? MOCK_WORKER_PROFILE.skills.map((s, i) => <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>) : <p className="text-sm text-muted-foreground">Add your skills</p>}
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div><Label className="text-xs text-muted-foreground">Experience</Label><p className="text-sm font-medium">{sampleMode ? MOCK_WORKER_PROFILE.experience : '--'}</p></div>
                  <div className="text-right"><Label className="text-xs text-muted-foreground">Rating</Label>{sampleMode ? renderStars(MOCK_WORKER_PROFILE.rating) : <p className="text-sm text-muted-foreground">No ratings</p>}</div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div><Label className="text-xs text-muted-foreground">Available for Work</Label><p className="text-xs text-muted-foreground">Toggle your availability</p></div>
                  <Switch defaultChecked={sampleMode ? MOCK_WORKER_PROFILE.available : false} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border/40 z-40">
        <div className="flex items-center justify-around py-2 max-w-lg mx-auto">
          {[
            { id: 'home' as WorkerTab, icon: FiHome, label: 'Home' },
            { id: 'applications' as WorkerTab, icon: FiBriefcase, label: 'Applications' },
            { id: 'chat' as WorkerTab, icon: BsChatDots, label: 'Chat' },
            { id: 'profile' as WorkerTab, icon: FiUser, label: 'Profile' },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center gap-0.5 px-3 py-1.5 min-w-[60px] rounded-lg transition-colors ${activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Agent Info */}
      {activeAgentId && (
        <div className="fixed bottom-16 left-4 right-4 z-30">
          <Card className="border-primary/20 shadow-lg">
            <CardContent className="p-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-muted-foreground">Job Search AI is analyzing your query...</span>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

// ---- EMPLOYER DASHBOARD ----
function EmployerDashboard({ language, onBack, sampleMode }: { language: string; onBack: () => void; sampleMode: boolean }) {
  const [activeTab, setActiveTab] = useState<EmployerTab>('home')
  const [showPostJob, setShowPostJob] = useState(false)
  const [jobDescription, setJobDescription] = useState('')
  const [postLoading, setPostLoading] = useState(false)
  const [postResult, setPostResult] = useState<JobPostingResult | null>(null)
  const [postError, setPostError] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const startListening = useCallback(() => {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (!SpeechRecognition) {
        setPostError('Speech recognition is not supported in this browser.')
        return
      }
      const recognition = new SpeechRecognition()
      recognition.lang = language
      recognition.interimResults = false
      recognition.maxAlternatives = 1
      recognition.onstart = () => setIsListening(true)
      recognition.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript ?? ''
        if (transcript) setJobDescription(prev => prev + (prev ? ' ' : '') + transcript)
      }
      recognition.onerror = () => { setIsListening(false); setPostError('Could not recognize speech. Please try again.') }
      recognition.onend = () => setIsListening(false)
      recognition.start()
    } catch {
      setPostError('Speech recognition is not available.')
    }
  }, [language])

  const handlePostJob = async () => {
    if (!jobDescription.trim()) return
    setPostLoading(true)
    setPostError('')
    setPostResult(null)
    setActiveAgentId(AGENT_IDS.JOB_POSTING)
    try {
      const result = await callAIAgent(jobDescription, AGENT_IDS.JOB_POSTING)
      if (result?.success) {
        const data = result?.response?.result
        setPostResult({
          job_title: data?.job_title ?? '',
          job_category: data?.job_category ?? '',
          description: data?.description ?? '',
          required_skills: Array.isArray(data?.required_skills) ? data.required_skills : [],
          working_hours: data?.working_hours ?? '',
          payment: data?.payment ?? '',
          job_duration: data?.job_duration ?? '',
          workers_needed: data?.workers_needed ?? '',
          location_description: data?.location_description ?? '',
          original_language: data?.original_language ?? '',
          missing_info: Array.isArray(data?.missing_info) ? data.missing_info : [],
          posting_summary: data?.posting_summary ?? '',
        })
      } else {
        setPostError(result?.error ?? 'Failed to structure job posting.')
      }
    } catch {
      setPostError('Failed to structure job posting.')
    } finally {
      setPostLoading(false)
      setActiveAgentId(null)
    }
  }

  useEffect(() => {
    if (sampleMode && !postResult) {
      setJobDescription('Mujhe ek painter chahiye 3BHK flat ke liye, Dwarka mein, kal se start')
      setPostResult({
        job_title: 'Painter for 3BHK Flat',
        job_category: 'painting',
        description: 'Professional painter required for a 3BHK flat. Interior painting work including walls and ceiling. Work to begin tomorrow.',
        required_skills: ['Interior Painting', 'Wall Preparation', 'Color Mixing'],
        working_hours: 'Full day (9 AM - 6 PM)',
        payment: '900-1400 per day',
        job_duration: 'one_time',
        workers_needed: '2',
        location_description: 'Dwarka, New Delhi',
        original_language: 'Hindi',
        missing_info: ['Exact flat area/size', 'Paint brand preference'],
        posting_summary: 'Seeking 2 painters for a 3BHK flat painting job in Dwarka starting tomorrow. Pay: 900-1400/day.',
      })
    }
    if (!sampleMode) {
      setPostResult(null)
      setJobDescription('')
    }
  }, [sampleMode])

  const employerJobs = sampleMode ? MOCK_JOBS.slice(0, 4) : []
  const activeJobs = employerJobs.filter(j => j.status === 'active')

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border/40">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-secondary transition-colors"><FiChevronLeft className="w-5 h-5" /></button>
          <h1 className="font-serif text-lg font-semibold">JobSaathi for Employers</h1>
        </div>
        <Badge variant="outline" className="text-xs gap-1"><FiGlobe className="w-3 h-3" />{LANGUAGES.find(l => l.code === language)?.short ?? 'EN'}</Badge>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-20">
        {activeTab === 'home' && (
          <div className="p-4 space-y-4">
            {/* Post Job Button */}
            <Button onClick={() => setShowPostJob(true)} className="w-full h-14 text-base font-medium gap-2 rounded-xl shadow-sm">
              <FiPlus className="w-5 h-5" /> Post a Job
            </Button>

            {/* Active Listings */}
            <div>
              <h3 className="font-serif text-base font-semibold mb-3">Your Active Listings</h3>
              {activeJobs.length === 0 && !sampleMode ? (
                <Card><CardContent className="p-8 text-center"><FiBriefcase className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No active listings. Tap &quot;Post a Job&quot; to create your first listing.</p></CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {(sampleMode ? MOCK_JOBS.slice(0, 4) : []).map(job => (
                    <Card key={job.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-primary/8 flex items-center justify-center flex-shrink-0">{getCategoryIcon(job.category)}</div>
                            <div className="min-w-0">
                              <h4 className="font-semibold text-sm truncate">{job.title}</h4>
                              <p className="text-xs text-muted-foreground mt-0.5">{job.postedDate}</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 flex-shrink-0">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${getStatusColor(job.status)}`}>{job.status}</span>
                            <span className="text-xs text-muted-foreground">{job.applicants} applicants</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'myjobs' && (
          <div className="p-4 space-y-3">
            <Tabs defaultValue="active">
              <TabsList className="w-full">
                <TabsTrigger value="active" className="flex-1">Active</TabsTrigger>
                <TabsTrigger value="completed" className="flex-1">Completed</TabsTrigger>
              </TabsList>
              <TabsContent value="active" className="mt-3 space-y-3">
                {(sampleMode ? MOCK_JOBS.slice(0, 4) : []).length === 0 ? (
                  <Card><CardContent className="p-8 text-center"><p className="text-sm text-muted-foreground">No active jobs</p></CardContent></Card>
                ) : (
                  (sampleMode ? MOCK_JOBS.slice(0, 4) : []).map(job => (
                    <Card key={job.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-primary/8 flex items-center justify-center flex-shrink-0">{getCategoryIcon(job.category)}</div>
                            <div className="min-w-0">
                              <h4 className="font-semibold text-sm truncate">{job.title}</h4>
                              <p className="text-xs text-muted-foreground">{job.applicants} applicants</p>
                            </div>
                          </div>
                          <Badge variant="secondary" className="text-xs">{job.pay}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
              <TabsContent value="completed" className="mt-3">
                <Card><CardContent className="p-8 text-center"><FiCheck className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No completed jobs yet</p></CardContent></Card>
              </TabsContent>
            </Tabs>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="p-4 space-y-3">
            <h3 className="font-serif text-base font-semibold mb-2">Messages</h3>
            {(sampleMode ? MOCK_CHATS : []).length === 0 ? (
              <Card><CardContent className="p-8 text-center"><FiMessageSquare className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No messages yet. Applicants will appear here once they apply.</p></CardContent></Card>
            ) : (
              (sampleMode ? MOCK_CHATS : []).map(chat => (
                <Card key={chat.id} className="cursor-pointer hover:shadow-sm transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[hsl(43,75%,38%)]/10 flex items-center justify-center text-sm font-semibold text-[hsl(43,75%,38%)] flex-shrink-0">{chat.avatar}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between"><h4 className="font-semibold text-sm truncate">{chat.name}</h4><span className="text-xs text-muted-foreground">{chat.timestamp}</span></div>
                        <div className="flex items-center justify-between mt-0.5"><p className="text-xs text-muted-foreground truncate">{chat.lastMessage}</p>{chat.unread > 0 && <span className="w-5 h-5 rounded-full bg-[hsl(43,75%,38%)] text-white text-xs flex items-center justify-center flex-shrink-0">{chat.unread}</span>}</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="p-4 space-y-4">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-[hsl(43,75%,38%)]/10 flex items-center justify-center mx-auto text-2xl font-bold text-[hsl(43,75%,38%)]">EP</div>
              <h3 className="font-serif text-xl font-semibold mt-3">{sampleMode ? 'Singh Properties' : 'Your Business'}</h3>
              {sampleMode && <p className="text-sm text-muted-foreground mt-1">Property Management & Interiors</p>}
            </div>
            <Card>
              <CardContent className="p-4 space-y-3">
                {sampleMode ? (
                  <>
                    <div className="flex items-center gap-2"><FiPhone className="w-4 h-4 text-muted-foreground" /><span className="text-sm">+91 87654 32109</span></div>
                    <Separator />
                    <div className="flex items-center gap-2"><FiMail className="w-4 h-4 text-muted-foreground" /><span className="text-sm">singh.properties@email.com</span></div>
                    <Separator />
                    <div className="flex items-center gap-2"><BsGeoAltFill className="w-4 h-4 text-muted-foreground" /><span className="text-sm">Dwarka, New Delhi</span></div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div><Label className="text-xs text-muted-foreground">Jobs Posted</Label><p className="text-sm font-semibold">12</p></div>
                      <div><Label className="text-xs text-muted-foreground">Rating</Label>{renderStars(4.3)}</div>
                      <div><Label className="text-xs text-muted-foreground">Hires</Label><p className="text-sm font-semibold">28</p></div>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">Complete your business profile to attract workers</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Post Job Dialog */}
      <Dialog open={showPostJob} onOpenChange={setShowPostJob}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">Post a Job</DialogTitle>
            <DialogDescription>Describe the work you need done in your own words or voice. Our AI will structure your listing.</DialogDescription>
          </DialogHeader>

          {!postResult ? (
            <div className="space-y-4">
              <div className="relative">
                <Textarea
                  placeholder="Describe the job you need... e.g., 'I need a plumber for bathroom repair in Lajpat Nagar, will pay 1000 per day'"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={5}
                  className="pr-12 text-sm"
                />
                <button
                  onClick={startListening}
                  className={`absolute right-2 bottom-2 p-2 rounded-lg transition-all ${isListening ? 'bg-destructive text-white animate-pulse' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}
                >
                  <FiMic className="w-5 h-5" />
                </button>
              </div>
              {isListening && <p className="text-xs text-destructive animate-pulse text-center">Listening... speak now</p>}
              {postError && <p className="text-sm text-destructive flex items-center gap-1.5"><FiX className="w-4 h-4" />{postError}</p>}
              <Button onClick={handlePostJob} disabled={postLoading || !jobDescription.trim()} className="w-full h-11">
                {postLoading ? <><div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />Structuring your job posting...</> : 'Generate Listing'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Posting Summary */}
              {postResult.posting_summary && (
                <Card className="bg-[hsl(43,75%,38%)]/5 border-[hsl(43,75%,38%)]/20">
                  <CardContent className="p-3"><p className="text-sm">{postResult.posting_summary}</p></CardContent>
                </Card>
              )}

              {/* Job Preview */}
              <Card>
                <CardContent className="p-4 space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Job Title</Label>
                    <p className="font-semibold text-base">{postResult.job_title ?? 'Untitled'}</p>
                  </div>
                  <div className="flex gap-2">
                    {postResult.job_category && <Badge variant="secondary" className="text-xs capitalize gap-1">{getCategoryIcon(postResult.job_category)}{postResult.job_category}</Badge>}
                    {postResult.job_duration && <Badge variant="outline" className="text-xs capitalize">{postResult.job_duration}</Badge>}
                  </div>
                  <Separator />
                  <div>
                    <Label className="text-xs text-muted-foreground">Description</Label>
                    <p className="text-sm mt-1">{postResult.description ?? ''}</p>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label className="text-xs text-muted-foreground">Payment</Label><p className="text-sm font-medium">{postResult.payment ?? '--'}</p></div>
                    <div><Label className="text-xs text-muted-foreground">Working Hours</Label><p className="text-sm font-medium">{postResult.working_hours ?? '--'}</p></div>
                    <div><Label className="text-xs text-muted-foreground">Workers Needed</Label><p className="text-sm font-medium">{postResult.workers_needed ?? '--'}</p></div>
                    <div><Label className="text-xs text-muted-foreground">Location</Label><p className="text-sm font-medium">{postResult.location_description ?? '--'}</p></div>
                  </div>
                  {Array.isArray(postResult.required_skills) && postResult.required_skills.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <Label className="text-xs text-muted-foreground">Required Skills</Label>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">{postResult.required_skills.map((s, i) => <Badge key={i} variant="secondary" className="text-xs">{s}</Badge>)}</div>
                      </div>
                    </>
                  )}
                  {postResult.original_language && postResult.original_language !== 'English' && (
                    <p className="text-xs text-muted-foreground italic">Detected language: {postResult.original_language}</p>
                  )}
                </CardContent>
              </Card>

              {/* Missing Info Warnings */}
              {Array.isArray(postResult.missing_info) && postResult.missing_info.length > 0 && (
                <Card className="border-yellow-300 bg-yellow-50">
                  <CardContent className="p-3">
                    <p className="text-xs font-semibold text-yellow-800 mb-1.5">Missing Information</p>
                    <ul className="space-y-1">{postResult.missing_info.map((info, i) => <li key={i} className="text-xs text-yellow-700 flex items-start gap-1.5"><FiFlag className="w-3 h-3 mt-0.5 flex-shrink-0" />{info}</li>)}</ul>
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => { setPostResult(null); setJobDescription('') }} className="flex-1">Edit</Button>
                <Button onClick={() => { setShowPostJob(false); setPostResult(null); setJobDescription('') }} className="flex-1">Publish Job</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border/40 z-40">
        <div className="flex items-center justify-around py-2 max-w-lg mx-auto">
          {[
            { id: 'home' as EmployerTab, icon: FiHome, label: 'Home' },
            { id: 'myjobs' as EmployerTab, icon: FiBriefcase, label: 'My Jobs' },
            { id: 'chat' as EmployerTab, icon: BsChatDots, label: 'Chat' },
            { id: 'profile' as EmployerTab, icon: FiUser, label: 'Profile' },
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center gap-0.5 px-3 py-1.5 min-w-[60px] rounded-lg transition-colors ${activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Agent Info */}
      {activeAgentId && (
        <div className="fixed bottom-16 left-4 right-4 z-30">
          <Card className="border-primary/20 shadow-lg">
            <CardContent className="p-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-muted-foreground">Job Posting AI is structuring your listing...</span>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

// ---- ADMIN DASHBOARD ----
function AdminDashboard({ onBack, sampleMode }: { onBack: () => void; sampleMode: boolean }) {
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard')
  const [insightQuery, setInsightQuery] = useState('')
  const [insightLoading, setInsightLoading] = useState(false)
  const [insightResult, setInsightResult] = useState<AdminInsightsResult | null>(null)
  const [insightError, setInsightError] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [userSearch, setUserSearch] = useState('')
  const [userFilter, setUserFilter] = useState('all')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleInsights = async () => {
    if (!insightQuery.trim()) return
    setInsightLoading(true)
    setInsightError('')
    setInsightResult(null)
    setActiveAgentId(AGENT_IDS.ADMIN_INSIGHTS)
    try {
      const result = await callAIAgent(insightQuery, AGENT_IDS.ADMIN_INSIGHTS)
      if (result?.success) {
        const data = result?.response?.result
        setInsightResult({
          insight_title: data?.insight_title ?? '',
          summary: data?.summary ?? '',
          key_metrics: Array.isArray(data?.key_metrics) ? data.key_metrics : [],
          details: data?.details ?? '',
          recommendations: Array.isArray(data?.recommendations) ? data.recommendations : [],
          data_limitations: data?.data_limitations ?? '',
        })
      } else {
        setInsightError(result?.error ?? 'Failed to get insights.')
      }
    } catch {
      setInsightError('Failed to get insights.')
    } finally {
      setInsightLoading(false)
      setActiveAgentId(null)
    }
  }

  useEffect(() => {
    if (sampleMode && !insightResult && activeSection === 'insights') {
      setInsightQuery('What are the top job categories this month?')
      setInsightResult({
        insight_title: 'Top Job Categories - January 2025',
        summary: 'Analysis of job postings shows strong demand in construction and household services sectors. Plumbing, electrical, and house help dominate the listings.',
        key_metrics: [
          'Plumbing: 127 postings (32%)',
          'Electrical: 89 postings (23%)',
          'House Help: 76 postings (19%)',
          'Driving: 54 postings (14%)',
          'Others: 43 postings (12%)',
        ],
        details: 'The platform has seen a 28% increase in job postings compared to last month. Delhi NCR remains the highest activity region with 67% of all postings. Average response time for applications has improved to 4.2 hours from 6.8 hours last month.',
        recommendations: [
          'Increase worker onboarding campaigns in the plumbing and electrical categories',
          'Consider launching a dedicated house help vertical with background verification',
          'Expand marketing efforts in Tier-2 cities to balance supply-demand',
          'Introduce skill certification badges to improve worker trust scores',
        ],
        data_limitations: 'Analysis based on platform data only. External job market data not included. Some categories may overlap (e.g., carpenter jobs listed under general labor).',
      })
    }
    if (!sampleMode && activeSection === 'insights') {
      setInsightResult(null)
      setInsightQuery('')
    }
  }, [sampleMode, activeSection])

  const filteredUsers = MOCK_ADMIN_USERS.filter(u => {
    if (userFilter !== 'all' && u.status !== userFilter) return false
    if (userSearch && !u.name.toLowerCase().includes(userSearch.toLowerCase()) && !u.phone.includes(userSearch)) return false
    return true
  })

  const adminStats = [
    { label: 'Total Users', value: '1,247', trend: '+12%', icon: FiUsers },
    { label: 'Active Jobs', value: '389', trend: '+8%', icon: FiBriefcase },
    { label: 'Completed', value: '2,156', trend: '+24%', icon: FiCheck },
    { label: 'Flagged', value: '23', trend: '-5%', icon: FiFlag },
  ]

  const sidebarItems = [
    { id: 'dashboard' as AdminSection, icon: FiHome, label: 'Dashboard' },
    { id: 'users' as AdminSection, icon: FiUsers, label: 'Users' },
    { id: 'jobs' as AdminSection, icon: FiBriefcase, label: 'Job Posts' },
    { id: 'reviews' as AdminSection, icon: FiStar, label: 'Reviews' },
    { id: 'insights' as AdminSection, icon: BsChatDots, label: 'Insights' },
  ]

  return (
    <div className="flex min-h-screen">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-60 bg-card border-r border-border/40 flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 border-b border-border/40">
          <div className="flex items-center gap-2">
            <button onClick={onBack} className="p-1 rounded hover:bg-secondary transition-colors"><FiChevronLeft className="w-4 h-4" /></button>
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center"><FiBriefcase className="w-4 h-4 text-primary-foreground" /></div>
            <div><h1 className="font-serif text-sm font-semibold">JobSaathi</h1><p className="text-[10px] text-muted-foreground">Admin Portal</p></div>
          </div>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {sidebarItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveSection(item.id); setSidebarOpen(false) }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeSection === item.id ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary'}`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border/40">
          <div className="flex items-center gap-2 px-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">AD</div>
            <div className="min-w-0"><p className="text-xs font-medium truncate">Admin User</p><p className="text-[10px] text-muted-foreground">admin@jobsaathi.in</p></div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-card lg:bg-transparent">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-secondary lg:hidden"><FiHome className="w-5 h-5" /></button>
            <h2 className="font-serif text-lg font-semibold capitalize">{activeSection}</h2>
          </div>
          <div className="flex items-center gap-2">
            {activeAgentId && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />AI Active</div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-6">
          {/* Dashboard Section */}
          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
                {adminStats.map((stat, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <stat.icon className="w-5 h-5 text-muted-foreground" />
                        <span className={`text-xs font-medium ${stat.trend.startsWith('+') ? 'text-green-600' : 'text-red-500'}`}>{stat.trend}</span>
                      </div>
                      <p className="text-2xl font-bold">{sampleMode ? stat.value : '--'}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base font-serif">Job Postings Trend</CardTitle></CardHeader>
                  <CardContent>
                    {sampleMode ? (
                      <div className="space-y-3">
                        {['Plumbing', 'Electrical', 'House Help', 'Driving', 'Security'].map((cat, i) => (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between text-xs"><span>{cat}</span><span className="text-muted-foreground">{[127, 89, 76, 54, 43][i]}</span></div>
                            <Progress value={[82, 57, 49, 35, 28][i]} className="h-2" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="h-40 flex items-center justify-center"><p className="text-sm text-muted-foreground">No data available</p></div>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="text-base font-serif">Recent Activity</CardTitle></CardHeader>
                  <CardContent>
                    {sampleMode ? (
                      <div className="space-y-3">
                        {[
                          { text: 'New worker registered: Meena Devi', time: '5 min ago' },
                          { text: 'Job approved: Plumber for Bathroom', time: '12 min ago' },
                          { text: 'Review flagged: Low rating report', time: '25 min ago' },
                          { text: 'New employer: Quick Repairs Ltd', time: '1 hour ago' },
                          { text: 'Job completed: Driver for Delivery', time: '2 hours ago' },
                        ].map((activity, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                            <div><p className="text-sm">{activity.text}</p><p className="text-xs text-muted-foreground">{activity.time}</p></div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="h-40 flex items-center justify-center"><p className="text-sm text-muted-foreground">No recent activity</p></div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Users Section */}
          {activeSection === 'users' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Search by name or phone..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} className="pl-9 h-9 text-sm" />
                </div>
                <div className="flex gap-1.5">
                  {['all', 'active', 'pending', 'suspended'].map(f => (
                    <Button key={f} variant={userFilter === f ? 'default' : 'outline'} size="sm" onClick={() => setUserFilter(f)} className="text-xs capitalize">{f}</Button>
                  ))}
                </div>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block">
                <Card>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="border-b border-border/40">
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Name</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Role</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Phone</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Location</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Status</th>
                        <th className="text-left p-3 text-xs text-muted-foreground font-medium">Joined</th>
                        <th className="text-right p-3 text-xs text-muted-foreground font-medium">Actions</th>
                      </tr></thead>
                      <tbody>
                        {(sampleMode ? filteredUsers : []).map(user => (
                          <tr key={user.id} className="border-b border-border/20 hover:bg-secondary/30 transition-colors">
                            <td className="p-3 font-medium">{user.name}</td>
                            <td className="p-3"><Badge variant="outline" className="text-xs capitalize">{user.role}</Badge></td>
                            <td className="p-3 text-muted-foreground">{user.phone}</td>
                            <td className="p-3 text-muted-foreground">{user.location}</td>
                            <td className="p-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize ${getStatusColor(user.status)}`}>{user.status}</span></td>
                            <td className="p-3 text-muted-foreground text-xs">{user.joinDate}</td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">View</Button>
                                {user.status === 'pending' && <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-green-600">Approve</Button>}
                                {user.status === 'active' && <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-red-500">Suspend</Button>}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!sampleMode && <div className="p-8 text-center"><p className="text-sm text-muted-foreground">Enable sample data to view user list</p></div>}
                </Card>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-2">
                {(sampleMode ? filteredUsers : []).map(user => (
                  <Card key={user.id}>
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">{user.name.split(' ').map(n => n[0]).join('')}</div>
                          <div>
                            <p className="text-sm font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.role} -- {user.location}</p>
                          </div>
                        </div>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize ${getStatusColor(user.status)}`}>{user.status}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {!sampleMode && <Card><CardContent className="p-8 text-center"><p className="text-sm text-muted-foreground">Enable sample data to view users</p></CardContent></Card>}
              </div>
            </div>
          )}

          {/* Job Posts Section */}
          {activeSection === 'jobs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-base font-semibold">Job Moderation</h3>
                <Badge variant="outline" className="text-xs">{sampleMode ? MOCK_JOBS.length : 0} total</Badge>
              </div>

              {!sampleMode ? (
                <Card><CardContent className="p-8 text-center"><FiBriefcase className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground">Enable sample data to view job posts</p></CardContent></Card>
              ) : (
                <div className="space-y-2">
                  {MOCK_JOBS.map(job => (
                    <Card key={job.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-primary/8 flex items-center justify-center flex-shrink-0">{getCategoryIcon(job.category)}</div>
                            <div className="min-w-0">
                              <h4 className="font-semibold text-sm truncate">{job.title}</h4>
                              <p className="text-xs text-muted-foreground">{job.employer} -- {job.location}</p>
                              <div className="flex items-center gap-2 mt-1.5">
                                <Badge variant="secondary" className="text-xs">{job.pay}</Badge>
                                <Badge variant="outline" className="text-xs capitalize">{job.category}</Badge>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-green-600"><FiCheck className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-red-500"><FiX className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-orange-500"><FiFlag className="w-3.5 h-3.5" /></Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reviews Section */}
          {activeSection === 'reviews' && (
            <div className="space-y-4">
              <h3 className="font-serif text-base font-semibold">Reviews & Ratings</h3>
              {!sampleMode ? (
                <Card><CardContent className="p-8 text-center"><FiStar className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" /><p className="text-sm text-muted-foreground">Enable sample data to view reviews</p></CardContent></Card>
              ) : (
                <div className="space-y-3">
                  {[
                    { reviewer: 'Mrs. Verma', reviewed: 'Rajesh Kumar', rating: 5, text: 'Excellent plumbing work. Very professional and on time.', date: '2 days ago' },
                    { reviewer: 'Gupta Enterprises', reviewed: 'Amit Singh', rating: 4, text: 'Good electrical work. Completed on time but minor finish issues.', date: '3 days ago' },
                    { reviewer: 'Ravi Prasad', reviewed: 'Sharma Construction', rating: 4, text: 'Fair employer. Paid on time. Good working conditions.', date: '4 days ago' },
                    { reviewer: 'Green Valley RWA', reviewed: 'Suresh Yadav', rating: 3, text: 'Adequate work but needs improvement in consistency.', date: '5 days ago', flagged: true },
                  ].map((review, i) => (
                    <Card key={i} className={review.flagged ? 'border-orange-300' : ''}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium">{review.reviewer}</p>
                              <FiChevronRight className="w-3 h-3 text-muted-foreground" />
                              <p className="text-sm">{review.reviewed}</p>
                            </div>
                            <div className="mt-1">{renderStars(review.rating)}</div>
                            <p className="text-sm text-muted-foreground mt-1.5">{review.text}</p>
                            <p className="text-xs text-muted-foreground mt-1">{review.date}</p>
                          </div>
                          {review.flagged && <Badge variant="outline" className="text-xs text-orange-600 border-orange-300">Flagged</Badge>}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Insights Section */}
          {activeSection === 'insights' && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-serif">Ask Platform Insights</CardTitle>
                  <CardDescription className="text-xs">Ask questions about platform activity, trends, and user behavior</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., What are the top job categories this month?"
                      value={insightQuery}
                      onChange={(e) => setInsightQuery(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleInsights() }}
                      className="h-10 text-sm"
                    />
                    <Button onClick={handleInsights} disabled={insightLoading || !insightQuery.trim()} className="px-5">
                      {insightLoading ? <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" /> : <FiSearch className="w-4 h-4" />}
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Top job categories?', 'User growth trend', 'Flagged content summary', 'Average response time'].map((q, i) => (
                      <button key={i} onClick={() => { setInsightQuery(q); }} className="text-xs bg-secondary px-2.5 py-1 rounded-full hover:bg-secondary/80 transition-colors">{q}</button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {insightLoading && (
                <Card><CardContent className="p-6 space-y-3">
                  <div className="flex items-center gap-3"><div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" /><span className="text-sm text-muted-foreground">Analyzing platform data...</span></div>
                  <Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-2/3" />
                </CardContent></Card>
              )}

              {insightError && (
                <Card className="border-destructive/30 bg-destructive/5">
                  <CardContent className="p-4 flex items-center gap-3"><FiX className="w-5 h-5 text-destructive flex-shrink-0" /><span className="text-sm text-destructive">{insightError}</span></CardContent>
                </Card>
              )}

              {insightResult && !insightLoading && (
                <div className="space-y-4">
                  {/* Title & Summary */}
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-serif">{insightResult.insight_title ?? 'Insight'}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {insightResult.summary && (
                        <div className="bg-primary/5 rounded-lg p-3 border border-primary/10">
                          <p className="text-sm leading-relaxed">{insightResult.summary}</p>
                        </div>
                      )}

                      {/* Key Metrics */}
                      {Array.isArray(insightResult.key_metrics) && insightResult.key_metrics.length > 0 && (
                        <div>
                          <Label className="text-xs text-muted-foreground mb-2 block">Key Metrics</Label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {insightResult.key_metrics.map((metric, i) => (
                              <div key={i} className="flex items-center gap-2 bg-secondary/50 rounded-lg p-2.5">
                                <div className="w-2 h-2 rounded-full bg-[hsl(43,75%,38%)] flex-shrink-0" />
                                <span className="text-sm">{metric}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Details */}
                      {insightResult.details && (
                        <div>
                          <Label className="text-xs text-muted-foreground mb-1.5 block">Detailed Analysis</Label>
                          {renderMarkdown(insightResult.details)}
                        </div>
                      )}

                      {/* Recommendations */}
                      {Array.isArray(insightResult.recommendations) && insightResult.recommendations.length > 0 && (
                        <div>
                          <Label className="text-xs text-muted-foreground mb-2 block">Recommendations</Label>
                          <div className="space-y-2">
                            {insightResult.recommendations.map((rec, i) => (
                              <div key={i} className="flex items-start gap-2.5 bg-green-50 border border-green-200 rounded-lg p-2.5">
                                <FiCheck className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span className="text-sm">{rec}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Data Limitations */}
                      {insightResult.data_limitations && (
                        <div className="bg-muted/50 rounded-lg p-3 border border-border/40">
                          <p className="text-xs text-muted-foreground"><span className="font-medium">Data Limitations:</span> {insightResult.data_limitations}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

// ---- AGENT STATUS FOOTER ----
function AgentStatusFooter({ role }: { role: Role }) {
  const agents = [
    { id: AGENT_IDS.JOB_SEARCH, name: 'Job Search Assistant', purpose: 'Interprets worker search queries and extracts job filters', roles: ['worker'] },
    { id: AGENT_IDS.JOB_POSTING, name: 'Job Posting Assistant', purpose: 'Structures employer job descriptions into formatted listings', roles: ['employer'] },
    { id: AGENT_IDS.ADMIN_INSIGHTS, name: 'Admin Insights', purpose: 'Analyzes platform data and generates actionable insights', roles: ['admin'] },
  ]

  const relevantAgents = agents.filter(a => a.roles.includes(role))
  if (relevantAgents.length === 0) return null

  return (
    <div className="border-t border-border/40 bg-card/50 px-4 py-3">
      <div className="max-w-4xl mx-auto">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-2">Powered by AI Agents</p>
        <div className="flex flex-wrap gap-3">
          {relevantAgents.map(agent => (
            <div key={agent.id} className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <span className="text-xs text-muted-foreground"><span className="font-medium text-foreground">{agent.name}</span> -- {agent.purpose}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---- MAIN PAGE ----
export default function Page() {
  const [role, setRole] = useState<Role>('none')
  const [language, setLanguage] = useState('en-IN')
  const [sampleMode, setSampleMode] = useState(false)
  const [showLangPicker, setShowLangPicker] = useState(false)

  return (
    <ErrorBoundary>
      <div style={THEME_VARS as React.CSSProperties} className="min-h-screen bg-background text-foreground">
        {/* Sample Data Toggle - Fixed */}
        {role !== 'none' && (
          <div className="fixed top-2 right-2 z-50 flex items-center gap-2 bg-card border border-border/40 rounded-full px-3 py-1.5 shadow-sm">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
            <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
          </div>
        )}

        {/* Route by role */}
        {role === 'none' && (
          <RoleSelection onSelect={setRole} language={language} setLanguage={setLanguage} showLangPicker={showLangPicker} setShowLangPicker={setShowLangPicker} />
        )}
        {role === 'worker' && (
          <div className="flex flex-col min-h-screen">
            <div className="flex-1"><WorkerDashboard language={language} onBack={() => setRole('none')} sampleMode={sampleMode} /></div>
            <AgentStatusFooter role="worker" />
          </div>
        )}
        {role === 'employer' && (
          <div className="flex flex-col min-h-screen">
            <div className="flex-1"><EmployerDashboard language={language} onBack={() => setRole('none')} sampleMode={sampleMode} /></div>
            <AgentStatusFooter role="employer" />
          </div>
        )}
        {role === 'admin' && (
          <div className="flex flex-col min-h-screen">
            <div className="flex-1"><AdminDashboard onBack={() => setRole('none')} sampleMode={sampleMode} /></div>
            <AgentStatusFooter role="admin" />
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
