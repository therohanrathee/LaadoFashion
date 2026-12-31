'use client'
import { useEnquiry, type InterestedItem } from '@/context/EnquiryContext'
import { CalendarDays } from 'lucide-react'
export default function EnquireButton({
  item,
  className = 'btn',
  children,
}: {
  item?: InterestedItem
  className?: string
  children?: React.ReactNode
}) {
  const { openEnquiry } = useEnquiry()
  return (
    <button
      type="button"
      onClick={() => openEnquiry(item)}
      aria-haspopup="dialog"
      aria-label={item ? 'Enquire about ' + item.name : undefined}
      className={className}
    >
      {children ?? (
        <>
          <CalendarDays size={18} />
          Book a home visit
        </>
      )}
    </button>
  )
}
