import { NextResponse } from 'next/server'

/**
 * Initiates LinkedIn OAuth flow
 * Redirects user to LinkedIn authorization page
 */
export async function GET(request: Request) {
  const clientId = process.env.LINKEDIN_CLIENT_ID
  
  // Get base URL from request or environment
  const url = new URL(request.url)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `${url.protocol}//${url.host}`
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI || `${baseUrl}/api/linkedin/callback`
  const state = Math.random().toString(36).substring(2, 15) // Random state for security

  if (!clientId) {
    return NextResponse.json(
      { success: false, error: 'LINKEDIN_CLIENT_ID not configured. Please add it to your .env file.' },
      { status: 500 }
    )
  }

  // Required scopes for posting
  // Only request w_member_social - this is the minimum required for posting
  // Note: Some apps may not have access to profile scopes
  const scopes = ['w_member_social']
  const scopeString = scopes.join(' ')

  // LinkedIn OAuth authorization URL
  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?` +
    `response_type=code&` +
    `client_id=${encodeURIComponent(clientId)}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `state=${encodeURIComponent(state)}&` +
    `scope=${encodeURIComponent(scopeString)}`

  return NextResponse.redirect(authUrl)
}

