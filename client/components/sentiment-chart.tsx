"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface SentimentSegment {
  segmentId: string
  sentiment: "positive" | "neutral" | "negative"
  score: number
}

interface SentimentChartProps {
  segments: SentimentSegment[]
}

export function SentimentChart({ segments }: SentimentChartProps) {
  const chartData = segments.map((segment, index) => ({
    segment: `S${index + 1}`,
    score: segment.score,
    sentiment: segment.sentiment,
    fill:
      segment.sentiment === "positive"
        ? "#f97316" /* orange */
        : segment.sentiment === "negative"
          ? "#f43f5e" /* red */
          : "#3C83F6" /* blue */,
  }))

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium">{`Segment ${label}`}</p>
          <p className="text-sm text-muted-foreground">
            Sentiment: <span className="capitalize font-medium">{data.sentiment}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Score: <span className="font-medium">{Math.round(data.score * 100)}%</span>
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis dataKey="segment" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
          <YAxis
            domain={[0, 1]}
            tick={{ fontSize: 12 }}
            stroke="hsl(var(--muted-foreground))"
            tickFormatter={(value) => `${Math.round(value * 100)}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="score" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
