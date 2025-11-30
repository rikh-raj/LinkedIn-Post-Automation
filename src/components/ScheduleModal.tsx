'use client'

import { useState } from 'react'

interface ScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (dateTime: Date) => void
  defaultDate?: Date
}

export default function ScheduleModal({ isOpen, onClose, onConfirm, defaultDate }: ScheduleModalProps) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return defaultDate || tomorrow
  })
  const [selectedTime, setSelectedTime] = useState('09:00')

  if (!isOpen) return null

  const handleConfirm = () => {
    const [hours, minutes] = selectedTime.split(':').map(Number)
    const scheduledDateTime = new Date(selectedDate)
    scheduledDateTime.setHours(hours, minutes, 0, 0)
    
    // Validate that the date is in the future
    if (scheduledDateTime <= new Date()) {
      alert('Please select a date and time in the future')
      return
    }
    
    onConfirm(scheduledDateTime)
  }

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0]
  
  // Get minimum time (if today is selected, must be in the future)
  const now = new Date()
  const isToday = selectedDate.toISOString().split('T')[0] === today
  const minTime = isToday 
    ? `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes() + 1).padStart(2, '0')}`
    : '00:00'

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4 shadow-xl">
        <h3 className="text-xl font-bold mb-4">Schedule Post</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate.toISOString().split('T')[0]}
              min={today}
              onChange={(e) => setSelectedDate(new Date(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Time
            </label>
            <input
              type="time"
              value={selectedTime}
              min={isToday ? minTime : undefined}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="text-sm font-semibold text-blue-800 mb-1">Scheduled for:</div>
            <div className="text-blue-700">
              {(() => {
                const [hours, minutes] = selectedTime.split(':').map(Number)
                const scheduledDateTime = new Date(selectedDate)
                scheduledDateTime.setHours(hours, minutes, 0, 0)
                return scheduledDateTime.toLocaleString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })
              })()}
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            onClick={handleConfirm}
            className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Schedule Post
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 px-4 rounded-lg font-medium bg-gray-200 text-gray-800 hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

