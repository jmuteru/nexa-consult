"use client"

import { TrendingUp, MessageSquare, Hash, HelpCircle, Brain, BarChart3 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { SentimentChart } from "@/components/sentiment-chart"
import { KeywordCloud } from "@/components/keyword-cloud"
import type { Analysis } from "@/lib/types"

interface AnalysisPanelProps {
  analysis: Analysis | null
  isLoading: boolean
}

export function AnalysisPanel({ analysis, isLoading }: AnalysisPanelProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-5 bg-muted rounded w-1/3"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
                <div className="h-20 bg-muted rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!analysis) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Analysis Not Available</h3>
          <p className="text-muted-foreground">AI analysis for this interview is not yet available.</p>
        </CardContent>
      </Card>
    )
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "bg-chart-3 text-white"
      case "negative":
        return "bg-chart-5 text-white"
      default:
        return "bg-chart-2 text-white"
    }
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "😊"
      case "negative":
        return "😟"
      default:
        return "😐"
    }
  }

  return (
    <div className="space-y-6">
      {/* summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[#3C83F6]">
            <MessageSquare className="h-5 w-5 text-[#3C83F6]" />
            Interview Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-foreground">{analysis.summary}</p>
        </CardContent>
      </Card>

      {/* overall sentiment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[#3C83F6]">
            <TrendingUp className="h-5 w-5 text-[#3C83F6]" />
            Overall Sentiment
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{getSentimentIcon(analysis.sentiment.overall)}</span>
              <div>
                <Badge className={getSentimentColor(analysis.sentiment.overall)}>
                  {analysis.sentiment.overall.toUpperCase()}
                </Badge>
                <p className="text-sm text-muted-foreground mt-1">
                  Confidence: {Math.round(analysis.sentiment.score * 100)}%
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">{Math.round(analysis.sentiment.score * 100)}%</div>
              <div className="text-xs text-muted-foreground">Sentiment Score</div>
            </div>
          </div>
          <Progress value={analysis.sentiment.score * 100} className="h-2" />
        </CardContent>
      </Card>

      {/* sentiment over time */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[#3C83F6]">
            <BarChart3 className="h-5 w-5 text-[#3C83F6]" />
            Sentiment Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SentimentChart segments={analysis.sentiment.segments} />
        </CardContent>
      </Card>

      {/* keywords */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[#3C83F6]">
            <Hash className="h-5 w-5 text-[#3C83F6]" />
            Key Topics & Keywords
          </CardTitle>
        </CardHeader>
        <CardContent>
          <KeywordCloud keywords={analysis.keywords} />
          <div className="mt-4 space-y-2">
            {analysis.keywords.slice(0, 5).map((keyword, index) => (
              <div key={keyword.word} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{keyword.word}</span>
                  <Badge variant="outline" className="text-xs">
                    {keyword.frequency}x
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={keyword.relevance * 100} className="h-1 w-16" />
                  <span className="text-xs text-muted-foreground">{Math.round(keyword.relevance * 100)}%</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* questions & answers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[#3C83F6]">
            <HelpCircle className="h-5 w-5 text-[#3C83F6]" />
            Questions & Answers ({analysis.questionsAndAnswers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analysis.questionsAndAnswers.map((qa, index) => (
              <div key={index} className="border-l-4 border-primary/20 pl-4 space-y-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">
                      Q{index + 1}
                    </Badge>
                    {qa.category && (
                      <Badge variant="secondary" className="text-xs">
                        {qa.category}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {Math.floor(qa.startTime / 60)}:
                      {Math.floor(qa.startTime % 60)
                        .toString()
                        .padStart(2, "0")}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{qa.question}</p>
                </div>
                <div className="pl-4 border-l-2 border-muted">
                  <p className="text-sm text-muted-foreground leading-relaxed">{qa.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
