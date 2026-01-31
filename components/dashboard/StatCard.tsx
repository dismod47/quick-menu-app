import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: number | string
  icon?: LucideIcon
  iconColor?: string // e.g., "bg-blue-100 text-blue-600"
}

export default function StatCard({ label, value, icon: Icon, iconColor = "bg-gray-100 text-gray-600" }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-200 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-2">{label}</p>
          <p className="text-2xl md:text-3xl font-semibold text-gray-900">{value}</p>
        </div>
        {Icon && (
          <div className={`w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center ${iconColor}`}>
            <Icon className="w-5 h-5 md:w-6 md:h-6" />
          </div>
        )}
      </div>
    </div>
  )
}
