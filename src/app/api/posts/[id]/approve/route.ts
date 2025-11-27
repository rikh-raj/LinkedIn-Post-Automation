import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { addDays, setHours, setMinutes } from 'date-fns'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params
    const body = await request.json()
    const { password } = body

    // Simple password check (in production, use proper auth)
    if (password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const post = await prisma.post.findUnique({
      where: { id }
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Post not found' },
        { status: 404 }
      )
    }

    // Schedule for tomorrow at default time (9 AM)
    const settings = await prisma.settings.findUnique({
      where: { id: '1' }
    })

    const [hours, minutes] = (settings?.postTime || '09:00').split(':').map(Number)
    const tomorrow = addDays(new Date(), 1)
    const scheduledDate = setMinutes(setHours(tomorrow, hours), minutes)

    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        status: 'approved',
        scheduledDate,
        approvedAt: new Date(),
        approvedBy: 'admin'
      }
    })

    return NextResponse.json({
      success: true,
      post: updatedPost,
      message: `Post approved and scheduled for ${scheduledDate.toISOString()}`
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

