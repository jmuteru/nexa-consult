import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// convert API responses to app-friendly shapes

type BackendInterview = {
  id: string
  filename: string
  original_name: string
  file_size: number
  file_path: string
  audio_url?: string
  upload_date: string
  status: string
  duration?: number
  candidateName?: string
  position?: string
  interviewer?: string
  transcript?: Array<{ start: number; end: number; text: string }>
  analysis?: {
    summary?: string
    sentiment?: string
    keywords?: string[]
    questions?: Array<{ q: string; a: string }>
  }
}

import type { Interview, Transcript, Analysis } from "./types"

export function mapBackendInterviewToFrontend(interview: BackendInterview): Interview {
  // basic mapping from API to Interview
  return {
    id: interview.id,
    title: interview.original_name || interview.filename,
    fileName: interview.original_name || interview.filename,
    fileSize: interview.file_size,
    duration: interview.duration,
    uploadedAt: new Date(interview.upload_date),
    status: (interview.status as Interview["status"]) || "uploaded",
    transcriptId: interview.transcript ? interview.id : undefined,
    analysisId: interview.analysis ? interview.id : undefined,
    // build absolute media URL if present
    audioUrl: interview.audio_url ? `${API_ORIGIN()}${interview.audio_url}` : undefined,
    metadata: {
      candidateName: interview.candidateName,
      position: interview.position,
      interviewer: interview.interviewer,
    },
  }
}

function API_ORIGIN(): string {
  // API origin for absolute URLs
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
  }
  return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
}

export function buildTranscriptFromBackend(
  interviewId: string,
  transcript: Array<{ start: number; end: number; text: string }>,
): Transcript {
  return {
    id: interviewId,
    interviewId,
    segments: transcript.map((t, idx) => ({
      id: String(idx + 1),
      speaker: idx % 2 === 0 ? "Interviewer" : "Candidate",
      text: t.text,
      startTime: t.start,
      endTime: t.end,
    })),
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

export function buildAnalysisFromBackend(
  interviewId: string,
  analysis: NonNullable<BackendInterview["analysis"]>,
  transcript?: Array<{ start: number; end: number; text: string }>,
): Analysis {
  const sentimentMap: Record<string, Analysis["sentiment"]["overall"]> = {
    positive: "positive",
    negative: "negative",
    neutral: "neutral",
  }

  const overall = analysis.sentiment ? sentimentMap[analysis.sentiment] || "neutral" : "neutral"

  // build simple sentiment-over-time series from transcript if backend doesn't provide it
  const segmentsFromTranscript = (transcript || []).map((t, idx) => {
    const base: number = overall === "positive" ? 0.8 : overall === "negative" ? 0.4 : 0.6
    const jitter = ((idx % 5) - 2) * 0.03 // small deterministic variance
    const score = Math.min(1, Math.max(0, base + jitter))
    return { segmentId: String(idx + 1), sentiment: overall, score }
  })

  return {
    id: interviewId,
    interviewId,
    summary: analysis.summary || "",
    sentiment: {
      overall,
      score: 0.7,
      segments: segmentsFromTranscript,
    },
    keywords: (analysis.keywords || []).map((w) => ({ word: w, frequency: 1, relevance: 0.6 })),
    questionsAndAnswers: (analysis.questions || []).map((qa) => ({
      question: qa.q,
      answer: qa.a,
      startTime: 0,
      endTime: 0,
    })),
    createdAt: new Date(),
  }
}
