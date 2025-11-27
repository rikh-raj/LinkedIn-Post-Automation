import axios from 'axios'

interface LinkedInPostResponse {
  id: string
}

/**
 * Posts content to LinkedIn using the LinkedIn API
 */
export async function postToLinkedIn(content: string): Promise<{ success: boolean; postId?: string; error?: string }> {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN
  const personUrn = process.env.LINKEDIN_PERSON_URN

  if (!accessToken || !personUrn) {
    return {
      success: false,
      error: 'LinkedIn credentials not configured'
    }
  }

  try {
    // Step 1: Register the post as UGC (User Generated Content)
    const ugcResponse = await axios.post(
      'https://api.linkedin.com/v2/ugcPosts',
      {
        author: personUrn,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: content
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

    return {
      success: true,
      postId: ugcResponse.data.id
    }
  } catch (error: any) {
    console.error('LinkedIn API Error:', error?.response?.data || error.message)
    return {
      success: false,
      error: error?.response?.data?.message || error.message || 'Unknown error'
    }
  }
}

/**
 * Alternative method using LinkedIn Share API (simpler but less features)
 */
export async function postToLinkedInShare(content: string): Promise<{ success: boolean; postId?: string; error?: string }> {
  // Try to get credentials from database first, then fallback to env
  let accessToken: string | null = null
  let personUrn: string | null = null

  try {
    const { prisma } = await import('./db')
    const credentials = await prisma.linkedInCredentials.findUnique({
      where: { id: '1' }
    })
    
    if (credentials) {
      // Check if token is expired
      if (credentials.expiresAt && credentials.expiresAt < new Date()) {
        return {
          success: false,
          error: 'LinkedIn access token has expired. Please reconnect.'
        }
      }
      accessToken = credentials.accessToken
      personUrn = credentials.personUrn
    }
  } catch (error) {
    // If database doesn't have credentials or error, fall through to env vars
    console.log('Could not fetch credentials from database, using env vars')
  }

  // Fallback to environment variables
  if (!accessToken) {
    accessToken = process.env.LINKEDIN_ACCESS_TOKEN || null
    personUrn = process.env.LINKEDIN_PERSON_URN || null
  }

  if (!accessToken) {
    return {
      success: false,
      error: 'LinkedIn credentials not configured. Please connect your LinkedIn account.'
    }
  }

  // If Person URN is not available, try to get it from token or use alternative method
  if (!personUrn) {
    // Try to get Person URN from environment variable as fallback
    personUrn = process.env.LINKEDIN_PERSON_URN || null
    
    if (!personUrn) {
      return {
        success: false,
        error: 'Person URN not available. Please set LINKEDIN_PERSON_URN in your .env file, or your LinkedIn app needs profile scope access.'
      }
    }
  }

  try {
    const response = await axios.post(
      'https://api.linkedin.com/v2/shares',
      {
        author: personUrn,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: content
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

    return {
      success: true,
      postId: response.data.id
    }
  } catch (error: any) {
    console.error('LinkedIn Share API Error:', error?.response?.data || error.message)
    return {
      success: false,
      error: error?.response?.data?.message || error.message || 'Unknown error'
    }
  }
}

