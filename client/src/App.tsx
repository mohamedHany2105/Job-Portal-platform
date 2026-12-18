import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowDownUp, ArrowLeft, ArrowUpRight, BriefcaseBusiness, Check, ChevronDown, ChevronRight,
  Clock3, Compass, Filter, MapPin, Plus, Search, SlidersHorizontal, Sparkles, Users, X,
} from 'lucide-react'
import { api, type Application, type Job, type NewJob, type RecruiterTeam, type User } from './api'
import { demoJobs } from './demo-jobs'
import './launchboard.css'
import './recruiter.css'

type View = 'jobs' | 'applications' | 'recruiter'
type Modal = 'auth' | 'apply' | 'create-job' | 'invite-accept' | null
type AuthMode = 'login' | 'register'
type Filters = { search: string; location: string; type: string; category: string; experience: string }

const emptyFilters: Filters = { search: '', location: '', type: '', category: '', experience: '' }
const statuses: Application['status'][] = ['Applied', 'Under Review', 'Interview Scheduled', 'Accepted', 'Rejected']

function readStoredUser(): User | null {
  try {
    return JSON.parse(localStorage.getItem('launchboard-user') ?? 'null') as User | null
  } catch {
    return null
  }
}

function formatSalary(min: number | null, max: number | null) {
  if (min === null || max === null) return 'Salary not listed'
  if (max < 1000) return `$${min}–$${max}/hr`
  return `$${Math.round(min / 1000)}k–$${Math.round(max / 1000)}k`
}

function timeAgo(date: string) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86400000))
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function readInvitationToken() {
  return new URLSearchParams(window.location.search).get('invite') ?? ''
}

function App() {
  const [view, setView] = useState<View>('jobs')
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [jobs, setJobs] = useState<Job[]>(demoJobs)
  const [selectedJob, setSelectedJob] = useState<Job | null>(demoJobs[0])
  const [loadingJobs, setLoadingJobs] = useState(true)
  const [apiOnline, setApiOnline] = useState(false)
  const [user, setUser] = useState<User | null>(readStoredUser)
  const [modal, setModal] = useState<Modal>(() => readInvitationToken() ? 'invite-accept' : null)
  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [pendingJob, setPendingJob] = useState<Job | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [recruiterTeam, setRecruiterTeam] = useState<RecruiterTeam | null>(null)
  const [recruiterJobs, setRecruiterJobs] = useState<{ id: string; title: string; status: string; created_at: string; company_name: string }[]>([])
  const [invitationLink, setInvitationLink] = useState('')
  const [invitationToken, setInvitationToken] = useState(readInvitationToken)
  const [inviting, setInviting] = useState(false)
  const [toast, setToast] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(async () => {
      setLoadingJobs(true)
      const params = new URLSearchParams()
      if (filters.search.trim()) params.set('search', filters.search.trim())
      if (filters.location.trim()) params.set('location', filters.location.trim())
      if (filters.type) params.set('type', filters.type)
      if (filters.category) params.set('category', filters.category)
      if (filters.experience) params.set('experience', filters.experience)
      try {
        const result = await api.jobs(params.toString())
        if (!active) return
        setJobs(result)
        setApiOnline(true)
      } catch {
        if (!active) return
        const search = filters.search.toLowerCase()
        const filtered = demoJobs.filter((job) =>
          (!search || job.title.toLowerCase().includes(search) || job.company_name.toLowerCase().includes(search)) &&
          (!filters.location || job.location.toLowerCase().includes(filters.location.toLowerCase())) &&
          (!filters.type || job.employment_type === filters.type) &&
          (!filters.category || job.category === filters.category) &&
          (!filters.experience || job.experience_level === filters.experience),
        )
        setJobs(filtered)
        setApiOnline(false)
      } finally {
        if (active) setLoadingJobs(false)
      }
    }, 180)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [filters])

  useEffect(() => {
    if (jobs.length > 0 && !jobs.some((job) => job.id === selectedJob?.id)) setSelectedJob(jobs[0])
    if (jobs.length === 0) setSelectedJob(null)
  }, [jobs, selectedJob?.id])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  async function loadApplications(target: 'applications' | 'recruiter') {
    if (!user) {
      setAuthMode('login')
      setModal('auth')
      return
    }
    if (target === 'recruiter' && user.role !== 'recruiter') {
      setToast('Recruiter access is required for this view.')
      return
    }
    setView(target)
    try {
      if (target === 'recruiter') {
        const [result, team, recruiterJobList] = await Promise.all([
          api.recruiterApplications(),
          api.recruiterTeam(),
          api.recruiterJobs(),
        ])
        setApplications(result)
        setRecruiterTeam(team)
        setRecruiterJobs(recruiterJobList)
      } else {
        setApplications(await api.applications())
      }
    } catch (error) {
      setApplications([])
      setToast(error instanceof Error ? error.message : 'Could not load applications.')
    }
  }

  function beginApply(job: Job) {
    setSelectedJob(job)
    if (!user) {
      setPendingJob(job)
      setAuthMode('login')
      setModal('auth')
      return
    }
    setModal('apply')
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '')
    const password = String(data.get('password') ?? '')
    try {
      const result = authMode === 'login'
        ? await api.login(email, password)
        : await api.register(String(data.get('fullName') ?? ''), email, password)
      localStorage.setItem('launchboard-token', result.accessToken)
      localStorage.setItem('launchboard-user', JSON.stringify(result.user))
      setUser(result.user)
      setModal(pendingJob ? 'apply' : null)
      setToast(`Welcome${result.user.full_name ? `, ${result.user.full_name.split(' ')[0]}` : ''}.`)
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Unable to sign in.')
    }
  }

  async function handleApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedJob) return
    const data = new FormData(event.currentTarget)
    setSubmitting(true)
    try {
      await api.apply({
        jobId: selectedJob.id,
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        resumeUrl: String(data.get('resumeUrl') ?? ''),
        coverLetter: String(data.get('coverLetter') ?? ''),
      })
      setModal(null)
      setPendingJob(null)
      setToast('Application submitted successfully.')
      event.currentTarget.reset()
      if (view === 'applications') setApplications(await api.applications())
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Unable to submit your application.')
    } finally {
      setSubmitting(false)
    }
  }

  async function changeStatus(applicationId: string, status: Application['status']) {
    try {
      const updated = await api.updateApplication(applicationId, status)
      setApplications((current) => current.map((application) => application.id === applicationId ? { ...application, status: updated.status } : application))
      setToast('Application status updated.')
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Could not update application status.')
    }
  }

  async function createJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const splitLines = (value: FormDataEntryValue | null) =>
      String(value ?? '').split(/\r?\n/).map((item) => item.trim()).filter(Boolean)
    const input: NewJob = {
      title: String(data.get('title') ?? ''),
      category: String(data.get('category') ?? ''),
      location: String(data.get('location') ?? ''),
      workplaceType: String(data.get('workplaceType') ?? '') as Job['workplace_type'],
      employmentType: String(data.get('employmentType') ?? '') as Job['employment_type'],
      experienceLevel: String(data.get('experienceLevel') ?? '') as Job['experience_level'],
      salaryMin: data.get('salaryMin') ? Number(data.get('salaryMin')) : undefined,
      salaryMax: data.get('salaryMax') ? Number(data.get('salaryMax')) : undefined,
      description: String(data.get('description') ?? ''),
      requirements: splitLines(data.get('requirements')),
      benefits: splitLines(data.get('benefits')),
    }
    setSubmitting(true)
    try {
      const created = await api.createJob(input)
      const result = await api.jobs('')
      setJobs(result)
      setSelectedJob(result.find((job) => job.id === created.id) ?? result[0] ?? null)
      setApiOnline(true)
      setFilters(emptyFilters)
      setModal(null)
      setToast('Job published successfully.')
      form.reset()
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Unable to publish this job.')
    } finally {
      setSubmitting(false)
    }
  }

  async function inviteRecruiter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const email = String(new FormData(form).get('email') ?? '')
    setInviting(true)
    try {
      const invitation = await api.inviteRecruiter(email)
      const url = new URL(window.location.href)
      url.search = ''
      url.searchParams.set('invite', invitation.token)
      setInvitationLink(url.toString())
      form.reset()
      setToast('Invitation created. Copy and share the link with your teammate.')
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Unable to create invitation.')
    } finally {
      setInviting(false)
    }
  }

  async function copyInvitationLink() {
    try {
      await navigator.clipboard.writeText(invitationLink)
      setToast('Invitation link copied.')
    } catch {
      setToast('Could not copy the link. Select and copy it manually.')
    }
  }

  async function acceptInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setSubmitting(true)
    try {
      const result = await api.acceptRecruiterInvitation({
        token: invitationToken,
        fullName: String(data.get('fullName') ?? ''),
        password: String(data.get('password') ?? ''),
      })
      localStorage.setItem('launchboard-token', result.accessToken)
      localStorage.setItem('launchboard-user', JSON.stringify(result.user))
      setUser(result.user)
      setView('recruiter')
      setModal(null)
      window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`)
      setInvitationToken('')
      setToast(`Welcome to the team, ${result.user.full_name.split(' ')[0]}.`)
      try {
        const [applicationsResult, team, recruiterJobList] = await Promise.all([
          api.recruiterApplications(),
          api.recruiterTeam(),
          api.recruiterJobs(),
        ])
        setApplications(applicationsResult)
        setRecruiterTeam(team)
        setRecruiterJobs(recruiterJobList)
      } catch {
        setToast('You joined the team, but recruiter data could not be loaded. Open the recruiter desk to retry.')
      }
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'Unable to accept this invitation.')
    } finally {
      setSubmitting(false)
    }
  }

  function signOut() {
    localStorage.removeItem('launchboard-token')
    localStorage.removeItem('launchboard-user')
    setUser(null)
    setView('jobs')
    setApplications([])
    setRecruiterTeam(null)
    setRecruiterJobs([])
    setInvitationLink('')
    setToast('You have signed out.')
  }

  const filterCount = Object.values(filters).filter(Boolean).length

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setView('jobs') }}>
          <span className="brand-mark"><Compass size={18} strokeWidth={2.2} /></span>
          <span>launchboard<span className="brand-period">.</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={view === 'jobs' ? 'nav-link active' : 'nav-link'} onClick={() => setView('jobs')}>Find a job</button>
          <button className={view === 'applications' ? 'nav-link active' : 'nav-link'} onClick={() => void loadApplications('applications')}>My applications</button>
          {user?.role === 'recruiter' && <button className={view === 'recruiter' ? 'nav-link active' : 'nav-link'} onClick={() => void loadApplications('recruiter')}>Recruiter desk</button>}
        </nav>
        <div className="account-actions">
          {user ? (
            <>
              <span className="account-name">{user.full_name.split(' ')[0]}</span>
              <button className="avatar-button" title="Sign out" onClick={signOut}>{initials(user.full_name)}</button>
            </>
          ) : (
            <>
              <button className="text-button signin-button" onClick={() => { setAuthMode('login'); setModal('auth') }}>Sign in</button>
              <button className="button button-dark header-join" onClick={() => { setAuthMode('register'); setModal('auth') }}>Create account <ArrowUpRight size={15} /></button>
            </>
          )}
        </div>
      </header>

      {view === 'jobs' ? (
        <>
          <section className="hero-band">
            <div className="hero-copy">
              <div className="eyebrow"><span className="live-dot" /> A little more human, a lot more ambitious</div>
              <h1>Find your next<br /><span>big thing.</span></h1>
              <p>Good work starts with a good place to do it. Meet the startups building what comes next.</p>
              <div className="hero-meta"><Sparkles size={15} /> <span>Thoughtful teams. Real ownership. Room to grow.</span></div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <img className="hero-photo" src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85" alt="A startup team working together around a table" />
              <div className="art-sun" />
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-spark spark-one">✳</div>
              <div className="art-spark spark-two">✳</div>
              <div className="art-window"><span /><span /><span /><div className="art-window-line" /><div className="art-window-block" /></div>
              <div className="art-caption">Good things<br />are in motion.</div>
            </div>
            <div className="hero-index"><span>01</span> / 03</div>
          </section>

          <main className="content-wrap">
            <div className="section-heading">
              <div>
                <div className="eyebrow muted-eyebrow">THE STARTUP SCENE</div>
                <h2>Work worth waking up for<span className="brand-period">.</span></h2>
              </div>
              <div className="result-note"><span>{loadingJobs ? '...' : jobs.length}</span> open roles <span className="result-divider">·</span> updated daily</div>
            </div>

            <section className="search-panel" aria-label="Search and filter jobs">
              <label className="search-field"><Search size={18} /><input aria-label="Search job title or company" placeholder="Job title or company" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} /></label>
              <span className="search-divider" />
              <label className="search-field location-field"><MapPin size={18} /><input aria-label="Filter by location" placeholder="City or remote" value={filters.location} onChange={(event) => setFilters({ ...filters, location: event.target.value })} /></label>
              <button className={showFilters ? 'button button-filter open' : 'button button-filter'} onClick={() => setShowFilters(!showFilters)}><SlidersHorizontal size={16} /> Filters {filterCount > 0 && <span className="filter-count">{filterCount}</span>}</button>
              <button className="button button-search" aria-label="Search jobs"><Search size={17} /><span>Search roles</span></button>
              {showFilters && (
                <div className="filter-popover">
                  <div className="filter-popover-head"><strong>Refine your search</strong><button className="icon-button" aria-label="Close filters" onClick={() => setShowFilters(false)}><X size={17} /></button></div>
                  <label>Employment type<select value={filters.type} onChange={(event) => setFilters({ ...filters, type: event.target.value })}><option value="">Any type</option>{['Full-Time', 'Part-Time', 'Contract', 'Internship'].map((type) => <option key={type}>{type}</option>)}</select></label>
                  <label>Category<select value={filters.category} onChange={(event) => setFilters({ ...filters, category: event.target.value })}><option value="">Any category</option>{['Design', 'Engineering', 'Marketing', 'Customer Success', 'Data & Analytics', 'Operations'].map((category) => <option key={category}>{category}</option>)}</select></label>
                  <label>Experience<select value={filters.experience} onChange={(event) => setFilters({ ...filters, experience: event.target.value })}><option value="">Any level</option>{['Entry Level', 'Mid Level', 'Senior Level', 'Lead'].map((level) => <option key={level}>{level}</option>)}</select></label>
                  <button className="clear-filters" onClick={() => setFilters(emptyFilters)}>Clear all filters</button>
                </div>
              )}
            </section>

            <div className="list-toolbar"><span>{loadingJobs ? 'Finding roles...' : `${jobs.length} ${jobs.length === 1 ? 'role' : 'roles'} to explore`}</span><button className="sort-button"><ArrowDownUp size={14} /> Most recent <ChevronDown size={14} /></button></div>
            {!apiOnline && <div className="connection-note"><span /> Showing preview listings. Connect PostgreSQL and start the API to load live roles.</div>}

            <div className="jobs-layout">
              <section className="job-list" aria-label="Job listings">
                {jobs.map((job, index) => (
                  <button key={job.id} className={selectedJob?.id === job.id ? 'job-card selected' : 'job-card'} onClick={() => setSelectedJob(job)}>
                    <div className={`company-avatar avatar-${index % 5}`}>{initials(job.company_name)}</div>
                    <div className="job-card-main">
                      <div className="job-card-top"><span className="company-name">{job.company_name}</span><span className="posted-time"><Clock3 size={12} /> {timeAgo(job.created_at)}</span></div>
                      <h3>{job.title}</h3>
                      <div className="job-card-meta"><span><MapPin size={13} />{job.location}</span><span><BriefcaseBusiness size={13} />{job.employment_type}</span></div>
                      <div className="job-tags"><span className="tag tag-category">{job.category}</span><span className="tag">{job.workplace_type}</span><span className="tag">{job.experience_level}</span></div>
                    </div>
                    <div className="job-card-salary">{formatSalary(job.salary_min, job.salary_max)}<ChevronRight size={16} /></div>
                  </button>
                ))}
                {!loadingJobs && jobs.length === 0 && <div className="empty-list"><div className="empty-icon"><Search size={21} /></div><h3>No roles match just yet</h3><p>Try widening your search or clearing one of the filters.</p><button className="text-button" onClick={() => setFilters(emptyFilters)}>Clear filters</button></div>}
              </section>

              {selectedJob && <aside className="detail-panel">
                <div className="detail-company-row"><div className="company-avatar avatar-detail">{initials(selectedJob.company_name)}</div><div><strong>{selectedJob.company_name}</strong><span>Startup · {selectedJob.location.split(',')[0]}</span></div><button className="icon-button save-button" aria-label="Save job"><span>☆</span></button></div>
                <div className="detail-title-block"><div className="eyebrow muted-eyebrow">{selectedJob.category} / {selectedJob.experience_level}</div><h2>{selectedJob.title}</h2><p>{selectedJob.location} <span>·</span> {selectedJob.workplace_type} <span>·</span> {selectedJob.employment_type}</p></div>
                <div className="salary-row"><span>Compensation</span><strong>{formatSalary(selectedJob.salary_min, selectedJob.salary_max)}</strong></div>
                <button className="button button-apply" onClick={() => beginApply(selectedJob)}>Apply for this role <ArrowUpRight size={17} /></button>
                <div className="detail-scroll">
                  <section className="detail-section"><h3>The opportunity</h3><p>{selectedJob.description}</p></section>
                  <section className="detail-section"><h3>What you’ll bring</h3><ul>{selectedJob.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul></section>
                  <section className="detail-section"><h3>Good things included</h3><ul>{selectedJob.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul></section>
                </div>
                <div className="detail-footer"><span>Posted {timeAgo(selectedJob.created_at)}</span><button className="text-button">Share role <ArrowUpRight size={13} /></button></div>
              </aside>}
            </div>
          </main>
          <footer className="site-footer"><span>© 2026 Launchboard</span><span>Made for people building what’s next.</span><a href="mailto:hello@launchboard.dev">Say hello <ArrowUpRight size={13} /></a></footer>
        </>
      ) : (
        <main className="dashboard-wrap">
          <div className="dashboard-heading"><button className="back-link" onClick={() => setView('jobs')}><ArrowLeft size={15} /> Back to jobs</button><div className="eyebrow muted-eyebrow">{view === 'recruiter' ? 'RECRUITER DESK' : 'YOUR JOURNEY'}</div><h1>{view === 'recruiter' ? 'Build your team. Find your next hire.' : 'Your next move.'}</h1><p>{view === 'recruiter' ? 'Manage your company’s roles, teammates, and applicants.' : 'Every application, all in one place.'}</p></div>
          {view === 'recruiter' && <>
            <section className="recruiter-toolbar">
              <div><span className="eyebrow muted-eyebrow">{recruiterTeam?.companyName ?? 'YOUR COMPANY'}</span><strong>{recruiterJobs.length} open {recruiterJobs.length === 1 ? 'role' : 'roles'} · {recruiterTeam?.members.length ?? 0} recruiters</strong></div>
              <button className="button button-dark" onClick={() => setModal('create-job')}><Plus size={16} /> Add a job</button>
            </section>
            <section className="recruiter-panels">
              <div className="recruiter-panel">
                <div className="recruiter-panel-heading"><div><div className="eyebrow muted-eyebrow">HIRING</div><h2>Company jobs</h2></div><span>{recruiterJobs.length}</span></div>
                {recruiterJobs.length ? recruiterJobs.map((job) => <article className="team-list-row" key={job.id}><BriefcaseBusiness size={16} /><div><strong>{job.title}</strong><span>{job.company_name} · {timeAgo(job.created_at)}</span></div><span className={`job-status status-${job.status}`}>{job.status}</span></article>) : <p className="team-empty">No jobs yet. Add a role to start hiring.</p>}
              </div>
              <div className="recruiter-panel">
                <div className="recruiter-panel-heading"><div><div className="eyebrow muted-eyebrow">YOUR CREW</div><h2>Recruiters</h2></div><Users size={18} /></div>
                {recruiterTeam?.members.map((member) => <article className="team-list-row" key={member.id}><span className="applicant-avatar">{initials(member.full_name)}</span><div><strong>{member.full_name}{member.id === user?.id ? ' (you)' : ''}</strong><span>{member.email}</span></div>{member.is_primary && <span className="job-status">Primary</span>}</article>)}
                {recruiterTeam?.invitations.map((invitation) => <article className="team-list-row invitation-row" key={invitation.id}><Clock3 size={15} /><div><strong>{invitation.email}</strong><span>Invitation pending · expires {new Date(invitation.expires_at).toLocaleDateString()}</span></div></article>)}
                {recruiterTeam?.isPrimary && <form className="invite-form" onSubmit={(event) => void inviteRecruiter(event)}><label>Invite a teammate<input type="email" name="email" placeholder="teammate@company.com" required /></label><button className="button button-dark" type="submit" disabled={inviting}>{inviting ? 'Creating...' : 'Create invite'}</button></form>}
                {invitationLink && <div className="invite-link-box"><p>Share this one-time link with your teammate. It expires in 7 days.</p><input aria-label="Recruiter invitation link" readOnly value={invitationLink} /><button className="text-button" onClick={() => void copyInvitationLink()}>Copy invite link</button></div>}
                {!recruiterTeam?.isPrimary && <p className="team-empty">Ask your primary recruiter to invite additional teammates.</p>}
              </div>
            </section>
          </>}
          {applications.length === 0 ? <div className="dashboard-empty"><div className="empty-icon"><BriefcaseBusiness size={22} /></div><h2>{view === 'recruiter' ? 'No applications to review' : 'Your story starts with one application'}</h2><p>{view === 'recruiter' ? 'When someone applies to one of your company’s roles, they will show up here.' : 'Explore open roles and keep track of every application here.'}</p><button className="button button-dark" onClick={() => setView('jobs')}>Explore open roles <ArrowUpRight size={15} /></button></div> : (
            <div className="applications-table-wrap"><div className="applications-table-head"><span>{applications.length} applications</span><button className="sort-button"><Filter size={14} /> Latest first</button></div>{applications.map((application) => <article className="application-row" key={application.id}><div className="applicant-avatar">{initials(application.applicant_name)}</div><div className="application-person"><strong>{application.applicant_name}</strong><span>{application.applicant_email}</span></div><div className="application-role"><strong>{application.job_title}</strong><span>{application.company_name} · {new Date(application.submitted_at).toLocaleDateString()}</span></div>{view === 'recruiter' && application.resume_url && <a className="resume-link" href={application.resume_url} target="_blank" rel="noreferrer">Resume <ArrowUpRight size={13} /></a>}{view === 'recruiter' ? <label className={`status-select status-${application.status.toLowerCase().replaceAll(' ', '-')}`}><select aria-label={`Update status for ${application.applicant_name}`} value={application.status} onChange={(event) => void changeStatus(application.id, event.target.value as Application['status'])}>{statuses.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={13} /></label> : <span className={`status-pill status-${application.status.toLowerCase().replaceAll(' ', '-')}`}>{application.status}</span>}</article>)}</div>
          )}
        </main>
      )}

      {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null) }}>
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close icon-button" aria-label="Close dialog" onClick={() => { setModal(null); setPendingJob(null); if (invitationToken) window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`); setInvitationToken('') }}><X size={18} /></button>
          <div className="modal-brand"><span className="brand-mark"><Compass size={17} /></span> launchboard<span className="brand-period">.</span></div>
          {modal === 'auth' ? <>
            <div className="eyebrow muted-eyebrow">{authMode === 'login' ? 'WELCOME BACK' : 'A GOOD PLACE TO BEGIN'}</div>
            <h2 id="modal-title">{authMode === 'login' ? 'Pick up where you left off.' : 'Make room for what’s next.'}</h2>
            <p className="modal-copy">{authMode === 'login' ? 'Sign in to keep your applications moving.' : 'Create your job seeker account and save every step.'}</p>
            <form className="form-stack" onSubmit={(event) => void handleAuth(event)}>
              {authMode === 'register' && <label>Full name<input name="fullName" autoComplete="name" minLength={2} maxLength={120} required placeholder="Your name" /></label>}
              <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
              <label>Password<input name="password" type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength={8} required placeholder="At least 8 characters" /></label>
              <button className="button button-dark form-submit" type="submit">{authMode === 'login' ? 'Sign in' : 'Create account'} <ArrowUpRight size={16} /></button>
            </form>
            <p className="modal-switch">{authMode === 'login' ? 'New around here?' : 'Already have an account?'} <button className="text-button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>{authMode === 'login' ? 'Create account' : 'Sign in'}</button></p>
          </> : modal === 'apply' ? <>
            <div className="eyebrow muted-eyebrow">LET’S MAKE AN INTRODUCTION</div>
            <h2 id="modal-title">Apply to {selectedJob?.company_name}.</h2>
            <p className="modal-copy">{selectedJob?.title} · {selectedJob?.location}</p>
            <form className="form-stack" onSubmit={(event) => void handleApplication(event)}>
              <label>Full name<input name="name" autoComplete="name" minLength={2} maxLength={120} defaultValue={user?.full_name ?? ''} required /></label>
              <label>Email address<input name="email" type="email" autoComplete="email" defaultValue={user?.email ?? ''} required /></label>
              <label>Resume URL<input name="resumeUrl" type="url" placeholder="https://…" required /></label>
              <label>Cover letter <span className="optional-label">Optional</span><textarea name="coverLetter" rows={4} maxLength={5000} placeholder="A few words about what makes this role interesting to you…" /></label>
              <button className="button button-dark form-submit" disabled={submitting} type="submit">{submitting ? 'Sending...' : 'Submit application'} {submitting ? <Clock3 size={15} /> : <ArrowUpRight size={16} />}</button>
            </form>
          </> : modal === 'create-job' ? <>
            <div className="eyebrow muted-eyebrow">A NEW OPPORTUNITY</div>
            <h2 id="modal-title">Add a job.</h2>
            <p className="modal-copy">This role will be published immediately and visible to job seekers.</p>
            <form className="form-stack" onSubmit={(event) => void createJob(event)}>
              <label>Job title<input name="title" minLength={3} maxLength={160} required placeholder="e.g. Product Designer" /></label>
              <label>Category<input name="category" maxLength={80} required placeholder="e.g. Design" /></label>
              <label>Location<input name="location" maxLength={160} required placeholder="City, country or Remote" /></label>
              <label>Workplace type<select name="workplaceType" required><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
              <label>Employment type<select name="employmentType" required><option>Full-Time</option><option>Part-Time</option><option>Contract</option><option>Internship</option></select></label>
              <label>Experience level<select name="experienceLevel" required><option>Entry Level</option><option>Mid Level</option><option>Senior Level</option><option>Lead</option></select></label>
              <div className="salary-inputs"><label>Minimum salary<input name="salaryMin" type="number" min="0" max="10000000" step="1" placeholder="Optional" /></label><label>Maximum salary<input name="salaryMax" type="number" min="0" max="10000000" step="1" placeholder="Optional" /></label></div>
              <label>Description<textarea name="description" rows={5} minLength={20} maxLength={10000} required placeholder="Describe the role and what the successful candidate will work on." /></label>
              <label>Requirements <span className="optional-label">One per line</span><textarea name="requirements" rows={3} placeholder="Relevant experience&#10;Skills and qualifications" /></label>
              <label>Benefits <span className="optional-label">One per line</span><textarea name="benefits" rows={3} placeholder="Health coverage&#10;Flexible working" /></label>
              <button className="button button-dark form-submit" disabled={submitting} type="submit">{submitting ? 'Publishing...' : 'Publish job'} <ArrowUpRight size={16} /></button>
            </form>
          </> : <>
            <div className="eyebrow muted-eyebrow">YOUR TEAM IS GROWING</div>
            <h2 id="modal-title">Join the recruiter team.</h2>
            <p className="modal-copy">Set up your recruiter account to collaborate on your company’s jobs and applicants. Use the email address that received this invite.</p>
            <form className="form-stack" onSubmit={(event) => void acceptInvitation(event)}>
              <label>Full name<input name="fullName" autoComplete="name" minLength={2} maxLength={120} required placeholder="Your name" /></label>
              <label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required placeholder="At least 8 characters" /></label>
              <button className="button button-dark form-submit" disabled={submitting} type="submit">{submitting ? 'Joining...' : 'Accept invitation'} <ArrowUpRight size={16} /></button>
            </form>
          </>}
        </section>
      </div>}

      {toast && <div className="toast" role="status"><span className="toast-check"><Check size={14} /></span>{toast}<button aria-label="Dismiss message" onClick={() => setToast('')}><X size={14} /></button></div>}
    </div>
  )
}

export default App