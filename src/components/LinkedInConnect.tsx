'use client'

import { useState, useEffect } from 'react'

interface LinkedInConnectProps {
  onConnectionChange?: () => void
}

export default function LinkedInConnect({ onConnectionChange }: LinkedInConnectProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const [isConnecting, setIsConnecting] = useState(false)
  const [personUrn, setPersonUrn] = useState<string | null>(null)
  const [isFetchingUrn, setIsFetchingUrn] = useState(false)

  useEffect(() => {
    // Clean up any placeholder values first
    fetch('/api/linkedin/cleanup-placeholder', { method: 'POST' }).catch(() => {})
    
    checkConnection()
    
    // Check for OAuth callback messages in URL
    const urlParams = new URLSearchParams(window.location.search)
    const linkedinConnected = urlParams.get('linkedin_connected')
    const error = urlParams.get('error')

    if (linkedinConnected === 'true') {
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname)
      const personUrnMissing = urlParams.get('person_urn_missing')
      setTimeout(() => {
        checkConnection()
        if (onConnectionChange) {
          onConnectionChange()
        }
        if (personUrnMissing === 'true') {
          // First, clean up any placeholder values
          fetch('/api/linkedin/cleanup-placeholder', { method: 'POST' })
            .then(() => {
              // Then try to automatically fetch Person URN
              return fetch('/api/linkedin/get-person-urn')
            })
            .then(res => res.json())
            .then(data => {
              if (data.success) {
                // Success - Person URN was automatically detected
                checkConnection() // Refresh status to show Person URN in dashboard
              } else {
                checkConnection() // Refresh anyway to clear any placeholder
              }
            })
            .catch(() => {
              checkConnection() // Refresh anyway
            })
        }
      }, 1000)
    } else if (error) {
      // Clean up URL
      const errorDesc = urlParams.get('error_desc')
      window.history.replaceState({}, '', window.location.pathname)
      
      // Use error description if available, otherwise use error code mapping
      let errorMessage = errorDesc ? decodeURIComponent(errorDesc) : null
      
      if (!errorMessage) {
        const errorMessages: Record<string, string> = {
          'access_denied': 'Connection was cancelled. Please try again.',
          'no_code': 'Authorization code not received. Please try again.',
          'config_missing': 'LinkedIn OAuth is not configured. Please check your environment variables (LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET).',
          'oauth_failed': 'Failed to connect to LinkedIn. Please check server logs for details.',
          'invalid_grant': 'The authorization code is invalid or expired. Please try connecting again.',
          'invalid_client': 'LinkedIn Client ID or Secret is incorrect. Please check your .env file.',
          'redirect_uri_mismatch': 'Redirect URI mismatch. Ensure LINKEDIN_REDIRECT_URI matches your LinkedIn app settings exactly.',
          'unauthorized_client': 'Your LinkedIn app is not authorized. Please check app permissions in LinkedIn Developers.'
        }
        errorMessage = errorMessages[error] || `LinkedIn connection failed: ${error}`
      }
      
      alert(`LinkedIn Connection Error:\n\n${errorMessage}\n\nPlease check:\n1. Your .env file has correct LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET\n2. Redirect URI matches in LinkedIn app settings\n3. Your app has Marketing Developer Platform access`)
    }
  }, [onConnectionChange])

  const checkConnection = async () => {
    setIsChecking(true)
    try {
      const response = await fetch('/api/linkedin/status')
      const data = await response.json()
      setIsConnected(data.connected || false)
      
      // Only set Person URN if it's valid (not a placeholder)
      const urn = data.personUrn || null
      if (urn && !urn.includes('PLACEHOLDER') && !urn.includes('TEST') && 
          !urn.toLowerCase().includes('placeholder') && !urn.toLowerCase().includes('test')) {
        setPersonUrn(urn)
      } else {
        setPersonUrn(null)
        // If there's an invalid URN, clean it up
        if (urn && (urn.includes('PLACEHOLDER') || urn.includes('TEST'))) {
          fetch('/api/linkedin/cleanup-placeholder', { method: 'POST' }).catch(() => {})
        }
      }
    } catch (error) {
      console.error('Error checking LinkedIn connection:', error)
      setIsConnected(false)
      setPersonUrn(null)
    } finally {
      setIsChecking(false)
    }
  }

  const handleConnect = () => {
    setIsConnecting(true)
    // Redirect to LinkedIn OAuth
    window.location.href = '/api/linkedin/auth'
  }

  const handleDisconnect = async () => {
    if (confirm('Are you sure you want to disconnect LinkedIn? This will prevent automatic posting.')) {
      try {
        const response = await fetch('/api/linkedin/disconnect', {
          method: 'POST'
        })
        const data = await response.json()
        if (data.success) {
          setIsConnected(false)
          setPersonUrn(null)
          if (onConnectionChange) {
            onConnectionChange()
          }
        }
      } catch (error) {
        console.error('Error disconnecting LinkedIn:', error)
      }
    }
  }

  const handleGetPersonUrn = async () => {
    setIsFetchingUrn(true)
    try {
      const response = await fetch('/api/linkedin/get-person-urn')
      const data = await response.json()
      
      if (data.success && data.personUrn) {
        setPersonUrn(data.personUrn)
        checkConnection() // Refresh to show updated status
        alert(`✓ Person URN successfully detected and saved!\n\n${data.personUrn}`)
      } else {
        alert(`Could not automatically detect Person URN.\n\n${data.error || 'Please set it manually in your .env file.'}\n\nTo get it manually:\n1. Go to your LinkedIn profile\n2. View page source\n3. Search for "urn:li:person:"`)
      }
    } catch (error: any) {
      alert(`Error: ${error.message || 'Failed to fetch Person URN'}`)
    } finally {
      setIsFetchingUrn(false)
    }
  }

  if (isChecking) {
    return (
      <div className="flex items-center gap-2">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
        <span className="text-sm text-gray-600">Checking connection...</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        {isConnected ? (
          <>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-700 font-medium">LinkedIn Connected</span>
            </div>
            <button
              onClick={checkConnection}
              className="text-sm text-gray-600 hover:text-gray-800 underline"
            >
              Refresh
            </button>
            <button
              onClick={handleDisconnect}
              className="text-sm text-red-600 hover:text-red-800 underline"
            >
              Disconnect
            </button>
          </>
        ) : (
        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="flex items-center gap-2 bg-[#0077b5] text-white px-4 py-2 rounded-lg hover:bg-[#005885] transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isConnecting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              <span>Connect LinkedIn</span>
            </>
          )}
        </button>
        )}
      </div>
      
      {/* Display Person URN if available and valid */}
      {isConnected && personUrn && !personUrn.includes('PLACEHOLDER') && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs">
          <div className="font-semibold text-blue-800 mb-1">Person URN:</div>
          <div className="text-blue-700 font-mono break-all">{personUrn}</div>
        </div>
      )}
      
      {isConnected && !personUrn && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs">
          <div className="font-semibold text-yellow-800 mb-2">⚠ Person URN Not Set</div>
          <div className="text-yellow-700 mb-3">
            Person URN is required for posting. Click the button below to try auto-detection, or set <code className="bg-yellow-100 px-1 rounded">LINKEDIN_PERSON_URN</code> in your .env file.
          </div>
          <button
            onClick={handleGetPersonUrn}
            disabled={isFetchingUrn}
            className="w-full bg-yellow-600 text-white px-3 py-2 rounded text-xs font-medium hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-2"
          >
            {isFetchingUrn ? (
              <>
                <div className="inline-block animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                Detecting...
              </>
            ) : (
              '🔍 Auto-Detect Person URN'
            )}
          </button>
          <div className="text-yellow-700 text-xs mt-2 pt-2 border-t border-yellow-200">
            <strong>Manual Setup:</strong> If OAuth doesn't work, you can use manual tokens. See <code className="bg-yellow-100 px-1 rounded">MANUAL_TOKEN_SETUP.md</code> for instructions.
          </div>
        </div>
      )}
      
      {!isConnected && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs mt-2">
          <div className="font-semibold text-blue-800 mb-2">💡 Alternative: Manual Token Setup</div>
          <div className="text-blue-700 mb-2">
            If OAuth doesn't work, you can bypass it by setting manual tokens in your <code className="bg-blue-100 px-1 rounded">.env</code> file:
          </div>
          <div className="bg-blue-100 p-2 rounded text-xs font-mono mb-2">
            LINKEDIN_ACCESS_TOKEN="your_token"<br/>
            LINKEDIN_PERSON_URN="urn:li:person:YOUR_ID"
          </div>
          <div className="text-blue-600 text-xs">
            See <code className="bg-blue-100 px-1 rounded">MANUAL_TOKEN_SETUP.md</code> for detailed instructions.
          </div>
        </div>
      )}
    </div>
  )
}

