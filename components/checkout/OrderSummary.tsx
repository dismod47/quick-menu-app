'use client'

import { formatPrice } from '@/lib/utils'

interface SelectedCustomization {
  groupId: string
  groupName: string
  optionId: string
  optionLabel: string
  priceDelta: number
}

interface CartItem {
  menuItemId: number
  menuItemName: string
  basePrice: number
  quantity: number
  customizations: SelectedCustomization[]
  lineTotal: number
}

interface OrderSummaryProps {
  items: CartItem[]
  subtotal: number
  restaurantName: string
}

export default function OrderSummary({ items, subtotal, restaurantName }: OrderSummaryProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
      <p className="text-sm text-gray-600 mb-4">{restaurantName}</p>

      <div className="space-y-4">
        {items.map((item, index) => (
          <div key={`${item.menuItemId}-${index}`} className="flex justify-between">
            <div className="flex-1">
              <div className="flex items-start gap-2">
                <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                  {item.quantity}x
                </span>
                <div>
                  <p className="font-medium text-gray-900">{item.menuItemName}</p>
                  {item.customizations.length > 0 && (
                    <div className="mt-1 space-y-0.5">
                      {item.customizations.map((c, i) => (
                        <p key={i} className="text-xs text-gray-500">
                          {c.groupName}: {c.optionLabel}
                          {c.priceDelta !== 0 && (
                            <span className={c.priceDelta > 0 ? 'text-orange-600' : 'text-green-600'}>
                              {' '}({c.priceDelta > 0 ? '+' : ''}{formatPrice(c.priceDelta)})
                            </span>
                          )}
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
      </div>

      <div className="border-t mt-4 pt-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-semibold text-gray-900">Subtotal</span>
          <span className="text-xl font-bold text-orange-600">{formatPrice(subtotal)}</span>
        </div>
      </div>
    </div>
  )
}
