"use client"

import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Download, Tag, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TranscriptViewer } from "@/components/transcript-viewer"
import { AudioPlayer } from "@/components/audio-player"
import { TaggingPanel } from "@/components/tagging-panel"
import { AnalysisPanel } from "@/components/analysis-panel"
import { ThemeToggle } from "@/components/theme-toggle"
import { LoadingSpinner } from "@/components/loading-spinner"
import { useAppStore } from "@/lib/store"
import { getInterview } from "@/lib/api"
import type { Interview, Transcript, Analysis, InterviewDetailProps } from "@/lib/types"
import { useRouter } from "next/navigation"

export function InterviewDetail({ interviewId }: InterviewDetailProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [showTagging, setShowTagging] = useState(false)
  const [activeTab, setActiveTab] = useState<"transcript" | "analysis">("transcript")
  const { currentTime, setCurrentTime, setCurrentInterview } = useAppStore()

  const { data, isLoading: interviewLoading } = useQuery({
    queryKey: ["interview", interviewId],
    queryFn: async (): Promise<{ interview: Interview; transcript: Transcript | null; analysis: Analysis | null } | null> => {
      return getInterview(interviewId)
    },
  })

  const interview = data?.interview ?? null
  const transcript = data?.transcript ?? null
  const analysis = data?.analysis ?? null
  const transcriptLoading = interviewLoading
  const analysisLoading = interviewLoading

  useEffect(() => {
    if (interview) {
      setCurrentInterview(interview)
    }
  }, [interview, setCurrentInterview])

  if (interviewLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <LoadingSpinner size="lg" text="Loading interview..." className="py-20" />
        </div>
      </div>
    )
  }

  if (!interview) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Interview not found</h2>
          <p className="text-muted-foreground mb-4">The interview you're looking for doesn't exist.</p>
          <Button onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    )
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "Unknown"
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  const exportData = () => {
    if (!interview) return
    const buildCsv = (rows: string[][]) => rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n")
    const payload = {
      interview: {
        id: interview.id,
        title: interview.title,
        uploadedAt: interview.uploadedAt,
        status: interview.status,
        metadata: interview.metadata,
      },
      transcript,
      analysis,
    }
    const json = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const jsonUrl = URL.createObjectURL(json)

    const keywordsCsv = analysis
      ? buildCsv([["word", "frequency", "relevance"], ...analysis.keywords.map((k) => [k.word, String(k.frequency), String(k.relevance)])])
      : undefined
    const qaCsv = analysis
      ? buildCsv([["question", "answer", "startTime", "endTime", "category"], ...analysis.questionsAndAnswers.map((q) => [q.question, q.answer, String(q.startTime), String(q.endTime), q.category || ""])])
      : undefined

    const download = (url: string, name: string) => {
      const a = document.createElement("a")
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    }

    download(jsonUrl, `interview_${interview.id}.json`)
    if (keywordsCsv) download(URL.createObjectURL(new Blob([keywordsCsv], { type: "text/csv" })), `keywords_${interview.id}.csv`)
    if (qaCsv) download(URL.createObjectURL(new Blob([qaCsv], { type: "text/csv" })), `qa_${interview.id}.csv`)
  }

  const hasSidebar = showTagging && activeTab === "transcript"

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold font-sans">{interview.title}</h1>
            <p className="text-muted-foreground">
              {interview.metadata?.candidateName && `${interview.metadata.candidateName} • `}
              {interview.metadata?.position && `${interview.metadata.position} • `}
              {formatDate(interview.uploadedAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={() => exportData()}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* interview info card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Interview Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Duration</p>
                <p className="text-lg font-semibold">{formatDuration(interview.duration)}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">File Size</p>
                <p className="text-lg font-semibold">{(interview.fileSize / (1024 * 1024)).toFixed(1)} MB</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Status</p>
                <Badge
                  className={
                    interview.status === "completed"
                      ? "bg-chart-3 text-white"
                      : interview.status === "processing"
                        ? "bg-chart-2 text-white"
                        : "bg-destructive text-destructive-foreground"
                  }
                >
                  {interview.status}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Interviewer</p>
                <p className="text-lg font-semibold">{interview.metadata?.interviewer || "Unknown"}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {interview.status === "completed" && transcript ? (
          <div className={`grid grid-cols-1 ${hasSidebar ? "lg:grid-cols-3" : ""} gap-6`}>
            {/* Main Content */}
            <div className={`${hasSidebar ? "lg:col-span-2" : ""} space-y-6`}>
              {/* Audio Player */}
              <AudioPlayer interview={interview} transcript={transcript} />

              {/* Tab Navigation */}
              <div className="flex items-center gap-4 border-b" role="tablist">
                <button
                  role="tab"
                  aria-selected={activeTab === "transcript"}
                  aria-controls="transcript-panel"
                  className={`pb-2 px-1 border-b-2 transition-colors ${
                    activeTab === "transcript"
                      ? "border-primary text-primary font-medium"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setActiveTab("transcript")}
                >
                  Transcript
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === "analysis"}
                  aria-controls="analysis-panel"
                  className={`pb-2 px-1 border-b-2 transition-colors ${
                    activeTab === "analysis"
                      ? "border-primary text-primary font-medium"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setActiveTab("analysis")}
                >
                  AI Analysis
                </button>
              </div>

              {activeTab === "transcript" ? (
                <div id="transcript-panel" role="tabpanel" aria-labelledby="transcript-tab">
                  {/* Search Bar */}
                  <div className="flex gap-2 mb-6">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        placeholder="Search in transcript..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        aria-label="Search transcript"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowTagging(!showTagging)}
                      className={showTagging ? "bg-accent" : ""}
                      aria-pressed={showTagging}
                    >
                      <Tag className="h-4 w-4 mr-2" />
                      Tag
                    </Button>
                  </div>

                  {/* Transcript Viewer */}
                  <TranscriptViewer transcript={transcript} searchQuery={searchQuery} />
                </div>
              ) : (
                <div id="analysis-panel" role="tabpanel" aria-labelledby="analysis-tab">
                  {/* AI Analysis */}
                  <AnalysisPanel analysis={analysis} isLoading={analysisLoading} />
                </div>
              )}
            </div>

            {/* Sidebar */}
            {hasSidebar && <div className="space-y-6"><TaggingPanel /></div>}
          </div>
        ) : (
          <Card className="text-center py-12">
            <CardContent>
              <div className="space-y-4">
                {interview.status === "processing" ? (
                  <>
                    <LoadingSpinner size="lg" />
                    <h3 className="text-lg font-semibold">Processing Interview</h3>
                    <p className="text-muted-foreground">
                      We're transcribing your interview. This usually takes a few minutes.
                    </p>
                  </>
                ) : interview.status === "error" ? (
                  <>
                    <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
                      <span className="text-destructive text-xl">!</span>
                    </div>
                    <h3 className="text-lg font-semibold">Processing Failed</h3>
                    <p className="text-muted-foreground">
                      There was an error processing your interview. Please try uploading again.
                    </p>
                    <Button variant="outline">Retry Processing</Button>
                  </>
                ) : (
                  <>
                    <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto">
                      <span className="text-muted-foreground text-xl">?</span>
                    </div>
                    <h3 className="text-lg font-semibold">Transcript Not Available</h3>
                    <p className="text-muted-foreground">The transcript for this interview is not yet available.</p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
