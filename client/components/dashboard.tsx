"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Search, Upload, Filter, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileUpload } from "@/components/file-upload"
import { InterviewCard } from "@/components/interview-card"
import { ThemeToggle } from "@/components/theme-toggle"
import { LoadingSpinner } from "@/components/loading-spinner"
import { listInterviews } from "@/lib/api"
import type { Interview } from "@/lib/types"

export function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [showUpload, setShowUpload] = useState(false)

  const { data: interviews = [], isLoading } = useQuery({
    queryKey: ["interviews"],
    queryFn: async (): Promise<Interview[]> => {
      return listInterviews()
    },
    // Poll while there are interviews not yet completed to keep statuses fresh
    refetchInterval: (query) => {
      const current = (query as any).state?.data as Interview[] | undefined
      const hasActive = current?.some((i) => i.status === "uploaded" || i.status === "processing")
      return hasActive ? 2000 : false
    },
  })

  const filteredInterviews = interviews.filter((interview) => {
    const matchesSearch =
      interview.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      interview.metadata?.candidateName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      interview.metadata?.position?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "all" || interview.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusStats = () => {
    const stats = interviews.reduce(
      (acc, interview) => {
        acc[interview.status] = (acc[interview.status] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )
    return {
      total: interviews.length,
      completed: stats.completed || 0,
      processing: stats.processing || 0,
      error: stats.error || 0,
    }
  }

  const stats = getStatusStats()

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold font-sans text-foreground">HR Interview Dashboard</h1>
            <ThemeToggle />
          </div>
          <p className="text-muted-foreground ">
            Manage  your interview recordings 
          </p>
        </div>

        {/* stats cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Interviews</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-3">{stats.completed}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-2">{stats.processing}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Errors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{stats.error}</div>
            </CardContent>
          </Card>
        </div>

        {/* actions bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search interviews, candidates, or positions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              aria-label="Search interviews"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48" aria-label="Filter by status">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="uploading">Uploading</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => setShowUpload(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Upload Interview
          </Button>
        </div>

        {/* upload modal */}
        {showUpload && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-modal-title"
          >
            <div className="bg-background rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 id="upload-modal-title" className="text-xl font-semibold">
                  Upload Interview Recording
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setShowUpload(false)} aria-label="Close upload dialog">
                  ×
                </Button>
              </div>
              <FileUpload onClose={() => setShowUpload(false)} />
            </div>
          </div>
        )}

        {/* interview list */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="py-12">
              <LoadingSpinner size="lg" text="Loading interviews..." />
            </div>
          ) : filteredInterviews.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No interviews found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery || statusFilter !== "all"
                    ? "Try adjusting your search or filter criteria"
                    : "Upload your first interview recording to get started"}
                </p>
                {!searchQuery && statusFilter === "all" && (
                  <Button onClick={() => setShowUpload(true)}>
                    <Plus className="h-4 w-4 mr-2 bg-blue-500" />
                    Upload Interview
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredInterviews.map((interview) => (
                <InterviewCard key={interview.id} interview={interview} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
