import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { auth } from '@/lib/auth'
import { writeFile, mkdir, unlink } from 'fs/promises'
import path from 'path'

// POST - Upload restaurant banner image
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const restaurantId = parseInt(id)

    // Check if restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    const formData = await req.formData()
    const image = formData.get('image') as File

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(image.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPG, PNG, and WebP are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB for banners)
    const maxSize = 10 * 1024 * 1024
    if (image.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 10MB.' },
        { status: 400 }
      )
    }

    // Create directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), 'public', 'restaurant-banners')
    await mkdir(uploadDir, { recursive: true })

    // Generate unique filename
    const timestamp = Date.now()
    const ext = image.name.split('.').pop() || 'jpg'
    const sanitizedName = image.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9]/g, '-')
      .substring(0, 50)
    const filename = `${restaurantId}-${timestamp}-${sanitizedName}.${ext}`
    const filepath = path.join(uploadDir, filename)

    // Delete old banner if exists
    if (restaurant.banner_image_url) {
      try {
        const oldPath = path.join(process.cwd(), 'public', restaurant.banner_image_url)
        await unlink(oldPath)
      } catch {
        // Ignore if old file doesn't exist
      }
    }

    // Write new file
    const bytes = await image.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filepath, buffer)

    // Update restaurant with new banner URL
    const url = `/restaurant-banners/${filename}`
    await prisma.restaurant.update({
      where: { id: restaurantId },
      data: { banner_image_url: url },
    })

    return NextResponse.json({ url })
  } catch (error) {
    console.error('Error uploading banner:', error)
    return NextResponse.json(
      { error: 'Failed to upload banner' },
      { status: 500 }
    )
  }
}

// DELETE - Remove restaurant banner
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const restaurantId = parseInt(id)

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
    })

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 })
    }

    // Delete file if exists
    if (restaurant.banner_image_url) {
      try {
        const filepath = path.join(process.cwd(), 'public', restaurant.banner_image_url)
        await unlink(filepath)
      } catch {
        // Ignore if file doesn't exist
      }
    }

    // Update restaurant
    await prisma.restaurant.update({
      where: { id: restaurantId },
      data: { banner_image_url: null },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing banner:', error)
    return NextResponse.json(
      { error: 'Failed to remove banner' },
      { status: 500 }
    )
  }
}
