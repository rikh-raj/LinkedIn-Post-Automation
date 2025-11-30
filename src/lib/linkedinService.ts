import axios from 'axios'

interface LinkedInPostResponse {
  id: string
}

/**
 * Posts content to LinkedIn using the LinkedIn API
 */
export async function postToLinkedIn(content: string): Promise<{ success: boolean; postId?: string; error?: string }> {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN
  let personUrn = process.env.LINKEDIN_PERSON_URN

  if (!accessToken || !personUrn) {
    return {
      success: false,
      error: 'LinkedIn credentials not configured'
    }
  }

  // Validate Person URN is not a placeholder
  if (personUrn.includes('YOUR_ID_HERE') || personUrn.includes('PLACEHOLDER')) {
    return {
      success: false,
      error: 'Person URN is not set correctly. Please update LINKEDIN_PERSON_URN in your .env file.'
    }
  }

  // UGC Posts API uses person format (not member format)
  // Normalize the URN format
  let authorUrn = personUrn
  
  if (personUrn.startsWith('urn:li:member:')) {
    // Convert member format to person format
    const memberId = personUrn.replace('urn:li:member:', '')
    authorUrn = `urn:li:person:${memberId}`
  } else if (personUrn.startsWith('urn:li:person:')) {
    // Already in person format, ensure it's clean
    const personId = personUrn.replace('urn:li:person:', '').trim()
    authorUrn = `urn:li:person:${personId}`
  } else if (!personUrn.startsWith('urn:li:')) {
    // If it's just an ID, add the URN prefix
    authorUrn = `urn:li:person:${personUrn.trim()}`
  }

  // Validate format
  if (!authorUrn.match(/^urn:li:person:[a-zA-Z0-9_-]+$/)) {
    return {
      success: false,
      error: `Invalid Person URN format: ${authorUrn}. Expected format: urn:li:person:YOUR_ID`
    }
  }

  try {
    // Step 1: Register the post as UGC (User Generated Content)
    const ugcResponse = await axios.post(
      'https://api.linkedin.com/v2/ugcPosts',
      {
        author: authorUrn,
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

  // Fallback to environment variables for access token if not in database
  if (!accessToken) {
    accessToken = process.env.LINKEDIN_ACCESS_TOKEN || null
  }

  if (!accessToken) {
    return {
      success: false,
      error: 'LinkedIn credentials not configured. Please connect your LinkedIn account.'
    }
  }

  // If Person URN is not available from database, try environment variable
  if (!personUrn) {
    personUrn = process.env.LINKEDIN_PERSON_URN || null
  }

  // If Person URN is still not available, return error with helpful message
  if (!personUrn) {
    return {
      success: false,
      error: 'Person URN not available. Please set LINKEDIN_PERSON_URN in your .env file, or use the "Get Person URN" button in the dashboard to auto-detect it.'
    }
  }

  // Validate Person URN is not a placeholder
  if (personUrn.includes('YOUR_ID_HERE') || personUrn.includes('PLACEHOLDER') || personUrn.includes('TEST')) {
    return {
      success: false,
      error: 'Person URN is not set correctly. Please update LINKEDIN_PERSON_URN in your .env file with your actual Person URN (format: urn:li:person:YOUR_ACTUAL_ID).'
    }
  }

  // The UGC Posts API requires author in format: urn:li:member:{numeric_id}
  // Person URNs can be alphanumeric, but we need the numeric member ID
  // Try to get the numeric member ID from the token if Person URN is alphanumeric
  let authorUrn = personUrn
  let numericMemberId: string | null = null
  
  // Extract ID from Person URN
  let extractedId = personUrn
  if (personUrn.startsWith('urn:li:person:')) {
    extractedId = personUrn.replace('urn:li:person:', '').trim()
  } else if (personUrn.startsWith('urn:li:member:')) {
    extractedId = personUrn.replace('urn:li:member:', '').trim()
  }
  
  // Check if ID is numeric (required by API)
  const isNumeric = /^\d+$/.test(extractedId)
  
  if (!isNumeric) {
    // ID is alphanumeric, try multiple methods to get numeric member ID
    console.log('Person URN has alphanumeric ID, attempting to get numeric member ID from API...')
    
    // Method 1: Try userInfo endpoint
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
        numericMemberId = userInfoResponse.data.sub
        console.log('✓ Got numeric member ID from userInfo:', numericMemberId)
      }
    } catch (userInfoError: any) {
      console.log('✗ userInfo endpoint not available:', userInfoError?.response?.data?.message || userInfoError.message)
    }
    
    // Method 2: Try /v2/me endpoint (might work with different scopes)
    if (!numericMemberId) {
      try {
        const meResponse = await axios.get(
          'https://api.linkedin.com/v2/me',
          {
            headers: {
              'Authorization': `Bearer ${accessToken}`
            }
          }
        )
        
        // LinkedIn might return numeric ID in different formats
        if (meResponse.data?.id) {
          const id = meResponse.data.id
          // Check if it's numeric
          if (/^\d+$/.test(id.toString())) {
            numericMemberId = id.toString()
            console.log('✓ Got numeric member ID from /v2/me:', numericMemberId)
          }
        }
      } catch (meError: any) {
        console.log('✗ /v2/me endpoint not available:', meError?.response?.data?.message || meError.message)
      }
    }
    
    // Method 3: Try making a test post to extract numeric ID from error
    if (!numericMemberId) {
      try {
        // Try posting with a clearly invalid author to get error with correct format
        await axios.post(
          'https://api.linkedin.com/v2/ugcPosts',
          {
            author: 'urn:li:member:INVALID_TEST',
            lifecycleState: 'PUBLISHED',
            specificContent: {
              'com.linkedin.ugc.ShareContent': {
                shareCommentary: { text: 'test' },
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
      } catch (testError: any) {
        // Check error message for numeric member ID hint
        const errorMsg = testError?.response?.data?.message || ''
        // Look for numeric ID in error message
        const numericMatch = errorMsg.match(/urn:li:member:(\d+)/i)
        if (numericMatch && numericMatch[1]) {
          numericMemberId = numericMatch[1]
          console.log('✓ Extracted numeric member ID from error message:', numericMemberId)
        }
      }
    }
    
    if (!numericMemberId) {
      console.log('⚠ Could not get numeric member ID automatically. You may need to set it manually.')
      return {
        success: false,
        error: 'Could not automatically get numeric member ID. Your Person URN has an alphanumeric ID, but the API requires a numeric member ID. Please get your numeric member ID manually and set LINKEDIN_PERSON_URN="urn:li:member:YOUR_NUMERIC_ID" in your .env file. You can find it by visiting your LinkedIn profile page source and searching for a numeric ID, or contact LinkedIn support.'
      }
    }
  } else {
    // ID is already numeric
    numericMemberId = extractedId
  }
  
  // Use numeric ID - API requires urn:li:member:\d+ format (not person format)
  // The error message explicitly says: "does not match urn:li:company:\d+|urn:li:member:\d+"
  if (numericMemberId && /^\d+$/.test(numericMemberId)) {
    // API requires member format with numeric ID
    authorUrn = `urn:li:member:${numericMemberId}`
    console.log('Using numeric member ID format:', authorUrn)
  } else {
    // Fallback: try member format (will likely fail if ID is not numeric)
    if (personUrn.startsWith('urn:li:person:')) {
      const personId = personUrn.replace('urn:li:person:', '').trim()
      authorUrn = `urn:li:member:${personId}`
    } else if (!personUrn.startsWith('urn:li:member:')) {
      authorUrn = `urn:li:member:${extractedId}`
    }
    console.log('Using fallback format (may fail if ID is not numeric):', authorUrn.substring(0, 40) + '...')
  }

  try {
    // Use UGC Posts API (v2/ugcPosts) instead of deprecated v2/shares
    const response = await axios.post(
      'https://api.linkedin.com/v2/ugcPosts',
      {
        author: authorUrn,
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
    console.error('LinkedIn UGC Posts API Error:', error?.response?.data || error.message)
    
    // Provide more detailed error information
    const errorDetails = error?.response?.data
    let errorMessage = 'Unknown error'
    let errorCode = errorDetails?.code || errorDetails?.serviceErrorCode
    
    if (errorDetails) {
      if (errorDetails.message) {
        errorMessage = errorDetails.message
      } else if (errorDetails.error) {
        errorMessage = errorDetails.error
      }
    } else if (error.message) {
      errorMessage = error.message
    }
    
    // Provide helpful guidance for common errors
    if (errorCode === 'DISABLED_APPLICATION' || errorMessage.includes('disabled')) {
      errorMessage = 'Application is disabled. Please check your LinkedIn app status at https://www.linkedin.com/developers/apps and ensure your app is active. You may need to re-enable it or create a new app.'
    } else if (errorMessage.includes('Field Value validation failed') && errorMessage.includes('/author')) {
      // If we're using numeric ID but still failing, the ID might not match the token owner
      if (authorUrn.includes('urn:li:member:') && /urn:li:member:\d+$/.test(authorUrn)) {
        errorMessage = `Author validation failed. The numeric member ID (${authorUrn}) might not match the access token owner, or the token doesn't have permission to post as this user. Please verify: 1) The numeric ID matches your account, 2) Your access token has w_member_social scope, 3) Your LinkedIn app has Marketing Developer Platform access.`
      } else {
        errorMessage = 'Invalid author format. The API requires a numeric member ID in format: urn:li:member:123456789. Please get your numeric member ID (see GET_NUMERIC_MEMBER_ID.md) and update LINKEDIN_PERSON_URN in your .env file.'
      }
    } else if (errorMessage.includes('does not match urn:li:company') || errorMessage.includes('does not match urn:li:member')) {
      errorMessage = 'Author URN format is incorrect. The API requires: urn:li:member:NUMERIC_ID (where NUMERIC_ID is digits only). Your current Person URN has an alphanumeric ID. Please get your numeric member ID and update LINKEDIN_PERSON_URN in your .env file. See GET_NUMERIC_MEMBER_ID.md for instructions.'
    }
    
    return {
      success: false,
      error: errorMessage
    }
  }
}

