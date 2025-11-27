import { postToLinkedInShare } from '../lib/linkedinService'

async function testLinkedIn() {
  console.log('Testing LinkedIn API connection...\n')

  const testContent = `🚀 Test Post from LinkedIn Automation Bot

This is a test post to verify the LinkedIn API integration is working correctly.

#TechNews #Automation #Testing`

  const result = await postToLinkedInShare(testContent)

  if (result.success) {
    console.log('✓ Successfully posted to LinkedIn!')
    console.log(`Post ID: ${result.postId}`)
  } else {
    console.error('✗ Failed to post to LinkedIn')
    console.error(`Error: ${result.error}`)
    console.log('\nTroubleshooting:')
    console.log('1. Check that LINKEDIN_ACCESS_TOKEN is set in .env')
    console.log('2. Verify LINKEDIN_PERSON_URN is correct')
    console.log('3. Ensure your access token has w_member_social scope')
    console.log('4. Check that your LinkedIn app has the right permissions')
  }
}

testLinkedIn()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error)
    process.exit(1)
  })

