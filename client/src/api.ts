export type User = {
  id: string
  full_name: string
  email: string
  role: 'job_seeker' | 'recruiter'
}

export type Job = {
  id: string
  title: string
  category: string
  location: string
  workplace_type: 'Remote' | 'Hybrid' | 'On-site'
  employment_type: 'Full-Time' | 'Part-Time' | 'Contract' | 'Internship'
  experience_level: 'Entry Level' | 'Mid Level' | 'Senior Level' | 'Lead'
  salary_min: number | null
  salary_max: number | null
  description: string
  requirements: string[]
  benefits: string[]
  created_at: string
  company_id: string
  company_name: string
  company_logo: string | null
  company_website?: string | null
  company_description?: string | null
  application_count?: number
}

export type Application = {
  id: string
  job_id: string
  job_title: string
  company_name: string
  applicant_name: string
  applicant_email: string
  resume_url?: string
  cover_letter?: string
  status: 'Applied' | 'Under Review' | 'Interview Scheduled' | 'Accepted' | 'Rejected'
  submitted_at: string
}

export type RecruiterTeam = {
  companyName: string
  isPrimary: boolean
  members: { id: string; full_name: string; email: string; is_primary: boolean }[]
  invitations: { id: string; email: string; expires_at: string; created_at: string }[]
}

export type NewJob = {
  title: string
  category: string
  location: string
  workplaceType: Job['workplace_type']
  employmentType: Job['employment_type']
  experienceLevel: Job['experience_level']
  salaryMin?: number
  salaryMax?: number
  description: string
  requirements: string[]
  benefits: string[]
}

const apiBase = import.meta.env.VITE_API_URL ?? '/api'

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('launchboard-token')
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = Array.isArray(data?.message) ? data.message.join(' ') : data?.message
    throw new Error(message || `Request failed (${response.status})`)
  }
  return data as T
}

export const api = {
  jobs: (query: string) => request<Job[]>(`/jobs${query ? `?${query}` : ''}`),
  job: (id: string) => request<Job>(`/jobs/${id}`),
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (fullName: string, email: string, password: string) =>
    request<{ accessToken: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    }),
  applications: () => request<Application[]>('/applications/mine'),
  recruiterApplications: () => request<Application[]>('/applications'),
  recruiterJobs: () => request<{ id: string; title: string; status: string; created_at: string; company_name: string }[]>('/jobs/manage'),
  createJob: (input: NewJob) =>
    request<Job>('/jobs', { method: 'POST', body: JSON.stringify(input) }),
  recruiterTeam: () => request<RecruiterTeam>('/recruiter/team'),
  inviteRecruiter: (email: string) =>
    request<{ email: string; expires_at: string; token: string }>('/recruiter/invitations', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  acceptRecruiterInvitation: (input: { token: string; fullName: string; password: string }) =>
    request<{ accessToken: string; user: User }>('/auth/invitations/accept', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  apply: (input: { jobId: string; name: string; email: string; resumeUrl: string; coverLetter: string }) =>
    request<Application>('/applications', { method: 'POST', body: JSON.stringify(input) }),
  updateApplication: (id: string, status: Application['status']) =>
    request<Application>(`/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}