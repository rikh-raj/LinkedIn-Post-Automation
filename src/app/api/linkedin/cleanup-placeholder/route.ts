import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

/**
 * Cleans up any placeholder Person URN values from the database
 */
export async function POST() {
  try {
    const credentials = await prisma.linkedInCredentials.findUnique({
      where: { id: '1' }
    })

    if (credentials && credentials.personUrn) {
      // Check if it's a placeholder value
      if (credentials.personUrn.includes('PLACEHOLDER') || 
          credentials.personUrn.includes('TEST') ||
          credentials.personUrn.toLowerCase().includes('placeholder') ||
          credentials.personUrn.toLowerCase().includes('test')) {
        
        // Clear the invalid Person URN
        await prisma.linkedInCredentials.update({
          where: { id: '1' },
          data: { personUrn: null }
        })

        return NextResponse.json({
          success: true,
          message: 'Placeholder Person URN removed'
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: 'No placeholder values found'
    })
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 })
  }
}

