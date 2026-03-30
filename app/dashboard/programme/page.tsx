'use client'

import FoundersTable from '@/components/founders-table'

export default function ProgrammePage() {
  return (
    <FoundersTable
      filterStage="programme"
      title="Programme"
      description="Founders actively participating in the 12-week programme."
    />
  )
}
