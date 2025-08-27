"use client"

// API client for FastAPI stub

import { mapBackendInterviewToFrontend, buildTranscriptFromBackend, buildAnalysisFromBackend } from "./utils"
import type { Interview, Transcript, Analysis } from "./types"

export const API_BASE_URL: string = (process.env.NEXT_PUBLIC_API_BASE_URL as string) || "http://localhost:8000"

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, init)
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(text || `Request failed: ${res.status}`)
  }
  return (await res.json()) as T
}

export async function listInterviews(): Promise<Interview[]> {
  const data = await http<any[]>("/api/interviews")
  return data.map((d) => mapBackendInterviewToFrontend(d))
}

export async function uploadInterview(file: File): Promise<Interview> {
  const formData = new FormData()
  formData.append("file", file)
  const res = await fetch(`${API_BASE_URL}/api/interviews/upload`, { method: "POST", body: formData })
  if (!res.ok) throw new Error(await res.text())
  const data = await res.json()
  return mapBackendInterviewToFrontend(data)
}

export async function startTranscription(interviewId: string): Promise<{ ok: boolean; status: string }> {
  return http(`/api/interviews/${interviewId}/transcribe`, { method: "POST" })
}

export async function getInterview(interviewId: string): Promise<{ interview: Interview; transcript: Transcript | null; analysis: Analysis | null }> {
  const data = await http<any>(`/api/interviews/${interviewId}`)
  const interview = mapBackendInterviewToFrontend(data)
  const transcript = data.transcript ? buildTranscriptFromBackend(interview.id, data.transcript) : null
  const analysis = data.analysis ? buildAnalysisFromBackend(interview.id, data.analysis) : null
  return { interview, transcript, analysis }
}

export async function getInterviewStatus(interviewId: string): Promise<string> {
  const data = await http<{ status: string }>(`/api/interviews/${interviewId}/status`)
  return data.status
}


