'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createFounder } from '@/lib/firebase/founders'
import { ArrowLeft, Loader2, UserPlus } from 'lucide-react'

const inputCls =
  'border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400/50 bg-white w-full'

export default function NewFounderPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    cohort: '',
    applicationReceived: '',
    applicationSource: '' as '' | 'social' | 'partner_referral' | 'other',
    businessIdeaSummary: '',
  })

  const set = (key: string, val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.firstName || !form.lastName || !form.email) {
      setError('First name, last name, and email are required.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const id = await createFounder({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        cohort: form.cohort,
        applicationReceived: form.applicationReceived || null,
        applicationSource:
          (form.applicationSource as 'social' | 'partner_referral' | 'other') ||
          null,
        businessIdeaSummary: form.businessIdeaSummary,
      })
      router.push(`/dashboard/founders/${id}`)
    } catch (err) {
      console.error(err)
      setError(
        'Failed to create founder. Make sure Firebase is configured and you have admin access.'
      )
      setSaving(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl">
      {/* Back */}
      <button
        onClick={() => router.push('/dashboard/founders')}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        All Founders
      </button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add New Founder</h1>
        <p className="text-gray-500 text-sm mt-1">
          Create a founder record and assign them to the pipeline stage.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              First Name <span className="text-red-500">*</span>
            </label>
            <input
              className={inputCls}
              value={form.firstName}
              onChange={(e) => set('firstName', e.target.value)}
              placeholder="Jane"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Last Name <span className="text-red-500">*</span>
            </label>
            <input
              className={inputCls}
              value={form.lastName}
              onChange={(e) => set('lastName', e.target.value)}
              placeholder="Smith"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            className={inputCls}
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="jane@example.com"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Phone
          </label>
          <input
            type="tel"
            className={inputCls}
            value={form.phone}
            onChange={(e) => set('phone', e.target.value)}
            placeholder="+44 7700 000000"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Cohort
          </label>
          <input
            className={inputCls}
            value={form.cohort}
            onChange={(e) => set('cohort', e.target.value)}
            placeholder="e.g. Summer 2026"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Application Received
          </label>
          <input
            type="date"
            className={inputCls}
            value={form.applicationReceived}
            onChange={(e) => set('applicationReceived', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Application Source
          </label>
          <select
            className={inputCls}
            value={form.applicationSource}
            onChange={(e) => set('applicationSource', e.target.value)}
          >
            <option value="">— not set —</option>
            <option value="social">Social Media</option>
            <option value="partner_referral">Partner Referral</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Business Idea Summary
          </label>
          <textarea
            className={`${inputCls} min-h-[80px] resize-y`}
            value={form.businessIdeaSummary}
            onChange={(e) => set('businessIdeaSummary', e.target.value)}
            placeholder="Brief description of the founder's business idea…"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-60"
            style={{ backgroundColor: '#C9A84C' }}
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <UserPlus size={16} />
            )}
            {saving ? 'Creating…' : 'Create Founder'}
          </button>
          <button
            type="button"
            onClick={() => router.push('/dashboard/founders')}
            className="px-6 py-2.5 rounded-lg text-sm font-medium text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
