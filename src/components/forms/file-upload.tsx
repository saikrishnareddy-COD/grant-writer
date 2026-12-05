"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Upload, FileText, X, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface FileUploadProps {
  label: string
  accept?: string
  maxSizeMB?: number
  onFileSelect: (file: File | null) => void
  currentFile?: File | null
  error?: string
  disabled?: boolean
}

export function FileUpload({
  label,
  accept = ".pdf,.docx,.txt",
  maxSizeMB = 10,
  onFileSelect,
  currentFile,
  error,
  disabled,
}: FileUploadProps) {
  const [dragActive, setDragActive] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0])
    }
  }

  const validateAndSetFile = (file: File) => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      onFileSelect(null)
      return
    }
    onFileSelect(file)
  }

  const removeFile = () => {
    onFileSelect(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const isValidType = (file: File) => {
    const types = accept.split(",").map((t) => t.trim())
    return types.some((t) => {
      if (t.startsWith(".")) return file.name.endsWith(t)
      return file.type === t
    })
  }

  return (
    <div className="w-full">
      <Label className="block mb-2">{label}</Label>
      <div
        className={cn(
          "relative border-2 rounded-lg p-6 transition-colors",
          dragActive
            ? "border-primary bg-primary/5"
            : error
            ? "border-destructive bg-destructive/5"
            : currentFile
            ? "border-green-500 bg-green-50"
            : "border-dashed border-muted"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleChange}
          disabled={disabled}
          id={`file-upload-${label.toLowerCase().replace(/\s+/g, "-")}`}
        />
        
        {!currentFile ? (
          <div className="text-center">
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground mb-2">
              Drag & drop your CV here, or click to browse
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
            >
              Choose File
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              Accepted: {accept} • Max {maxSizeMB}MB
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
            <div className="flex items-center gap-4">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <p className="font-medium">{currentFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(currentFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={removeFile}
              disabled={disabled}
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {error && (
          <div className="mt-3 flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  )
}