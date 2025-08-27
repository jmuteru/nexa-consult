"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, File, X, AlertCircle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { uploadInterview, startTranscription } from "@/lib/api"
import { useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"

interface FileUploadProps {
  onClose: () => void
}

interface UploadFile {
  file: File
  progress: number
  status: "pending" | "uploading" | "completed" | "error"
  id: string
}

const DetailsSchema = z.object({
  candidateName: z
    .string()
    .trim()
    .min(2, { message: "candidate name is required (min 2 characters)" })
    .max(100, { message: "candidate name is too long" }),
  position: z
    .string()
    .trim()
    .min(2, { message: "position is required (min 2 characters)" })
    .max(100, { message: "position is too long" }),
  interviewer: z
    .string()
    .trim()
    .min(2, { message: "interviewer name is required (min 2 characters)" })
    .max(100, { message: "interviewer name is too long" }),
})

type DetailsForm = z.infer<typeof DetailsSchema>

export function FileUpload({ onClose }: FileUploadProps) {
  const [files, setFiles] = useState<UploadFile[]>([])
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
  } = useForm<DetailsForm>({
    resolver: zodResolver(DetailsSchema),
    mode: "onChange",
    defaultValues: { candidateName: "", position: "", interviewer: "" },
  })
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles = acceptedFiles.map((file) => ({
      file,
      progress: 0,
      status: "pending" as const,
      id: Math.random().toString(36).substr(2, 9),
    }))
    setFiles((prev) => [...prev, ...newFiles])
    if (acceptedFiles.length > 0) {
      toast({
        title: "media added",
        description: `${acceptedFiles.length} file${acceptedFiles.length > 1 ? "s" : ""} ready to upload`,
      })
    }
  }, [toast])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "audio/*": [".mp3", ".wav", ".m4a", ".aac"],
      "video/*": [".mp4", ".mov", ".avi", ".mkv"],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
    onDropRejected: (rejectedFiles) => {
      rejectedFiles.forEach((rejection) => {
        const errors = rejection.errors.map((error) => error.message).join(", ")
        toast({
          title: "File rejected",
          description: `${rejection.file.name}: ${errors}`,
          variant: "destructive",
        })
      })
    },
  })

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const simulateUpload = async (fileId: string) => {
    const updateProgress = (progress: number) => {
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileId ? { ...f, progress, status: progress === 100 ? "completed" : "uploading" } : f,
        ),
      )
    }

    updateProgress(0)

    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((resolve) => setTimeout(resolve, 200))
      updateProgress(i)
    }
  }

  // read duration metadata from the file using a temporary media element
  const getMediaDuration = (file: File): Promise<number | undefined> => {
    return new Promise((resolve) => {
      try {
        const url = URL.createObjectURL(file)
        const isVideo = file.type.startsWith("video/")
        const media = document.createElement(isVideo ? "video" : "audio")
        media.preload = "metadata"
        media.src = url
        const cleanup = () => {
          URL.revokeObjectURL(url)
          media.remove()
        }
        media.onloadedmetadata = () => {
          const seconds = isFinite(media.duration) ? Math.round(media.duration) : undefined
          cleanup()
          resolve(seconds)
        }
        media.onerror = () => {
          cleanup()
          resolve(undefined)
        }
      } catch {
        resolve(undefined)
      }
    })
  }

  const handleUpload = async (details: DetailsForm) => {
    if (files.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select at least one file to upload.",
        variant: "destructive",
      })
      return
    }

    // Upload files to backend and start transcription
    const uploadPromises = files.map(async (uploadFile) => {
      try {
        // visual progress simulation while POSTing
        simulateUpload(uploadFile.id)
        const duration = await getMediaDuration(uploadFile.file)
        const interview = await uploadInterview(uploadFile.file, {
          candidateName: details.candidateName,
          position: details.position,
          interviewer: details.interviewer,
          duration,
        })
        console.debug("uploaded interview with metadata:", { interviewId: interview.id, details, duration })
        await startTranscription(interview.id)
        // refetch interviews list
        await queryClient.invalidateQueries({ queryKey: ["interviews"] })
      } catch (error: any) {
        setFiles((prev) => prev.map((f) => (f.id === uploadFile.id ? { ...f, status: "error" } : f)))
        throw error
      }
    })

    try {
      await Promise.all(uploadPromises)
      toast({
        title: "upload successful",
        description: `${files.length} file${files.length > 1 ? "s" : ""} uploaded. transcription started.`,
      })

      // Close modal after a short delay
      setTimeout(() => {
        onClose()
        reset()
      }, 1500)
    } catch (error) {
      toast({
        title: "upload failed",
        description: "some files failed to upload. please try again.",
        variant: "destructive",
      })
    }
  }

  const formatFileSize = (bytes: number) => {
    const sizes = ["Bytes", "KB", "MB", "GB"]
    if (bytes === 0) return "0 Bytes"
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i]
  }

  const getStatusIcon = (status: UploadFile["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-chart-3" />
      case "error":
        return <AlertCircle className="h-4 w-4 text-destructive" />
      default:
        return <File className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <div className="space-y-6">
      {/* drag and drop area */}
      <Card>
        <CardContent className="p-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            {isDragActive ? (
              <p className="text-lg font-medium text-primary">Drop the files here...</p>
            ) : (
              <div>
                <p className="text-lg font-medium mb-2">Drag & drop interview recordings here</p>
                <p className="text-sm text-muted-foreground mb-4">or click to select files</p>
                <p className="text-xs text-muted-foreground">Supports MP3, WAV, MP4, MOV files up to 100MB</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* metadata form */}
      <Card>
        <CardContent className="p-6 space-y-4">
          <h3 className="text-lg font-semibold text-[#3C83F6]">Interview Details</h3>
          <form className="grid grid-cols-1 md:grid-cols-3 gap-4" onSubmit={handleSubmit(handleUpload)}>
            <div>
              <Label htmlFor="candidateName" className="mb-1 inline-block text-sm">Candidate Name</Label>
              <Input id="candidateName" placeholder="Enter candidate name" {...register("candidateName")} className="focus:border-[#3C83F6] focus:ring-[#3C83F6]/50" />
              {errors.candidateName && (
                <p className="text-xs text-destructive mt-1">{errors.candidateName.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="position" className="mb-1 inline-block text-sm">Position</Label>
              <Input id="position" placeholder="Enter position" {...register("position")} className="focus:border-[#3C83F6] focus:ring-[#3C83F6]/50" />
              {errors.position && <p className="text-xs text-destructive mt-1">{errors.position.message}</p>}
            </div>
            <div>
              <Label htmlFor="interviewer" className="mb-1 inline-block text-sm">Interviewer</Label>
              <Input id="interviewer" placeholder="Enter interviewer name" {...register("interviewer")} className="focus:border-[#3C83F6] focus:ring-[#3C83F6]/50" />
              {errors.interviewer && (
                <p className="text-xs text-destructive mt-1">{errors.interviewer.message}</p>
              )}
            </div>

            {/* Sticky action bar (responsive) */}
            <div className="md:col-span-3 -mx-6 mt-2">
              <div className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t px-6 py-3 flex flex-col sm:flex-row gap-3 justify-end">
                <Button className="bg-red-500 text-white hover:bg-red-600" type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!isValid || files.length === 0 || isSubmitting}>
                  <Upload className="h-4 w-4 mr-2" />
                  {isSubmitting ? "Uploading..." : `Upload${files.length > 0 ? ` (${files.length})` : ""}`}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* file list */}
      {files.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Selected Files</h3>
            <div className="space-y-3">
              {files.map((uploadFile) => (
                <div key={uploadFile.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  {getStatusIcon(uploadFile.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{uploadFile.file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(uploadFile.file.size)}</p>
                    {uploadFile.status === "uploading" && <Progress value={uploadFile.progress} className="h-1 mt-2" />}
                  </div>
                  {uploadFile.status === "pending" && (
                    <Button variant="ghost" size="sm" onClick={() => removeFile(uploadFile.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* action buttons (fallback for very small content) */}
      <div className="flex justify-end gap-3 sm:hidden">
        <Button className="bg-red-500 text-white hover:bg-red-600" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit(handleUpload)} disabled={!isValid || files.length === 0}>
          <Upload className="h-4 w-4 mr-2" />
          Upload {files.length > 0 && `(${files.length})`}
        </Button>
      </div>
    </div>
  )
}
