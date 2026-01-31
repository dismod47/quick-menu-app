'use client'

import { useState, useEffect, useCallback } from 'react'
import { signOut } from 'next-auth/react'
import { DashboardSidebar } from '@/components/dashboard'
import { LayoutDashboard, Store, ClipboardList, BarChart3, FileText, Settings, Loader2, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react'

interface AuditLog {
  id: number
  action: string
  entity_type: string | null
  entity_id: number | null
  details: Record<string, unknown> | null
  ip_address: string | null
  created_at: string
  user: { id: number; username: string } | null
}

interface AuditLogsData {
  logs: AuditLog[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  filters: {
    actions: string[]
    entityTypes: string[]
  }
}

interface AuditLogsClientProps {
  username: string
}

export default function AuditLogsClient({ username }: AuditLogsClientProps) {
  const [data, setData] = useState<AuditLogsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [actionFilter, setActionFilter] = useState('')
  const [entityTypeFilter, setEntityTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [expandedLogs, setExpandedLogs] = useState<Set<number>>(new Set())

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/restaurants', label: 'Restaurants', icon: Store },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { href: '/admin/revenue', label: 'Revenue', icon: BarChart3 },
    { href: '/admin/audit-logs', label: 'Audit Logs', icon: FileText },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ]

  const handleLogout = () => {
    signOut({ callbackUrl: '/admin/login' })
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      if (actionFilter) params.set('action', actionFilter)
      if (entityTypeFilter) params.set('entityType', entityTypeFilter)
      params.set('page', page.toString())

      const response = await fetch(`/api/admin/audit-logs?${params}`)
      if (!response.ok) throw new Error('Failed to fetch audit logs')

      const result = await response.json()
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }, [actionFilter, entityTypeFilter, page])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const toggleExpanded = (id: number) => {
    const newExpanded = new Set(expandedLogs)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedLogs(newExpanded)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const formatAction = (action: string) => {
    return action.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardSidebar
        title="Admin"
        brandIcon={Store}
        navItems={navItems}
        username={username}
        onLogout={handleLogout}
        variant="light"
      />

      <main className="md:ml-64 min-h-screen p-4 md:p-8 pt-16 md:pt-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">Audit Logs</h1>
          <p className="text-gray-600">Track all admin actions on the platform.</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-wrap gap-4">
            {/* Action Filter */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Action</label>
              <select
                value={actionFilter}
                onChange={(e) => { setActionFilter(e.target.value); setPage(1) }}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 min-w-[180px]"
              >
                <option value="">All Actions</option>
                {data?.filters.actions.map((action) => (
                  <option key={action} value={action}>{formatAction(action)}</option>
                ))}
              </select>
            </div>

            {/* Entity Type Filter */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-2">Entity Type</label>
              <select
                value={entityTypeFilter}
                onChange={(e) => { setEntityTypeFilter(e.target.value); setPage(1) }}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-gray-400 min-w-[160px]"
              >
                <option value="">All Types</option>
                {data?.filters.entityTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-800 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Data */}
        {!loading && !error && data && (
          <>
            {/* Logs Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Timestamp</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Action</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">Entity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">IP Address</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {data.logs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                          No audit logs found
                        </td>
                      </tr>
                    ) : (
                      data.logs.map((log) => (
                        <>
                          <tr key={log.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <span className="text-sm text-gray-600">{formatDate(log.created_at)}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm text-gray-900">{log.user?.username || 'System'}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm font-medium text-gray-900">{formatAction(log.action)}</span>
                            </td>
                            <td className="px-6 py-4">
                              {log.entity_type && (
                                <span className="text-sm text-gray-600">
                                  {log.entity_type}
                                  {log.entity_id !== null && ` #${log.entity_id}`}
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-sm text-gray-500 font-mono">{log.ip_address || '-'}</span>
                            </td>
                            <td className="px-6 py-4 text-center">
                              {log.details && Object.keys(log.details).length > 0 ? (
                                <button
                                  onClick={() => toggleExpanded(log.id)}
                                  className="text-gray-500 hover:text-gray-700"
                                >
                                  {expandedLogs.has(log.id) ? (
                                    <ChevronUp className="w-5 h-5" />
                                  ) : (
                                    <ChevronDown className="w-5 h-5" />
                                  )}
                                </button>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                          </tr>
                          {expandedLogs.has(log.id) && log.details && (
                            <tr key={`${log.id}-details`}>
                              <td colSpan={6} className="px-6 py-4 bg-gray-50">
                                <pre className="text-xs text-gray-700 font-mono overflow-x-auto whitespace-pre-wrap">
                                  {JSON.stringify(log.details, null, 2)}
                                </pre>
                              </td>
                            </tr>
                          )}
                        </>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Showing {((page - 1) * data.pagination.limit) + 1} - {Math.min(page * data.pagination.limit, data.pagination.total)} of {data.pagination.total}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="flex items-center gap-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(data.pagination.totalPages, p + 1))}
                    disabled={page === data.pagination.totalPages}
                    className="flex items-center gap-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
