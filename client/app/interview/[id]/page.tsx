import { InterviewDetail } from "../../../components/interview-detail"

interface InterviewPageProps {
  params: {
    id: string
  }
}

export default function InterviewPage({ params }: InterviewPageProps) {
  return <InterviewDetail interviewId={params.id} />
}
