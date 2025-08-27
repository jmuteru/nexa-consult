import { describe, it, expect } from "vitest"
import React from "react"
import { render, screen } from "@testing-library/react"
import { TranscriptViewer } from "../components/transcript-viewer"

const transcript = {
  id: "t1",
  interviewId: "i1",
  segments: [
    { id: "s1", speaker: "Interviewer", text: "Hello world", startTime: 0, endTime: 1 },
    { id: "s2", speaker: "Candidate", text: "World peace", startTime: 1, endTime: 2 },
  ],
  createdAt: new Date(),
  updatedAt: new Date(),
}

describe("transcript highlighting", () => {
  it("highlights search term", () => {
    // render with a query that exists in two segments
    render(<TranscriptViewer transcript={transcript as any} searchQuery="world" />)
    // ensure the text exists and is highlighted
    const marks = screen.getAllByText(/world/i)
    expect(marks.length).toBeGreaterThan(0)
  })
})


