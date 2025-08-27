import { describe, it, expect } from "vitest"
import { mapBackendInterviewToFrontend, buildTranscriptFromBackend, buildAnalysisFromBackend } from "../lib/utils"

describe("utils mapping", () => {
  it("maps backend interview to frontend interview", () => {
    // backend structure
    const interview = mapBackendInterviewToFrontend({
      id: "1",
      filename: "a.mp3",
      original_name: "a.mp3",
      file_size: 10,
      file_path: "/uploads/a.mp3",
      upload_date: new Date().toISOString(),
      status: "uploaded",
      audio_url: "/media/a.mp3",
    } as any)
    expect(interview.id).toBe("1")
    expect(interview.fileName).toBe("a.mp3")
    expect(interview.audioUrl).toBeTruthy()
  })

  it("builds transcript and analysis", () => {
    // build transcript from plain items
    const transcript = buildTranscriptFromBackend("1", [
      { start: 0, end: 1, text: "hello" },
      { start: 1, end: 2, text: "world" },
    ])
    expect(transcript.segments.length).toBe(2)

    // build analysis with sentiment, keywords and Q&A
    const analysis = buildAnalysisFromBackend("1", {
      summary: "ok",
      sentiment: "positive",
      keywords: ["k"],
      questions: [{ q: "q", a: "a" }],
    })
    expect(analysis.sentiment.overall).toBe("positive")
    expect(analysis.keywords[0].word).toBe("k")
  })
})


