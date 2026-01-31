import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { logAudit, getClientIP } from '@/lib/audit'

// GET - Fetch platform settings
export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get or create settings (singleton pattern)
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

  return NextResponse.json({
    commission_percent: settings.commission_percent,
    admin_emails: settings.admin_emails || []
  })
}

// PUT - Update platform settings
export async function PUT(request: Request) {
  const session = await auth()
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { commission_percent, admin_emails } = body

    // Validate commission
    if (commission_percent !== undefined) {
      if (typeof commission_percent !== 'number' || commission_percent < 0 || commission_percent > 100) {
        return NextResponse.json(
          { error: 'Commission must be a number between 0 and 100' },
          { status: 400 }
        )
      }
    }

    // Validate emails
    if (admin_emails !== undefined) {
      if (!Array.isArray(admin_emails)) {
        return NextResponse.json(
          { error: 'admin_emails must be an array' },
          { status: 400 }
        )
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      for (const email of admin_emails) {
        if (typeof email !== 'string' || !emailRegex.test(email)) {
          return NextResponse.json(
            { error: `Invalid email format: ${email}` },
            { status: 400 }
          )
        }
      }
    }

    // Get current settings for audit log
    const currentSettings = await prisma.platformSettings.findFirst({
      where: { id: 1 }
    })

    // Update settings
    const updateData: { commission_percent?: number; admin_emails?: string[] } = {}
    if (commission_percent !== undefined) updateData.commission_percent = commission_percent
    if (admin_emails !== undefined) updateData.admin_emails = admin_emails

    const settings = await prisma.platformSettings.upsert({
      where: { id: 1 },
      update: updateData,
      create: {
        id: 1,
        commission_percent: commission_percent ?? 15.0,
        admin_emails: admin_emails ?? []
      }
    })

    // Log changes
    const userId = session.user.id ? parseInt(session.user.id, 10) : null
    const ipAddress = getClientIP(request)

    if (commission_percent !== undefined && currentSettings?.commission_percent !== commission_percent) {
      await logAudit({
        userId,
        action: 'commission_updated',
        entityType: 'settings',
        entityId: 1,
        details: {
          previous: currentSettings?.commission_percent,
          new: commission_percent
        },
        ipAddress
      })
    }

    if (admin_emails !== undefined) {
      const prevEmails = (currentSettings?.admin_emails as string[]) || []
      const emailsChanged = JSON.stringify(prevEmails.sort()) !== JSON.stringify(admin_emails.sort())
      if (emailsChanged) {
        await logAudit({
          userId,
          action: 'admin_emails_updated',
          entityType: 'settings',
          entityId: 1,
          details: {
            previous: prevEmails,
            new: admin_emails
          },
          ipAddress
        })
      }
    }

    return NextResponse.json({
      commission_percent: settings.commission_percent,
      admin_emails: settings.admin_emails || []
    })
  } catch (error) {
    console.error('Failed to update settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
