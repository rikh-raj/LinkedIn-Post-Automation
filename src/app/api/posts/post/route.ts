import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { postToLinkedInShare } from '@/lib/linkedinService'

export async function POST() {
  try {
    // Find posts that are approved and scheduled for today or earlier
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

    const results = []

    for (const post of postsToPost) {
      const result = await postToLinkedInShare(post.content)

      if (result.success) {
        await prisma.post.update({
          where: { id: post.id },
          data: {
            status: 'posted',
            postedAt: new Date()
          }
        })
        results.push({ postId: post.id, success: true })
      } else {
        results.push({ postId: post.id, success: false, error: result.error })
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${postsToPost.length} posts`,
      results
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

