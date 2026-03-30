'use client'

import FoundersTable from '@/components/founders-table'

export default function OnboardingPage() {
  return (
    <FoundersTable
      filterStage="onboarding"
      title="Onboarding"
      description="Founders who have been accepted and are going through onboarding."
    />
  )
}
