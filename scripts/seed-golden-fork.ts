import { prisma } from '../lib/db';
import bcrypt from 'bcrypt';

// Helper to generate customization IDs
const genId = () => Math.random().toString(36).substring(2, 10);

async function main() {
  console.log('Creating The Golden Fork Bistro - Full Featured Demo Restaurant...\n');

  // Check if restaurant already exists
  const existing = await prisma.restaurant.findUnique({
    where: { slug: 'golden-fork-bistro' }
  });

  if (existing) {
    console.log('Restaurant already exists. Deleting and recreating...');
    await prisma.menuItem.deleteMany({ where: { restaurant_id: existing.id } });
    await prisma.user.deleteMany({ where: { restaurant_id: existing.id } });
    await prisma.restaurant.delete({ where: { id: existing.id } });
  }

  // Create the restaurant with full info
  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'The Golden Fork Bistro',
      slug: 'golden-fork-bistro',
      address: '742 Culinary Avenue, Downtown District',
      phone: '(555) 123-4567',
      description: 'A modern American bistro offering a curated selection of comfort classics and innovative dishes. Fresh ingredients, bold flavors, and warm hospitality since 2018.',
      hours: JSON.stringify({
        monday: '11:00 AM - 10:00 PM',
        tuesday: '11:00 AM - 10:00 PM',
        wednesday: '11:00 AM - 10:00 PM',
        thursday: '11:00 AM - 11:00 PM',
        friday: '11:00 AM - 11:30 PM',
        saturday: '10:00 AM - 11:30 PM',
        sunday: '10:00 AM - 9:00 PM'
      }),
      category_order: JSON.stringify([
        'Appetizers',
        'Soups & Salads',
        'Main Courses',
        'Seafood',
        'Pasta & Noodles',
        'Desserts',
        'Beverages'
      ])
    }
  });

  console.log(`Created restaurant: ${restaurant.name} (ID: ${restaurant.id})`);

  // Create restaurant user
  const password = await bcrypt.hash('goldenfork2024', 10);
  await prisma.user.create({
    data: {
      username: 'golden-fork-bistro',
      password_hash: password,
      role: 'restaurant',
      restaurant_id: restaurant.id
    }
  });

  // ==================== APPETIZERS ====================
  const appetizers = await prisma.menuItem.createManyAndReturn({
    data: [
      {
        restaurant_id: restaurant.id,
        name: 'Crispy Calamari',
        price: 14.99,
        description: 'Tender squid rings lightly breaded and fried to golden perfection. Served with marinara sauce and lemon aioli.',
        category: 'Appetizers',
        is_active: true,
        sort_order: 0,
        image_url: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Dipping Sauce',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Marinara', price_delta: 0 },
              { id: genId(), label: 'Lemon Aioli', price_delta: 0 },
              { id: genId(), label: 'Spicy Mayo', price_delta: 0.50 },
              { id: genId(), label: 'Tartar Sauce', price_delta: 0 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Truffle Parmesan Fries',
        price: 11.99,
        description: 'Hand-cut fries tossed with truffle oil, fresh parmesan, and herbs. Addictively delicious.',
        category: 'Appetizers',
        is_active: true,
        sort_order: 1,
        image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Add Extra',
            selection_type: 'multiple',
            required: false,
            options: [
              { id: genId(), label: 'Extra Truffle Oil', price_delta: 2.00 },
              { id: genId(), label: 'Extra Parmesan', price_delta: 1.50 },
              { id: genId(), label: 'Bacon Bits', price_delta: 2.50 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Bruschetta Trio',
        price: 12.99,
        description: 'Three toasted ciabatta slices topped with tomato-basil, mushroom-truffle, and olive tapenade.',
        category: 'Appetizers',
        is_active: true,
        sort_order: 2,
        image_url: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Spinach Artichoke Dip',
        price: 13.99,
        description: 'Creamy blend of spinach, artichoke hearts, and three cheeses. Served with warm pita chips.',
        category: 'Appetizers',
        is_active: true,
        sort_order: 3,
        image_url: 'https://images.unsplash.com/photo-1576506295286-5cda18df43e7?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Buffalo Chicken Wings',
        price: 15.99,
        description: 'Crispy jumbo wings tossed in your choice of sauce. Served with celery, carrots, and blue cheese.',
        category: 'Appetizers',
        is_active: true,
        sort_order: 4,
        image_url: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Wing Sauce',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Classic Buffalo', price_delta: 0 },
              { id: genId(), label: 'Honey BBQ', price_delta: 0 },
              { id: genId(), label: 'Garlic Parmesan', price_delta: 0 },
              { id: genId(), label: 'Mango Habanero', price_delta: 0 }
            ]
          },
          {
            id: genId(),
            name: 'Portion Size',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: '8 pieces', price_delta: 0 },
              { id: genId(), label: '12 pieces', price_delta: 5.00 },
              { id: genId(), label: '16 pieces', price_delta: 9.00 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Loaded Potato Skins',
        price: 11.99,
        description: 'Crispy potato halves filled with cheddar, bacon, and chives. Served with sour cream.',
        category: 'Appetizers',
        is_active: true,
        sort_order: 5,
        image_url: 'https://images.unsplash.com/photo-1637361973477-838a0e3100de?w=800&q=80'
      }
    ]
  });

  console.log(`Created ${appetizers.length} Appetizers`);

  // ==================== SOUPS & SALADS ====================
  const soups = await prisma.menuItem.createManyAndReturn({
    data: [
      {
        restaurant_id: restaurant.id,
        name: 'French Onion Soup',
        price: 9.99,
        description: 'Classic caramelized onion soup with a crusty baguette and melted gruyere cheese.',
        category: 'Soups & Salads',
        is_active: true,
        sort_order: 0,
        image_url: 'https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Lobster Bisque',
        price: 12.99,
        description: 'Velvety smooth lobster soup with a hint of sherry and fresh cream.',
        category: 'Soups & Salads',
        is_active: true,
        sort_order: 1,
        image_url: 'https://images.unsplash.com/photo-1594756202469-9ff9799b2e4e?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Caesar Salad',
        price: 11.99,
        description: 'Crisp romaine lettuce with house-made Caesar dressing, parmesan crisps, and garlic croutons.',
        category: 'Soups & Salads',
        is_active: true,
        sort_order: 2,
        image_url: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Add Protein',
            selection_type: 'single',
            required: false,
            options: [
              { id: genId(), label: 'Grilled Chicken', price_delta: 5.00 },
              { id: genId(), label: 'Grilled Shrimp', price_delta: 7.00 },
              { id: genId(), label: 'Grilled Salmon', price_delta: 8.00 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Mediterranean Salad',
        price: 13.99,
        description: 'Mixed greens with cucumber, tomatoes, olives, red onion, feta cheese, and lemon-herb vinaigrette.',
        category: 'Soups & Salads',
        is_active: true,
        sort_order: 3,
        image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Wedge Salad',
        price: 10.99,
        description: 'Iceberg lettuce wedge with bacon, tomatoes, blue cheese crumbles, and creamy blue cheese dressing.',
        category: 'Soups & Salads',
        is_active: true,
        sort_order: 4,
        image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80'
      }
    ]
  });

  console.log(`Created ${soups.length} Soups & Salads`);

  // ==================== MAIN COURSES ====================
  const mains = await prisma.menuItem.createManyAndReturn({
    data: [
      {
        restaurant_id: restaurant.id,
        name: 'Filet Mignon',
        price: 42.99,
        description: '8oz center-cut filet, cooked to perfection. Served with roasted garlic mashed potatoes and seasonal vegetables.',
        category: 'Main Courses',
        is_active: true,
        sort_order: 0,
        image_url: 'https://images.unsplash.com/photo-1558030006-450675393462?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Temperature',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Rare', price_delta: 0 },
              { id: genId(), label: 'Medium Rare', price_delta: 0 },
              { id: genId(), label: 'Medium', price_delta: 0 },
              { id: genId(), label: 'Medium Well', price_delta: 0 },
              { id: genId(), label: 'Well Done', price_delta: 0 }
            ]
          },
          {
            id: genId(),
            name: 'Add-ons',
            selection_type: 'multiple',
            required: false,
            options: [
              { id: genId(), label: 'Blue Cheese Crust', price_delta: 4.00 },
              { id: genId(), label: 'Sauteed Mushrooms', price_delta: 3.00 },
              { id: genId(), label: 'Grilled Shrimp (4)', price_delta: 8.00 },
              { id: genId(), label: 'Bearnaise Sauce', price_delta: 2.50 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'NY Strip Steak',
        price: 38.99,
        description: '14oz prime NY strip with herb butter. Served with truffle fries and grilled asparagus.',
        category: 'Main Courses',
        is_active: true,
        sort_order: 1,
        image_url: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Temperature',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Rare', price_delta: 0 },
              { id: genId(), label: 'Medium Rare', price_delta: 0 },
              { id: genId(), label: 'Medium', price_delta: 0 },
              { id: genId(), label: 'Medium Well', price_delta: 0 },
              { id: genId(), label: 'Well Done', price_delta: 0 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Herb Roasted Chicken',
        price: 24.99,
        description: 'Half roasted free-range chicken with herbs de Provence, served with roasted root vegetables.',
        category: 'Main Courses',
        is_active: true,
        sort_order: 2,
        image_url: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Braised Short Ribs',
        price: 32.99,
        description: 'Slow-braised beef short ribs in red wine reduction. Served with creamy polenta and baby carrots.',
        category: 'Main Courses',
        is_active: true,
        sort_order: 3,
        image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Pan-Seared Duck Breast',
        price: 34.99,
        description: 'Crispy duck breast with cherry gastrique, wild rice pilaf, and haricots verts.',
        category: 'Main Courses',
        is_active: true,
        sort_order: 4,
        image_url: 'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'The Golden Burger',
        price: 18.99,
        description: 'Our signature burger with aged cheddar, caramelized onions, bacon, and special sauce on a brioche bun.',
        category: 'Main Courses',
        is_active: true,
        sort_order: 5,
        image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Temperature',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Medium', price_delta: 0 },
              { id: genId(), label: 'Medium Well', price_delta: 0 },
              { id: genId(), label: 'Well Done', price_delta: 0 }
            ]
          },
          {
            id: genId(),
            name: 'Add Extras',
            selection_type: 'multiple',
            required: false,
            options: [
              { id: genId(), label: 'Extra Bacon', price_delta: 2.50 },
              { id: genId(), label: 'Fried Egg', price_delta: 1.50 },
              { id: genId(), label: 'Avocado', price_delta: 2.00 },
              { id: genId(), label: 'Extra Cheese', price_delta: 1.50 }
            ]
          }
        ])
      }
    ]
  });

  console.log(`Created ${mains.length} Main Courses`);

  // ==================== SEAFOOD ====================
  const seafood = await prisma.menuItem.createManyAndReturn({
    data: [
      {
        restaurant_id: restaurant.id,
        name: 'Pan-Seared Salmon',
        price: 28.99,
        description: 'Atlantic salmon with lemon-dill butter sauce, quinoa pilaf, and grilled vegetables.',
        category: 'Seafood',
        is_active: true,
        sort_order: 0,
        image_url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Preparation',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Pan-Seared', price_delta: 0 },
              { id: genId(), label: 'Grilled', price_delta: 0 },
              { id: genId(), label: 'Blackened', price_delta: 0 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Lobster Tail',
        price: 48.99,
        description: 'Cold-water lobster tail with drawn butter, served with twice-baked potato and asparagus.',
        category: 'Seafood',
        is_active: true,
        sort_order: 1,
        image_url: 'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Grilled Shrimp Scampi',
        price: 26.99,
        description: 'Jumbo shrimp in garlic-butter white wine sauce over linguine.',
        category: 'Seafood',
        is_active: true,
        sort_order: 2,
        image_url: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Fish & Chips',
        price: 19.99,
        description: 'Beer-battered cod with hand-cut fries, coleslaw, and house-made tartar sauce.',
        category: 'Seafood',
        is_active: true,
        sort_order: 3,
        image_url: 'https://images.unsplash.com/photo-1579208575657-c595a05383b7?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Seared Ahi Tuna',
        price: 32.99,
        description: 'Sesame-crusted ahi tuna, served rare with wasabi aioli, pickled ginger, and seaweed salad.',
        category: 'Seafood',
        is_active: true,
        sort_order: 4,
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80'
      }
    ]
  });

  console.log(`Created ${seafood.length} Seafood items`);

  // ==================== PASTA & NOODLES ====================
  const pasta = await prisma.menuItem.createManyAndReturn({
    data: [
      {
        restaurant_id: restaurant.id,
        name: 'Fettuccine Alfredo',
        price: 18.99,
        description: 'Classic creamy parmesan sauce over fresh fettuccine pasta.',
        category: 'Pasta & Noodles',
        is_active: true,
        sort_order: 0,
        image_url: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Add Protein',
            selection_type: 'single',
            required: false,
            options: [
              { id: genId(), label: 'Grilled Chicken', price_delta: 5.00 },
              { id: genId(), label: 'Grilled Shrimp', price_delta: 7.00 },
              { id: genId(), label: 'Italian Sausage', price_delta: 5.00 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Spaghetti Bolognese',
        price: 19.99,
        description: 'Traditional meat sauce slow-simmered for hours, served over spaghetti with fresh basil.',
        category: 'Pasta & Noodles',
        is_active: true,
        sort_order: 1,
        image_url: 'https://images.unsplash.com/photo-1622973536968-3ead9e780960?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Mushroom Risotto',
        price: 22.99,
        description: 'Arborio rice slowly cooked with wild mushrooms, white wine, and parmesan.',
        category: 'Pasta & Noodles',
        is_active: true,
        sort_order: 2,
        image_url: 'https://images.unsplash.com/photo-1476124369491-c4564e6a1068?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Lobster Mac & Cheese',
        price: 28.99,
        description: 'Creamy four-cheese sauce with chunks of Maine lobster, topped with herbed breadcrumbs.',
        category: 'Pasta & Noodles',
        is_active: true,
        sort_order: 3,
        image_url: 'https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Penne Arrabbiata',
        price: 16.99,
        description: 'Penne pasta in spicy tomato sauce with garlic, chili flakes, and fresh parsley.',
        category: 'Pasta & Noodles',
        is_active: true,
        sort_order: 4,
        image_url: 'https://images.unsplash.com/photo-1608219992759-8d74ed8d76eb?w=800&q=80'
      }
    ]
  });

  console.log(`Created ${pasta.length} Pasta & Noodles items`);

  // ==================== DESSERTS ====================
  const desserts = await prisma.menuItem.createManyAndReturn({
    data: [
      {
        restaurant_id: restaurant.id,
        name: 'New York Cheesecake',
        price: 9.99,
        description: 'Classic creamy cheesecake with graham cracker crust and fresh berry compote.',
        category: 'Desserts',
        is_active: true,
        sort_order: 0,
        image_url: 'https://images.unsplash.com/photo-1508737027454-e6454ef45afd?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Topping',
            selection_type: 'single',
            required: false,
            options: [
              { id: genId(), label: 'Fresh Berries', price_delta: 0 },
              { id: genId(), label: 'Chocolate Drizzle', price_delta: 0 },
              { id: genId(), label: 'Caramel Sauce', price_delta: 0 },
              { id: genId(), label: 'Whipped Cream', price_delta: 0 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Chocolate Lava Cake',
        price: 10.99,
        description: 'Warm chocolate cake with a molten center, served with vanilla ice cream.',
        category: 'Desserts',
        is_active: true,
        sort_order: 1,
        image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Tiramisu',
        price: 9.99,
        description: 'Layers of espresso-soaked ladyfingers and mascarpone cream, dusted with cocoa.',
        category: 'Desserts',
        is_active: true,
        sort_order: 2,
        image_url: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Creme Brulee',
        price: 8.99,
        description: 'Classic vanilla custard with caramelized sugar crust.',
        category: 'Desserts',
        is_active: true,
        sort_order: 3,
        image_url: 'https://images.unsplash.com/photo-1470124182917-cc6e71b22ecc?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Apple Pie a la Mode',
        price: 8.99,
        description: 'Warm apple pie with cinnamon streusel and vanilla ice cream.',
        category: 'Desserts',
        is_active: true,
        sort_order: 4,
        image_url: 'https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Ice Cream Sundae',
        price: 7.99,
        description: 'Three scoops of premium ice cream with your choice of toppings.',
        category: 'Desserts',
        is_active: true,
        sort_order: 5,
        image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Ice Cream Flavors',
            selection_type: 'multiple',
            required: true,
            options: [
              { id: genId(), label: 'Vanilla', price_delta: 0 },
              { id: genId(), label: 'Chocolate', price_delta: 0 },
              { id: genId(), label: 'Strawberry', price_delta: 0 },
              { id: genId(), label: 'Cookies & Cream', price_delta: 0 }
            ]
          },
          {
            id: genId(),
            name: 'Toppings',
            selection_type: 'multiple',
            required: false,
            options: [
              { id: genId(), label: 'Hot Fudge', price_delta: 1.00 },
              { id: genId(), label: 'Caramel', price_delta: 1.00 },
              { id: genId(), label: 'Whipped Cream', price_delta: 0 },
              { id: genId(), label: 'Crushed Oreos', price_delta: 1.00 },
              { id: genId(), label: 'Sprinkles', price_delta: 0.50 }
            ]
          }
        ])
      }
    ]
  });

  console.log(`Created ${desserts.length} Desserts`);

  // ==================== BEVERAGES ====================
  const beverages = await prisma.menuItem.createManyAndReturn({
    data: [
      {
        restaurant_id: restaurant.id,
        name: 'Fresh Squeezed Lemonade',
        price: 4.99,
        description: 'House-made lemonade with real lemons and a hint of mint.',
        category: 'Beverages',
        is_active: true,
        sort_order: 0,
        image_url: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Flavor',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Classic', price_delta: 0 },
              { id: genId(), label: 'Strawberry', price_delta: 0.50 },
              { id: genId(), label: 'Lavender', price_delta: 0.50 },
              { id: genId(), label: 'Passion Fruit', price_delta: 0.50 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Iced Tea',
        price: 3.99,
        description: 'Freshly brewed black tea served over ice.',
        category: 'Beverages',
        is_active: true,
        sort_order: 1,
        image_url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Sweetness',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Unsweetened', price_delta: 0 },
              { id: genId(), label: 'Lightly Sweet', price_delta: 0 },
              { id: genId(), label: 'Sweet Tea', price_delta: 0 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Espresso',
        price: 3.99,
        description: 'Double shot of rich Italian espresso.',
        category: 'Beverages',
        is_active: true,
        sort_order: 2,
        image_url: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Cappuccino',
        price: 5.99,
        description: 'Espresso with steamed milk and a layer of foam.',
        category: 'Beverages',
        is_active: true,
        sort_order: 3,
        image_url: 'https://images.unsplash.com/photo-1534778101666-5ba6b65e37a9?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Craft Soda',
        price: 3.99,
        description: 'Selection of artisan sodas in unique flavors.',
        category: 'Beverages',
        is_active: true,
        sort_order: 4,
        image_url: 'https://images.unsplash.com/photo-1527960471264-932f39eb5846?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Flavor',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Root Beer', price_delta: 0 },
              { id: genId(), label: 'Ginger Beer', price_delta: 0 },
              { id: genId(), label: 'Black Cherry', price_delta: 0 },
              { id: genId(), label: 'Cream Soda', price_delta: 0 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Milkshake',
        price: 7.99,
        description: 'Thick and creamy milkshake made with premium ice cream.',
        category: 'Beverages',
        is_active: true,
        sort_order: 5,
        image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800&q=80',
        customizations: JSON.stringify([
          {
            id: genId(),
            name: 'Flavor',
            selection_type: 'single',
            required: true,
            options: [
              { id: genId(), label: 'Chocolate', price_delta: 0 },
              { id: genId(), label: 'Vanilla', price_delta: 0 },
              { id: genId(), label: 'Strawberry', price_delta: 0 },
              { id: genId(), label: 'Oreo', price_delta: 1.00 },
              { id: genId(), label: 'Peanut Butter', price_delta: 1.00 }
            ]
          },
          {
            id: genId(),
            name: 'Add-ins',
            selection_type: 'multiple',
            required: false,
            options: [
              { id: genId(), label: 'Whipped Cream', price_delta: 0.50 },
              { id: genId(), label: 'Malt', price_delta: 0.75 },
              { id: genId(), label: 'Extra Thick', price_delta: 0.50 }
            ]
          }
        ])
      },
      {
        restaurant_id: restaurant.id,
        name: 'Soft Drinks',
        price: 2.99,
        description: 'Coca-Cola, Diet Coke, Sprite, or Fanta. Free refills.',
        category: 'Beverages',
        is_active: true,
        sort_order: 6,
        image_url: 'https://images.unsplash.com/photo-1581636625402-2d9c5f4c9ed5?w=800&q=80'
      },
      {
        restaurant_id: restaurant.id,
        name: 'Sparkling Water',
        price: 3.49,
        description: 'San Pellegrino sparkling mineral water.',
        category: 'Beverages',
        is_active: true,
        sort_order: 7,
        image_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&q=80'
      }
    ]
  });

  console.log(`Created ${beverages.length} Beverages`);

  // Set highlight items (featured dishes)
  const allItems = [
    ...appetizers,
    ...soups,
    ...mains,
    ...seafood,
    ...pasta,
    ...desserts,
    ...beverages
  ];

  // Select specific items for highlights
  const highlightNames = [
    'Filet Mignon',
    'Lobster Tail',
    'Chocolate Lava Cake',
    'Crispy Calamari',
    'Lobster Mac & Cheese',
    'The Golden Burger'
  ];

  const highlightIds = allItems
    .filter(item => highlightNames.includes(item.name))
    .map(item => item.id);

  // Update restaurant with highlight IDs
  await prisma.restaurant.update({
    where: { id: restaurant.id },
    data: {
      highlight_item_ids: JSON.stringify(highlightIds)
    }
  });

  console.log(`\nSet ${highlightIds.length} items as highlights`);

  // Summary
  const totalItems = allItems.length;
  const itemsWithCustomizations = allItems.filter(item => item.customizations).length;

  console.log('\n========================================');
  console.log('THE GOLDEN FORK BISTRO - CREATED');
  console.log('========================================\n');
  console.log(`Restaurant ID: ${restaurant.id}`);
  console.log(`Slug: ${restaurant.slug}`);
  console.log(`Total Menu Items: ${totalItems}`);
  console.log(`Items with Customizations: ${itemsWithCustomizations}`);
  console.log(`Highlight Items: ${highlightIds.length}`);
  console.log(`Categories: 7`);
  console.log('\nRestaurant Login Credentials:');
  console.log('  Username: golden-fork-bistro');
  console.log('  Password: goldenfork2024');
  console.log('\nURLs:');
  console.log(`  Menu Editor: /admin/restaurants/${restaurant.id}/menu`);
  console.log('  Public Menu: /golden-fork-bistro');
  console.log('\n========================================\n');
}

main()
  .catch((e) => {
    console.error('Error creating restaurant:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
