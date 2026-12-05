"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, Settings, LogOut, ChevronRight, Sparkles, Loader2, AlertCircle } from "lucide-react"
import { CVForm } from "@/components/dashboard/cv-form"
import { FunderSelector } from "@/components/dashboard/funder-selector"
import { ApplicationEditor } from "@/components/dashboard/application-editor"
import { FUNDERS, TIER_LIMITS, User, Application, Funder } from "@/types"
import { createClient } from "@/lib/supabase/client"

type TabType = "cv" | "funder" | "editor" | "history"

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = React.useState<User | null>(null)
  const [cvData, setCvData] = React.useState<any>(null)
  const [selectedFunder, setSelectedFunder] = React.useState<Funder | null>(null)
  const [requirements, setRequirements] = React.useState("")
  const [application, setApplication] = React.useState<Application | null>(null)
  const [applications, setApplications] = React.useState<Application[]>([])
  const [activeTab, setActiveTab] = React.useState<TabType>("cv")
  const [isGenerating, setIsGenerating] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    loadUserData()
  }, [])

  async function loadUserData() {
    const supabase = createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) {
      router.push("/auth/login")
      return
    }

    // Load profile
    const { data: profile } = await supabase
      .from("users")
      .select("*")
      .eq("id", authUser.id)
      .single()
    
    const mergedUser: User = {
      ...authUser,
      ...profile,
      tier: profile?.tier || "free",
      applications_used: profile?.applications_used || 0,
      applications_limit: profile?.applications_limit || 1,
      stripe_customer_id: profile?.stripe_customer_id,
      stripe_subscription_id: profile?.stripe_subscription_id,
      stripe_subscription_status: profile?.stripe_subscription_status,
      created_at: profile?.created_at || authUser.created_at,
      updated_at: profile?.updated_at || new Date().toISOString(),
    }
    setUser(mergedUser)

    // Load CV
    if (profile?.cv_data) setCvData(profile.cv_data)

    // Load applications
    const { data: apps } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", authUser.id)
      .order("created_at", { ascending: false })
    if (apps) setApplications(apps)
  }

  async function handleCVSave(data: any) {
    const supabase = createClient()
    const { error } = await supabase
      .from("users")
      .update({ cv_data: data, updated_at: new Date().toISOString() })
      .eq("id", user?.id)
    if (error) {
      setError("Failed to save CV")
    } else {
      setCvData(data)
      setError(null)
    }
  }

  async function handleGenerate() {
    if (!cvData || !selectedFunder || !requirements.trim()) {
      setError("Please complete your CV, select a funder, and add requirements")
      return
    }

    const tier = user?.tier || "free"
    const limits = TIER_LIMITS[tier as keyof typeof TIER_LIMITS]
    if ((user?.applications_used || 0) >= limits.applications) {
      setError(`You've reached your monthly limit (${limits.applications} applications). Upgrade for more.`)
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cv_data: cvData,
          funder_id: selectedFunder.id,
          requirements,
        }),
      })

      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Generation failed")

      // Save application
      const supabase = createClient()
      const { data: app, error } = await supabase
        .from("applications")
        .insert({
          user_id: user?.id,
          funder_id: selectedFunder.id,
          funder_name: selectedFunder.name,
          title: `${selectedFunder.name} - ${new Date().toLocaleDateString()}`,
          cv_data: cvData,
          requirements,
          generated_content: result.content,
          word_counts: result.word_counts,
          status: "draft",
        })
        .select()
        .single()

      if (error) throw error

      setApplication(app)
      setApplications(prev => [app, ...prev])
      setActiveTab("editor")

      // Update usage count
      await supabase.rpc("increment_applications_used", { user_id: user?.id })
      setUser(prev => prev ? { ...prev, applications_used: (prev.applications_used || 0) + 1 } : null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleSaveApplication(content: Record<string, string>) {
    if (!application) return
    const supabase = createClient()
    const { error } = await supabase
      .from("applications")
      .update({ generated_content: content, updated_at: new Date().toISOString() })
      .eq("id", application.id)
    if (!error) {
      setApplication(prev => prev ? { ...prev, generated_content: content } : null)
      setApplications(prev => prev.map(a => a.id === application.id ? { ...a, generated_content: content } : a))
    }
  }

  async function handleExport() {
    // Handled by ApplicationEditor
  }

  const tier = user?.tier || "free"
  const limits = TIER_LIMITS[tier as keyof typeof TIER_LIMITS]
  const canExport = limits.export

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <a href="/dashboard" className="flex items-center gap-2 font-bold text-xl">
              <Sparkles className="h-6 w-6 text-primary" />
              GrantWriter
            </a>
            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: "cv", label: "CV", icon: FileText },
                { id: "funder", label: "Funder", icon: ChevronRight },
                { id: "editor", label: "Editor", icon: Sparkles },
                { id: "history", label: "History", icon: FileText },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-muted">
              <Badge variant={tier === "pro" ? "default" : tier === "student" ? "success" : "outline"}>
                {tier.charAt(0).toUpperCase() + tier.slice(1)}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {user?.email || "Loading..."}
              </span>
              <Button variant="ghost" size="icon" onClick={() => router.push("/settings")}>
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={async () => {
                const supabase = createClient()
                await supabase.auth.signOut()
                router.push("/auth/login")
              }}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Tab Bar */}
      <div className="md:hidden border-t bg-background/95 backdrop-blur sticky top-16 z-40">
        <nav className="flex overflow-x-auto px-2 py-2">
          {[
            { id: "cv", label: "CV", icon: FileText },
            { id: "funder", label: "Funder", icon: ChevronRight },
            { id: "editor", label: "Editor", icon: Sparkles },
            { id: "history", label: "History", icon: FileText },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              <tab.icon className="h-3 w-3" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            <span>{error}</span>
            <Button variant="ghost" size="sm" onClick={() => setError(null)}>Dismiss</Button>
          </div>
        )}

        {/* Usage Bar */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Applications this month</p>
                <p className="text-2xl font-bold">{user?.applications_used || 0} / {limits.applications === 999 ? "∞" : limits.applications}</p>
              </div>
              <div className="w-48 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${limits.applications === 999 ? 100 : ((user?.applications_used || 0) / limits.applications) * 100}%` }}
                />
              </div>
              {tier === "free" && (
                <Button variant="outline" size="sm" onClick={() => router.push("/pricing")}>
                  Upgrade
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tab Content */}
        <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as TabType)} className="w-full">
          <TabsContent value="cv" className="pt-4">
            <CVForm
              initialData={cvData}
              onSave={handleCVSave}
            />
          </TabsContent>

          <TabsContent value="funder" className="pt-4">
            <FunderSelector
              selectedFunder={selectedFunder}
              onSelectFunder={setSelectedFunder}
              onCustomFunder={(data) => {
                const customFunder: Funder = {
                  id: `custom-${Date.now()}`,
                  name: data.name,
                  description: data.description,
                  deadline: undefined,
                  max_words: {
                    project_summary: 500,
                    research_plan: 3000,
                    budget_justification: 1000,
                    broader_impacts: 500,
                  },
                  review_criteria: ["Scientific merit", "Feasibility", "Impact"],
                  required_sections: ["project_summary", "research_plan", "budget_justification", "broader_impacts"],
                  template_prompt: "Custom funder template",
                }
                setSelectedFunder(customFunder)
                setRequirements(data.requirements)
              }}
              requirements={requirements}
              onRequirementsChange={setRequirements}
              tier={tier}
            />
          </TabsContent>

          <TabsContent value="editor" className="pt-4">
            <ApplicationEditor
              application={application}
              onSave={handleSaveApplication}
              onExport={handleExport}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              canExport={canExport}
              wordCounts={application?.word_counts || {}}
            />
          </TabsContent>

          <TabsContent value="history" className="pt-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Application History</CardTitle>
                <Button onClick={handleGenerate} disabled={isGenerating}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Application
                </Button>
              </CardHeader>
              <CardContent>
                {applications.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Applications Yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Create your first application by completing your CV and selecting a funder.
                    </p>
                    <Button onClick={() => setActiveTab("cv")}>
                      Start with CV
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <FileText className="h-8 w-8 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{app.funder_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(app.created_at).toLocaleDateString()} • {app.status}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => {
                            setApplication(app)
                            const funder = FUNDERS.find(f => f.id === app.funder_id) || null
                            setSelectedFunder(funder)
                            setActiveTab("editor")
                          }}>
                            Edit
                          </Button>
                          <Button variant="ghost" size="sm" onClick={async () => {
                            const response = await fetch("/api/export", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ application_id: app.id })
                            })
                            const blob = await response.blob()
                            const url = URL.createObjectURL(blob)
                            const a = document.createElement("a")
                            a.href = url
                            a.download = `${app.funder_name}_${app.created_at.split("T")[0]}.docx`
                            a.click()
                            URL.revokeObjectURL(url)
                          }} disabled={!canExport}>
                            Export
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}