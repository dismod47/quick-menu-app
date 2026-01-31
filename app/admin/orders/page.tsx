import { requireAdmin, auth } from '@/lib/auth'
import OrdersClient from './OrdersClient'

export default async function OrdersPage() {
  await requireAdmin()
  const session = await auth()

  return <OrdersClient username={session?.user?.name || 'Admin'} />
}
