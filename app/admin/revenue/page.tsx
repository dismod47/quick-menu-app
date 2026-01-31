import { requireAdmin, auth } from '@/lib/auth'
import RevenueClient from './RevenueClient'

export default async function RevenuePage() {
  await requireAdmin()
  const session = await auth()

  return <RevenueClient username={session?.user?.name || 'Admin'} />
}
