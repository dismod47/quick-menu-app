import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import bcrypt from 'bcrypt';
import { validateUsername } from '@/lib/username';

export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const session = await auth();

    if (!session || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { restaurant_id, username, password } = await req.json();

    // Validate inputs
    if (!restaurant_id || !username || !password) {
      return NextResponse.json(
        { error: 'Restaurant ID, username and password required' },
        { status: 400 }
      );
    }

    // Validate username format
    if (!validateUsername(username)) {
      return NextResponse.json(
        { error: 'Invalid username format. Use only letters, numbers, hyphens, and underscores (3-50 characters)' },
        { status: 400 }
      );
    }

    // Check if restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurant_id }
    });

    if (!restaurant) {
      return NextResponse.json(
        { error: 'Restaurant not found' },
        { status: 404 }
      );
    }

    // Check username uniqueness
    const existingUser = await prisma.user.findUnique({
      where: { username }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 409 }
      );
    }

    // Check if restaurant already has user
    const existingRestaurantUser = await prisma.user.findFirst({
      where: {
        restaurant_id,
        role: 'restaurant'
      }
    });

    if (existingRestaurantUser) {
      return NextResponse.json(
        { error: 'Restaurant already has user account' },
        { status: 409 }
      );
    }

    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        password_hash,
        role: 'restaurant',
        restaurant_id,
        created_at: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      username: user.username,
      user_id: user.id
    });
  } catch (error) {
    console.error('Error creating restaurant user:', error);
    return NextResponse.json(
      { error: 'Failed to create restaurant user' },
      { status: 500 }
    );
  }
}
