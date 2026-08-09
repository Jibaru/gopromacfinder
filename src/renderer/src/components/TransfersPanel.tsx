import { useEffect } from 'react'
import type { TransferProgress } from '@shared/types'
import { useTransfers } from '@/stores/transfers'
import { formatBytes } from '@/lib/format'

function JobCard({ job }: { job: TransferProgress }) {
  const { dismiss, cancel } = useTransfers()
  const finished = job.state !== 'running'

  useEffect(() => {
    if (!finished || job.state === 'error') return
    const timer = setTimeout(() => dismiss(job.jobId), 4000)
    return () => clearTimeout(timer)
  }, [finished, job.state, job.jobId, dismiss])

  const percent = job.bytesTotal > 0 ? Math.min(100, (job.bytesDone / job.bytesTotal) * 100) : 0

  return (
    <div className="job-card">
      <div className="job-row">
        <span className="job-label">{job.label}</span>
        {job.state === 'running' ? (
          <button className="job-cancel" onClick={() => void cancel(job.jobId)} title="Cancel">
            ×
          </button>
        ) : (
          <button className="job-cancel" onClick={() => dismiss(job.jobId)} title="Dismiss">
            ×
          </button>
        )}
      </div>
      {job.state === 'running' && (
        <>
          <div className="job-progress">
            <div className="job-progress-fill" style={{ width: `${percent}%` }} />
          </div>
          <div className="job-detail">
            {job.currentFile && `${job.currentFile} · `}
            {job.fileIndex + 1} of {job.fileCount} · {formatBytes(job.bytesDone)} of {formatBytes(job.bytesTotal)}
          </div>
        </>
      )}
      {job.state === 'done' && <div className="job-detail ok">Done</div>}
      {job.state === 'cancelled' && <div className="job-detail">Cancelled</div>}
      {job.state === 'error' && <div className="job-detail error">{job.error}</div>}
    </div>
  )
}

export function TransfersPanel() {
  const jobs = useTransfers((s) => s.jobs)
  const list = Object.values(jobs)
  if (list.length === 0) return null
  return (
    <div className="transfers-panel">
      {list.map((job) => (
        <JobCard key={job.jobId} job={job} />
      ))}
    </div>
  )
}
