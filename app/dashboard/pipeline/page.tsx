'use client'

import FoundersTable from '@/components/founders-table'

export default function PipelinePage() {
  return (
    <FoundersTable
      filterStage="pipeline"
      title="Pipeline"
      description="Founders in the application and due diligence process."
    />
  )
}
