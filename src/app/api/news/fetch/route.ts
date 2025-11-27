import { NextResponse } from 'next/server'
import { fetchTechNews } from '@/lib/newsService'
import { reformatForLinkedIn } from '@/lib/aiService'
import { prisma } from '@/lib/db'

export async function POST() {
  try {
    const articles = await fetchTechNews()
    const createdPosts = []

    for (const article of articles) {
      // Check if post already exists
      const existing = await prisma.post.findFirst({
        where: {
          sourceUrl: article.url
        }
      })

      if (existing) {
        continue
      }

      // Reformat content using AI
      const formattedContent = await reformatForLinkedIn(
        article.title,
        article.description || '',
        (article as any).category || 'Tech'
      )

      // Create post in database
      const post = await prisma.post.create({
        data: {
          title: article.title,
          content: formattedContent,
          sourceUrl: article.url,
          category: (article as any).category || 'Tech',
          status: 'pending'
        }
      })

      createdPosts.push(post)
    }

    return NextResponse.json({
      success: true,
      message: `Fetched ${articles.length} articles, created ${createdPosts.length} new posts`,
      posts: createdPosts
    })
  } catch (error: any) {
    console.error('Error fetching news:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

