import type { Job } from './api'

const now = new Date().toISOString()

export const demoJobs: Job[] = [
  {
    id: '30000000-0000-4000-8000-000000000001', title: 'Senior Product Designer', category: 'Design',
    location: 'New York, NY', workplace_type: 'Hybrid', employment_type: 'Full-Time', experience_level: 'Senior Level',
    salary_min: 145000, salary_max: 180000, description: 'Help shape how independent businesses manage money. You will work closely with product and engineering to turn complex financial workflows into calm, clear experiences.',
    requirements: ['5+ years designing digital products', 'Strong interaction and visual design craft', 'Comfortable working from research through shipped UI'],
    benefits: ['Medical, dental and vision', 'Flexible PTO', 'Home office budget'], created_at: now,
    company_id: '20000000-0000-4000-8000-000000000001', company_name: 'Morrow', company_logo: null, application_count: 12,
  },
  {
    id: '30000000-0000-4000-8000-000000000002', title: 'Founding Backend Engineer', category: 'Engineering',
    location: 'Remote, US', workplace_type: 'Remote', employment_type: 'Full-Time', experience_level: 'Mid Level',
    salary_min: 155000, salary_max: 205000, description: 'Build the platform that makes climate data useful to the people acting on it. This is a hands-on role with real ownership across architecture, APIs and reliability.',
    requirements: ['4+ years building production services', 'Experience with TypeScript and PostgreSQL', 'Practical approach to observability and reliability'],
    benefits: ['Meaningful early equity', 'Remote-first team', 'Annual learning stipend'], created_at: now,
    company_id: '20000000-0000-4000-8000-000000000001', company_name: 'Morrow', company_logo: null, application_count: 8,
  },
  {
    id: '30000000-0000-4000-8000-000000000003', title: 'Growth Marketing Lead', category: 'Marketing',
    location: 'Austin, TX', workplace_type: 'Hybrid', employment_type: 'Full-Time', experience_level: 'Lead',
    salary_min: 125000, salary_max: 160000, description: 'Own the experiments and channels that bring more creators to a platform built for their next chapter. You will set the strategy and stay close to the work.',
    requirements: ['Track record owning measurable growth', 'Strong writing and analytical skills', 'Comfortable building the function from scratch'],
    benefits: ['Quarterly team retreats', 'Flexible working hours', 'Equity package'], created_at: now,
    company_id: '20000000-0000-4000-8000-000000000001', company_name: 'Morrow', company_logo: null, application_count: 4,
  },
  {
    id: '30000000-0000-4000-8000-000000000004', title: 'Customer Success Associate', category: 'Customer Success',
    location: 'Remote, US', workplace_type: 'Remote', employment_type: 'Full-Time', experience_level: 'Entry Level',
    salary_min: 68000, salary_max: 84000, description: 'Make sure every small business gets a confident start. You will guide new customers through setup, listen closely, and bring product feedback back to the team.',
    requirements: ['Excellent written communication', 'A patient, curious approach to problem solving', 'Experience in a customer-facing role'],
    benefits: ['Health coverage from day one', 'Four-day summer Fridays', 'Professional development budget'], created_at: now,
    company_id: '20000000-0000-4000-8000-000000000001', company_name: 'Morrow', company_logo: null, application_count: 19,
  },
  {
    id: '30000000-0000-4000-8000-000000000005', title: 'Data Science Intern', category: 'Data & Analytics',
    location: 'San Francisco, CA', workplace_type: 'On-site', employment_type: 'Internship', experience_level: 'Entry Level',
    salary_min: 34, salary_max: 42, description: 'Explore how people discover new work and help us make those connections more relevant. You will partner with data and product teams on real questions.',
    requirements: ['Currently pursuing a quantitative degree', 'Familiarity with SQL and Python', 'Clear communicator who enjoys open-ended problems'],
    benefits: ['Paid 12-week internship', 'Mentorship from the data team', 'Transit and lunch stipend'], created_at: now,
    company_id: '20000000-0000-4000-8000-000000000001', company_name: 'Morrow', company_logo: null, application_count: 6,
  },
  {
    id: '30000000-0000-4000-8000-000000000006', title: 'Product Operations Manager', category: 'Operations',
    location: 'Chicago, IL', workplace_type: 'Hybrid', employment_type: 'Contract', experience_level: 'Mid Level',
    salary_min: 90000, salary_max: 115000, description: 'Bring clarity to a fast-moving product organization. You will improve planning rituals, keep launches coordinated, and make it easier for teams to do their best work.',
    requirements: ['3+ years in product or program operations', 'Strong project management and facilitation', 'Comfortable improving processes without adding ceremony'],
    benefits: ['Six-month initial contract', 'Hybrid schedule', 'Potential to convert to full-time'], created_at: now,
    company_id: '20000000-0000-4000-8000-000000000001', company_name: 'Morrow', company_logo: null, application_count: 3,
  },
]