import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Award,
  Briefcase,
  FolderKanban,
  Inbox,
  Layers,
  Plus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AdminPageHeader, StatusBadge } from '../../components/admin/AdminUI'
import { GlassCard } from '../../components/common/GlassCard'
import { Skeleton } from '../../components/common/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { ADMIN_KEYS, fetchDashboardOverview } from '../../services/adminService'
import { formatMonthYear } from '../../utils/formatters'

export function Dashboard() {
  const { admin } = useAuth()
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ADMIN_KEYS.dashboard,
    queryFn: fetchDashboardOverview,
  })

  const counts = data?.counts
  const projectBreakdown = [
    { name: 'Published', value: counts?.published_projects ?? 0, color: '#E8602E' },
    { name: 'Drafts', value: counts?.draft_projects ?? 0, color: '#5A5552' },
  ].filter((item) => item.value > 0)

  const kpis = [
    { label: 'Projects', value: counts?.projects ?? 0, icon: FolderKanban, to: '/admin/projects' },
    { label: 'Skills', value: counts?.skills ?? 0, icon: Layers, to: '/admin/skills' },
    { label: 'Experience', value: counts?.experience ?? 0, icon: Briefcase, to: '/admin/experience' },
    { label: 'Certificates', value: counts?.certifications ?? 0, icon: Award, to: '/admin/certifications' },
    {
      label: 'Messages',
      value: counts?.messages ?? 0,
      badge: counts?.unread_messages ? `${counts.unread_messages} new` : undefined,
      icon: Inbox,
      to: '/admin/messages',
    },
  ]

  return (
    <div>
      <AdminPageHeader
        eyebrow="Overview"
        title={`Welcome back, ${admin?.name || 'Admin'}`}
        description="Live summary of your MongoDB portfolio collections, drafts, and visitor inquiries."
        actions={
          <Link
            to="/admin/projects"
            className="btn-accent-glow inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" />
            Manage Projects
          </Link>
        }
      />

      {isError && (
        <GlassCard padding="sm" className="mb-6 border-rose-500/35 bg-rose-500/10 text-sm text-rose-400">
          {error instanceof Error ? error.message : 'Could not load dashboard metrics.'}
        </GlassCard>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.label} to={item.to}>
              <GlassCard interactive padding="sm" className="h-full rounded-2xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                    <Icon className="h-4 w-4" />
                  </span>
                  {item.badge && <StatusBadge label={item.badge} tone="orange" />}
                </div>
                {isLoading ? (
                  <Skeleton className="mt-4 h-8 w-14" />
                ) : (
                  <p className="mt-4 font-[var(--font-display)] text-3xl font-semibold text-[var(--text-primary)]">
                    {String(item.value).padStart(2, '0')}
                  </p>
                )}
                <p className="mt-1 text-xs text-[var(--text-muted)]">{item.label}</p>
              </GlassCard>
            </Link>
          )
        })}
      </div>

      {/* Recharts Analytics */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <GlassCard padding="md" className="rounded-2xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Skills by Category
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Distribution across your technical domains
              </p>
            </div>
            <Link to="/admin/skills" className="text-xs font-medium text-[#E8602E] hover:underline">
              Edit Skills
            </Link>
          </div>
          {isLoading ? (
            <Skeleton className="h-60 w-full rounded-xl" />
          ) : (data?.skills_by_category.length ?? 0) === 0 ? (
            <div className="flex h-60 items-center justify-center text-sm text-[var(--text-muted)]">
              Add skills to see category distribution.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data?.skills_by_category ?? []}
                  margin={{ top: 8, right: 12, left: -18, bottom: 20 }}
                >
                  <XAxis
                    dataKey="category"
                    tick={{ fill: '#94908d', fontSize: 11 }}
                    axisLine={{ stroke: '#302c2a' }}
                    tickLine={false}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#94908d', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(232,96,46,0.08)' }}
                    contentStyle={{
                      background: '#0c0c0d',
                      border: '1px solid #302c2a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#E8602E" radius={[8, 8, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>

        <GlassCard padding="md" className="rounded-2xl">
          <h2 className="text-base font-medium text-[var(--text-primary)]">Project Status</h2>
          <p className="text-xs text-[var(--text-muted)]">Published vs unpublished drafts</p>

          {isLoading ? (
            <Skeleton className="mt-4 h-52 w-full rounded-xl" />
          ) : projectBreakdown.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-sm text-[var(--text-muted)]">
              No projects yet.
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={projectBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={4}
                    >
                      {projectBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#0c0c0d',
                        border: '1px solid #302c2a',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-5 text-xs text-[var(--text-secondary)]">
                {projectBreakdown.map((entry) => (
                  <span key={entry.name} className="inline-flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    {entry.name}: {entry.value}
                  </span>
                ))}
              </div>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Recent Projects & Messages */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <GlassCard padding="md" className="rounded-2xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium text-[var(--text-primary)]">Recent Projects</h2>
            <Link
              to="/admin/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#E8602E] hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : (data?.recent_projects.length ?? 0) === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">No projects yet.</p>
          ) : (
            <ul className="divide-y divide-[var(--border-glass)]">
              {data?.recent_projects.map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {project.title}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {project.technologies.slice(0, 3).join(' · ') || 'No tags'}
                    </p>
                  </div>
                  <StatusBadge
                    label={project.is_published ? 'Published' : 'Draft'}
                    tone={project.is_published ? 'green' : 'amber'}
                  />
                </li>
              ))}
            </ul>
          )}
        </GlassCard>

        <GlassCard padding="md" className="rounded-2xl">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium text-[var(--text-primary)]">Recent Messages</h2>
            <Link
              to="/admin/messages"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#E8602E] hover:underline"
            >
              Open inbox <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : (data?.recent_messages.length ?? 0) === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">
              No messages received yet.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-glass)]">
              {data?.recent_messages.map((msg) => (
                <li key={msg.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {msg.subject}
                    </p>
                    <p className="truncate text-xs text-[var(--text-muted)]">
                      {msg.sender_name} · {formatMonthYear(msg.created_at)}
                    </p>
                  </div>
                  <StatusBadge
                    label={msg.is_read ? 'Read' : 'Unread'}
                    tone={msg.is_read ? 'neutral' : 'orange'}
                  />
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
