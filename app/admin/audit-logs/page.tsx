import { requireAdmin, auth } from '@/lib/auth'
import AuditLogsClient from './AuditLogsClient'

export default async function AuditLogsPage() {
  await requireAdmin()
  const session = await auth()

  return <AuditLogsClient username={session?.user?.name || 'Admin'} />
}
