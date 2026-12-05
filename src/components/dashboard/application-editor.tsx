"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Download, Save, Sparkles, Loader2, AlertCircle } from "lucide-react"
import { Application, FUNDERS } from "@/types"
import { exportToDocx, getExportFilename } from "@/lib/docx-export"

interface ApplicationEditorProps {
  application: Application | null
  onSave: (content: Record<string, string>) => void
  onExport: () => void
  onGenerate: () => void
  isGenerating: boolean
  canExport: boolean
  wordCounts: Record<string, number>
}

export function ApplicationEditor({
  application,
  onSave,
  onExport,
  onGenerate,
  isGenerating,
  canExport,
  wordCounts,
}: ApplicationEditorProps) {
  const [content, setContent] = React.useState<Record<string, string>>({})
  const [activeTab, setActiveTab] = React.useState<string>("")

  React.useEffect(() => {
    if (application?.generated_content) {
      setContent(application.generated_content as Record<string, string>)
      const firstSection = Object.keys(application.generated_content)[0]
      if (firstSection) setActiveTab(firstSection)
    }
  }, [application])

  const funder = application ? FUNDERS.find(f => f.id === application.funder_id) : null
  const sections = funder?.required_sections || []

  const handleContentChange = (section: string, value: string) => {
    setContent(prev => ({ ...prev, [section]: value }))
  }

  const handleSave = () => {
    onSave(content)
  }

  const handleExport = async () => {
    if (!application || !canExport) return
    try {
      const blob = await exportToDocx({ ...application, generated_content: content })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = getExportFilename({ ...application, generated_content: content })
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Export failed:", error)
    }
  }

  const getWordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

  if (!application || !funder) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Sparkles className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No Application Yet</h3>
          <p className="text-muted-foreground mb-6">
            Fill in your CV, select a funder, and add requirements to generate your first application.
          </p>
          <Button onClick={onGenerate} disabled={isGenerating} size="lg">
            {isGenerating ? (
              <> <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating... </>
            ) : (
              <> <Sparkles className="mr-2 h-4 w-4" /> Generate Application </>
            )}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{funder.name} Application</h2>
          <p className="text-muted-foreground">{application.title}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSave} disabled={isGenerating}>
            <Save className="mr-2 h-4 w-4" />
            Save Draft
          </Button>
          <Button variant={canExport ? "default" : "outline"} onClick={handleExport} disabled={!canExport || isGenerating}>
            <Download className="mr-2 h-4 w-4" />
            Export DOCX
          </Button>
        </div>
      </div>

      {/* Word Count Summary */}
      <Card className="border-muted">
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {sections.map((section) => {
              const limit = funder.max_words[section] || 0
              const current = wordCounts[section] || getWordCount(content[section] || "")
              const percentage = limit > 0 ? (current / limit) * 100 : 0
              return (
                <div key={section} className="p-3 rounded-lg bg-muted/50">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">{section.replace("_", " ")}</span>
                    <span className={cn(percentage > 100 ? "text-destructive" : "text-muted-foreground")}>
                      {current}/{limit}
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all",
                        percentage > 100 ? "bg-destructive" : percentage > 90 ? "bg-yellow-500" : "bg-primary"
                      )}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Section Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 md:grid-cols-6">
          {sections.map((section) => (
            <TabsTrigger key={section} value={section} className="text-xs py-2">
              {section.replace("_", " ")}
            </TabsTrigger>
          ))}
        </TabsList>

        {sections.map((section) => (
          <TabsContent key={section} value={section} className="pt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>{section.replace("_", " ")}</Label>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{wordCounts[section] || getWordCount(content[section] || "")} words</span>
                  {funder.max_words[section] && (
                    <span>/ {funder.max_words[section]} max</span>
                  )}
                </div>
              </div>
              <Textarea
                value={content[section] || ""}
                onChange={(e) => handleContentChange(section, e.target.value)}
                placeholder={`Write your ${section.replace("_", " ")} here...`}
                rows={20}
                className="font-mono text-sm"
              />
              {content[section] && (
                <div className="text-xs text-muted-foreground">
                  Tip: Be specific. Reference your actual publications, projects, and outcomes from your CV.
                </div>
              )}
            </div>
          </TabsContent>
        ))}

        {/* Review Criteria Checklist */}
        <TabsContent value="criteria" className="pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Review Criteria Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Ensure your application addresses each criterion explicitly:
              </p>
              <ul className="space-y-2">
                {funder.review_criteria.map((criteria) => (
                  <li key={criteria} className="flex items-start gap-2 text-sm">
                    <input type="checkbox" className="mt-1 h-4 w-4 rounded border-gray-300" />
                    <span>{criteria}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Missing Sections Warning */}
      {sections.some(s => !content[s] || content[s].trim().length < 50) && (
        <Card className="border-yellow-500 bg-yellow-50">
          <CardContent className="flex items-start gap-3 p-4">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-800">Incomplete Sections</h4>
              <p className="text-sm text-yellow-700 mt-1">
                Some sections are empty or very short. The AI generator can help fill these in.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}