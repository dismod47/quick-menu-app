import { prisma } from '../lib/db';
import bcrypt from 'bcrypt';

async function main() {
  console.log('Starting database seeding...');

  // Clear existing data
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.user.deleteMany();
  await prisma.restaurant.deleteMany();

  console.log('Cleared existing data');

  // Restaurant 1: Italian Bistro
  const italianBistro = await prisma.restaurant.create({
    data: {
      name: 'Bella Italia',
      slug: 'bella-italia',
    },
  });

  // Create user for Italian Bistro
  const italianPassword = await bcrypt.hash('bella2024', 10);
  await prisma.user.create({
    data: {
      username: 'bella-italia',
      password_hash: italianPassword,
      role: 'restaurant',
      restaurant_id: italianBistro.id,
    },
  });

  // Italian menu items
  await prisma.menuItem.createMany({
    data: [
      {
        restaurant_id: italianBistro.id,
        name: 'Margherita Pizza',
        price: 14.99,
        image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Pepperoni Pizza',
        price: 16.99,
        image_url: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Quattro Formaggi Pizza',
        price: 17.99,
        image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Spaghetti Carbonara',
        price: 15.99,
        image_url: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Fettuccine Alfredo',
        price: 14.99,
        image_url: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Lasagna Bolognese',
        price: 16.99,
        image_url: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Risotto ai Funghi',
        price: 15.99,
        image_url: 'https://images.unsplash.com/photo-1476124369491-c4564e6a1068?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Tiramisu',
        price: 7.99,
        image_url: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Panna Cotta',
        price: 6.99,
        image_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80',
      },
      {
        restaurant_id: italianBistro.id,
        name: 'Bruschetta',
        price: 8.99,
        image_url: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&q=80',
      },
    ],
  });

  console.log('Created Bella Italia with 10 menu items');

  // Restaurant 2: Sushi Paradise
  const sushiParadise = await prisma.restaurant.create({
    data: {
      name: 'Sushi Paradise',
      slug: 'sushi-paradise',
    },
  });

  // Create user for Sushi Paradise
  const sushiPassword = await bcrypt.hash('sushi2024', 10);
  await prisma.user.create({
    data: {
      username: 'sushi-paradise',
      password_hash: sushiPassword,
      role: 'restaurant',
      restaurant_id: sushiParadise.id,
    },
  });

  // Sushi menu items
  await prisma.menuItem.createMany({
    data: [
      {
        restaurant_id: sushiParadise.id,
        name: 'California Roll',
        price: 12.99,
        image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Spicy Tuna Roll',
        price: 14.99,
        image_url: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Dragon Roll',
        price: 16.99,
        image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Salmon Nigiri (6 pcs)',
        price: 13.99,
        image_url: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Tuna Nigiri (6 pcs)',
        price: 15.99,
        image_url: 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Sashimi Platter',
        price: 24.99,
        image_url: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Tempura Udon',
        price: 13.99,
        image_url: 'https://images.unsplash.com/photo-1618841557871-b4664fbf0cb3?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Miso Soup',
        price: 4.99,
        image_url: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Edamame',
        price: 5.99,
        image_url: 'https://images.unsplash.com/photo-1626200419199-391ae4be7a41?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Green Tea Ice Cream',
        price: 6.99,
        image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Gyoza (6 pcs)',
        price: 7.99,
        image_url: 'https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=800&q=80',
      },
      {
        restaurant_id: sushiParadise.id,
        name: 'Rainbow Roll',
        price: 17.99,
        image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&q=80',
      },
    ],
  });

  console.log('Created Sushi Paradise with 12 menu items');

  // Restaurant 3: Burger Haven
  const burgerHaven = await prisma.restaurant.create({
    data: {
      name: 'Burger Haven',
      slug: 'burger-haven',
    },
  });

  // Create user for Burger Haven
  const burgerPassword = await bcrypt.hash('burger2024', 10);
  await prisma.user.create({
    data: {
      username: 'burger-haven',
      password_hash: burgerPassword,
      role: 'restaurant',
      restaurant_id: burgerHaven.id,
    },
  });

  // Burger menu items
  await prisma.menuItem.createMany({
    data: [
      {
        restaurant_id: burgerHaven.id,
        name: 'Classic Cheeseburger',
        price: 11.99,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Bacon BBQ Burger',
        price: 13.99,
        image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Double Smash Burger',
        price: 15.99,
        image_url: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Mushroom Swiss Burger',
        price: 12.99,
        image_url: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Spicy Chicken Burger',
        price: 11.99,
        image_url: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Veggie Burger',
        price: 10.99,
        image_url: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'French Fries',
        price: 4.99,
        image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Sweet Potato Fries',
        price: 5.99,
        image_url: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Onion Rings',
        price: 5.99,
        image_url: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Chicken Wings (8 pcs)',
        price: 10.99,
        image_url: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Caesar Salad',
        price: 8.99,
        image_url: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Milkshake (Chocolate)',
        price: 6.99,
        image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Milkshake (Vanilla)',
        price: 6.99,
        image_url: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=800&q=80',
      },
      {
        restaurant_id: burgerHaven.id,
        name: 'Milkshake (Strawberry)',
        price: 6.99,
        image_url: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?w=800&q=80',
      },
    ],
  });

  console.log('Created Burger Haven with 14 menu items');

  console.log('\n=== SEEDING COMPLETE ===\n');
  console.log('Restaurant Credentials:\n');
  console.log('1. Bella Italia');
  console.log('   Username: bella-italia');
  console.log('   Password: bella2024');
  console.log('   URL: /bella-italia\n');

  console.log('2. Sushi Paradise');
  console.log('   Username: sushi-paradise');
  console.log('   Password: sushi2024');
  console.log('   URL: /sushi-paradise\n');

  console.log('3. Burger Haven');
  console.log('   Username: burger-haven');
  console.log('   Password: burger2024');
  console.log('   URL: /burger-haven\n');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
