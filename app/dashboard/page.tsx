'use client'

import { useEffect, useState } from 'react'
import { getFounders } from '@/lib/firebase/founders'
import { Founder } from '@/types/founder'
import { signOut } from '@/lib/firebase/auth'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/firebase/auth-guard'
import { LogOut } from 'lucide-react'

// ─── OKR Metric types ────────────────────────────────────────────────────────

interface OkrMetric {
  label: string
  value: string
  target: string
  status: 'green' | 'amber' | 'red' | 'neutral'
  description?: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function pct(n: number, total: number) {
  if (total === 0) return 0
  return Math.round((n / total) * 100)
}

function avg(values: number[]) {
  if (values.length === 0) return null
  return values.reduce((a, b) => a + b, 0) / values.length
}

function statusColour(
  value: number,
  target: number,
  higherIsBetter = true
): 'green' | 'amber' | 'red' {
  const ratio = higherIsBetter ? value / target : target / value
  if (ratio >= 0.95) return 'green'
  if (ratio >= 0.75) return 'amber'
  return 'red'
}

// ─── Compute metrics from founders ───────────────────────────────────────────

function computeMetrics(founders: Founder[]): OkrMetric[] {
  const total = founders.length
  const graduated = founders.filter((f) => f.stage === 'alumni').length
  const active = founders.filter((f) =>
    ['onboarding', 'programme'].includes(f.stage)
  ).length
  const rejected = founders.filter((f) => f.stage === 'rejected').length

  // Acceptance ratio — applications vs accepted
  const accepted = founders.filter(
    (f) => f.pipeline.decision === 'accept'
  ).length

  // NPS
  const npsScores = founders
    .map((f) => f.programme.npsScore)
    .filter((n): n is number => n !== null)
  const avgNps = avg(npsScores)

  // Training submission rate — activitySubmitted across all modules
  let totalModuleSlots = 0
  let submittedSlots = 0
  let aiCheckinSlots = 0
  let aiCheckinDone = 0
  founders.forEach((f) => {
    f.programme.modules.forEach((m) => {
      totalModuleSlots++
      if (m.activitySubmitted) submittedSlots++
      aiCheckinSlots++
      if (m.aiMentorCheckin) aiCheckinDone++
    })
  })

  const trainingRate = pct(submittedSlots, totalModuleSlots)
  const aiRate = pct(aiCheckinDone, aiCheckinSlots)

  // Total mentorship hours
  let mentorHours = 0
  founders.forEach((f) => {
    f.programme.mentorshipSessions.forEach((s) => {
      if (s.hours) mentorHours += s.hours
    })
  })

  // Graduation rate — graduated out of those who started programme
  const startedProgramme = founders.filter((f) =>
    ['programme', 'alumni'].includes(f.stage)
  ).length
  const gradRate = pct(graduated, startedProgramme)

  // Socioeconomic index ≥7 (score out of 10 or out of 100 — treat as /10 here → ≥70/100)
  const seScores = founders
    .map((f) => f.pipeline.socioeconomicIndexScore)
    .filter((n): n is number => n !== null)
  const seAbove70 = seScores.filter((s) => s >= 70).length
  const sePct = pct(seAbove70, seScores.length || 1)

  // Founder belief uplift
  const uplifts = founders
    .filter(
      (f) =>
        f.programme.founderBeliefScoreBaseline !== null &&
        f.programme.founderBeliefScorePost !== null
    )
    .map(
      (f) =>
        (f.programme.founderBeliefScorePost as number) -
        (f.programme.founderBeliefScoreBaseline as number)
    )
  const avgUplift = avg(uplifts)

  // Business survival
  const alumniFounders = founders.filter((f) => f.stage === 'alumni')
  const surviving1yr = alumniFounders.filter(
    (f) => f.alumni.businessOperating1yr
  ).length
  const survival1yrPct = pct(surviving1yr, alumniFounders.length || 1)
  const surviving2yr = alumniFounders.filter(
    (f) => f.alumni.businessOperating2yr
  ).length
  const survival2yrPct = pct(surviving2yr, alumniFounders.length || 1)

  // Avg revenue
  const revenueValues = alumniFounders
    .map((f) => f.alumni.revenue1yr)
    .filter((n): n is number => n !== null)
  const avgRevenue = avg(revenueValues)

  // Follow-on funding
  const withFunding = alumniFounders.filter(
    (f) => f.alumni.followOnFundingSecured
  ).length
  const followOnPct = pct(withFunding, alumniFounders.length || 1)

  // Total grant disbursed
  let totalGrant = 0
  founders.forEach((f) => {
    f.programme.grantInstalments.forEach((g) => {
      if (g.amountGBP) totalGrant += g.amountGBP
    })
  })

  // Alumni to mentor/donor
  const convertedAlumni = alumniFounders.filter(
    (f) => f.alumni.convertedToMentor || f.alumni.convertedToDonor
  ).length
  const convertedPct = pct(convertedAlumni, alumniFounders.length || 1)

  // Acceptance ratio
  const acceptanceRatio = rejected > 0 ? Math.round(total / accepted || 0) : 0

  return [
    {
      label: 'Total Enrolled',
      value: `${total}`,
      target: '—',
      status: 'neutral',
      description: `${active} active · ${graduated} graduated`,
    },
    {
      label: 'Application Acceptance Ratio',
      value: accepted ? `${Math.round(total / accepted)}:1` : '—',
      target: '100:1',
      status:
        accepted && total > 0
          ? statusColour(Math.round(total / accepted), 100)
          : 'neutral',
      description: `${accepted} accepted of ${total} applications`,
    },
    {
      label: 'Avg NPS Score',
      value: avgNps !== null ? avgNps.toFixed(1) : '—',
      target: '9.2',
      status:
        avgNps !== null ? statusColour(avgNps, 9.2) : 'neutral',
    },
    {
      label: 'Training Submission Rate',
      value: totalModuleSlots ? `${trainingRate}%` : '—',
      target: '70%',
      status: totalModuleSlots ? statusColour(trainingRate, 70) : 'neutral',
    },
    {
      label: 'AI Mentor Engagement Rate',
      value: aiCheckinSlots ? `${aiRate}%` : '—',
      target: '70%',
      status: aiCheckinSlots ? statusColour(aiRate, 70) : 'neutral',
    },
    {
      label: 'Total Mentorship Hours',
      value: `${mentorHours.toFixed(0)}h`,
      target: '2,190h',
      status: statusColour(mentorHours, 2190),
    },
    {
      label: 'Graduation Rate',
      value: startedProgramme ? `${gradRate}%` : '—',
      target: '95%',
      status: startedProgramme ? statusColour(gradRate, 95) : 'neutral',
    },
    {
      label: '% Scoring 7+ Socioeconomic Index',
      value: seScores.length ? `${sePct}%` : '—',
      target: '75%',
      status: seScores.length ? statusColour(sePct, 75) : 'neutral',
    },
    {
      label: 'Avg Founder Belief Uplift',
      value: avgUplift !== null ? `+${avgUplift.toFixed(1)}` : '—',
      target: '+2.5',
      status: avgUplift !== null ? statusColour(avgUplift, 2.5) : 'neutral',
    },
    {
      label: 'Business Survival — 1yr',
      value: alumniFounders.length ? `${survival1yrPct}%` : '—',
      target: '80%',
      status: alumniFounders.length
        ? statusColour(survival1yrPct, 80)
        : 'neutral',
    },
    {
      label: 'Business Survival — 2yr',
      value: alumniFounders.length ? `${survival2yrPct}%` : '—',
      target: '65%',
      status: alumniFounders.length
        ? statusColour(survival2yrPct, 65)
        : 'neutral',
    },
    {
      label: 'Avg Revenue at 1yr',
      value:
        avgRevenue !== null
          ? `£${Math.round(avgRevenue).toLocaleString()}`
          : '—',
      target: '£25,000',
      status:
        avgRevenue !== null ? statusColour(avgRevenue, 25000) : 'neutral',
    },
    {
      label: '% Follow-on Funding Secured',
      value: alumniFounders.length ? `${followOnPct}%` : '—',
      target: '20%',
      status: alumniFounders.length
        ? statusColour(followOnPct, 20)
        : 'neutral',
    },
    {
      label: 'Total Grant Disbursed',
      value: `£${totalGrant.toLocaleString()}`,
      target: '—',
      status: 'neutral',
    },
    {
      label: '% Alumni → Mentor/Donor',
      value: alumniFounders.length ? `${convertedPct}%` : '—',
      target: '33%',
      status: alumniFounders.length
        ? statusColour(convertedPct, 33)
        : 'neutral',
    },
  ]
}

// ─── Status colours ───────────────────────────────────────────────────────────

const STATUS_STYLES = {
  green: {
    dot: 'bg-green-500',
    border: 'border-green-200',
    badge: 'bg-green-50 text-green-700',
  },
  amber: {
    dot: 'bg-yellow-500',
    border: 'border-yellow-200',
    badge: 'bg-yellow-50 text-yellow-700',
  },
  red: {
    dot: 'bg-red-500',
    border: 'border-red-200',
    badge: 'bg-red-50 text-red-700',
  },
  neutral: {
    dot: 'bg-gray-400',
    border: 'border-gray-200',
    badge: 'bg-gray-50 text-gray-600',
  },
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [founders, setFounders] = useState<Founder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getFounders().then((data) => {
      setFounders(data)
      setLoading(false)
    })
  }, [])

  const metrics = computeMetrics(founders)

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">OKR Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Live aggregate metrics across all cohorts
          </p>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>

      {/* Summary strip */}
      <div
        className="rounded-xl p-5 mb-8 flex gap-8 text-white"
        style={{ backgroundColor: '#0F1B2D' }}
      >
        {[
          ['Total Founders', founders.length],
          [
            'Active',
            founders.filter((f) =>
              ['onboarding', 'programme'].includes(f.stage)
            ).length,
          ],
          [
            'Graduated',
            founders.filter((f) => f.stage === 'alumni').length,
          ],
          [
            'In Pipeline',
            founders.filter((f) => f.stage === 'pipeline').length,
          ],
        ].map(([label, val]) => (
          <div key={label as string}>
            <div
              className="text-2xl font-bold"
              style={{ color: '#C9A84C' }}
            >
              {loading ? '—' : (val as number)}
            </div>
            <div className="text-white/60 text-xs mt-0.5 uppercase tracking-wide">
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* OKR Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-xl bg-gray-100 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {metrics.map((m) => {
            const s = STATUS_STYLES[m.status]
            return (
              <div
                key={m.label}
                className={`bg-white rounded-xl border p-5 flex flex-col gap-2 shadow-sm ${s.border}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                  <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    {m.label}
                  </span>
                </div>
                <div className="text-3xl font-bold text-gray-900">
                  {m.value}
                </div>
                {m.description && (
                  <div className="text-xs text-gray-400">{m.description}</div>
                )}
                {m.target !== '—' && (
                  <div className="mt-auto">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.badge}`}
                    >
                      Target: {m.target}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
