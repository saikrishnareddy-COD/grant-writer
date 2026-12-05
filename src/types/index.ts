export interface User {
  id: string
  email: string
  full_name?: string
  tier: "free" | "student" | "pro"
  applications_used: number
  applications_limit: number
  stripe_customer_id?: string
  stripe_subscription_id?: string
  stripe_subscription_status?: string
  created_at: string
  updated_at: string
}

export interface CVData {
  personal: {
    name: string
    email: string
    phone?: string
    location?: string
    linkedin?: string
    website?: string
  }
  education: Array<{
    degree: string
    institution: string
    year: string
    gpa?: string
    honors?: string[]
  }>
  publications: Array<{
    title: string
    venue: string
    year: string
    authors: string[]
    doi?: string
    url?: string
  }>
  research_experience: Array<{
    title: string
    institution: string
    period: string
    description: string
    skills: string[]
  }>
  skills: string[]
  awards: Array<{
    name: string
    year: string
    description?: string
  }>
  references?: Array<{
    name: string
    title: string
    institution: string
    email: string
  }>
}

export interface Funder {
  id: string
  name: string
  description: string
  deadline?: string
  max_words: Record<string, number>
  review_criteria: string[]
  required_sections: string[]
  template_prompt: string
}

export interface Application {
  id: string
  user_id: string
  funder_id: string
  funder_name: string
  title: string
  cv_data: CVData
  requirements: string
  generated_content: Record<string, string>
  status: "draft" | "completed" | "submitted"
  word_counts: Record<string, number>
  created_at: string
  updated_at: string
}

export interface GenerationRequest {
  cv_data: CVData
  funder_id: string
  requirements: string
  custom_funder?: {
    name: string
    description: string
    review_criteria: string[]
    required_sections: string[]
    max_words: Record<string, number>
  }
}

export interface GenerationResponse {
  application_id: string
  content: Record<string, string>
  word_counts: Record<string, number>
}

export const FUNDERS: Funder[] = [
  {
    id: "nsf-grfp",
    name: "NSF GRFP",
    description: "National Science Foundation Graduate Research Fellowship Program",
    deadline: "October annually",
    max_words: {
      "personal_statement": 1000,
      "research_statement": 2000,
      "broader_impacts": 1000,
    },
    review_criteria: [
      "Intellectual Merit",
      "Broader Impacts",
    ],
    required_sections: [
      "personal_statement",
      "research_statement",
      "broader_impacts",
    ],
    template_prompt: `You are an expert grant writer specializing in NSF GRFP applications. 
The NSF GRFP evaluates applications on two criteria: Intellectual Merit and Broader Impacts.
Write a compelling application that demonstrates the applicant's potential for significant research achievements and broader societal impact.`,
  },
  {
    id: "nih-f31",
    name: "NIH F31",
    description: "NIH Ruth L. Kirschstein Predoctoral Individual National Research Service Award",
    deadline: "Multiple cycles annually",
    max_words: {
      "fellowship_applicant": 600,
      "research_strategy": 6000,
      "training_plan": 2000,
    },
    review_criteria: [
      "Fellowship Applicant",
      "Sponsors, Collaborators, and Consultants",
      "Research Training Plan",
      "Research Strategy",
      "Institutional Environment & Commitment to Training",
    ],
    required_sections: [
      "fellowship_applicant",
      "research_strategy",
      "training_plan",
    ],
    template_prompt: `You are an expert grant writer specializing in NIH F31 fellowship applications.
The NIH F31 evaluates: Fellowship Applicant, Sponsors/Collaborators, Research Training Plan, Research Strategy, and Institutional Environment.
Write a detailed research training plan and strategy that aligns with the sponsor's expertise and the institution's resources.`,
  },
  {
    id: "fulbright",
    name: "Fulbright US Student Program",
    description: "Fulbright U.S. Student Program for research, study, or teaching abroad",
    deadline: "October annually",
    max_words: {
      "statement_of_grant_purpose": 1000,
      "personal_statement": 1000,
    },
    review_criteria: [
      "Quality and feasibility of the proposal",
      "Academic/professional preparation",
      "Language preparation",
      "Cultural adaptability",
      "Commitment to mutual understanding",
    ],
    required_sections: [
      "statement_of_grant_purpose",
      "personal_statement",
    ],
    template_prompt: `You are an expert grant writer specializing in Fulbright U.S. Student Program applications.
The Fulbright program evaluates: proposal quality/feasibility, academic preparation, language preparation, cultural adaptability, and commitment to mutual understanding.
Write a compelling statement of grant purpose and personal statement that demonstrates cultural engagement and project feasibility.`,
  },
  {
    id: "university-internal",
    name: "University Internal Grant",
    description: "Generic template for university internal research grants",
    max_words: {
      "project_summary": 500,
      "research_plan": 3000,
      "budget_justification": 1000,
      "broader_impacts": 500,
    },
    review_criteria: [
      "Scientific merit",
      "Feasibility",
      "Budget justification",
      "Student training/mentoring",
    ],
    required_sections: [
      "project_summary",
      "research_plan",
      "budget_justification",
      "broader_impacts",
    ],
    template_prompt: `You are an expert grant writer for university internal research grants.
Typical criteria: scientific merit, feasibility, budget justification, and student training.
Write a concise but complete application suitable for internal review committees.`,
  },
]

export const TIER_LIMITS = {
  free: { applications: 1, funders: 2, export: false },
  student: { applications: 10, funders: 999, export: true },
  pro: { applications: 999, funders: 999, export: true, team_seats: 3 },
}

export const TIER_PRICES = {
  free: 0,
  student: 30,
  pro: 50,
}