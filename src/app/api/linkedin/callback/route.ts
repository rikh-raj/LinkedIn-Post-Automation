import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import { prisma } from '@/lib/db'

/**
 * LinkedIn OAuth callback endpoint
 * This is the redirect URL that LinkedIn will call after user authorization
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')

  // Get the base URL from the request
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 
    `${request.nextUrl.protocol}//${request.nextUrl.host}`

  // Handle OAuth errors
  if (error) {
    const errorUrl = new URL('/', baseUrl)
    errorUrl.searchParams.set('error', error)
    return NextResponse.redirect(errorUrl)
  }

  if (!code) {
    const errorUrl = new URL('/', baseUrl)
    errorUrl.searchParams.set('error', 'no_code')
    return NextResponse.redirect(errorUrl)
  }

  const clientId = process.env.LINKEDIN_CLIENT_ID
  const clientSecret = process.env.LINKEDIN_CLIENT_SECRET
  const redirectUri = process.env.LINKEDIN_REDIRECT_URI || 
    `${baseUrl}/api/linkedin/callback`

  if (!clientId || !clientSecret) {
    const errorUrl = new URL('/', baseUrl)
    errorUrl.searchParams.set('error', 'config_missing')
    return NextResponse.redirect(errorUrl)
  }

  try {
    // Exchange authorization code for access token
    const tokenResponse = await axios.post(
      'https://www.linkedin.com/oauth/v2/accessToken',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    )

    const { access_token, expires_in } = tokenResponse.data

    // Try to get user's profile to get Person URN
    // Note: This requires r_liteprofile scope, which may not be available
    // If unavailable, Person URN can be set manually in .env
    let personUrn: string | null = null
    try {
      const profileResponse = await axios.get(
        'https://api.linkedin.com/v2/me',
        {
          headers: {
            'Authorization': `Bearer ${access_token}`
          }
        }
      )

      // LinkedIn returns just the ID, we need to format it as URN
      const personId = profileResponse.data.id
      personUrn = personId.startsWith('urn:') ? personId : `urn:li:person:${personId}`
    } catch (profileError: any) {
      console.log('Could not fetch profile (scope may not be available):', profileError?.response?.data?.message || profileError.message)
      // Person URN will be null - user can set it manually in .env if needed
      // For posting, we'll try to use the token without Person URN first
    }

    // Calculate expiration time
    const expiresAt = expires_in 
      ? new Date(Date.now() + expires_in * 1000)
      : null

    // Store tokens in database
    // Note: personUrn may be null if profile scope is not available
    try {
      // Check if the model exists before trying to use it
      // Note: Prisma uses camelCase, so it's linkedInCredentials (capital I)
      if (prisma.linkedInCredentials && typeof prisma.linkedInCredentials.upsert === 'function') {
        await prisma.linkedInCredentials.upsert({
          where: { id: '1' },
          update: {
            accessToken: access_token,
            personUrn: personUrn, // Can be null if profile scope unavailable
            expiresAt: expiresAt,
            updatedAt: new Date()
          },
          create: {
            id: '1',
            accessToken: access_token,
            personUrn: personUrn, // Can be null if profile scope unavailable
            expiresAt: expiresAt
          }
        })
        console.log('✓ LinkedIn credentials saved to database')
      } else {
        throw new Error('LinkedInCredentials model not available in Prisma client')
      }
    } catch (dbError: any) {
      // If database model doesn't exist, log error but continue
      // User can set credentials in .env file as fallback
      console.error('Error storing credentials in database:', dbError.message)
      console.log('⚠ LinkedIn credentials not saved to database. Please:')
      console.log('   1. Run: npx prisma generate && npx prisma db push')
      console.log('   2. Restart the server')
      console.log('   3. Or manually set LINKEDIN_ACCESS_TOKEN in .env file')
      console.log(`   Access Token: ${access_token.substring(0, 20)}...`)
      // Continue anyway - credentials can be set manually in .env
    }

    const successUrl = new URL('/', baseUrl)
    successUrl.searchParams.set('linkedin_connected', 'true')
    if (!personUrn) {
      successUrl.searchParams.set('person_urn_missing', 'true')
    }
    return NextResponse.redirect(successUrl)
  } catch (error: any) {
    console.error('LinkedIn OAuth error:', error?.response?.data || error.message)
    console.error('Full error:', JSON.stringify(error?.response?.data, null, 2))
    
    // Extract error message with better handling
    let errorCode = 'oauth_failed'
    let errorDescription = 'Failed to connect to LinkedIn. Please try again.'
    
    if (error?.response?.data) {
      const errorData = error.response.data
      
      // Handle specific LinkedIn OAuth errors
      if (errorData.error) {
        errorCode = errorData.error
        
        // Map common LinkedIn errors to user-friendly messages
        const errorMap: Record<string, string> = {
          'invalid_grant': 'The authorization code is invalid or has expired. Please try connecting again.',
          'invalid_client': 'LinkedIn Client ID or Secret is incorrect. Please check your .env file.',
          'redirect_uri_mismatch': 'Redirect URI mismatch. Ensure LINKEDIN_REDIRECT_URI in .env matches your LinkedIn app settings exactly.',
          'unauthorized_client': 'Your LinkedIn app is not authorized. Please check app permissions in LinkedIn Developers.',
          'access_denied': 'Authorization was denied. Please try again.',
          'invalid_request': 'Invalid request. Please check your configuration.',
          'server_error': 'LinkedIn server error. Please try again later.',
          'temporarily_unavailable': 'LinkedIn service is temporarily unavailable. Please try again later.'
        }
        
        errorDescription = errorMap[errorData.error] || 
          (errorData.error_description || errorData.error || 'Unknown error occurred')
      } else if (errorData.error_description) {
        errorDescription = errorData.error_description
      }
    } else if (error.message) {
      errorDescription = error.message
    }
    
    // URL encode the error description
    const errorUrl = new URL('/', baseUrl)
    errorUrl.searchParams.set('error', errorCode)
    errorUrl.searchParams.set('error_desc', encodeURIComponent(errorDescription))
    return NextResponse.redirect(errorUrl)
  }
}

