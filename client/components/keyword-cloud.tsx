"use client"

interface Keyword {
  word: string
  frequency: number
  relevance: number
}

interface KeywordCloudProps {
  keywords: Keyword[]
}

export function KeywordCloud({ keywords }: KeywordCloudProps) {
  const maxFrequency = Math.max(...keywords.map((k) => k.frequency))
  const maxRelevance = Math.max(...keywords.map((k) => k.relevance))

  const getKeywordSize = (keyword: Keyword) => {
    const frequencyWeight = (keyword.frequency / maxFrequency) * 0.6
    const relevanceWeight = (keyword.relevance / maxRelevance) * 0.4
    const combinedWeight = frequencyWeight + relevanceWeight
    return Math.max(0.8, Math.min(2, combinedWeight * 2))
  }

  const getKeywordColor = (keyword: Keyword) => {
    const relevanceScore = keyword.relevance
    if (relevanceScore >= 0.8) return "text-primary"
    if (relevanceScore >= 0.6) return "text-chart-1"
    if (relevanceScore >= 0.4) return "text-chart-2"
    return "text-muted-foreground"
  }

  return (
    <div className="flex flex-wrap gap-3 p-4 bg-muted/30 rounded-lg">
      {keywords.map((keyword) => (
        <span
          key={keyword.word}
          className={`font-medium transition-colors hover:text-primary cursor-default ${getKeywordColor(keyword)}`}
          style={{
            fontSize: `${getKeywordSize(keyword)}rem`,
          }}
          title={`Frequency: ${keyword.frequency}, Relevance: ${Math.round(keyword.relevance * 100)}%`}
        >
          {keyword.word}
        </span>
      ))}
    </div>
  )
}
