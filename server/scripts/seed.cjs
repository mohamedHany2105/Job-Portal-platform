const { Pool } = require('pg');
const { hash } = require('bcryptjs');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const recruiterId = '10000000-0000-4000-8000-000000000001';
const companyId = '20000000-0000-4000-8000-000000000001';

const jobs = [
  {
    id: '30000000-0000-4000-8000-000000000001', title: 'Senior Product Designer', category: 'Design', location: 'New York, NY', workplace: 'Hybrid', type: 'Full-Time', experience: 'Senior Level', min: 145000, max: 180000,
    description: 'Help shape how independent businesses manage money. You will work closely with product and engineering to turn complex financial workflows into calm, clear experiences.',
    requirements: ['5+ years designing digital products', 'Strong interaction and visual design craft', 'Comfortable working from research through shipped UI'], benefits: ['Medical, dental and vision', 'Flexible PTO', 'Home office budget'],
  },
  {
    id: '30000000-0000-4000-8000-000000000002', title: 'Founding Backend Engineer', category: 'Engineering', location: 'Remote, US', workplace: 'Remote', type: 'Full-Time', experience: 'Mid Level', min: 155000, max: 205000,
    description: 'Build the platform that makes climate data useful to the people acting on it. This is a hands-on role with real ownership across architecture, APIs and reliability.',
    requirements: ['4+ years building production services', 'Experience with TypeScript and PostgreSQL', 'Practical approach to observability and reliability'], benefits: ['Meaningful early equity', 'Remote-first team', 'Annual learning stipend'],
  },
  {
    id: '30000000-0000-4000-8000-000000000003', title: 'Growth Marketing Lead', category: 'Marketing', location: 'Austin, TX', workplace: 'Hybrid', type: 'Full-Time', experience: 'Lead', min: 125000, max: 160000,
    description: 'Own the experiments and channels that bring more creators to a platform built for their next chapter. You will set the strategy and stay close to the work.',
    requirements: ['Track record owning measurable growth', 'Strong writing and analytical skills', 'Comfortable building the function from scratch'], benefits: ['Quarterly team retreats', 'Flexible working hours', 'Equity package'],
  },
  {
    id: '30000000-0000-4000-8000-000000000004', title: 'Customer Success Associate', category: 'Customer Success', location: 'Remote, US', workplace: 'Remote', type: 'Full-Time', experience: 'Entry Level', min: 68000, max: 84000,
    description: 'Make sure every small business gets a confident start. You will guide new customers through setup, listen closely, and bring product feedback back to the team.',
    requirements: ['Excellent written communication', 'A patient, curious approach to problem solving', 'Experience in a customer-facing role'], benefits: ['Health coverage from day one', 'Four-day summer Fridays', 'Professional development budget'],
  },
  {
    id: '30000000-0000-4000-8000-000000000005', title: 'Data Science Intern', category: 'Data & Analytics', location: 'San Francisco, CA', workplace: 'On-site', type: 'Internship', experience: 'Entry Level', min: 34, max: 42,
    description: 'Explore how people discover new work and help us make those connections more relevant. You will partner with data and product teams on real questions.',
    requirements: ['Currently pursuing a quantitative degree', 'Familiarity with SQL and Python', 'Clear communicator who enjoys open-ended problems'], benefits: ['Paid 12-week internship', 'Mentorship from the data team', 'Transit and lunch stipend'],
  },
  {
    id: '30000000-0000-4000-8000-000000000006', title: 'Product Operations Manager', category: 'Operations', location: 'Chicago, IL', workplace: 'Hybrid', type: 'Contract', experience: 'Mid Level', min: 90000, max: 115000,
    description: 'Bring clarity to a fast-moving product organization. You will improve planning rituals, keep launches coordinated, and make it easier for teams to do their best work.',
    requirements: ['3+ years in product or program operations', 'Strong project management and facilitation', 'Comfortable improving processes without adding ceremony'], benefits: ['Six-month initial contract', 'Hybrid schedule', 'Potential to convert to full-time'],
  },
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const passwordHash = await hash('LaunchboardDemo26!', 10);
    await client.query(
      `INSERT INTO users (id, full_name, email, password_hash, role)
       VALUES ($1, 'Launchboard Recruiter', 'recruiter@launchboard.dev', $2, 'recruiter')
       ON CONFLICT (email) DO UPDATE SET role = 'recruiter'`,
      [recruiterId, passwordHash],
    );
    await client.query(
      `INSERT INTO companies (id, name, website, description, location, owner_id)
       VALUES ($1, 'Morrow', 'https://example.com', 'A financial toolkit for independent businesses.', 'New York, NY', $2)
       ON CONFLICT (id) DO NOTHING`,
      [companyId, recruiterId],
    );
    for (const job of jobs) {
      await client.query(
        `INSERT INTO jobs (id, company_id, recruiter_id, title, category, location, workplace_type,
          employment_type, experience_level, salary_min, salary_max, description, requirements, benefits)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT (id) DO NOTHING`,
        [job.id, companyId, recruiterId, job.title, job.category, job.location, job.workplace, job.type,
          job.experience, job.min, job.max, job.description, job.requirements, job.benefits],
      );
    }
    await client.query('COMMIT');
    console.log(`Seeded ${jobs.length} jobs and recruiter@launchboard.dev / LaunchboardDemo26!`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});