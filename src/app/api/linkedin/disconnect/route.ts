import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

/**
 * Disconnect LinkedIn by removing stored credentials
 */
export async function POST() {
  try {
    await prisma.linkedInCredentials.deleteMany({
      where: {}
    })

    return NextResponse.json({
      success: true,
      message: 'LinkedIn disconnected successfully'
    })
  } catch (error: any) {
    console.error('Error disconnecting LinkedIn:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

