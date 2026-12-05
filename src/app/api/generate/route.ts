import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateApplication } from "@/lib/ai-generator"
import { GenerationRequest } from "@/types"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check tier limits
    const { data: profile } = await supabase
      .from("users")
      .select("tier, applications_used, applications_limit")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const tierLimits: Record<string, number> = {
      free: 1,
      student: 10,
      pro: 999,
    }

    const limit = tierLimits[profile.tier] || 1
    if (profile.applications_used >= limit) {
      return NextResponse.json(
        { error: `Monthly limit reached (${limit} applications). Upgrade for more.` },
        { status: 403 }
      )
    }

    const body: GenerationRequest = await request.json()

    // Validate required fields
    if (!body.cv_data || !body.funder_id || !body.requirements?.trim()) {
      return NextResponse.json(
        { error: "Missing required fields: cv_data, funder_id, requirements" },
        { status: 400 }
      )
    }

    // Generate application
    const result = await generateApplication(body)

    return NextResponse.json(result)
  } catch (error: any) {
    console.error("Generation error:", error)
    return NextResponse.json(
      { error: error.message || "Generation failed" },
      { status: 500 }
    )
  }
}