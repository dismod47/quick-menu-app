import { notFound } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'

interface PageProps {
  params: Promise<{ slug: string; orderNumber: string }>
}

interface OrderItem {
  menuItemId: number
  menuItemName: string
  basePrice: number
  quantity: number
  customizations: {
    groupId: string
    groupName: string
    optionId: string
    optionLabel: string
    priceDelta: number
  }[]
  lineTotal: number
}

interface OrderData {
  orderNumber: string
  customerName: string
  customerPhone: string | null
  customerEmail: string | null
  items: OrderItem[]
  subtotal: number
  tax: number
  total: number
  specialInstructions: string | null
  pickupTime: string
  status: string
  createdAt: string
  restaurant: {
    id: number
    name: string
    slug: string
    address: string | null
    phone: string | null
  }
}

async function getOrder(orderNumber: string): Promise<OrderData | null> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const response = await fetch(`${baseUrl}/api/orders/${orderNumber}`, {
      cache: 'no-store'
    })

    if (!response.ok) {
      return null
    }

    return await response.json()
  } catch (error) {
    console.error('Failed to fetch order:', error)
    return null
  }
}

function formatPickupTime(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  })
}

export default async function OrderConfirmationPage({ params }: PageProps) {
  const { slug, orderNumber } = await params

  const order = await getOrder(orderNumber)

  if (!order) {
    notFound()
  }

  // Verify order belongs to this restaurant
  if (order.restaurant.slug !== slug) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Success Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Success Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-8 py-10 text-center text-white">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
            <p className="text-green-100">Thank you for your order, {order.customerName}</p>
          </div>

          {/* Order Details */}
          <div className="p-8">
            {/* Order Number */}
            <div className="text-center mb-8 pb-8 border-b">
              <p className="text-sm text-gray-500 mb-1">Order Number</p>
              <p className="text-4xl font-bold text-gray-900 tracking-wider">{order.orderNumber}</p>
            </div>

            {/* Pickup Info */}
            <div className="bg-orange-50 rounded-xl p-6 mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pickup Time</p>
                  <p className="text-xl font-bold text-gray-900">{formatPickupTime(order.pickupTime)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Pickup Location</p>
                  <p className="font-bold text-gray-900">{order.restaurant.name}</p>
                  {order.restaurant.address && (
                    <>
                      <p className="text-gray-600">{order.restaurant.address}</p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.restaurant.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-orange-600 hover:text-orange-700 mt-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Get Directions
                      </a>
                    </>
                  )}
                  {order.restaurant.phone && (
                    <p className="text-gray-600 mt-1">{order.restaurant.phone}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Order Summary (Collapsible) */}
            <details className="group mb-8">
              <summary className="flex items-center justify-between cursor-pointer p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="font-semibold text-gray-900">Order Summary</span>
                <svg className="w-5 h-5 text-gray-500 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="mt-4 space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between">
                    <div className="flex-1">
                      <div className="flex items-start gap-2">
                        <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                          {item.quantity}x
                        </span>
                        <div>
                          <p className="font-medium text-gray-900">{item.menuItemName}</p>
                          {item.customizations && item.customizations.length > 0 && (
                            <div className="mt-1 space-y-0.5">
                              {item.customizations.map((c, i) => (
                                <p key={i} className="text-xs text-gray-500">
                                  {c.groupName}: {c.optionLabel}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="font-medium text-gray-900 ml-4">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </div>
                ))}

                {order.specialInstructions && (
                  <div className="pt-3 border-t">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Special Instructions:</span> {order.specialInstructions}
                    </p>
                  </div>
                )}

                <div className="pt-3 border-t">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="text-xl font-bold text-orange-600">{formatPrice(order.total)}</span>
                  </div>
                </div>
              </div>
            </details>

            {/* Action Button */}
            <Link
              href={`/${slug}`}
              className="block w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold text-lg text-center rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              Back to Menu
            </Link>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-center text-sm text-gray-500 mt-6">
          A confirmation has been sent to your {order.customerEmail ? 'email' : 'phone'}
        </p>
      </div>
    </div>
  )
}
