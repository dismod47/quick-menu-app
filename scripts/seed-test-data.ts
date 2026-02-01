import { Prisma, PrismaClient } from '@prisma/client'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import bcrypt from 'bcrypt'

const adapter = new PrismaLibSql({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding test data...')

  // 1. Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password_hash: adminPassword,
      role: 'admin'
    }
  })
  console.log('Created admin user:', admin.username)

  // 2. Create test restaurant
  const restaurant = await prisma.restaurant.upsert({
    where: { slug: 'golden-dragon-kitchen' },
    update: {},
    create: {
      name: 'Golden Dragon Kitchen',
      slug: 'golden-dragon-kitchen',
      address: '123 Main Street, Foodville, CA 90210',
      phone: '(555) 123-4567',
      description: 'Authentic Asian cuisine with a modern twist',
      hours: {
        monday: '11:00 AM - 9:00 PM',
        tuesday: '11:00 AM - 9:00 PM',
        wednesday: '11:00 AM - 9:00 PM',
        thursday: '11:00 AM - 9:00 PM',
        friday: '11:00 AM - 10:00 PM',
        saturday: '12:00 PM - 10:00 PM',
        sunday: '12:00 PM - 8:00 PM'
      },
      category_order: ['Appetizers', 'Main Course', 'Noodles', 'Rice', 'Beverages']
    }
  })
  console.log('Created restaurant:', restaurant.name)

  // 3. Create menu items
  const menuItems = [
    // Appetizers
    {
      name: 'Spring Rolls',
      price: 6.99,
      description: 'Crispy vegetable spring rolls served with sweet chili sauce',
      category: 'Appetizers',
      sort_order: 1,
      customizations: [
        {
          id: 'quantity',
          name: 'Quantity',
          selection_type: 'single',
          required: true,
          options: [
            { id: '4pc', label: '4 pieces', price_delta: 0 },
            { id: '6pc', label: '6 pieces', price_delta: 2.00 },
            { id: '8pc', label: '8 pieces', price_delta: 4.00 }
          ]
        }
      ]
    },
    {
      name: 'Pot Stickers',
      price: 8.99,
      description: 'Pan-fried pork dumplings with ginger soy dipping sauce',
      category: 'Appetizers',
      sort_order: 2,
      customizations: [
        {
          id: 'filling',
          name: 'Filling',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'pork', label: 'Pork', price_delta: 0 },
            { id: 'chicken', label: 'Chicken', price_delta: 0 },
            { id: 'veggie', label: 'Vegetable', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Wonton Soup',
      price: 5.99,
      description: 'Delicate pork wontons in savory broth',
      category: 'Appetizers',
      sort_order: 3
    },

    // Main Course
    {
      name: 'Kung Pao Chicken',
      price: 14.99,
      description: 'Diced chicken with peanuts, vegetables, and chili peppers in spicy sauce',
      category: 'Main Course',
      sort_order: 1,
      customizations: [
        {
          id: 'spice',
          name: 'Spice Level',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'mild', label: 'Mild', price_delta: 0 },
            { id: 'medium', label: 'Medium', price_delta: 0 },
            { id: 'hot', label: 'Hot', price_delta: 0 },
            { id: 'extra-hot', label: 'Extra Hot', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Sweet & Sour Pork',
      price: 13.99,
      description: 'Crispy pork with bell peppers and pineapple in tangy sauce',
      category: 'Main Course',
      sort_order: 2
    },
    {
      name: 'Mongolian Beef',
      price: 15.99,
      description: 'Tender beef with green onions in savory brown sauce',
      category: 'Main Course',
      sort_order: 3,
      customizations: [
        {
          id: 'spice',
          name: 'Spice Level',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'regular', label: 'Regular', price_delta: 0 },
            { id: 'spicy', label: 'Spicy', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'General Tso Chicken',
      price: 13.99,
      description: 'Crispy chicken in sweet and spicy sauce with broccoli',
      category: 'Main Course',
      sort_order: 4
    },

    // Noodles
    {
      name: 'Pad Thai',
      price: 12.99,
      description: 'Stir-fried rice noodles with egg, bean sprouts, and peanuts',
      category: 'Noodles',
      sort_order: 1,
      customizations: [
        {
          id: 'protein',
          name: 'Protein',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'chicken', label: 'Chicken', price_delta: 0 },
            { id: 'shrimp', label: 'Shrimp', price_delta: 3.00 },
            { id: 'tofu', label: 'Tofu', price_delta: 0 },
            { id: 'combo', label: 'Chicken & Shrimp', price_delta: 4.00 }
          ]
        }
      ]
    },
    {
      name: 'Lo Mein',
      price: 11.99,
      description: 'Soft egg noodles with vegetables in savory sauce',
      category: 'Noodles',
      sort_order: 2,
      customizations: [
        {
          id: 'protein',
          name: 'Add Protein',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'none', label: 'Vegetable Only', price_delta: 0 },
            { id: 'chicken', label: 'Add Chicken', price_delta: 2.50 },
            { id: 'beef', label: 'Add Beef', price_delta: 3.50 },
            { id: 'shrimp', label: 'Add Shrimp', price_delta: 4.00 }
          ]
        }
      ]
    },
    {
      name: 'Singapore Noodles',
      price: 13.99,
      description: 'Curry-flavored rice vermicelli with shrimp, pork, and vegetables',
      category: 'Noodles',
      sort_order: 3
    },

    // Rice
    {
      name: 'Fried Rice',
      price: 10.99,
      description: 'Wok-fried rice with egg, peas, and carrots',
      category: 'Rice',
      sort_order: 1,
      customizations: [
        {
          id: 'protein',
          name: 'Protein',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'veggie', label: 'Vegetable', price_delta: 0 },
            { id: 'chicken', label: 'Chicken', price_delta: 2.00 },
            { id: 'pork', label: 'BBQ Pork', price_delta: 2.50 },
            { id: 'shrimp', label: 'Shrimp', price_delta: 3.50 },
            { id: 'combo', label: 'House Special', price_delta: 4.50 }
          ]
        }
      ]
    },
    {
      name: 'Steamed White Rice',
      price: 2.99,
      description: 'Fluffy jasmine rice',
      category: 'Rice',
      sort_order: 2
    },
    {
      name: 'Steamed Brown Rice',
      price: 3.49,
      description: 'Healthy whole grain brown rice',
      category: 'Rice',
      sort_order: 3
    },

    // Beverages
    {
      name: 'Thai Iced Tea',
      price: 3.99,
      description: 'Sweet and creamy Thai tea served over ice',
      category: 'Beverages',
      sort_order: 1
    },
    {
      name: 'Mango Smoothie',
      price: 4.99,
      description: 'Fresh mango blended with ice and coconut milk',
      category: 'Beverages',
      sort_order: 2
    },
    {
      name: 'Hot Green Tea',
      price: 2.49,
      description: 'Traditional green tea',
      category: 'Beverages',
      sort_order: 3
    },
    {
      name: 'Soft Drinks',
      price: 2.49,
      description: 'Coke, Sprite, or Fanta',
      category: 'Beverages',
      sort_order: 4,
      customizations: [
        {
          id: 'drink',
          name: 'Choose Drink',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'coke', label: 'Coca-Cola', price_delta: 0 },
            { id: 'sprite', label: 'Sprite', price_delta: 0 },
            { id: 'fanta', label: 'Fanta Orange', price_delta: 0 }
          ]
        }
      ]
    }
  ]

  // Delete existing menu items for this restaurant
  await prisma.menuItem.deleteMany({
    where: { restaurant_id: restaurant.id }
  })

  // Create menu items
  for (const item of menuItems) {
    await prisma.menuItem.create({
      data: {
        restaurant_id: restaurant.id,
        name: item.name,
        price: item.price,
        description: item.description,
        category: item.category,
        sort_order: item.sort_order,
        is_active: true,
        in_stock: true,
        customizations: item.customizations ?? Prisma.DbNull
      }
    })
  }
  console.log(`Created ${menuItems.length} menu items`)

  // 4. Set highlight items (first 4 items)
  const highlights = await prisma.menuItem.findMany({
    where: { restaurant_id: restaurant.id },
    take: 4,
    orderBy: { id: 'asc' }
  })

  await prisma.restaurant.update({
    where: { id: restaurant.id },
    data: {
      highlight_item_ids: highlights.map(h => h.id)
    }
  })
  console.log('Set highlight items')

  console.log('\n✅ Seed complete!')
  console.log('\nTest the checkout flow:')
  console.log(`  1. Visit: http://localhost:3000/golden-dragon-kitchen`)
  console.log('  2. Add items to cart')
  console.log('  3. Click checkout')
  console.log('  4. Use test card: 4242 4242 4242 4242')
  console.log('\nAdmin credentials: admin / admin123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
