'use client'

import { useState } from 'react'
import PickupTimeSelect from './PickupTimeSelect'

export interface CustomerInfo {
  customerName: string
  customerPhone: string
  customerEmail: string
  smsOptIn: boolean
  pickupTime: string
  specialInstructions: string
}

interface CheckoutFormProps {
  initialValues?: Partial<CustomerInfo>
  onChange: (values: CustomerInfo) => void
  errors: Partial<Record<keyof CustomerInfo, string>>
  leadTimeMinutes?: number
}

export default function CheckoutForm({ initialValues, onChange, errors, leadTimeMinutes }: CheckoutFormProps) {
  const [values, setValues] = useState<CustomerInfo>({
    customerName: initialValues?.customerName || '',
    customerPhone: initialValues?.customerPhone || '',
    customerEmail: initialValues?.customerEmail || '',
    smsOptIn: initialValues?.smsOptIn || false,
    pickupTime: initialValues?.pickupTime || '',
    specialInstructions: initialValues?.specialInstructions || ''
  })

  const handleChange = (field: keyof CustomerInfo, value: string | boolean) => {
    const newValues = { ...values, [field]: value }
    setValues(newValues)
    onChange(newValues)
  }

  return (
    <div className="space-y-6">
      {/* Customer Name */}
      <div>
        <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-2">
          Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="customerName"
          value={values.customerName}
          onChange={(e) => handleChange('customerName', e.target.value)}
          placeholder="Your name"
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
            errors.customerName ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.customerName && <p className="mt-1 text-sm text-red-500">{errors.customerName}</p>}
      </div>

      {/* Contact Info Section */}
      <div className="bg-gray-50 rounded-lg p-4">
        <p className="text-sm text-gray-600 mb-4">
          Please provide at least one contact method <span className="text-red-500">*</span>
        </p>

        <div className="space-y-4">
          {/* Phone */}
          <div>
            <label htmlFor="customerPhone" className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              id="customerPhone"
              value={values.customerPhone}
              onChange={(e) => handleChange('customerPhone', e.target.value)}
              placeholder="(555) 123-4567"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
                errors.customerPhone ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.customerPhone && <p className="mt-1 text-sm text-red-500">{errors.customerPhone}</p>}

            {/* SMS Opt-in - only show when phone is entered */}
            {values.customerPhone.trim().length > 0 && (
              <label className="flex items-center gap-3 mt-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={values.smsOptIn}
                  onChange={(e) => handleChange('smsOptIn', e.target.checked)}
                  className="w-5 h-5 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                />
                <span className="text-sm text-gray-700">Send me text updates about my order</span>
              </label>
            )}
          </div>

          <div className="text-center text-sm text-gray-500">- or -</div>

          {/* Email */}
          <div>
            <label htmlFor="customerEmail" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              id="customerEmail"
              value={values.customerEmail}
              onChange={(e) => handleChange('customerEmail', e.target.value)}
              placeholder="you@example.com"
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 ${
                errors.customerEmail ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.customerEmail && <p className="mt-1 text-sm text-red-500">{errors.customerEmail}</p>}
          </div>
        </div>
      </div>

      {/* Pickup Time */}
      <PickupTimeSelect
        value={values.pickupTime}
        onChange={(value) => handleChange('pickupTime', value)}
        error={errors.pickupTime}
        leadTimeMinutes={leadTimeMinutes}
      />

      {/* Special Instructions */}
      <div>
        <label htmlFor="specialInstructions" className="block text-sm font-medium text-gray-700 mb-2">
          Special Instructions
        </label>
        <textarea
          id="specialInstructions"
          value={values.specialInstructions}
          onChange={(e) => handleChange('specialInstructions', e.target.value)}
          placeholder="Any special requests or dietary notes..."
          rows={3}
          maxLength={500}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
        />
        <p className="mt-1 text-xs text-gray-500 text-right">
          {values.specialInstructions.length}/500
        </p>
      </div>
    </div>
  )
}
