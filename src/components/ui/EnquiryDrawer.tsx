'use client'
import { useRef, useEffect } from 'react'
import { X } from 'lucide-react'
import { useEnquiry } from '@/context/EnquiryContext'
import RequestForm from './RequestForm'
function Visit() {
  const { interestedItem, setIsDrawerOpen } = useEnquiry()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.documentElement.style.overflow = previous
    }
  }, [])
  return (
    <dialog
      className="visit"
      ref={ref}
      aria-labelledby="visit-title"
      onCancel={() => setIsDrawerOpen(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsDrawerOpen(false)
      }}
    >
      <div>
        <button type="button" aria-label="Close" onClick={() => setIsDrawerOpen(false)}>
          <X />
        </button>
        <h2 id="visit-title">Book a home visit</h2>
        <p>We’ll call to confirm a time in Gurugram.</p>
        <RequestForm item={interestedItem} />
      </div>
    </dialog>
  )
}
export default function EnquiryDrawer() {
  return useEnquiry().isDrawerOpen ? <Visit /> : null
}
