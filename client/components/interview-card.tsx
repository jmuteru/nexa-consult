"use client"

import { formatDistanceToNow } from "date-fns"
import { Clock, User, Briefcase, FileAudio, Play, AlertCircle, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { Interview } from "@/lib/types"
import { useRouter } from "next/navigation"

interface InterviewCardProps {
  interview: Interview
}

export function InterviewCard({ interview }: InterviewCardProps) {
  const router = useRouter()

  const getStatusColor = (status: Interview["status"]) => {
    switch (status) {
      case "completed":
        return "bg-chart-3 text-white"
      case "processing":
        return "bg-chart-2 text-white"
      case "uploading":
        return "bg-chart-1 text-white"
      case "error":
        return "bg-destructive text-destructive-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusIcon = (status: Interview["status"]) => {
    switch (status) {
      case "completed":
        return <Play className="h-3 w-3" />
      case "processing":
        return <Loader2 className="h-3 w-3 animate-spin" />
      case "uploading":
        return <Loader2 className="h-3 w-3 animate-spin" />
      case "error":
        return <AlertCircle className="h-3 w-3" />
      default:
        return null
    }
  }

  const formatFileSize = (bytes: number) => {
    const sizes = ["Bytes", "KB", "MB", "GB"]
    if (bytes === 0) return "0 Bytes"
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i]
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "Unknown"
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const handleCardClick = () => {
    if (interview.status === "completed") {
      router.push(`/interview/${interview.id}`)
    }
  }

  return (
    <Card
      className={`transition-all duration-200 hover:shadow-md ${
        interview.status === "completed" ? "cursor-pointer hover:shadow-lg" : ""
      }`}
      onClick={handleCardClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-semibold line-clamp-2 font-sans">{interview.title}</CardTitle>
          <Badge className={`ml-2 flex items-center gap-1 ${getStatusColor(interview.status)}`}>
            {getStatusIcon(interview.status)}
            {interview.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Candidate Info */}
        {interview.metadata && (
          <div className="space-y-2">
            {interview.metadata.candidateName && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{interview.metadata.candidateName}</span>
              </div>
            )}
            {interview.metadata.position && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Briefcase className="h-4 w-4" />
                <span>{interview.metadata.position}</span>
              </div>
            )}
            {interview.metadata.interviewer && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Interviewer: {interview.metadata.interviewer}</span>
              </div>
            )}
          </div>
        )}

        {/* File Info */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FileAudio className="h-4 w-4" />
          <span>{formatFileSize(interview.fileSize)}</span>
          {interview.duration && (
            <>
              <span>•</span>
              <Clock className="h-4 w-4" />
              <span>{formatDuration(interview.duration)}</span>
            </>
          )}
        </div>

        {/* Processing Progress */}
        {interview.status === "processing" && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Processing...</span>
              <span className="text-muted-foreground">65%</span>
            </div>
            <Progress value={65} className="h-2" />
          </div>
        )}

        {interview.status === "uploading" && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Uploading...</span>
              <span className="text-muted-foreground">85%</span>
            </div>
            <Progress value={85} className="h-2" />
          </div>
        )}

        {/* Upload Time */}
        <div className="text-xs text-muted-foreground">
          Uploaded {formatDistanceToNow(interview.uploadedAt, { addSuffix: true })}
        </div>

        {/* Action Button */}
        {interview.status === "completed" && (
          <Button variant="outline" size="sm" className="w-full mt-3 bg-transparent">
            <Play className="h-4 w-4 mr-2" />
            View Analysis
          </Button>
        )}

        {interview.status === "error" && (
          <Button variant="outline" size="sm" className="w-full mt-3 bg-transparent">
            <AlertCircle className="h-4 w-4 mr-2" />
            Retry Upload
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
