import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from "docx"
import { Application, FUNDERS } from "@/types"

export async function exportToDocx(application: Application): Promise<Blob> {
  const funder = FUNDERS.find((f) => f.id === application.funder_id) || FUNDERS[3]
  const content = application.generated_content as Record<string, string>

  const sections = funder.required_sections.map((sectionId) => ({
    id: sectionId,
    title: formatSectionTitle(sectionId),
    content: content[sectionId] || "",
  }))

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,
              bottom: 1440,
              left: 1440,
              right: 1440,
            },
          },
        },
        children: [
          // Title page
          new Paragraph({
            children: [new TextRun({ text: "", size: 24 })],
            spacing: { after: 400 },
          }),
          new Paragraph({
            children: [new TextRun({ text: funder.name, bold: true, size: 36 })],
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [new TextRun({ text: application.title, bold: true, size: 28 })],
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          new Paragraph({
            children: [new TextRun({ text: `Applicant: ${(application.cv_data as any).personal?.name || "Your Name"}`, size: 24 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [new TextRun({ text: `Date: ${new Date().toLocaleDateString()}`, size: 24 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 600 },
          }),
          new Paragraph({
            children: [new TextRun({ text: "CONFIDENTIAL - FOR REVIEW PURPOSES ONLY", bold: true, color: "666666", size: 20 })],
            alignment: AlignmentType.CENTER,
          }),

          // Page break
          new Paragraph({
            children: [new TextRun({ text: "", size: 24 })],
            pageBreakBefore: true,
          }),

          // Table of contents placeholder
          new Paragraph({
            children: [new TextRun({ text: "TABLE OF CONTENTS", bold: true, size: 32 })],
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 200 },
          }),
          ...sections.map((s) =>
            new Paragraph({
              children: [new TextRun({ text: s.title, size: 24 })],
              spacing: { after: 50 },
            })
          ),

          // Page break
          new Paragraph({
            children: [new TextRun({ text: "", size: 24 })],
            pageBreakBefore: true,
          }),

          // Content sections
          ...sections.flatMap((section) => [
            new Paragraph({
              children: [new TextRun({ text: section.title, bold: true, size: 28 })],
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 200, after: 200 },
              border: {
                bottom: {
                  color: "000000",
                  space: 1,
                  style: BorderStyle.SINGLE,
                  size: 6,
                },
              },
            }),
            ...parseContentToParagraphs(section.content),
            new Paragraph({
              children: [new TextRun({ text: "", size: 24 })],
              spacing: { after: 200 },
            }),
          ]),
        ],
      },
    ],
  })

  const blob = await Packer.toBlob(doc)
  return blob
}

function formatSectionTitle(sectionId: string): string {
  return sectionId
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

function parseContentToParagraphs(content: string): Paragraph[] {
  if (!content.trim()) {
    return [new Paragraph({ children: [new TextRun({ text: "[Content to be generated]", italics: true, color: "999999", size: 24 })] })]
  }

  const paragraphs: Paragraph[] = []
  const blocks = content.split(/\n\s*\n/)

  for (const block of blocks) {
    const trimmed = block.trim()
    if (!trimmed) continue

    // Check if it's a heading
    if (trimmed.startsWith("# ")) {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: trimmed.slice(2), bold: true, size: 26 })],
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 100 },
        })
      )
    } else if (trimmed.startsWith("## ")) {
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: trimmed.slice(3), bold: true, size: 24 })],
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 150, after: 80 },
        })
      )
    } else if (trimmed.match(/^\d+\.\s/)) {
      // Numbered list
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: trimmed, size: 24 })],
          spacing: { after: 60 },
          indent: { left: 720, hanging: 360 },
        })
      )
    } else if (trimmed.match(/^[-•]\s/)) {
      // Bullet list
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: trimmed.slice(2), size: 24 })],
          bullet: { level: 0 },
          spacing: { after: 40 },
        })
      )
    } else {
      // Regular paragraph
      paragraphs.push(
        new Paragraph({
          children: [new TextRun({ text: trimmed, size: 24 })],
          spacing: { after: 120 },
          alignment: AlignmentType.JUSTIFIED,
        })
      )
    }
  }

  return paragraphs.length > 0 ? paragraphs : [new Paragraph({ children: [new TextRun({ text: content, size: 24 })], spacing: { after: 120 } })]
}

export function getExportFilename(application: Application): string {
  const name = (application.cv_data as any).personal?.name || "application"
  const cleanName = name.replace(/[^a-zA-Z0-9]/g, "_")
  const funder = application.funder_name.replace(/[^a-zA-Z0-9]/g, "_")
  const date = new Date().toISOString().split("T")[0]
  return `${cleanName}_${funder}_${date}.docx`
}