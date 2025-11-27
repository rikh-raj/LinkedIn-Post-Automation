import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

/**
 * Check if LinkedIn is connected
 */
export async function GET() {
  try {
    // Check if LinkedInCredentials model exists (Prisma might not be regenerated)
    let credentials = null
    try {
      credentials = await prisma.linkedInCredentials.findUnique({
        where: { id: '1' }
      })
    } catch (dbError: any) {
      // If model doesn't exist yet, fall through to env check
      console.log('LinkedInCredentials model not available, checking env vars')
    }

    if (credentials) {
      // Check if token is expired
      const isExpired = credentials.expiresAt 
        ? credentials.expiresAt < new Date()
        : false

      return NextResponse.json({
        connected: !isExpired,
        expiresAt: credentials.expiresAt,
        personUrn: credentials.personUrn
      })
    }

    // Fallback: check environment variables
    const envToken = process.env.LINKEDIN_ACCESS_TOKEN
    const envPersonUrn = process.env.LINKEDIN_PERSON_URN
    const hasEnvToken = !!envToken && !!envPersonUrn

    return NextResponse.json({
      connected: hasEnvToken,
      source: hasEnvToken ? 'environment' : 'none',
      personUrn: envPersonUrn || null
    })
  } catch (error: any) {
    console.error('Error checking LinkedIn status:', error)
    return NextResponse.json(
      { connected: false, error: error.message },
      { status: 500 }
    )
  }
}

