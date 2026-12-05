"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Check, Calendar, FileText, Target, AlertCircle } from "lucide-react"
import { FUNDERS, Funder } from "@/types"

interface FunderSelectorProps {
  selectedFunder: Funder | null
  onSelectFunder: (funder: Funder) => void
  onCustomFunder: (data: { name: string; description: string; requirements: string }) => void
  requirements: string
  onRequirementsChange: (req: string) => void
  tier: "free" | "student" | "pro"
}

export function FunderSelector({
  selectedFunder,
  onSelectFunder,
  onCustomFunder,
  requirements,
  onRequirementsChange,
  tier,
}: FunderSelectorProps) {
  const [showCustom, setShowCustom] = React.useState(false)
  const [customName, setCustomName] = React.useState("")
  const [customDescription, setCustomDescription] = React.useState("")

  const availableFunders = FUNDERS.filter(f => 
    tier === "free" ? ["nsf-grfp", "university-internal"].includes(f.id) : true
  )

  const lockedFunders = FUNDERS.filter(f => 
    tier === "free" && !["nsf-grfp", "university-internal"].includes(f.id)
  )

  return (
    <div className="space-y-6">
      {/* Requirements Input */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Grant Requirements</CardTitle>
              <CardDescription>
                Paste the funder's call for proposals, review criteria, or specific requirements
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Label htmlFor="requirements">Requirements & Guidelines</Label>
          <Textarea
            id="requirements"
            value={requirements}
            onChange={(e) => onRequirementsChange(e.target.value)}
            placeholder="Paste the full call for proposals, review criteria, word limits, formatting requirements, etc. The more detail you provide, the better the AI can tailor your application."
            rows={6}
            className="mb-4"
          />
          <div className="text-sm text-muted-foreground">
            Tip: Include word/page limits, review criteria, required sections, formatting guidelines, and any specific questions the funder asks applicants to address.
          </div>
        </CardContent>
      </Card>

      {/* Funder Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Target Funder</CardTitle>
          <CardDescription>
            Choose from popular funders or create a custom one
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Available Funders */}
          <div className="space-y-3">
            {availableFunders.map((funder) => (
              <FunderCard
                key={funder.id}
                funder={funder}
                isSelected={selectedFunder?.id === funder.id}
                onSelect={() => {
                  setShowCustom(false)
                  onSelectFunder(funder)
                }}
              />
            ))}
          </div>

          {/* Locked Funders (Free tier) */}
          {tier === "free" && lockedFunders.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>Upgrade to Student or Pro tier to access these funders</span>
              </div>
              {lockedFunders.map((funder) => (
                <FunderCard
                  key={funder.id}
                  funder={funder}
                  isSelected={false}
                  locked={true}
                  onSelect={() => {}}
                />
              ))}
            </div>
          )}

          {/* Custom Funder Option */}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setShowCustom(!showCustom)}
          >
            {showCustom ? "Cancel Custom Funder" : "Create Custom Funder"}
          </Button>

          {showCustom && (
            <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
              <h4 className="font-medium">Custom Funder Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="custom-name">Funder Name *</Label>
                  <input
                    id="custom-name"
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                    placeholder="e.g., Gates Cambridge Scholarship"
                  />
                </div>
                <div>
                  <Label htmlFor="custom-desc">Description</Label>
                  <input
                    id="custom-desc"
                    type="text"
                    value={customDescription}
                    onChange={(e) => setCustomDescription(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                    placeholder="Brief description of the funder"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="custom-req">Requirements *</Label>
                <Textarea
                  id="custom-req"
                  value={requirements}
                  onChange={(e) => onRequirementsChange(e.target.value)}
                  placeholder="Paste the funder's requirements, review criteria, word limits, etc."
                  rows={4}
                />
              </div>
              <Button onClick={() => {
                if (customName && requirements) {
                  onCustomFunder({ name: customName, description: customDescription, requirements })
                  setShowCustom(false)
                  setCustomName("")
                  setCustomDescription("")
                }
              }}>
                Use Custom Funder
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Funder Summary */}
      {selectedFunder && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Check className="h-5 w-5 text-primary" />
              Selected: {selectedFunder.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{selectedFunder.description}</p>
            
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Required Sections: {selectedFunder.required_sections.length}</Badge>
              <Badge variant="outline">Review Criteria: {selectedFunder.review_criteria.length}</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h5 className="font-medium mb-2">Required Sections & Word Limits</h5>
                <ul className="space-y-1">
                  {selectedFunder.required_sections.map((section) => (
                    <li key={section} className="flex justify-between text-muted-foreground">
                      <span>{section.replace("_", " ")}</span>
                      <span className="font-medium">
                        {selectedFunder.max_words[section] || "N/A"} words
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-medium mb-2">Review Criteria</h5>
                <ul className="space-y-1">
                  {selectedFunder.review_criteria.map((criteria) => (
                    <li key={criteria} className="text-muted-foreground">• {criteria}</li>
                  ))}
                </ul>
              </div>
            </div>

            {selectedFunder.deadline && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Deadline: {selectedFunder.deadline}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function FunderCard({
  funder,
  isSelected,
  locked,
  onSelect,
}: {
  funder: Funder
  isSelected: boolean
  locked?: boolean
  onSelect: () => void
}) {
  return (
    <Button
      variant={isSelected ? "default" : "outline"}
      className={cn(
        "w-full text-left p-4 h-auto",
        locked && "opacity-50 cursor-not-allowed"
      )}
      onClick={locked ? undefined : onSelect}
      disabled={locked}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium">{funder.name}</h4>
            {locked && <Badge variant="secondary" className="text-xs">Pro Only</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">{funder.description}</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {funder.required_sections.slice(0, 3).map((s) => (
              <Badge key={s} variant="outline" className="text-xs">
                {s.replace("_", " ")}
              </Badge>
            ))}
            {funder.required_sections.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{funder.required_sections.length - 3} more
              </Badge>
            )}
          </div>
        </div>
        {isSelected && <Check className="h-5 w-5 text-primary mt-1" />}
      </div>
    </Button>
  )
}