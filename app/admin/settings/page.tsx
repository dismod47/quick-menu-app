import { requireAdmin, auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import SettingsClient from './SettingsClient'

export default async function SettingsPage() {
  await requireAdmin()
  const session = await auth()

  // Get current settings
  let settings = await prisma.platformSettings.findFirst({
    where: { id: 1 }
  })

  if (!settings) {
    settings = await prisma.platformSettings.create({
      data: {
        id: 1,
        commission_percent: 15.0,
        admin_emails: []
      }
    })
  }

  return (
    <SettingsClient
      initialCommission={settings.commission_percent}
      initialEmails={(settings.admin_emails as string[]) || []}
      username={session?.user?.name || 'Admin'}
    />
  )
}
