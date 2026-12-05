import { convertToHtml } from "mammoth"
import { CVData } from "@/types"

// pdf-parse is CommonJS, use dynamic import for server-side
let pdfParseFn: (buffer: Buffer) => Promise<{ text: string }>

async function getPdfParse() {
  if (!pdfParseFn) {
    // pdf-parse is CommonJS with default export
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const module: any = await import("pdf-parse")
    pdfParseFn = module.default || module
  }
  return pdfParseFn
}

const EMPTY_CV: CVData = {
  personal: { name: "", email: "" },
  education: [],
  publications: [],
  research_experience: [],
  skills: [],
  awards: [],
  references: [],
}

export async function parseCV(file: File): Promise<CVData> {
  const buffer = Buffer.from(await file.arrayBuffer())
  let text = ""

  if (file.type === "application/pdf") {
    const pdfParseFn = await getPdfParse()
    const data = await pdfParseFn(buffer)
    text = data.text
  } else if (
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await convertToHtml({ buffer })
    text = result.value
  } else if (file.type === "text/plain") {
    text = buffer.toString("utf-8")
  } else {
    throw new Error("Unsupported file type. Please upload PDF, DOCX, or TXT.")
  }

  return extractCVData(text)
}

function extractCVData(text: string): CVData {
  const cv: CVData = { ...EMPTY_CV }

  // Extract name (first non-empty line usually)
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean)
  if (lines.length > 0) {
    cv.personal.name = lines[0].slice(0, 100)
  }

  // Extract email
  const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/)
  if (emailMatch) cv.personal.email = emailMatch[0]

  // Extract phone
  const phoneMatch = text.match(
    /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/
  )
  if (phoneMatch) cv.personal.phone = phoneMatch[0]

  // Extract LinkedIn
  const linkedinMatch = text.match(
    /linkedin\.com\/in\/[\w-]+/i
  )
  if (linkedinMatch) cv.personal.linkedin = linkedinMatch[0]

  // Extract website
  const websiteMatch = text.match(
    /(?:https?:\/\/)?(?:www\.)?[\w-]+\.[\w-]+(?:\/[\w-]*)*/i
  )
  if (websiteMatch && !websiteMatch[0].includes("linkedin")) {
    cv.personal.website = websiteMatch[0]
  }

  // Simple section detection
  const sections = splitIntoSections(text)

  // Education
  cv.education = parseEducation(sections.education || "")

  // Publications
  cv.publications = parsePublications(sections.publications || "")

  // Research Experience
  cv.research_experience = parseResearchExperience(
    sections.experience || sections.research || ""
  )

  // Skills
  cv.skills = parseSkills(sections.skills || "")

  // Awards
  cv.awards = parseAwards(sections.awards || sections.honors || "")

  return cv
}

function splitIntoSections(text: string): Record<string, string> {
  const sections: Record<string, string> = {}
  const sectionHeaders = [
    "education",
    "publications",
    "experience",
    "research",
    "skills",
    "awards",
    "honors",
    "references",
    "projects",
    "leadership",
  ]

  let currentSection = "header"
  let currentContent: string[] = []

  const lines = text.split("\n")

  for (const line of lines) {
    const lowerLine = line.toLowerCase().trim()
    const isHeader = sectionHeaders.some(
      (h) => lowerLine === h || lowerLine.startsWith(h + ":")
    )

    if (isHeader) {
      if (currentContent.length > 0) {
        sections[currentSection] = currentContent.join("\n")
      }
      currentSection = lowerLine.replace(":", "")
      currentContent = []
    } else {
      currentContent.push(line)
    }
  }

  if (currentContent.length > 0) {
    sections[currentSection] = currentContent.join("\n")
  }

  return sections
}

function parseEducation(text: string): CVData["education"] {
  const entries: CVData["education"] = []
  const lines = text.split("\n").filter(Boolean)

  let current: Partial<CVData["education"][0]> = {}

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    // Degree pattern
    if (
      /(bachelor|master|phd|doctorate|b\.?s\.?|m\.?s\.?|ph\.?d\.?|b\.?a\.?|m\.?a\.?)/i.test(
        trimmed
      )
    ) {
      if (current.degree) entries.push(current as CVData["education"][0])
      current = { degree: trimmed }
    } else if (/university|college|institute/i.test(trimmed)) {
      current.institution = trimmed
    } else if (/\d{4}/.test(trimmed) && !current.year) {
      current.year = trimmed.match(/\d{4}/)?.[0] || ""
    } else if (/gpa/i.test(trimmed)) {
      current.gpa = trimmed
    } else if (current.degree) {
      current.honors = [...(current.honors || []), trimmed]
    }
  }

  if (current.degree) entries.push(current as CVData["education"][0])
  return entries.slice(0, 10)
}

function parsePublications(text: string): CVData["publications"] {
  const entries: CVData["publications"] = []
  const lines = text.split("\n").filter(Boolean)

  for (const line of lines) {
    if (line.length < 20) continue
    entries.push({
      title: line.slice(0, 200),
      venue: "",
      year: new Date().getFullYear().toString(),
      authors: [],
    })
  }
  return entries.slice(0, 20)
}

function parseResearchExperience(text: string): CVData["research_experience"] {
  const entries: CVData["research_experience"] = []
  const lines = text.split("\n").filter(Boolean)

  let current: Partial<CVData["research_experience"][0]> = {}

  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    if (/research|internship|position|role/i.test(trimmed) && !current.title) {
      if (current.title) entries.push(current as CVData["research_experience"][0])
      current = { title: trimmed, skills: [] }
    } else if (/university|lab|institute|company/i.test(trimmed)) {
      current.institution = trimmed
    } else if (/\d{4}/.test(trimmed) && !current.period) {
      current.period = trimmed
    } else if (current.title) {
      current.description = (current.description || "") + " " + trimmed
      // Extract skills from description
      const skills = trimmed.match(
        /\b(Python|R|MATLAB|Java|C\+\+|JavaScript|TypeScript|SQL|TensorFlow|PyTorch|Machine Learning|Deep Learning|Statistics|Data Analysis|CRISPR|PCR|Microscopy|Sequencing|Bioinformatics)\b/gi
      )
      if (skills) current.skills = [...new Set([...(current.skills || []), ...skills])]
    }
  }

  if (current.title) entries.push(current as CVData["research_experience"][0])
  return entries.slice(0, 10)
}

function parseSkills(text: string): string[] {
  const skills = text
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1 && s.length < 50)
  return [...new Set(skills)].slice(0, 30)
}

function parseAwards(text: string): CVData["awards"] {
  const entries: CVData["awards"] = []
  const lines = text.split("\n").filter(Boolean)

  for (const line of lines) {
    if (line.length < 5) continue
    entries.push({
      name: line.slice(0, 100),
      year: new Date().getFullYear().toString(),
    })
  }
  return entries.slice(0, 15)
}

export function validateCVData(data: Partial<CVData>): CVData {
  return {
    personal: {
      name: data.personal?.name || "",
      email: data.personal?.email || "",
      phone: data.personal?.phone,
      location: data.personal?.location,
      linkedin: data.personal?.linkedin,
      website: data.personal?.website,
    },
    education: data.education || [],
    publications: data.publications || [],
    research_experience: data.research_experience || [],
    skills: data.skills || [],
    awards: data.awards || [],
    references: data.references || [],
  }
}