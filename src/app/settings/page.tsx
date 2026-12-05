"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { createClient } from "@/lib/supabase/client"
import { Sparkles, Loader2, User, Mail, Lock, CreditCard, AlertCircle, CheckCircle } from "lucide-react"
import { User as UserType, TIER_LIMITS } from "@/types"

export default function SettingsPage() {
  const router = useRouter()
  const [supabase, setSupabase] = React.useState<ReturnType<typeof createClient> | null>(null)

  React.useEffect(() => {
    setSupabase(createClient())
  }, [])

  if (!supabase) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
  }

  const [user, setUser] = React.useState<UserType | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const [success, setSuccess] = React.useState("")

  const [profile, setProfile] = React.useState({
    full_name: "",
    email: "",
  })

  const [passwords, setPasswords] = React.useState({
    current: "",
    new: "",
    confirm: "",
  })

  React.useEffect(() => {
    loadUser()
  }, [])

  async function loadUser() {
    const { data: { user: authUser } } = await supabase!.auth.getUser()
    if (!authUser) {
      router.push("/auth/login")
      return
    }

    const { data: profileData } = await supabase!
      .from("users")
      .select("*")
      .eq("id", authUser.id)
      .single()

    const mergedUser: UserType = {
      ...authUser,
      ...profileData,
      tier: profileData?.tier || "free",
      applications_used: profileData?.applications_used || 0,
      applications_limit: profileData?.applications_limit || 1,
      stripe_customer_id: profileData?.stripe_customer_id,
      stripe_subscription_id: profileData?.stripe_subscription_id,
      stripe_subscription_status: profileData?.stripe_subscription_status,
      created_at: profileData?.created_at || authUser.created_at,
      updated_at: profileData?.updated_at || new Date().toISOString(),
    }
    setUser(mergedUser)
    
    if (profileData) {
      setProfile({ full_name: profileData.full_name || "", email: profileData.email })
    }
    setLoading(false)
  }

  async function handleProfileUpdate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    setSuccess("")

    const { error } = await supabase!
      .from("users")
      .update({ full_name: profile.full_name, updated_at: new Date().toISOString() })
      .eq("id", user?.id)

    if (error) {
      setError(error.message)
    } else {
      setUser(prev => prev ? { ...prev, full_name: profile.full_name } : null)
      setSuccess("Profile updated successfully")
    }
    setSaving(false)
  }

  async function handlePasswordUpdate(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (passwords.new !== passwords.confirm) {
      setError("New passwords do not match")
      return
    }

    if (passwords.new.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    setSaving(true)
    const { error } = await supabase!.auth.updateUser({ password: passwords.new })
    if (error) {
      setError(error.message)
    } else {
      setSuccess("Password updated successfully")
      setPasswords({ current: "", new: "", confirm: "" })
    }
    setSaving(false)
  }

  async function handleUpgrade(tier: "student" | "pro") {
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      })
      const data = await response.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert(data.error || "Failed to create checkout session")
      }
    } catch (error) {
      alert("Something went wrong. Please try again.")
    }
  }

  async function handleSignOut() {
    await supabase!.auth.signOut()
    router.push("/auth/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const tier = user?.tier || "free"
  const limits = TIER_LIMITS[tier as keyof typeof TIER_LIMITS]
  const used = user?.applications_used || 0

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <a href="/dashboard" className="flex items-center gap-2 font-bold text-xl">
            <Sparkles className="h-6 w-6 text-primary" />
            GrantWriter
          </a>
          <Button variant="ghost" onClick={handleSignOut}>Sign Out</Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your account and subscription</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            <span>{success}</span>
          </div>
        )}

        {/* Current Plan */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Current Plan
              <Badge variant={tier === "pro" ? "default" : tier === "student" ? "success" : "outline"}>
                {tier.charAt(0).toUpperCase() + tier.slice(1)}
              </Badge>
            </CardTitle>
            <CardDescription>Your current subscription and usage</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Applications this month</p>
                <p className="text-2xl font-bold">{used} / {limits.applications === 999 ? "∞" : limits.applications}</p>
              </div>
              <div className="w-48 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${limits.applications === 999 ? 100 : (used / limits.applications) * 100}%` }}
                />
              </div>
            </div>
            {tier === "free" && (
              <div className="flex gap-3">
                <Button onClick={() => handleUpgrade("student")}>
                  Upgrade to Student ($30/mo)
                </Button>
                <Button variant="outline" onClick={() => handleUpgrade("pro")}>
                  Upgrade to Pro ($50/mo)
                </Button>
              </div>
            )}
            {tier === "student" && (
              <Button variant="outline" onClick={() => handleUpgrade("pro")}>
                Upgrade to Pro ($50/mo)
              </Button>
            )}
            {tier === "pro" && (
              <Badge variant="success" className="text-sm">
                You're on the highest plan. Thank you for your support!
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* Profile */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Update your personal information</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="full_name"
                    value={profile.full_name}
                    onChange={(e) => setProfile(prev => ({ ...prev, full_name: e.target.value }))}
                    className="pl-10"
                    disabled={saving}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    className="pl-10"
                    disabled
                  />
                </div>
                <p className="text-sm text-muted-foreground">Email changes require verification. Contact support to update.</p>
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Password */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>Change your password</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordUpdate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current_password">Current Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="current_password"
                    type="password"
                    value={passwords.current}
                    onChange={(e) => setPasswords(prev => ({ ...prev, current: e.target.value }))}
                    className="pl-10"
                    disabled={saving}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new_password">New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="new_password"
                    type="password"
                    value={passwords.new}
                    onChange={(e) => setPasswords(prev => ({ ...prev, new: e.target.value }))}
                    className="pl-10"
                    disabled={saving}
                    minLength={8}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm_password">Confirm New Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirm_password"
                    type="password"
                    value={passwords.confirm}
                    onChange={(e) => setPasswords(prev => ({ ...prev, confirm: e.target.value }))}
                    className="pl-10"
                    disabled={saving}
                  />
                </div>
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Billing */}
        {tier !== "free" && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Billing</CardTitle>
              <CardDescription>Manage your subscription and payment method</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Manage subscription via Stripe</p>
                  <p className="text-sm text-muted-foreground">Update payment method, view invoices, or cancel</p>
                </div>
                <Button variant="outline" onClick={() => {
                  // TODO: Implement Stripe customer portal
                  alert("Stripe customer portal coming soon")
                }}>
                  Open Stripe Portal
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Danger Zone */}
        <Card className="border-destructive/20">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Danger Zone
            </CardTitle>
            <CardDescription>Irreversible actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Delete Account</p>
                <p className="text-sm text-muted-foreground">Permanently delete your account and all data</p>
              </div>
              <Button variant="destructive" onClick={() => {
                if (confirm("This will permanently delete your account and all applications. This cannot be undone. Are you sure?")) {
                  alert("Account deletion coming soon")
                }
              }}>
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}