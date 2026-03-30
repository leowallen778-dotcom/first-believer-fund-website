'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AuthGuard } from '@/lib/firebase/auth-guard'
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BookOpen,
  GraduationCap,
  Star,
} from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Founders', href: '/dashboard/founders', icon: Users },
  { label: 'Pipeline', href: '/dashboard/pipeline', icon: ClipboardList },
  { label: 'Onboarding', href: '/dashboard/onboarding', icon: BookOpen },
  { label: 'Programme', href: '/dashboard/programme', icon: GraduationCap },
  { label: 'Alumni', href: '/dashboard/alumni', icon: Star },
]

function Sidebar() {
  const pathname = usePathname()

  return (
    <aside
      className="fixed inset-y-0 left-0 z-50 flex flex-col w-64 shrink-0"
      style={{ backgroundColor: '#0F1B2D' }}
    >
      {/* Logo / Title */}
      <div className="px-6 py-8 border-b border-white/10">
        <div
          className="text-xs font-bold uppercase tracking-widest mb-1"
          style={{ color: '#C9A84C' }}
        >
          First Believer Fund
        </div>
        <div className="text-white text-lg font-semibold leading-tight">
          Dashboard
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive =
            href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
              style={
                isActive
                  ? { backgroundColor: '#C9A84C20', color: '#C9A84C' }
                  : undefined
              }
            >
              <Icon
                size={18}
                className={isActive ? '' : 'opacity-60'}
                style={isActive ? { color: '#C9A84C' } : undefined}
              />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/10">
        <p className="text-white/30 text-xs">© 2026 First Believer Fund</p>
      </div>
    </aside>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 ml-64 overflow-auto">
          <div className="min-h-screen">{children}</div>
        </main>
      </div>
    </AuthGuard>
  )
}
