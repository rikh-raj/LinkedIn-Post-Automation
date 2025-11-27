'use client'

import { useState } from 'react'

interface FetchNewsButtonProps {
  onFetchComplete: () => void
}

export default function FetchNewsButton({ onFetchComplete }: FetchNewsButtonProps) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleFetch = async () => {
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch('/api/news/fetch', {
        method: 'POST'
      })
      const data = await response.json()

      if (data.success) {
        setMessage(`✓ ${data.message}`)
        onFetchComplete()
      } else {
        setMessage(`✗ Error: ${data.error}`)
      }
    } catch (error: any) {
      setMessage(`✗ Error: ${error.message}`)
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(''), 5000)
    }
  }

  return (
    <div>
      <button
        onClick={handleFetch}
        disabled={loading}
        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Fetching News...' : 'Fetch Latest Tech News'}
      </button>
      {message && (
        <p className={`mt-2 text-sm ${message.startsWith('✓') ? 'text-green-600' : 'text-red-600'}`}>
          {message}
        </p>
      )}
    </div>
  )
}

