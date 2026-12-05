import { GenerationRequest, GenerationResponse, FUNDERS, CVData } from "@/types"

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
const MODEL = "anthropic/claude-3.5-sonnet"

interface SectionPrompt {
  section: string
  prompt: string
  maxWords: number
}

function buildSystemPrompt(funder: typeof FUNDERS[0], cvData: CVData): string {
  const cvSummary = buildCVSummary(cvData)
  
  return `You are an expert grant writer with 15+ years of experience winning ${funder.name} grants.
You know exactly what reviewers look for and how to frame applicants' experience to match review criteria.

APPLICANT PROFILE:
${cvSummary}

FUNDER: ${funder.name}
REVIEW CRITERIA: ${funder.review_criteria.join(", ")}
REQUIRED SECTIONS: ${funder.required_sections.join(", ")}

${funder.template_prompt}

CRITICAL RULES:
1. Use ONLY the applicant's real experience from their CV. Never invent publications, awards, or experience.
2. Be specific: cite actual project names, techniques, publications, and outcomes.
3. Mirror the funder's language and review criteria explicitly.
4. Stay within word limits. Concise > verbose.
5. Write in first person ("I", "my") for personal statements; third person for research proposals.
6. Each section must stand alone but form a cohesive narrative.`
}

function buildCVSummary(cv: CVData): string {
  const parts: string[] = []
  
  parts.push(`NAME: ${cv.personal.name}`)
  parts.push(`EMAIL: ${cv.personal.email}`)
  
  if (cv.education.length > 0) {
    parts.push("\nEDUCATION:")
    cv.education.slice(0, 3).forEach((edu) => {
      parts.push(`- ${edu.degree}, ${edu.institution} (${edu.year})${edu.gpa ? `, GPA: ${edu.gpa}` : ""}`)
    })
  }
  
  if (cv.publications.length > 0) {
    parts.push("\nPUBLICATIONS:")
    cv.publications.slice(0, 5).forEach((pub) => {
      parts.push(`- ${pub.title} (${pub.venue}, ${pub.year})`)
    })
  }
  
  if (cv.research_experience.length > 0) {
    parts.push("\nRESEARCH EXPERIENCE:")
    cv.research_experience.slice(0, 3).forEach((exp) => {
      parts.push(`- ${exp.title} at ${exp.institution} (${exp.period}): ${exp.description?.slice(0, 200)}`)
      if (exp.skills.length > 0) {
        parts.push(`  Skills: ${exp.skills.join(", ")}`)
      }
    })
  }
  
  if (cv.skills.length > 0) {
    parts.push(`\nTECHNICAL SKILLS: ${cv.skills.join(", ")}`)
  }
  
  if (cv.awards.length > 0) {
    parts.push("\nAWARDS & HONORS:")
    cv.awards.slice(0, 5).forEach((award) => {
      parts.push(`- ${award.name} (${award.year})`)
    })
  }
  
  return parts.join("\n")
}

function buildSectionPrompts(
  funder: typeof FUNDERS[0],
  requirements: string
): SectionPrompt[] {
  const prompts: SectionPrompt[] = []

  funder.required_sections.forEach((section) => {
    const maxWords = funder.max_words[section] || 1000
    let prompt = ""

    switch (section) {
      case "personal_statement":
      case "statement_of_grant_purpose":
      case "fellowship_applicant":
        prompt = `Write a compelling ${section.replace("_", " ")} (max ${maxWords} words).
Address: Why this field? Why you? Why now? Connect your background to the funder's mission.
Explicitly reference: ${funder.review_criteria.join(", ")}.`
        break
      case "research_statement":
      case "research_strategy":
      case "research_plan":
        prompt = `Write a detailed ${section.replace("_", " ")} (max ${maxWords} words).
Structure: Specific Aims → Significance → Innovation → Approach → Expected Outcomes.
Reference your actual publications and preliminary data. Be technically precise.`
        break
      case "broader_impacts":
        prompt = `Write the Broader Impacts section (max ${maxWords} words).
Address: Societal benefit, broadening participation, STEM education, dissemination.
Cite specific activities you've done or will do (mentoring, outreach, teaching).`
        break
      case "training_plan":
        prompt = `Write a Research Training Plan (max ${maxWords} words).
Include: Coursework, technical training, professional development, career goals.
Mention specific skills you'll acquire and how they align with your research.`
        break
      case "budget_justification":
        prompt = `Write a Budget Justification (max ${maxWords} words).
Justify: Personnel, equipment, supplies, travel, publication costs.
Tie each expense to specific aims. Be realistic for a graduate student budget.`
        break
      case "project_summary":
        prompt = `Write a Project Summary/Abstract (max ${maxWords} words).
One paragraph each: Problem → Approach → Impact → Your Qualifications.`
        break
      default:
        prompt = `Write the ${section.replace("_", " ")} section (max ${maxWords} words).
Address the funder's review criteria: ${funder.review_criteria.join(", ")}.`
    }

    prompts.push({
      section,
      prompt: `${prompt}\n\nFUNDER REQUIREMENTS:\n${requirements}`,
      maxWords,
    })
  })

  return prompts
}

async function callAI(prompt: string): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    throw new Error("OpenRouter API key not configured")
  }

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": "GrantWriter AI",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: prompt.split("\n\nFUNDER REQUIREMENTS:")[0] },
        { role: "user", content: prompt.split("\n\nFUNDER REQUIREMENTS:")[1] || prompt },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`AI generation failed: ${response.status} ${error}`)
  }

  const data = await response.json()
  return data.choices[0]?.message?.content || ""
}

export async function generateApplication(
  request: GenerationRequest
): Promise<GenerationResponse> {
  const funder = FUNDERS.find((f) => f.id === request.funder_id) || FUNDERS[3]
  const cvData = request.cv_data

  const systemPrompt = buildSystemPrompt(funder, cvData)
  const sectionPrompts = buildSectionPrompts(funder, request.requirements)

  const content: Record<string, string> = {}
  const wordCounts: Record<string, number> = {}

  for (const sectionPrompt of sectionPrompts) {
    const fullPrompt = `${systemPrompt}\n\n${sectionPrompt.prompt}`
    const generated = await callAI(fullPrompt)
    content[sectionPrompt.section] = generated.trim()
    wordCounts[sectionPrompt.section] = generated.trim().split(/\s+/).length
  }

  const applicationId = crypto.randomUUID()

  return {
    application_id: applicationId,
    content,
    word_counts: wordCounts,
  }
}

export async function refineSection(
  cvData: CVData,
  funderId: string,
  section: string,
  currentContent: string,
  feedback: string
): Promise<string> {
  const funder = FUNDERS.find((f) => f.id === funderId) || FUNDERS[3]
  const cvSummary = buildCVSummary(cvData)

  const prompt = `You are an expert grant writer refining a ${section.replace("_", " ")} section.

APPLICANT PROFILE:
${cvSummary}

CURRENT CONTENT:
${currentContent}

USER FEEDBACK:
${feedback}

REVIEW CRITERIA: ${funder.review_criteria.join(", ")}

Rewrite the section incorporating the feedback while maintaining alignment with review criteria.
Keep the same approximate word count. Return ONLY the revised section.`

  return callAI(prompt)
}