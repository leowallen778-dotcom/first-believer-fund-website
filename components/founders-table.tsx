'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { getFounders } from '@/lib/firebase/founders'
import { Founder } from '@/types/founder'
import { Search, Plus, ChevronRight } from 'lucide-react'

// ─── Stage pill ───────────────────────────────────────────────────────────────

const STAGE_STYLES: Record<string, string> = {
  pipeline: 'bg-blue-100 text-blue-700',
  onboarding: 'bg-yellow-100 text-yellow-700',
  programme: 'bg-green-100 text-green-700',
  alumni: 'bg-purple-100 text-purple-700',
  rejected: 'bg-red-100 text-red-700',
}

const DECISION_STYLES: Record<string, string> = {
  accept: 'bg-green-100 text-green-700',
  waitlist: 'bg-yellow-100 text-yellow-700',
  reject: 'bg-red-100 text-red-700',
  pending: 'bg-gray-100 text-gray-600',
}

function StagePill({ stage }: { stage: string }) {
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
        STAGE_STYLES[stage] ?? 'bg-gray-100 text-gray-600'
      }`}
    >
      {stage}
    </span>
  )
}

function DecisionPill({ decision }: { decision: string | null }) {
  if (!decision) return <span className="text-gray-400 text-sm">—</span>
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
        DECISION_STYLES[decision] ?? 'bg-gray-100 text-gray-600'
      }`}
    >
      {decision}
    </span>
  )
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface FoundersTableProps {
  /** If provided, only show founders in this stage */
  filterStage?: Founder['stage']
  title?: string
  description?: string
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function FoundersTable({
  filterStage,
  title = 'Founders',
  description,
}: FoundersTableProps) {
  const router = useRouter()
  const [founders, setFounders] = useState<Founder[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    getFounders().then((data) => {
      setFounders(data)
      setLoading(false)
    })
  }, [])

  const filtered = founders
    .filter((f) => !filterStage || f.stage === filterStage)
    .filter((f) => {
      if (!search) return true
      const q = search.toLowerCase()
      return (
        f.firstName.toLowerCase().includes(q) ||
        f.lastName.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q) ||
        f.cohort.toLowerCase().includes(q)
      )
    })

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {description && (
            <p className="text-gray-500 text-sm mt-1">{description}</p>
          )}
        </div>
        <Link
          href="/dashboard/founders/new"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors"
          style={{ backgroundColor: '#C9A84C' }}
        >
          <Plus size={16} />
          Add Founder
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Search by name, email or cohort…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400/50 bg-white"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">
            Loading founders…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">
            {founders.length === 0
              ? 'No founders yet. Add your first founder to get started.'
              : 'No founders match your search.'}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">
                  Name
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">
                  Email
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">
                  Cohort
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">
                  Stage
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">
                  Decision
                </th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">
                  Applied
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((f) => (
                <tr
                  key={f.id}
                  onClick={() => router.push(`/dashboard/founders/${f.id}`)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {f.firstName} {f.lastName}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{f.email}</td>
                  <td className="px-4 py-3 text-gray-600">{f.cohort}</td>
                  <td className="px-4 py-3">
                    <StagePill stage={f.stage} />
                  </td>
                  <td className="px-4 py-3">
                    <DecisionPill decision={f.pipeline.decision} />
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {f.pipeline.applicationReceived
                      ? new Date(
                          f.pipeline.applicationReceived
                        ).toLocaleDateString('en-GB')
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <ChevronRight size={16} className="text-gray-400" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && (
        <p className="text-xs text-gray-400 mt-3">
          Showing {filtered.length} of {founders.length} founders
          {filterStage ? ` in ${filterStage}` : ''}
        </p>
      )}
    </div>
  )
}
