"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2, Edit2 } from "lucide-react"
import { CVData } from "@/types"

type ArraySectionKey = "education" | "publications" | "research_experience" | "skills" | "awards" | "references"

interface CVFormProps {
  initialData?: Partial<CVData>
  onSave: (data: CVData) => void
  readOnly?: boolean
}

const EMPTY_CV: CVData = {
  personal: { name: "", email: "", phone: "", location: "", linkedin: "", website: "" },
  education: [],
  publications: [],
  research_experience: [],
  skills: [],
  awards: [],
  references: [],
}

function renderEditableList<T extends Record<string, any>>({
  title,
  items,
  editingIndex,
  editForm,
  onAdd,
  onEdit,
  onRemove,
  onSaveEdit,
  onCancelEdit,
  renderItem,
  renderEditForm,
}: {
  title: string
  items: T[]
  editingIndex: number | null
  editForm: Record<string, any>
  onAdd: () => void
  onEdit: (index: number, item: T) => void
  onRemove: (index: number) => void
  onSaveEdit: () => void
  onCancelEdit: () => void
  renderItem: (item: T, index: number) => React.ReactNode
  renderEditForm: (form: Record<string, any>, updateField: (field: string, value: any) => void) => React.ReactNode
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{title}</CardTitle>
        <Button variant="outline" size="sm" onClick={onAdd}>
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {editingIndex !== null ? (
          renderEditForm(editForm, () => {})
        ) : (
          <>
            {items.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                {renderItem(item, index)}
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(index, item)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onRemove(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No {title.toLowerCase()} added yet. Click "Add" to get started.
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

export function CVForm({ initialData, onSave, readOnly }: CVFormProps) {
  const [data, setData] = React.useState<CVData>({
    ...EMPTY_CV,
    ...initialData,
  })

  const [editingIndex, setEditingIndex] = React.useState<{ section: ArraySectionKey; index: number } | null>(null)
  const [editForm, setEditForm] = React.useState<Record<string, any>>({})

  React.useEffect(() => {
    if (initialData) {
      setData(prev => ({ ...prev, ...initialData }))
    }
  }, [initialData])

  const updateField = (section: ArraySectionKey, field: string, value: any) => {
    setData(prev => ({
      ...prev,
      [section]: (prev[section] || []).map((item: any, i: number) =>
        i === editingIndex?.index ? { ...item, [field]: value } : item
      ),
    }))
  }

  const addItem = (section: ArraySectionKey, item: any) => {
    setData(prev => ({
      ...prev,
      [section]: [...(prev[section] || []), item],
    }))
    setEditingIndex(null)
  }

  const removeItem = (section: ArraySectionKey, index: number) => {
    setData(prev => ({
      ...prev,
      [section]: (prev[section] || []).filter((_, i) => i !== index),
    }))
  }

  const startEdit = (section: ArraySectionKey, index: number, item: any) => {
    setEditingIndex({ section, index })
    setEditForm(item)
  }

  const cancelEdit = () => {
    setEditingIndex(null)
    setEditForm({})
  }

  const saveEdit = () => {
    if (editingIndex) {
      setData(prev => ({
        ...prev,
        [editingIndex.section]: (prev[editingIndex.section] || []).map((item: any, i: number) =>
          i === editingIndex.index ? editForm : item
        ),
      }))
    }
    cancelEdit()
  }

  const handlePersonalChange = (field: string, value: string) => {
    setData(prev => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }))
  }

  if (readOnly) {
    return <CVPreview data={data} />
  }

  return (
    <div className="space-y-6">
      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={data.personal.name}
                onChange={(e) => handlePersonalChange("name", e.target.value)}
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={data.personal.email}
                onChange={(e) => handlePersonalChange("email", e.target.value)}
                placeholder="jane.doe@university.edu"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={data.personal.phone || ""}
                onChange={(e) => handlePersonalChange("phone", e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={data.personal.location || ""}
                onChange={(e) => handlePersonalChange("location", e.target.value)}
                placeholder="City, State/Country"
              />
            </div>
            <div>
              <Label htmlFor="linkedin">LinkedIn</Label>
              <Input
                id="linkedin"
                value={data.personal.linkedin || ""}
                onChange={(e) => handlePersonalChange("linkedin", e.target.value)}
                placeholder="linkedin.com/in/janedoe"
              />
            </div>
            <div>
              <Label htmlFor="website">Website/Portfolio</Label>
              <Input
                id="website"
                value={data.personal.website || ""}
                onChange={(e) => handlePersonalChange("website", e.target.value)}
                placeholder="janedoe.com"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Education */}
      {renderEditableList({
        title: "Education",
        items: data.education,
        editingIndex: editingIndex?.section === "education" ? editingIndex.index : null,
        editForm,
        onAdd: () => startEdit("education", data.education.length, { degree: "", institution: "", year: "", gpa: "", honors: [] }),
        onEdit: (index, item) => startEdit("education", index, item),
        onRemove: (index) => removeItem("education", index),
        onSaveEdit: saveEdit,
        onCancelEdit: cancelEdit,
        renderItem: (item, index) => (
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div>
              <p className="font-medium">{item.degree}</p>
              <p className="text-sm text-muted-foreground">{item.institution} • {item.year}</p>
            </div>
          </div>
        ),
        renderEditForm: (form, updateField) => (
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Degree *</Label>
                <Input value={form.degree} onChange={(e) => updateField("degree", e.target.value)} placeholder="Ph.D. in Computer Science" />
              </div>
              <div>
                <Label>Institution *</Label>
                <Input value={form.institution} onChange={(e) => updateField("institution", e.target.value)} placeholder="Stanford University" />
              </div>
              <div>
                <Label>Year *</Label>
                <Input value={form.year} onChange={(e) => updateField("year", e.target.value)} placeholder="2024" />
              </div>
              <div>
                <Label>GPA</Label>
                <Input value={form.gpa || ""} onChange={(e) => updateField("gpa", e.target.value)} placeholder="3.9/4.0" />
              </div>
            </div>
            <div>
              <Label>Honors (one per line)</Label>
              <Textarea
                value={form.honors?.join("\n") || ""}
                onChange={(e) => updateField("honors", e.target.value.split("\n").filter(Boolean))}
                placeholder="Dean's List\nNSF Graduate Research Fellowship"
                rows={3}
              />
            </div>
          </div>
        ),
      })}

      {/* Research Experience */}
      {renderEditableList({
        title: "Research Experience",
        items: data.research_experience,
        editingIndex: editingIndex?.section === "research_experience" ? editingIndex.index : null,
        editForm,
        onAdd: () => startEdit("research_experience", data.research_experience.length, { title: "", institution: "", period: "", description: "", skills: [] }),
        onEdit: (index, item) => startEdit("research_experience", index, item),
        onRemove: (index) => removeItem("research_experience", index),
        onSaveEdit: saveEdit,
        onCancelEdit: cancelEdit,
        renderItem: (item, index) => (
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div>
              <p className="font-medium">{item.title}</p>
              <p className="text-sm text-muted-foreground">{item.institution} • {item.period}</p>
            </div>
          </div>
        ),
        renderEditForm: (form, updateField) => (
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Position Title *</Label>
                <Input value={form.title} onChange={(e) => updateField("title", e.target.value)} placeholder="Graduate Research Assistant" />
              </div>
              <div>
                <Label>Institution *</Label>
                <Input value={form.institution} onChange={(e) => updateField("institution", e.target.value)} placeholder="MIT Computer Science Lab" />
              </div>
              <div>
                <Label>Period *</Label>
                <Input value={form.period} onChange={(e) => updateField("period", e.target.value)} placeholder="Jan 2022 - Present" />
              </div>
            </div>
            <div>
              <Label>Description *</Label>
              <Textarea
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe your research project, role, key contributions, and outcomes..."
                rows={4}
              />
            </div>
            <div>
              <Label>Skills (comma-separated)</Label>
              <Input
                value={form.skills?.join(", ") || ""}
                onChange={(e) => updateField("skills", e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                placeholder="Python, TensorFlow, CRISPR, Microscopy"
              />
            </div>
          </div>
        ),
      })}

      {/* Publications */}
      {renderEditableList({
        title: "Publications",
        items: data.publications,
        editingIndex: editingIndex?.section === "publications" ? editingIndex.index : null,
        editForm,
        onAdd: () => startEdit("publications", data.publications.length, { title: "", venue: "", year: "", authors: [], doi: "", url: "" }),
        onEdit: (index, item) => startEdit("publications", index, item),
        onRemove: (index) => removeItem("publications", index),
        onSaveEdit: saveEdit,
        onCancelEdit: cancelEdit,
        renderItem: (item, index) => (
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="max-w-[400px]">
              <p className="font-medium truncate">{item.title}</p>
              <p className="text-sm text-muted-foreground">{item.venue} • {item.year}</p>
            </div>
          </div>
        ),
        renderEditForm: (form, updateField) => (
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <div>
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => updateField("title", e.target.value)} placeholder="Title of the paper" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Venue *</Label>
                <Input value={form.venue} onChange={(e) => updateField("venue", e.target.value)} placeholder="Nature, NeurIPS, etc." />
              </div>
              <div>
                <Label>Year *</Label>
                <Input value={form.year} onChange={(e) => updateField("year", e.target.value)} placeholder="2024" />
              </div>
            </div>
            <div>
              <Label>Authors (comma-separated, you first)</Label>
              <Input
                value={form.authors?.join(", ") || ""}
                onChange={(e) => updateField("authors", e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                placeholder="J. Doe, A. Smith, B. Johnson"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>DOI</Label>
                <Input value={form.doi || ""} onChange={(e) => updateField("doi", e.target.value)} placeholder="10.1038/s41586-024-..." />
              </div>
              <div>
                <Label>URL</Label>
                <Input value={form.url || ""} onChange={(e) => updateField("url", e.target.value)} placeholder="https://..." />
              </div>
            </div>
          </div>
        ),
      })}

      {/* Skills */}
      <Card>
        <CardHeader>
          <CardTitle>Technical Skills</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label>Skills (comma-separated)</Label>
            <Textarea
              value={data.skills.join(", ")}
              onChange={(e) => setData(prev => ({ ...prev, skills: e.target.value.split(",").map(s => s.trim()).filter(Boolean) }))}
              placeholder="Python, R, MATLAB, TensorFlow, PyTorch, Statistical Analysis, CRISPR, Microscopy, Grant Writing"
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Awards */}
      {renderEditableList({
        title: "Awards & Honors",
        items: data.awards,
        editingIndex: editingIndex?.section === "awards" ? editingIndex.index : null,
        editForm,
        onAdd: () => startEdit("awards", data.awards.length, { name: "", year: "", description: "" }),
        onEdit: (index, item) => startEdit("awards", index, item),
        onRemove: (index) => removeItem("awards", index),
        onSaveEdit: saveEdit,
        onCancelEdit: cancelEdit,
        renderItem: (item, index) => (
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-muted-foreground">{item.year}</p>
            </div>
          </div>
        ),
        renderEditForm: (form, updateField) => (
          <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Award Name *</Label>
                <Input value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="NSF Graduate Research Fellowship" />
              </div>
              <div>
                <Label>Year *</Label>
                <Input value={form.year} onChange={(e) => updateField("year", e.target.value)} placeholder="2024" />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description || ""} onChange={(e) => updateField("description", e.target.value)} rows={2} />
            </div>
          </div>
        ),
      })}

      {/* Save Button */}
      <Button onClick={() => onSave(data)} className="w-full" size="lg">
        Save CV
      </Button>
    </div>
  )
}

function CVPreview({ data }: { data: CVData }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-2">
          <h3 className="text-xl font-bold">{data.personal.name}</h3>
          <p className="text-muted-foreground">{data.personal.email}</p>
          {data.personal.phone && <p className="text-muted-foreground">{data.personal.phone}</p>}
          {data.personal.location && <p className="text-muted-foreground">{data.personal.location}</p>}
        </CardContent>
      </Card>
      {data.education.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Education</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.education.map((edu, i) => (
                <li key={i}><strong>{edu.degree}</strong>, {edu.institution} ({edu.year})</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      {data.research_experience.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Research Experience</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.research_experience.map((exp, i) => (
                <li key={i}><strong>{exp.title}</strong>, {exp.institution} ({exp.period})</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      {data.publications.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Publications</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.publications.slice(0, 5).map((pub, i) => (
                <li key={i}><strong>{pub.title}</strong> - {pub.venue} ({pub.year})</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      {data.skills.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Skills</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill, i) => (
                <Badge key={i} variant="secondary">{skill}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}