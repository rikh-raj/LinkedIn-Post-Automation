import { NextResponse } from 'next/server'
import axios from 'axios'
import { prisma } from '@/lib/db'

/**
 * Attempts to get Person URN using the stored access token
 * This uses the UGC Posts API which doesn't require profile scope
 */
export async function GET() {
  try {
    // Get access token from database or env
    let accessToken: string | null = null
    
    try {
      const credentials = await prisma.linkedInCredentials.findUnique({
        where: { id: '1' }
      })
      if (credentials && credentials.accessToken) {
        accessToken = credentials.accessToken
      }
    } catch (error) {
      // Fallback to env
    }
    
    if (!accessToken) {
      accessToken = process.env.LINKEDIN_ACCESS_TOKEN || null
    }
    
    if (!accessToken) {
      return NextResponse.json({
        success: false,
        error: 'No access token available'
      }, { status: 400 })
    }

    // Try to get Person URN by attempting to create a test UGC post draft
    // This will fail but might give us the Person URN in the error
    try {
      const response = await axios.post(
        'https://api.linkedin.com/v2/ugcPosts',
        {
          author: 'urn:li:person:TEST', // This will fail but might give us info
          lifecycleState: 'DRAFT',
          specificContent: {
            'com.linkedin.ugc.ShareContent': {
              shareCommentary: {
                text: 'test'
              },
              shareMediaCategory: 'NONE'
            }
          },
          visibility: {
            'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'X-Restli-Protocol-Version': '2.0.0'
          }
        }
      )
    } catch (error: any) {
      // Check if error message contains Person URN (but not our test values)
      const errorMessage = error?.response?.data?.message || ''
      const errorData = error?.response?.data || {}
      
      // Look for Person URN in error message or data
      // Try both person and member formats
      const personUrnMatch = errorMessage.match(/urn:li:person:([\w-]+)/i)
      const memberUrnMatch = errorMessage.match(/urn:li:member:([\w-]+)/i)
      
      const urnMatch = personUrnMatch || memberUrnMatch
      
      if (urnMatch && urnMatch[1]) {
        const extractedId = urnMatch[1]
        
        // Validate it's not a placeholder or test value
        const isPlaceholder = extractedId === 'PLACEHOLDER' || 
                             extractedId === 'TEST' ||
                             extractedId === 'YOUR_ID_HERE' ||
                             extractedId.toLowerCase().includes('placeholder') ||
                             extractedId.toLowerCase().includes('test') ||
                             extractedId.toLowerCase().includes('your_id') ||
                             extractedId.length < 5
        
        if (!isPlaceholder) {
          // Always use person format for storage, we'll convert to member when posting
          const personUrn = personUrnMatch 
            ? personUrnMatch[0] 
            : `urn:li:person:${extractedId}`
          
          // Update database with Person URN
          try {
            await prisma.linkedInCredentials.update({
              where: { id: '1' },
              data: { personUrn: personUrn }
            })
          } catch (dbError) {
            // Ignore DB errors
          }
          
          return NextResponse.json({
            success: true,
            personUrn: personUrn,
            message: 'Person URN automatically detected and saved!'
          })
        }
      }
    }

    // Alternative: Try to get it from user info endpoint (might work with w_member_social)
    try {
      const userInfoResponse = await axios.get(
        'https://api.linkedin.com/v2/userInfo',
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      )
      
      if (userInfoResponse.data?.sub) {
        const personUrn = `urn:li:person:${userInfoResponse.data.sub}`
        
        // Update database
        try {
          await prisma.linkedInCredentials.update({
            where: { id: '1' },
            data: { personUrn: personUrn }
          })
        } catch (dbError) {
          // Ignore DB errors
        }
        
        return NextResponse.json({
          success: true,
          personUrn: personUrn
        })
      }
    } catch (userInfoError) {
      // userInfo endpoint might not be available
    }

    return NextResponse.json({
      success: false,
      error: 'Could not automatically determine Person URN. Please set it manually in .env file.',
      instructions: 'To get your Person URN: 1. Go to your LinkedIn profile, 2. View page source, 3. Search for "urn:li:person:" or check your LinkedIn app settings'
    })
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 })
  }
}

