import { prisma } from './db'

export type AuditAction =
  // Auth
  | 'login'
  | 'logout'
  | 'login_failed'
  | 'password_reset_requested'
  | 'password_reset_completed'
  // Restaurant
  | 'restaurant_created'
  | 'restaurant_updated'
  | 'restaurant_suspended'
  | 'restaurant_activated'
  | 'restaurant_deleted'
  // Credentials
  | 'credentials_created'
  | 'credentials_regenerated'
  | 'credentials_deleted'
  // Menu
  | 'menu_item_created'
  | 'menu_item_updated'
  | 'menu_item_deleted'
  // Orders
  | 'order_status_updated'
  | 'order_cancelled'
  | 'order_refunded'
  // Settings
  | 'commission_updated'
  | 'admin_emails_updated'
  | 'settings_updated'

export type EntityType =
  | 'user'
  | 'restaurant'
  | 'menu_item'
  | 'order'
  | 'settings'

interface AuditLogParams {
  userId?: number | null
  action: AuditAction
  entityType?: EntityType
  entityId?: number
  details?: Record<string, unknown>
  ipAddress?: string | null
}

/**
 * Log an audit event to the database.
 *
 * Usage:
 * ```ts
 * await logAudit({
 *   userId: session.user.id,
 *   action: 'restaurant_suspended',
 *   entityType: 'restaurant',
 *   entityId: restaurantId,
 *   details: { reason: 'Non-payment' }
 * })
 * ```
 */
export async function logAudit({
  userId,
  action,
  entityType,
  entityId,
  details,
  ipAddress
}: AuditLogParams) {
  try {
    await prisma.auditLog.create({
      data: {
        user_id: userId ?? null,
        action,
        entity_type: entityType ?? null,
        entity_id: entityId ?? null,
        details: details as any ?? undefined,
        ip_address: ipAddress ?? null
      }
    })
  } catch (error) {
    // Don't let audit logging failures break the main flow
    console.error('Failed to create audit log:', error)
  }
}

/**
 * Extract IP address from request headers (Next.js compatible)
 */
export function getClientIP(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  const realIp = request.headers.get('x-real-ip')
  if (realIp) {
    return realIp
  }
  return null
}
