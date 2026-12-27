import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Briefcase,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  Inbox,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Settings,
  User,
  UserCheck,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { ADMIN_KEYS, fetchDashboardOverview } from '../../services/adminService'
import { cn, getInitials } from '../../utils/formatters'
import { AnimatedBackground } from '../common/AnimatedBackground'
import { ThemeToggle } from '../layout/ThemeToggle'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile', icon: UserCheck },
  { to: '/admin/about', label: 'About', icon: User },
  { to: '/admin/skills', label: 'Skills', icon: Layers },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/resume', label: 'Resume', icon: FileText },
  { to: '/admin/messages', label: 'Messages', icon: Inbox, badge: true },
  { to: '/admin/social-links', label: 'Social Links', icon: Link2 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminLayout({ children }: { children: ReactNode }) {
  const { admin, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const { data: overview } = useQuery({
    queryKey: ADMIN_KEYS.dashboard,
    queryFn: fetchDashboardOverview,
    staleTime: 1000 * 60,
  })
  const unreadCount = overview?.counts.unread_messages ?? 0

  const handleLogout = async () => {
    await logout()
    showToast({ variant: 'info', title: 'Signed out', description: 'Your admin session ended.' })
    navigate('/admin/login', { replace: true })
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-[var(--border-glass)] px-5 py-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8602E] font-[var(--font-display)] text-xs font-bold text-white">
          {getInitials(admin?.name) || 'A'}
        </span>
        <div className="min-w-0">
          <p className="truncate font-[var(--font-display)] text-sm font-semibold text-[var(--text-primary)]">
            Portfolio CMS
          </p>
          <p className="truncate text-[11px] text-[var(--text-muted)]">Admin Console</p>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] transition-colors',
                  isActive
                    ? 'bg-[var(--accent-soft)] font-semibold text-[#E8602E]'
                    : 'font-normal text-[var(--text-secondary)] hover:bg-[var(--border-glass)]/50 hover:text-[var(--text-primary)]'
                )
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.badge && unreadCount > 0 && (
                <span className="rounded-full bg-[#E8602E] px-2 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-[var(--border-glass)] p-3">
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-rose-400 transition-colors hover:bg-rose-500/12"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="relative flex min-h-screen">
      <AnimatedBackground />

      {/* Desktop Sidebar */}
      <aside className="glass-surface sticky top-0 hidden h-screen w-64 shrink-0 rounded-none border-t-0 border-b-0 border-l-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-mobile-menu relative h-full w-64 rounded-none border-t-0 border-b-0 border-l-0"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close sidebar"
                className="absolute top-4 right-3 rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass-header sticky top-0 z-40 flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-glass-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="hidden text-xs font-light text-[var(--text-muted)] sm:inline">
              Signed in as{' '}
              <strong className="font-medium text-[var(--text-primary)]">{admin?.email}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <NavLink
              to="/preview"
              className="hidden items-center gap-1.5 rounded-xl border border-[#E8602E]/45 bg-[#E8602E]/10 px-3 py-2 text-xs font-medium text-[#E8602E] transition-colors hover:bg-[#E8602E] hover:text-white sm:inline-flex"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview Drafts
            </NavLink>
            <NavLink
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-glass-strong)] bg-[var(--bg-subtle)]/70 px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[#E8602E]/50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Live Site
            </NavLink>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
