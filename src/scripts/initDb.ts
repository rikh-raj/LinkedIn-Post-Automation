import { prisma } from '../lib/db'

async function initDatabase() {
  try {
    // Initialize settings if they don't exist
    const settings = await prisma.settings.findUnique({
      where: { id: '1' }
    })

    if (!settings) {
      await prisma.settings.create({
        data: {
          id: '1',
          autoApprove: false,
          postTime: '09:00'
        }
      })
      console.log('✓ Database settings initialized')
    } else {
      console.log('✓ Database settings already exist')
    }

    console.log('✓ Database initialization complete')
  } catch (error) {
    console.error('Error initializing database:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

initDatabase()

