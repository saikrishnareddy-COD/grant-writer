import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, funder_interest, source } = body

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 })
    }

    const supabase = await createClient()

    const { error } = await supabase.from("waitlist").insert({
      email,
      funder_interest: funder_interest || null,
      source: source || "landing",
    })

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "Email already on waitlist" }, { status: 409 })
      }
      console.error("Waitlist error:", error)
      return NextResponse.json({ error: "Failed to join waitlist" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error("Waitlist error:", error)
    return NextResponse.json({ error: error.message || "Server error" }, { status: 500 })
  }
}