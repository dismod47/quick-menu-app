'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { useCart } from '@/components/cart'
import { OrderSummary, CheckoutForm, PaymentForm, type CustomerInfo } from '@/components/checkout'
import { formatPrice } from '@/lib/utils'
import { isRestaurantOpen } from '@/lib/hours'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface PageProps {
  params: Promise<{ slug: string }>
}

function CheckoutContent({ slug }: { slug: string }) {
  const router = useRouter()
  const stripe = useStripe()
  const elements = useElements()
  const { cart, clearCart } = useCart()

  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    smsOptIn: false,
    pickupTime: '',
    specialInstructions: ''
  })
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerInfo | 'payment' | 'general', string>>>({})
  const [isProcessing, setIsProcessing] = useState(false)
  const [isValidating, setIsValidating] = useState(true)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [orderComplete, setOrderComplete] = useState(false)

  // Check if restaurant is open
  const restaurantOpen = useMemo(() => {
    if (!cart?.restaurantHours) return true
    return isRestaurantOpen(cart.restaurantHours)
  }, [cart?.restaurantHours])

  // Validate cart on load
  useEffect(() => {
    async function validateCart() {
      // Skip redirect if order just completed (cart cleared but redirecting)
      if (orderComplete) return

      if (!cart || cart.items.length === 0) {
        router.replace(`/${slug}`)
        return
      }

      // Check restaurant is open
      if (!restaurantOpen) {
        setValidationErrors(['Restaurant is currently closed. Please try again during operating hours.'])
        setIsValidating(false)
        return
      }

      // Validate cart items still available
      try {
        const response = await fetch('/api/orders/validate-cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            restaurantId: cart.restaurantId,
            items: cart.items.map(item => ({
              menuItemId: item.menuItemId,
              menuItemName: item.menuItemName,
              quantity: item.quantity,
              customizations: item.customizations
            }))
          })
        })

        if (response.ok) {
          const result = await response.json()
          if (!result.valid) {
            setValidationErrors(result.errors)
          }
        }
      } catch (error) {
        console.error('Cart validation error:', error)
      }

      setIsValidating(false)
    }

    validateCart()
  }, [cart, slug, router, restaurantOpen, orderComplete])

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {}

    // Customer name: 2-100 chars
    if (!customerInfo.customerName.trim()) {
      newErrors.customerName = 'Name is required'
    } else if (customerInfo.customerName.trim().length < 2) {
      newErrors.customerName = 'Name must be at least 2 characters'
    } else if (customerInfo.customerName.trim().length > 100) {
      newErrors.customerName = 'Name must be less than 100 characters'
    }

    // At least phone OR email required
    const hasPhone = customerInfo.customerPhone.trim().length > 0
    const hasEmail = customerInfo.customerEmail.trim().length > 0

    if (!hasPhone && !hasEmail) {
      newErrors.customerPhone = 'Either phone or email is required'
      newErrors.customerEmail = 'Either phone or email is required'
    }

    // Validate phone format if provided
    if (hasPhone) {
      const phoneDigits = customerInfo.customerPhone.replace(/\D/g, '')
      if (phoneDigits.length < 10) {
        newErrors.customerPhone = 'Please enter a valid phone number'
      }
    }

    // Validate email format if provided
    if (hasEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(customerInfo.customerEmail)) {
        newErrors.customerEmail = 'Please enter a valid email address'
      }
    }

    // Pickup time required
    if (!customerInfo.pickupTime) {
      newErrors.pickupTime = 'Please select a pickup time'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!stripe || !elements || !cart) return

    // Validate form
    if (!validateForm()) return

    setIsProcessing(true)
    setErrors({})

    try {
      // 1. Create payment intent
      const paymentIntentRes = await fetch('/api/orders/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: cart.restaurantId,
          items: cart.items.map(item => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            customizations: item.customizations.map(c => ({
              groupId: c.groupId,
              optionId: c.optionId,
              priceDelta: c.priceDelta
            }))
          }))
        })
      })

      if (!paymentIntentRes.ok) {
        const errorData = await paymentIntentRes.json()
        setErrors({ general: errorData.error || 'Failed to process payment' })
        setIsProcessing(false)
        return
      }

      const { clientSecret, paymentIntentId, calculatedTotal } = await paymentIntentRes.json()

      // 2. Confirm card payment
      const cardElement = elements.getElement(CardElement)
      if (!cardElement) {
        setErrors({ payment: 'Card information is required' })
        setIsProcessing(false)
        return
      }

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: customerInfo.customerName,
            email: customerInfo.customerEmail || undefined,
            phone: customerInfo.customerPhone || undefined
          }
        }
      })

      if (stripeError) {
        setErrors({ payment: stripeError.message || 'Payment failed' })
        setIsProcessing(false)
        return
      }

      if (paymentIntent?.status !== 'succeeded') {
        setErrors({ payment: 'Payment was not completed' })
        setIsProcessing(false)
        return
      }

      // 3. Create order
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: cart.restaurantId,
          paymentIntentId: paymentIntentId,
          customerName: customerInfo.customerName.trim(),
          customerPhone: customerInfo.customerPhone.trim() || undefined,
          customerEmail: customerInfo.customerEmail.trim() || undefined,
          smsOptIn: customerInfo.smsOptIn,
          items: cart.items,
          subtotal: cart.subtotal,
          total: calculatedTotal,
          specialInstructions: customerInfo.specialInstructions.trim() || undefined,
          pickupTime: customerInfo.pickupTime
        })
      })

      if (!orderRes.ok) {
        const errorData = await orderRes.json()
        setErrors({ general: errorData.error || 'Failed to create order' })
        setIsProcessing(false)
        return
      }

      const { orderNumber } = await orderRes.json()

      // 4. Mark order complete, clear cart, and redirect to confirmation
      // Set orderComplete first to prevent the empty cart redirect from firing
      setOrderComplete(true)
      clearCart()
      router.push(`/${slug}/order/${orderNumber}`)

    } catch (error) {
      console.error('Checkout error:', error)
      setErrors({ general: 'An unexpected error occurred. Please try again.' })
      setIsProcessing(false)
    }
  }

  // Loading state
  if (isValidating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Validating your order...</p>
        </div>
      </div>
    )
  }

  // Empty cart - should redirect, but show fallback
  // Skip showing empty cart message if order just completed (navigating to confirmation)
  if ((!cart || cart.items.length === 0) && !orderComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Your cart is empty</p>
          <Link
            href={`/${slug}`}
            className="inline-block px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
          >
            Browse Menu
          </Link>
        </div>
      </div>
    )
  }

  // Order complete - show loading while navigating to confirmation
  if (orderComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Redirecting to your order confirmation...</p>
        </div>
      </div>
    )
  }

  // Additional null guard for TypeScript narrowing
  if (!cart) {
    return null
  }

  // Validation errors (out of stock items, closed restaurant)
  if (validationErrors.length > 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <div className="max-w-2xl mx-auto px-4 py-12">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Unable to Checkout</h2>
            <div className="space-y-2 mb-6">
              {validationErrors.map((error, index) => (
                <p key={index} className="text-red-600">{error}</p>
              ))}
            </div>
            <Link
              href={`/${slug}`}
              className="inline-block px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
            >
              Return to Menu
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              href={`/${slug}`}
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Order Summary */}
            <div className="order-1 lg:order-1">
              <OrderSummary
                items={cart.items}
                subtotal={cart.subtotal}
                restaurantName={cart.restaurantName}
              />
            </div>

            {/* Right Column - Customer Info & Payment */}
            <div className="order-2 lg:order-2 space-y-6">
              {/* General Error */}
              {errors.general && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600">{errors.general}</p>
                </div>
              )}

              {/* Customer Info */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Your Information</h3>
                <CheckoutForm
                  onChange={setCustomerInfo}
                  errors={errors}
                  leadTimeMinutes={cart.orderLeadTimeMinutes}
                />
              </div>

              {/* Payment */}
              <PaymentForm error={errors.payment} />

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isProcessing || !stripe}
                className={`w-full py-4 font-semibold text-lg rounded-xl shadow-lg transition-all ${
                  isProcessing || !stripe
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white hover:shadow-xl'
                }`}
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  `Place Order - ${formatPrice(cart.subtotal)}`
                )}
              </button>

              <p className="text-center text-xs text-gray-500">
                By placing your order, you agree to our terms of service
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function CheckoutPage({ params }: PageProps) {
  const [slug, setSlug] = useState<string | null>(null)

  useEffect(() => {
    params.then(p => setSlug(p.slug))
  }, [params])

  if (!slug) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <Elements stripe={stripePromise}>
      <CheckoutContent slug={slug} />
    </Elements>
  )
}
