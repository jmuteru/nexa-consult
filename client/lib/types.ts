export interface Interview {
  id: string
  title: string
  fileName: string
  fileSize: number
  duration?: number
  uploadedAt: Date
  status: "uploading" | "processing" | "completed" | "error" | "uploaded"
  transcriptId?: string
  analysisId?: string
  audioUrl?: string
  metadata?: {
    candidateName?: string
    position?: string
    interviewer?: string
    date?: Date
  }
}

export interface TranscriptSegment {
  id: string
  speaker: string
  text: string
  startTime: number
  endTime: number
  confidence?: number
}

export interface Transcript {
  id: string
  interviewId: string
  segments: TranscriptSegment[]
  createdAt: Date
  updatedAt: Date
}

export interface Analysis {
  id: string
  interviewId: string
  summary: string
  sentiment: {
    overall: "positive" | "neutral" | "negative"
    score: number
    segments: Array<{
      segmentId: string
      sentiment: "positive" | "neutral" | "negative"
      score: number
    }>
  }
  keywords: Array<{
    word: string
    frequency: number
    relevance: number
  }>
  questionsAndAnswers: Array<{
    question: string
    answer: string
    startTime: number
    endTime: number
    category?: string
  }>
  createdAt: Date
}

export interface Tag {
  id: string
  text: string
  color: string
  startTime: number
  endTime: number
  segmentId: string
}

export interface AppState {
  currentInterview: Interview | null
  selectedSegment: TranscriptSegment | null
  isPlaying: boolean
  currentTime: number
  searchQuery: string
  tags: Tag[]
}

// Component props interfaces
// Centralize reusable component props here to keep components lean.
export interface TranscriptViewerProps {
  transcript: Transcript
  searchQuery: string
}

export interface AudioPlayerProps {
  interview: Interview
  transcript: Transcript
}

export interface InterviewDetailProps {
  interviewId: string
}
