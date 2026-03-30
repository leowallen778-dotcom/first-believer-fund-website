'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getFounder, updateFounder } from '@/lib/firebase/founders'
import { Founder, ProgrammeModule, MentorshipSession, GrantInstalment } from '@/types/founder'
import * as Tabs from '@radix-ui/react-tabs'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'

// ─── Tiny form helpers ───────────────────────────────────────────────────────

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        {label}
      </label>
      {children}
    </div>
  )
}

const inputCls =
  'border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400/50 bg-white w-full'
const selectCls =
  'border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400/50 bg-white w-full'

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  return (
    <input
      className={inputCls}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  )
}

function NumberInput({
  value,
  onChange,
}: {
  value: number | null
  onChange: (v: number | null) => void
}) {
  return (
    <input
      type="number"
      className={inputCls}
      value={value ?? ''}
      onChange={(e) =>
        onChange(e.target.value === '' ? null : Number(e.target.value))
      }
    />
  )
}

function DateInput({
  value,
  onChange,
}: {
  value: string | null
  onChange: (v: string | null) => void
}) {
  return (
    <input
      type="date"
      className={inputCls}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
    />
  )
}

function BoolSelect({
  value,
  onChange,
}: {
  value: boolean | null
  onChange: (v: boolean | null) => void
}) {
  return (
    <select
      className={selectCls}
      value={value === null ? '' : value ? 'true' : 'false'}
      onChange={(e) => {
        const v = e.target.value
        onChange(v === '' ? null : v === 'true')
      }}
    >
      <option value="">— not set —</option>
      <option value="true">Yes</option>
      <option value="false">No</option>
    </select>
  )
}

function CheckboxField({
  label,
  value,
  onChange,
}: {
  label: string
  value: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-yellow-500 cursor-pointer"
      />
      <span className="text-sm text-gray-700">{label}</span>
    </label>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-8">
      <h3
        className="text-xs font-bold uppercase tracking-widest mb-4 pb-2 border-b border-gray-100"
        style={{ color: '#C9A84C' }}
      >
        {title}
      </h3>
      {children}
    </div>
  )
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {children}
    </div>
  )
}

// ─── Save button ─────────────────────────────────────────────────────────────

function SaveButton({
  onClick,
  saving,
}: {
  onClick: () => void
  saving: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-60"
      style={{ backgroundColor: '#C9A84C' }}
    >
      {saving ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        <Save size={16} />
      )}
      {saving ? 'Saving…' : 'Save Changes'}
    </button>
  )
}

// ─── Tab: Overview ───────────────────────────────────────────────────────────

function OverviewTab({
  founder,
  onSave,
  saving,
}: {
  founder: Founder
  onSave: (data: Partial<Founder>) => void
  saving: boolean
}) {
  const [form, setForm] = useState({
    firstName: founder.firstName,
    lastName: founder.lastName,
    email: founder.email,
    phone: founder.phone,
    cohort: founder.cohort,
    stage: founder.stage,
  })

  const set = (key: string, val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }))

  return (
    <div>
      <Section title="Personal Details">
        <Grid>
          <Field label="First Name">
            <TextInput value={form.firstName} onChange={(v) => set('firstName', v)} />
          </Field>
          <Field label="Last Name">
            <TextInput value={form.lastName} onChange={(v) => set('lastName', v)} />
          </Field>
          <Field label="Email">
            <TextInput value={form.email} onChange={(v) => set('email', v)} />
          </Field>
          <Field label="Phone">
            <TextInput value={form.phone} onChange={(v) => set('phone', v)} />
          </Field>
          <Field label="Cohort">
            <TextInput value={form.cohort} onChange={(v) => set('cohort', v)} />
          </Field>
          <Field label="Stage">
            <select
              className={selectCls}
              value={form.stage}
              onChange={(e) => set('stage', e.target.value)}
            >
              <option value="pipeline">Pipeline</option>
              <option value="onboarding">Onboarding</option>
              <option value="programme">Programme</option>
              <option value="alumni">Alumni</option>
              <option value="rejected">Rejected</option>
            </select>
          </Field>
        </Grid>
      </Section>
      <SaveButton onClick={() => onSave(form)} saving={saving} />
    </div>
  )
}

// ─── Tab: Pipeline ───────────────────────────────────────────────────────────

function PipelineTab({
  founder,
  onSave,
  saving,
}: {
  founder: Founder
  onSave: (data: Partial<Founder>) => void
  saving: boolean
}) {
  const [p, setP] = useState({ ...founder.pipeline })
  const set = (key: string, val: unknown) =>
    setP((prev) => ({ ...prev, [key]: val }))

  const DD_FIELDS: [string, string][] = [
    ['dd_proofOfId', 'Proof of ID'],
    ['dd_companiesHouseVerification', 'Companies House Verification'],
    ['dd_rightToWorkDeclaration', 'Right to Work Declaration'],
    ['dd_percentageShareholding', 'Percentage Shareholding'],
    ['dd_grantEligibilityDeclaration', 'Grant Eligibility Declaration'],
    ['dd_convictionsDeclaration', 'Convictions Declaration'],
    ['dd_bankAccountProvided', 'Bank Account Provided'],
    ['dd_declarationAccurate', 'Declaration Accurate'],
    ['dd_contentCapturePermission', 'Content Capture Permission'],
    ['dd_adverseMediaSearch', 'Adverse Media Search'],
    ['dd_socialMediaReview', 'Social Media Review'],
    ['dd_directorDisqualificationCheck', 'Director Disqualification Check'],
    ['dd_bankruptcyInsolvencyCheck', 'Bankruptcy/Insolvency Check'],
  ]

  return (
    <div>
      <Section title="Application">
        <Grid>
          <Field label="Application Received">
            <DateInput
              value={p.applicationReceived}
              onChange={(v) => set('applicationReceived', v)}
            />
          </Field>
          <Field label="Application Source">
            <select
              className={selectCls}
              value={p.applicationSource ?? ''}
              onChange={(e) =>
                set('applicationSource', e.target.value || null)
              }
            >
              <option value="">— not set —</option>
              <option value="social">Social Media</option>
              <option value="partner_referral">Partner Referral</option>
              <option value="other">Other</option>
            </select>
          </Field>
          <Field label="Initial Screening Pass">
            <BoolSelect
              value={p.initialScreeningPass}
              onChange={(v) => set('initialScreeningPass', v)}
            />
          </Field>
          <Field label="Culture Test Score (0-100)">
            <NumberInput
              value={p.cultureTestScore}
              onChange={(v) => set('cultureTestScore', v)}
            />
          </Field>
          <Field label="Socioeconomic Index Score (0-100)">
            <NumberInput
              value={p.socioeconomicIndexScore}
              onChange={(v) => set('socioeconomicIndexScore', v)}
            />
          </Field>
          <Field label="Social Media Vetting Completed">
            <BoolSelect
              value={p.socialMediaVettingCompleted}
              onChange={(v) => set('socialMediaVettingCompleted', v)}
            />
          </Field>
        </Grid>
        <div className="mt-4">
          <Field label="Business Idea Summary">
            <textarea
              className={`${inputCls} min-h-[80px] resize-y`}
              value={p.businessIdeaSummary}
              onChange={(e) => set('businessIdeaSummary', e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <Section title="Due Diligence Checklist">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DD_FIELDS.map(([key, label]) => (
            <CheckboxField
              key={key}
              label={label}
              value={(p as Record<string, unknown>)[key] as boolean}
              onChange={(v) => set(key, v)}
            />
          ))}
        </div>
      </Section>

      <Section title="Interview">
        <Grid>
          <Field label="Interview Scheduled">
            <DateInput
              value={p.interviewScheduled}
              onChange={(v) => set('interviewScheduled', v)}
            />
          </Field>
          <Field label="Interview Completed">
            <BoolSelect
              value={p.interviewCompleted}
              onChange={(v) => set('interviewCompleted', v)}
            />
          </Field>
        </Grid>
        <div className="mt-4">
          <Field label="Interview Notes">
            <textarea
              className={`${inputCls} min-h-[80px] resize-y`}
              value={p.interviewNotes}
              onChange={(e) => set('interviewNotes', e.target.value)}
            />
          </Field>
        </div>
      </Section>

      <Section title="Decision">
        <Grid>
          <Field label="Decision">
            <select
              className={selectCls}
              value={p.decision ?? ''}
              onChange={(e) => set('decision', e.target.value || null)}
            >
              <option value="">— not set —</option>
              <option value="pending">Pending</option>
              <option value="accept">Accept</option>
              <option value="waitlist">Waitlist</option>
              <option value="reject">Reject</option>
            </select>
          </Field>
          <Field label="Decision Date">
            <DateInput
              value={p.decisionDate}
              onChange={(v) => set('decisionDate', v)}
            />
          </Field>
          <Field label="Offer Sent">
            <DateInput
              value={p.offerSent}
              onChange={(v) => set('offerSent', v)}
            />
          </Field>
          <Field label="Offer Accepted">
            <BoolSelect
              value={p.offerAccepted}
              onChange={(v) => set('offerAccepted', v)}
            />
          </Field>
        </Grid>
      </Section>

      <SaveButton onClick={() => onSave({ pipeline: p })} saving={saving} />
    </div>
  )
}

// ─── Tab: Onboarding ─────────────────────────────────────────────────────────

const BRAND_LABELS: [string, string][] = [
  ['brand_googleWorkspace', 'Google Workspace'],
  ['brand_linkedin', 'LinkedIn'],
  ['brand_shopify', 'Shopify'],
  ['brand_notion', 'Notion'],
  ['brand_stripe', 'Stripe'],
  ['brand_xero', 'Xero'],
  ['brand_aws', 'AWS'],
  ['brand_slack', 'Slack'],
  ['brand_adobeExpress', 'Adobe Express'],
  ['brand_masterclass', 'Masterclass'],
  ['brand_apple', 'Apple'],
  ['brand_anthropic', 'Anthropic'],
  ['brand_openai', 'OpenAI'],
  ['brand_googleCloud', 'Google Cloud'],
  ['brand_mixpanel', 'Mixpanel'],
  ['brand_algolia', 'Algolia'],
  ['brand_gamma', 'Gamma'],
  ['brand_elevenlabs', 'ElevenLabs'],
  ['brand_stanStore', 'Stan Store'],
  ['brand_wisprFlow', 'Wispr Flow'],
  ['brand_fiverr', 'Fiverr'],
  ['brand_pipedrive', 'Pipedrive'],
  ['brand_revolut', 'Revolut'],
  ['brand_monday', 'Monday.com'],
  ['brand_replit', 'Replit'],
  ['brand_miro', 'Miro'],
  ['brand_beehiiv', 'Beehiiv'],
  ['brand_justworks', 'Justworks'],
  ['brand_descript', 'Descript'],
  ['brand_vanta', 'Vanta'],
  ['brand_nordvpn', 'NordVPN'],
  ['brand_oracleNetsuite', 'Oracle NetSuite'],
]

function OnboardingTab({
  founder,
  onSave,
  saving,
}: {
  founder: Founder
  onSave: (data: Partial<Founder>) => void
  saving: boolean
}) {
  const [o, setO] = useState({ ...founder.onboarding })
  const set = (key: string, val: unknown) =>
    setO((prev) => ({ ...prev, [key]: val }))

  return (
    <div>
      <Section title="Welcome & Setup">
        <Grid>
          <Field label="Welcome Comms Sent">
            <DateInput
              value={o.welcomeCommsSent}
              onChange={(v) => set('welcomeCommsSent', v)}
            />
          </Field>
          <Field label="Onboarding Form Completed">
            <BoolSelect
              value={o.onboardingFormCompleted}
              onChange={(v) => set('onboardingFormCompleted', v)}
            />
          </Field>
          <Field label="Founder Profile Built">
            <BoolSelect
              value={o.founderProfileBuilt}
              onChange={(v) => set('founderProfileBuilt', v)}
            />
          </Field>
          <Field label="Donor Matched">
            <TextInput
              value={o.donorMatched}
              onChange={(v) => set('donorMatched', v)}
            />
          </Field>
          <Field label="Mentor Matched">
            <TextInput
              value={o.mentorMatched}
              onChange={(v) => set('mentorMatched', v)}
            />
          </Field>
        </Grid>
      </Section>

      <Section title="Kickoff Event">
        <Grid>
          <Field label="RSVP">
            <BoolSelect
              value={o.kickoffEventRsvp}
              onChange={(v) => set('kickoffEventRsvp', v)}
            />
          </Field>
          <Field label="Attended">
            <BoolSelect
              value={o.kickoffEventAttended}
              onChange={(v) => set('kickoffEventAttended', v)}
            />
          </Field>
        </Grid>
      </Section>

      <Section title="Brand Partner Credits (32 partners)">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {BRAND_LABELS.map(([key, label]) => (
            <CheckboxField
              key={key}
              label={label}
              value={(o as Record<string, unknown>)[key] as boolean}
              onChange={(v) => set(key, v)}
            />
          ))}
        </div>
      </Section>

      <Section title="Newsletter">
        <Grid>
          <Field label="Approval to Send Newsletter">
            <BoolSelect
              value={o.approvalToSendNewsletter}
              onChange={(v) => set('approvalToSendNewsletter', v)}
            />
          </Field>
          <Field label="Added to Newsletter">
            <BoolSelect
              value={o.addedToNewsletter}
              onChange={(v) => set('addedToNewsletter', v)}
            />
          </Field>
        </Grid>
      </Section>

      <SaveButton onClick={() => onSave({ onboarding: o })} saving={saving} />
    </div>
  )
}

// ─── Tab: Programme ───────────────────────────────────────────────────────────

const MODULE_TOPICS = [
  'Marketing & Brand',
  'Business Plan',
  'Personal Brand',
  'Fundraising',
  'Product & MVP',
  'Sales',
  'Finance',
  'Team & Culture',
  'Legal & IP',
  'Scaling Up',
]

function ProgrammeTab({
  founder,
  onSave,
  saving,
}: {
  founder: Founder
  onSave: (data: Partial<Founder>) => void
  saving: boolean
}) {
  const [pr, setPr] = useState({ ...founder.programme })
  const setField = (key: string, val: unknown) =>
    setPr((prev) => ({ ...prev, [key]: val }))

  const setModule = (
    idx: number,
    field: keyof ProgrammeModule,
    val: boolean | null
  ) => {
    const modules = pr.modules.map((m, i) =>
      i === idx ? { ...m, [field]: val } : m
    )
    setPr((prev) => ({ ...prev, modules }))
  }

  const setSession = (
    idx: number,
    field: keyof MentorshipSession,
    val: unknown
  ) => {
    const sessions = pr.mentorshipSessions.map((s, i) =>
      i === idx ? { ...s, [field]: val } : s
    )
    setPr((prev) => ({ ...prev, mentorshipSessions: sessions }))
  }

  const setGrant = (
    idx: number,
    field: keyof GrantInstalment,
    val: unknown
  ) => {
    const grants = pr.grantInstalments.map((g, i) =>
      i === idx ? { ...g, [field]: val } : g
    )
    setPr((prev) => ({ ...prev, grantInstalments: grants }))
  }

  // Calculated rates
  const totalModules = pr.modules.length
  const submitted = pr.modules.filter((m) => m.activitySubmitted).length
  const aiDone = pr.modules.filter((m) => m.aiMentorCheckin).length
  const submissionRate =
    totalModules > 0 ? Math.round((submitted / totalModules) * 100) : 0
  const aiRate =
    totalModules > 0 ? Math.round((aiDone / totalModules) * 100) : 0

  const MODULE_BOOL_FIELDS: (keyof ProgrammeModule)[] = [
    'videoWatched',
    'activitySubmitted',
    'submissionReviewed',
    'aiMentorCheckin',
    'cohortCheckinDone',
    'contentSharedToGroup',
  ]

  const MODULE_FIELD_LABELS: Record<string, string> = {
    videoWatched: 'Video',
    activitySubmitted: 'Submitted',
    submissionReviewed: 'Reviewed',
    aiMentorCheckin: 'AI Check-in',
    cohortCheckinDone: 'Cohort Check-in',
    contentSharedToGroup: 'Shared',
  }

  return (
    <div>
      <Section title="Programme Overview">
        <Grid>
          <Field label="Programme Start Date">
            <DateInput
              value={pr.programmeStartDate}
              onChange={(v) => setField('programmeStartDate', v)}
            />
          </Field>
          <Field label="NPS Score (0-10)">
            <NumberInput
              value={pr.npsScore}
              onChange={(v) => setField('npsScore', v)}
            />
          </Field>
          <Field label="Founder Belief Score — Baseline">
            <NumberInput
              value={pr.founderBeliefScoreBaseline}
              onChange={(v) => setField('founderBeliefScoreBaseline', v)}
            />
          </Field>
          <Field label="Founder Belief Score — Post">
            <NumberInput
              value={pr.founderBeliefScorePost}
              onChange={(v) => setField('founderBeliefScorePost', v)}
            />
          </Field>
          <Field label="Total Tech Cost Savings (£)">
            <NumberInput
              value={pr.totalTechCostSavingsGBP}
              onChange={(v) => setField('totalTechCostSavingsGBP', v)}
            />
          </Field>
        </Grid>

        {/* Auto-calculated rates */}
        <div className="flex gap-6 mt-4">
          <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
            <div className="text-xs text-blue-500 font-semibold uppercase tracking-wide">
              Training Submission Rate
            </div>
            <div className="text-2xl font-bold text-blue-700">
              {submissionRate}%
            </div>
            <div className="text-xs text-blue-400">
              {submitted}/{totalModules} modules
            </div>
          </div>
          <div className="bg-purple-50 border border-purple-100 rounded-lg px-4 py-3">
            <div className="text-xs text-purple-500 font-semibold uppercase tracking-wide">
              AI Mentor Engagement
            </div>
            <div className="text-2xl font-bold text-purple-700">{aiRate}%</div>
            <div className="text-xs text-purple-400">
              {aiDone}/{totalModules} modules
            </div>
          </div>
        </div>
      </Section>

      <Section title="Module Progress (Weeks 2–11)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-100 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">
                  Week
                </th>
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">
                  Topic
                </th>
                {MODULE_BOOL_FIELDS.map((f) => (
                  <th
                    key={f}
                    className="px-3 py-2 text-xs text-gray-500 font-semibold text-center"
                  >
                    {MODULE_FIELD_LABELS[f]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pr.modules.map((mod, idx) => (
                <tr key={mod.weekNumber} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-gray-700 font-medium">
                    W{mod.weekNumber}
                  </td>
                  <td className="px-3 py-2 text-gray-500 text-xs">
                    {MODULE_TOPICS[idx] ?? ''}
                  </td>
                  {MODULE_BOOL_FIELDS.map((field) => {
                    const val = mod[field] as boolean | null
                    return (
                      <td key={field} className="px-3 py-2 text-center">
                        <select
                          className="text-xs border border-gray-200 rounded px-1.5 py-1 bg-white focus:outline-none"
                          value={
                            val === null ? '' : val ? 'true' : 'false'
                          }
                          onChange={(e) => {
                            const v = e.target.value
                            setModule(
                              idx,
                              field,
                              v === '' ? null : v === 'true'
                            )
                          }}
                        >
                          <option value="">—</option>
                          <option value="true">✓</option>
                          <option value="false">✗</option>
                        </select>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Mentorship Sessions">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-100 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">Session</th>
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">Date</th>
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">Completed</th>
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">Hours</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pr.mentorshipSessions.map((s, idx) => (
                <tr key={s.sessionNumber}>
                  <td className="px-3 py-2 font-medium text-gray-700">
                    Session {s.sessionNumber}
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="date"
                      className="text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none"
                      value={s.date ?? ''}
                      onChange={(e) =>
                        setSession(idx, 'date', e.target.value || null)
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      className="text-xs border border-gray-200 rounded px-1.5 py-1 bg-white focus:outline-none"
                      value={
                        s.completed === null
                          ? ''
                          : s.completed
                          ? 'true'
                          : 'false'
                      }
                      onChange={(e) => {
                        const v = e.target.value
                        setSession(
                          idx,
                          'completed',
                          v === '' ? null : v === 'true'
                        )
                      }}
                    >
                      <option value="">—</option>
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      className="text-sm border border-gray-200 rounded px-2 py-1 w-20 focus:outline-none"
                      value={s.hours ?? ''}
                      onChange={(e) =>
                        setSession(
                          idx,
                          'hours',
                          e.target.value === '' ? null : Number(e.target.value)
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Grant Instalments">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-100 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">Instalment</th>
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">%</th>
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">Amount (£)</th>
                <th className="text-left px-3 py-2 text-xs text-gray-500 font-semibold">Date Released</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pr.grantInstalments.map((g, idx) => (
                <tr key={g.instalmentNumber}>
                  <td className="px-3 py-2 font-medium text-gray-700">
                    #{g.instalmentNumber}
                  </td>
                  <td className="px-3 py-2 text-gray-500">25%</td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      className="text-sm border border-gray-200 rounded px-2 py-1 w-28 focus:outline-none"
                      value={g.amountGBP ?? ''}
                      onChange={(e) =>
                        setGrant(
                          idx,
                          'amountGBP',
                          e.target.value === '' ? null : Number(e.target.value)
                        )
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="date"
                      className="text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none"
                      value={g.dateReleased ?? ''}
                      onChange={(e) =>
                        setGrant(idx, 'dateReleased', e.target.value || null)
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Graduation">
        <Grid>
          <Field label="Graduation Event RSVP">
            <BoolSelect
              value={pr.graduationEventRsvp}
              onChange={(v) => setField('graduationEventRsvp', v)}
            />
          </Field>
          <Field label="Graduation Event Attended">
            <BoolSelect
              value={pr.graduationEventAttended}
              onChange={(v) => setField('graduationEventAttended', v)}
            />
          </Field>
        </Grid>
      </Section>

      <SaveButton onClick={() => onSave({ programme: pr })} saving={saving} />
    </div>
  )
}

// ─── Tab: Alumni ─────────────────────────────────────────────────────────────

function AlumniTab({
  founder,
  onSave,
  saving,
}: {
  founder: Founder
  onSave: (data: Partial<Founder>) => void
  saving: boolean
}) {
  const [a, setA] = useState({ ...founder.alumni })
  const set = (key: string, val: unknown) =>
    setA((prev) => ({ ...prev, [key]: val }))

  return (
    <div>
      <Section title="Alumni Network">
        <Grid>
          <Field label="Alumni Network Joined">
            <BoolSelect
              value={a.alumniNetworkJoined}
              onChange={(v) => set('alumniNetworkJoined', v)}
            />
          </Field>
          <Field label="Annual Event RSVP">
            <BoolSelect
              value={a.annualEventRsvp}
              onChange={(v) => set('annualEventRsvp', v)}
            />
          </Field>
          <Field label="Annual Event Attended">
            <BoolSelect
              value={a.annualEventAttended}
              onChange={(v) => set('annualEventAttended', v)}
            />
          </Field>
          <Field label="Converted to Mentor">
            <BoolSelect
              value={a.convertedToMentor}
              onChange={(v) => set('convertedToMentor', v)}
            />
          </Field>
          <Field label="Converted to Donor">
            <BoolSelect
              value={a.convertedToDonor}
              onChange={(v) => set('convertedToDonor', v)}
            />
          </Field>
        </Grid>
      </Section>

      <Section title="Business Outcomes — Year 1">
        <Grid>
          <Field label="Business Operating at 1yr">
            <BoolSelect
              value={a.businessOperating1yr}
              onChange={(v) => set('businessOperating1yr', v)}
            />
          </Field>
          <Field label="Revenue at 1yr (£)">
            <NumberInput
              value={a.revenue1yr}
              onChange={(v) => set('revenue1yr', v)}
            />
          </Field>
          <Field label="FTE Jobs Created at 1yr">
            <NumberInput
              value={a.fteJobsCreated1yr}
              onChange={(v) => set('fteJobsCreated1yr', v)}
            />
          </Field>
          <Field label="Follow-on Funding Secured">
            <BoolSelect
              value={a.followOnFundingSecured}
              onChange={(v) => set('followOnFundingSecured', v)}
            />
          </Field>
          <Field label="Follow-on Funding Amount (£)">
            <NumberInput
              value={a.followOnFundingAmount}
              onChange={(v) => set('followOnFundingAmount', v)}
            />
          </Field>
        </Grid>
      </Section>

      <Section title="Business Outcomes — Year 2">
        <Grid>
          <Field label="Business Operating at 2yr">
            <BoolSelect
              value={a.businessOperating2yr}
              onChange={(v) => set('businessOperating2yr', v)}
            />
          </Field>
        </Grid>
      </Section>

      <SaveButton onClick={() => onSave({ alumni: a })} saving={saving} />
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const TAB_ITEMS = [
  { value: 'overview', label: 'Overview' },
  { value: 'pipeline', label: 'Pipeline' },
  { value: 'onboarding', label: 'Onboarding' },
  { value: 'programme', label: 'Programme' },
  { value: 'alumni', label: 'Alumni' },
]

export default function FounderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [founder, setFounder] = useState<Founder | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState<string | null>(null)

  useEffect(() => {
    getFounder(id).then((data) => {
      setFounder(data)
      setLoading(false)
    })
  }, [id])

  const handleSave = async (data: Partial<Founder>) => {
    if (!founder) return
    setSaving(true)
    setSaveMsg(null)
    try {
      await updateFounder(id, data)
      // Merge locally so UI reflects changes without a round-trip
      setFounder((prev) => (prev ? { ...prev, ...data } : prev))
      setSaveMsg('Saved!')
      setTimeout(() => setSaveMsg(null), 3000)
    } catch (err) {
      console.error(err)
      setSaveMsg('Error saving — check console.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center gap-3 text-gray-500">
        <Loader2 size={20} className="animate-spin" />
        Loading founder…
      </div>
    )
  }

  if (!founder) {
    return (
      <div className="p-8">
        <p className="text-gray-500">Founder not found.</p>
        <button
          onClick={() => router.push('/dashboard/founders')}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          ← Back to founders
        </button>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Back */}
      <button
        onClick={() => router.push('/dashboard/founders')}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        All Founders
      </button>

      {/* Founder header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {founder.firstName} {founder.lastName}
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {founder.email} · Cohort {founder.cohort}
          </p>
        </div>
        <span
          className={`text-xs font-semibold px-3 py-1.5 rounded-full capitalize ${
            {
              pipeline: 'bg-blue-100 text-blue-700',
              onboarding: 'bg-yellow-100 text-yellow-700',
              programme: 'bg-green-100 text-green-700',
              alumni: 'bg-purple-100 text-purple-700',
              rejected: 'bg-red-100 text-red-700',
            }[founder.stage]
          }`}
        >
          {founder.stage}
        </span>
      </div>

      {/* Save message */}
      {saveMsg && (
        <div
          className={`mb-4 text-sm px-4 py-2 rounded-lg inline-block ${
            saveMsg.startsWith('Error')
              ? 'bg-red-50 text-red-700'
              : 'bg-green-50 text-green-700'
          }`}
        >
          {saveMsg}
        </div>
      )}

      {/* Tabs */}
      <Tabs.Root defaultValue="overview">
        <Tabs.List className="flex gap-1 border-b border-gray-200 mb-6">
          {TAB_ITEMS.map(({ value, label }) => (
            <Tabs.Trigger
              key={value}
              value={value}
              className="px-4 py-2.5 text-sm font-medium text-gray-500 border-b-2 border-transparent hover:text-gray-800 data-[state=active]:text-gray-900 data-[state=active]:border-yellow-400 transition-colors -mb-px"
            >
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="overview">
          <OverviewTab founder={founder} onSave={handleSave} saving={saving} />
        </Tabs.Content>
        <Tabs.Content value="pipeline">
          <PipelineTab founder={founder} onSave={handleSave} saving={saving} />
        </Tabs.Content>
        <Tabs.Content value="onboarding">
          <OnboardingTab founder={founder} onSave={handleSave} saving={saving} />
        </Tabs.Content>
        <Tabs.Content value="programme">
          <ProgrammeTab founder={founder} onSave={handleSave} saving={saving} />
        </Tabs.Content>
        <Tabs.Content value="alumni">
          <AlumniTab founder={founder} onSave={handleSave} saving={saving} />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
