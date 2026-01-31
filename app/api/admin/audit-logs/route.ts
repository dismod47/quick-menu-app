import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET(request: Request) {
  const session = await auth()
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  const entityType = searchParams.get('entityType')
  const page = parseInt(searchParams.get('page') || '1', 10)
  const limit = parseInt(searchParams.get('limit') || '50', 10)

  try {
    // Build where clause
    const where: {
      action?: string
      entity_type?: string
    } = {}

    if (action) {
      where.action = action
    }

    if (entityType) {
      where.entity_type = entityType
    }

    // Get total count
    const total = await prisma.auditLog.count({ where })

    // Get logs with pagination
    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        }
      },
      orderBy: { created_at: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    })

    // Get unique actions for filter dropdown
    const actions = await prisma.auditLog.groupBy({
      by: ['action'],
      orderBy: { action: 'asc' }
    })

    // Get unique entity types for filter dropdown
    const entityTypes = await prisma.auditLog.groupBy({
      by: ['entity_type'],
      where: { entity_type: { not: null } },
      orderBy: { entity_type: 'asc' }
    })

    return NextResponse.json({
      logs: logs.map(log => ({
        id: log.id,
        action: log.action,
        entity_type: log.entity_type,
        entity_id: log.entity_id,
        details: log.details,
        ip_address: log.ip_address,
        created_at: log.created_at,
        user: log.user
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      filters: {
        actions: actions.map(a => a.action),
        entityTypes: entityTypes.map(e => e.entity_type).filter(Boolean) as string[]
      }
    })
  } catch (error) {
    console.error('Failed to fetch audit logs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch audit logs' },
      { status: 500 }
    )
  }
}
