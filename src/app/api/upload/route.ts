import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { parseCV, validateCVData } from "@/lib/cv-parser"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Please upload PDF, DOCX, or TXT." },
        { status: 400 }
      )
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 10MB." },
        { status: 400 }
      )
    }

    // Parse CV
    const cvData = await parseCV(file)
    const validatedData = validateCVData(cvData)

    // Save to user profile
    const { error } = await supabase
      .from("users")
      .update({ cv_data: validatedData, updated_at: new Date().toISOString() })
      .eq("id", user.id)

    if (error) {
      console.error("CV save error:", error)
      return NextResponse.json({ error: "Failed to save CV" }, { status: 500 })
    }

    return NextResponse.json({ cv_data: validatedData })
  } catch (error: any) {
    console.error("CV upload error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to parse CV" },
      { status: 500 }
    )
  }
}