"use client"

import React, { useState, useEffect, useRef } from "react"
import { Clock, User, MessageSquare } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/lib/store"
import type { Transcript, TranscriptSegment, TranscriptViewerProps } from "@/lib/types"

export function TranscriptViewer({ transcript, searchQuery }: TranscriptViewerProps) {
  const { currentTime, selectedSegment, setSelectedSegment, setCurrentTime } = useAppStore()
  const [highlightedSegments, setHighlightedSegments] = useState<string[]>([])
  const containerRef = useRef<HTMLDivElement>(null)
  const segmentRefs = useRef<{ [key: string]: HTMLDivElement }>({})

  // find current segment based on audio time
  const currentSegment = transcript.segments.find(
    (segment) => currentTime >= segment.startTime && currentTime <= segment.endTime,
  )

  // highlight search results
  useEffect(() => {
    if (searchQuery.trim()) {
      const matches = transcript.segments.filter((segment) =>
        segment.text.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setHighlightedSegments(matches.map((s) => s.id))
    } else {
      setHighlightedSegments([])
    }
  }, [searchQuery, transcript.segments])

  // auto-scroll to current segment
  useEffect(() => {
    if (currentSegment && segmentRefs.current[currentSegment.id]) {
      segmentRefs.current[currentSegment.id].scrollIntoView({
        behavior: "smooth",
        block: "center",
      })
    }
  }, [currentSegment])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.floor(seconds % 60)
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const handleSegmentClick = (segment: TranscriptSegment) => {
    setCurrentTime(segment.startTime)
    setSelectedSegment(segment)
  }

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text

    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
    const parts = text.split(regex)

    return parts.map((part, index) =>
      regex.test(part) ? (
        <mark key={index} className="bg-[#3C83F6] text-white px-1 rounded">
          {part}
        </mark>
      ) : (
        part
      ),
    )
  }

  const getSpeakerColor = (speaker: string) => {
    return speaker.toLowerCase().includes("interviewer") ? "bg-primary text-primary-foreground" : "bg-secondary"
  }

  const getConfidenceColor = (confidence?: number) => {
    if (!confidence) return "text-muted-foreground"
    if (confidence >= 0.9) return "text-chart-3"
    if (confidence >= 0.7) return "text-chart-2"
    return "text-chart-5"
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="max-h-[600px] overflow-y-auto" ref={containerRef}>
          <div className="space-y-1 p-4">
            {transcript.segments.map((segment) => {
              const isCurrentSegment = currentSegment?.id === segment.id
              const isSelected = selectedSegment?.id === segment.id
              const isHighlighted = highlightedSegments.includes(segment.id)

              return (
                <div
                  key={segment.id}
                  ref={(el) => {
                    if (el) segmentRefs.current[segment.id] = el
                  }}
                  className={`group p-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-muted/50 ${
                    isCurrentSegment ? "bg-accent/20 border-l-4 border-accent" : ""
                  } ${isSelected ? "ring-2 ring-primary" : ""} ${isHighlighted ? "bg-accent/10" : ""}`}
                  onClick={() => handleSegmentClick(segment)}
                >
                  <div className="flex items-start gap-3">
                    {/* timestamp */}
                    <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground font-mono">{formatTime(segment.startTime)}</span>
                    </div>

                    {/* speaker badge */}
                    <Badge variant="outline" className={`text-xs ${getSpeakerColor(segment.speaker)}`}>
                      <User className="h-3 w-3 mr-1" />
                      {segment.speaker}
                    </Badge>

                    {/* content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-relaxed">{highlightText(segment.text, searchQuery)}</p>

                      {/* confidence score */}
                      {segment.confidence && (
                        <div className="flex items-center gap-1 mt-2">
                          <MessageSquare className="h-3 w-3 text-muted-foreground" />
                          <span className={`text-xs ${getConfidenceColor(segment.confidence)}`}>
                            {Math.round(segment.confidence * 100)}% confidence
                          </span>
                        </div>
                      )}
                    </div>

                    {/* current indicator */}
                    {isCurrentSegment && (
                      <div className="flex-shrink-0">
                        <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* search results summary */}
        {searchQuery.trim() && (
          <div className="border-t p-3 bg-muted/30">
            <p className="text-sm text-muted-foreground">
              Found {highlightedSegments.length} result{highlightedSegments.length !== 1 ? "s" : ""} for "{searchQuery}"
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
