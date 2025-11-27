import cron from 'node-cron'
import { prisma } from '../lib/db'
import { postToLinkedInShare } from '../lib/linkedinService'

/**
 * Scheduler that runs every hour to check for posts that need to be published
 */
async function processScheduledPosts() {
  console.log(`[${new Date().toISOString()}] Checking for scheduled posts...`)

  try {
    const now = new Date()
    const postsToPost = await prisma.post.findMany({
      where: {
        status: 'approved',
        scheduledDate: {
          lte: now
        },
        postedAt: null
      }
    })

    console.log(`Found ${postsToPost.length} posts to publish`)

    for (const post of postsToPost) {
      console.log(`Publishing post: ${post.id} - ${post.title}`)
      
      const result = await postToLinkedInShare(post.content)

      if (result.success) {
        await prisma.post.update({
          where: { id: post.id },
          data: {
            status: 'posted',
            postedAt: new Date()
          }
        })
        console.log(`✓ Successfully posted: ${post.id}`)
        
        // Add delay between posts to avoid rate limiting (5 seconds)
        if (postsToPost.length > 1) {
          await new Promise(resolve => setTimeout(resolve, 5000))
        }
      } else {
        console.error(`✗ Failed to post ${post.id}:`, result.error)
      }
    }
  } catch (error) {
    console.error('Error processing scheduled posts:', error)
  }
}

// Run every hour
cron.schedule('0 * * * *', processScheduledPosts)

// Also run on startup
processScheduledPosts()

console.log('LinkedIn Post Scheduler started. Checking every hour for posts to publish.')

// Keep the process alive
process.on('SIGINT', () => {
  console.log('Scheduler shutting down...')
  process.exit(0)
})

