import bcrypt from 'bcrypt'
import 'dotenv/config'
import { prisma } from '../lib/db'

async function main() {
  console.log('🌱 Seeding database...')

  // Initialize Platform Settings (singleton)
  const settings = await prisma.platformSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      commission_percent: 15.0,
      admin_emails: []  // Add your email here after setting up Google OAuth
    }
  })
  console.log('✅ Platform settings initialized:', `${settings.commission_percent}% commission`)

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password_hash: adminPassword,
      role: 'admin',
    },
  })
  console.log('✅ Admin user created:', admin.username)

  // Create Demo Restaurant: "The Golden Fork"
  const restaurant = await prisma.restaurant.upsert({
    where: { slug: 'the-golden-fork' },
    update: {
      name: 'The Golden Fork',
      address: '123 Culinary Street, Foodie District, NY 10001',
      phone: '(555) 123-4567',
      email: 'hello@thegoldenfork.com',
      description: 'Award-winning American bistro featuring farm-to-table cuisine with a modern twist. Our chefs craft each dish using locally-sourced ingredients to deliver an unforgettable dining experience.',
      hours: {
        monday: '11:00 AM - 10:00 PM',
        tuesday: '11:00 AM - 10:00 PM',
        wednesday: '11:00 AM - 10:00 PM',
        thursday: '11:00 AM - 11:00 PM',
        friday: '11:00 AM - 11:00 PM',
        saturday: '10:00 AM - 11:00 PM',
        sunday: '10:00 AM - 9:00 PM'
      },
      banner_image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop',
      category_order: ['Starters', 'Salads', 'Burgers & Sandwiches', 'Mains', 'Sides', 'Desserts', 'Beverages'],
      ordering_paused: false,
      notification_sound: true,
      notification_browser: true,
      order_lead_time_minutes: 20
    },
    create: {
      name: 'The Golden Fork',
      slug: 'the-golden-fork',
      address: '123 Culinary Street, Foodie District, NY 10001',
      phone: '(555) 123-4567',
      email: 'hello@thegoldenfork.com',
      description: 'Award-winning American bistro featuring farm-to-table cuisine with a modern twist. Our chefs craft each dish using locally-sourced ingredients to deliver an unforgettable dining experience.',
      hours: {
        monday: '11:00 AM - 10:00 PM',
        tuesday: '11:00 AM - 10:00 PM',
        wednesday: '11:00 AM - 10:00 PM',
        thursday: '11:00 AM - 11:00 PM',
        friday: '11:00 AM - 11:00 PM',
        saturday: '10:00 AM - 11:00 PM',
        sunday: '10:00 AM - 9:00 PM'
      },
      banner_image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop',
      category_order: ['Starters', 'Salads', 'Burgers & Sandwiches', 'Mains', 'Sides', 'Desserts', 'Beverages'],
      ordering_paused: false,
      notification_sound: true,
      notification_browser: true,
      order_lead_time_minutes: 20
    }
  })
  console.log('✅ Restaurant created:', restaurant.name)

  // Create restaurant staff user
  const staffPassword = await bcrypt.hash('staff123', 10)
  const staff = await prisma.user.upsert({
    where: { username: 'goldenfork' },
    update: {
      password_hash: staffPassword,
      restaurant_id: restaurant.id
    },
    create: {
      username: 'goldenfork',
      password_hash: staffPassword,
      role: 'restaurant',
      restaurant_id: restaurant.id
    }
  })
  console.log('✅ Staff user created:', staff.username)

  // Delete existing menu items for this restaurant (for clean re-seed)
  await prisma.menuItem.deleteMany({
    where: { restaurant_id: restaurant.id }
  })

  // ============================================
  // MENU ITEMS
  // ============================================

  const menuItems = [
    // -------------------- STARTERS --------------------
    {
      name: 'Crispy Calamari',
      price: 14.99,
      description: 'Tender calamari rings lightly breaded and fried to golden perfection. Served with house-made marinara and garlic aioli.',
      category: 'Starters',
      image_url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&h=400&fit=crop',
      sort_order: 1,
      customizations: [
        {
          id: 'cal-sauce',
          name: 'Extra Dipping Sauce',
          selection_type: 'multiple',
          required: false,
          options: [
            { id: 'cal-marinara', label: 'Extra Marinara', price_delta: 0.99 },
            { id: 'cal-aioli', label: 'Extra Garlic Aioli', price_delta: 0.99 },
            { id: 'cal-ranch', label: 'Ranch', price_delta: 0.99 }
          ]
        }
      ]
    },
    {
      name: 'Loaded Nachos',
      price: 13.99,
      description: 'Crispy tortilla chips piled high with seasoned beef, melted cheddar, jalapeños, pico de gallo, sour cream, and guacamole.',
      category: 'Starters',
      image_url: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=600&h=400&fit=crop',
      sort_order: 2,
      customizations: [
        {
          id: 'nacho-protein',
          name: 'Protein Choice',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'nacho-beef', label: 'Seasoned Beef', price_delta: 0 },
            { id: 'nacho-chicken', label: 'Grilled Chicken', price_delta: 0 },
            { id: 'nacho-carnitas', label: 'Pulled Pork Carnitas', price_delta: 2.00 }
          ]
        },
        {
          id: 'nacho-extras',
          name: 'Add Extras',
          selection_type: 'multiple',
          required: false,
          options: [
            { id: 'nacho-guac', label: 'Extra Guacamole', price_delta: 2.49 },
            { id: 'nacho-cheese', label: 'Extra Cheese', price_delta: 1.49 },
            { id: 'nacho-jalapeno', label: 'Extra Jalapeños', price_delta: 0.99 }
          ]
        }
      ]
    },
    {
      name: 'Spinach Artichoke Dip',
      price: 11.99,
      description: 'Creamy blend of spinach, artichoke hearts, and three cheeses. Served warm with toasted baguette slices.',
      category: 'Starters',
      image_url: 'https://images.unsplash.com/photo-1576506295286-5cda18df43e7?w=600&h=400&fit=crop',
      sort_order: 3,
      customizations: null
    },
    {
      name: 'Chicken Wings',
      price: 15.99,
      description: 'A full pound of jumbo wings, crispy fried and tossed in your choice of sauce. Served with celery and blue cheese.',
      category: 'Starters',
      image_url: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&h=400&fit=crop',
      sort_order: 4,
      customizations: [
        {
          id: 'wing-sauce',
          name: 'Wing Sauce',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'wing-buffalo', label: 'Classic Buffalo', price_delta: 0 },
            { id: 'wing-bbq', label: 'Honey BBQ', price_delta: 0 },
            { id: 'wing-garlic', label: 'Garlic Parmesan', price_delta: 0 },
            { id: 'wing-teriyaki', label: 'Asian Teriyaki', price_delta: 0 },
            { id: 'wing-lemon', label: 'Lemon Pepper (Dry)', price_delta: 0 }
          ]
        },
        {
          id: 'wing-heat',
          name: 'Heat Level',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'wing-mild', label: 'Mild', price_delta: 0 },
            { id: 'wing-medium', label: 'Medium', price_delta: 0 },
            { id: 'wing-hot', label: 'Hot', price_delta: 0 },
            { id: 'wing-xhot', label: 'Extra Hot 🔥', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Bruschetta Trio',
      price: 10.99,
      description: 'Three toasted ciabatta slices topped with fresh tomato basil, roasted red pepper, and olive tapenade.',
      category: 'Starters',
      image_url: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=600&h=400&fit=crop',
      sort_order: 5,
      customizations: null
    },

    // -------------------- SALADS --------------------
    {
      name: 'Classic Caesar Salad',
      price: 12.99,
      description: 'Crisp romaine lettuce, shaved parmesan, garlic croutons, and our house-made Caesar dressing.',
      category: 'Salads',
      image_url: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=600&h=400&fit=crop',
      sort_order: 1,
      customizations: [
        {
          id: 'caesar-protein',
          name: 'Add Protein',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'caesar-none', label: 'No Protein', price_delta: 0 },
            { id: 'caesar-chicken', label: 'Grilled Chicken', price_delta: 4.99 },
            { id: 'caesar-shrimp', label: 'Grilled Shrimp', price_delta: 6.99 },
            { id: 'caesar-salmon', label: 'Grilled Salmon', price_delta: 8.99 }
          ]
        }
      ]
    },
    {
      name: 'Garden Fresh Salad',
      price: 10.99,
      description: 'Mixed greens, cherry tomatoes, cucumber, red onion, carrots, and your choice of dressing.',
      category: 'Salads',
      image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop',
      sort_order: 2,
      customizations: [
        {
          id: 'garden-dressing',
          name: 'Dressing',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'dress-ranch', label: 'Ranch', price_delta: 0 },
            { id: 'dress-italian', label: 'Italian Vinaigrette', price_delta: 0 },
            { id: 'dress-balsamic', label: 'Balsamic Vinaigrette', price_delta: 0 },
            { id: 'dress-honey', label: 'Honey Mustard', price_delta: 0 },
            { id: 'dress-blue', label: 'Blue Cheese', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Cobb Salad',
      price: 16.99,
      description: 'Grilled chicken, bacon, hard-boiled egg, avocado, tomatoes, blue cheese crumbles over mixed greens.',
      category: 'Salads',
      image_url: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&h=400&fit=crop',
      sort_order: 3,
      customizations: [
        {
          id: 'cobb-dressing',
          name: 'Dressing',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'cobb-ranch', label: 'Ranch', price_delta: 0 },
            { id: 'cobb-blue', label: 'Blue Cheese', price_delta: 0 },
            { id: 'cobb-balsamic', label: 'Balsamic Vinaigrette', price_delta: 0 }
          ]
        }
      ]
    },

    // -------------------- BURGERS & SANDWICHES --------------------
    {
      name: 'The Golden Fork Burger',
      price: 17.99,
      description: 'Our signature half-pound Angus beef patty with aged cheddar, caramelized onions, house sauce, lettuce, and tomato on a brioche bun.',
      category: 'Burgers & Sandwiches',
      image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop',
      sort_order: 1,
      customizations: [
        {
          id: 'burger-temp',
          name: 'Cooking Temperature',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'temp-mr', label: 'Medium Rare', price_delta: 0 },
            { id: 'temp-m', label: 'Medium', price_delta: 0 },
            { id: 'temp-mw', label: 'Medium Well', price_delta: 0 },
            { id: 'temp-w', label: 'Well Done', price_delta: 0 }
          ]
        },
        {
          id: 'burger-toppings',
          name: 'Add Toppings',
          selection_type: 'multiple',
          required: false,
          options: [
            { id: 'top-bacon', label: 'Applewood Bacon', price_delta: 2.49 },
            { id: 'top-egg', label: 'Fried Egg', price_delta: 1.99 },
            { id: 'top-avo', label: 'Fresh Avocado', price_delta: 2.49 },
            { id: 'top-mushroom', label: 'Sautéed Mushrooms', price_delta: 1.99 },
            { id: 'top-jalapeno', label: 'Jalapeños', price_delta: 0.99 }
          ]
        },
        {
          id: 'burger-cheese',
          name: 'Cheese Upgrade',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'cheese-none', label: 'Keep Aged Cheddar', price_delta: 0 },
            { id: 'cheese-swiss', label: 'Swiss', price_delta: 0 },
            { id: 'cheese-pepper', label: 'Pepper Jack', price_delta: 0 },
            { id: 'cheese-blue', label: 'Blue Cheese', price_delta: 1.00 }
          ]
        }
      ]
    },
    {
      name: 'BBQ Bacon Burger',
      price: 18.99,
      description: 'Juicy Angus patty topped with crispy bacon, onion rings, cheddar cheese, and tangy BBQ sauce.',
      category: 'Burgers & Sandwiches',
      image_url: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&h=400&fit=crop',
      sort_order: 2,
      customizations: [
        {
          id: 'bbq-temp',
          name: 'Cooking Temperature',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'bbq-mr', label: 'Medium Rare', price_delta: 0 },
            { id: 'bbq-m', label: 'Medium', price_delta: 0 },
            { id: 'bbq-mw', label: 'Medium Well', price_delta: 0 },
            { id: 'bbq-w', label: 'Well Done', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Grilled Chicken Sandwich',
      price: 15.99,
      description: 'Herb-marinated grilled chicken breast with provolone, roasted red peppers, arugula, and basil pesto mayo.',
      category: 'Burgers & Sandwiches',
      image_url: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600&h=400&fit=crop',
      sort_order: 3,
      customizations: null
    },
    {
      name: 'Classic Club Sandwich',
      price: 14.99,
      description: 'Triple-decker with roasted turkey, ham, bacon, lettuce, tomato, and mayo on toasted sourdough.',
      category: 'Burgers & Sandwiches',
      image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&h=400&fit=crop',
      sort_order: 4,
      customizations: [
        {
          id: 'club-bread',
          name: 'Bread Choice',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'bread-sour', label: 'Sourdough', price_delta: 0 },
            { id: 'bread-wheat', label: 'Whole Wheat', price_delta: 0 },
            { id: 'bread-rye', label: 'Rye', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Veggie Burger',
      price: 15.99,
      description: 'House-made black bean and quinoa patty with avocado, sprouts, tomato, and chipotle aioli.',
      category: 'Burgers & Sandwiches',
      image_url: 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=600&h=400&fit=crop',
      sort_order: 5,
      customizations: null
    },
    {
      name: 'Philly Cheesesteak',
      price: 16.99,
      description: 'Thinly sliced ribeye with sautéed peppers, onions, and melted provolone on a hoagie roll.',
      category: 'Burgers & Sandwiches',
      image_url: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600&h=400&fit=crop',
      sort_order: 6,
      customizations: [
        {
          id: 'philly-cheese',
          name: 'Cheese Style',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'philly-prov', label: 'Provolone', price_delta: 0 },
            { id: 'philly-whiz', label: 'Cheese Whiz', price_delta: 0 },
            { id: 'philly-amer', label: 'American', price_delta: 0 }
          ]
        },
        {
          id: 'philly-extras',
          name: 'Add Extras',
          selection_type: 'multiple',
          required: false,
          options: [
            { id: 'philly-mush', label: 'Extra Mushrooms', price_delta: 1.49 },
            { id: 'philly-pep', label: 'Hot Peppers', price_delta: 0.99 }
          ]
        }
      ]
    },

    // -------------------- MAINS --------------------
    {
      name: 'Grilled Atlantic Salmon',
      price: 26.99,
      description: 'Fresh Atlantic salmon fillet with lemon dill butter, served with roasted vegetables and wild rice.',
      category: 'Mains',
      image_url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&h=400&fit=crop',
      sort_order: 1,
      customizations: [
        {
          id: 'salmon-cook',
          name: 'Cooking Preference',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'salmon-medium', label: 'Medium (Pink Center)', price_delta: 0 },
            { id: 'salmon-well', label: 'Well Done', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'NY Strip Steak',
      price: 32.99,
      description: '12oz USDA Prime NY strip, char-grilled to perfection. Served with garlic mashed potatoes and asparagus.',
      category: 'Mains',
      image_url: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=600&h=400&fit=crop',
      sort_order: 2,
      customizations: [
        {
          id: 'steak-temp',
          name: 'Cooking Temperature',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'steak-rare', label: 'Rare', price_delta: 0 },
            { id: 'steak-mr', label: 'Medium Rare', price_delta: 0 },
            { id: 'steak-m', label: 'Medium', price_delta: 0 },
            { id: 'steak-mw', label: 'Medium Well', price_delta: 0 },
            { id: 'steak-w', label: 'Well Done', price_delta: 0 }
          ]
        },
        {
          id: 'steak-sauce',
          name: 'Steak Sauce',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'sauce-none', label: 'No Sauce', price_delta: 0 },
            { id: 'sauce-pepper', label: 'Peppercorn Cream', price_delta: 2.99 },
            { id: 'sauce-red', label: 'Red Wine Reduction', price_delta: 2.99 },
            { id: 'sauce-blue', label: 'Blue Cheese Butter', price_delta: 3.49 }
          ]
        }
      ]
    },
    {
      name: 'Chicken Parmesan',
      price: 21.99,
      description: 'Breaded chicken breast topped with marinara and melted mozzarella. Served over spaghetti.',
      category: 'Mains',
      image_url: 'https://images.unsplash.com/photo-1632778149955-e80f8ceca2e8?w=600&h=400&fit=crop',
      sort_order: 3,
      customizations: [
        {
          id: 'chick-pasta',
          name: 'Pasta Choice',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'pasta-spag', label: 'Spaghetti', price_delta: 0 },
            { id: 'pasta-penne', label: 'Penne', price_delta: 0 },
            { id: 'pasta-ling', label: 'Linguine', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Fish & Chips',
      price: 18.99,
      description: 'Beer-battered Atlantic cod with crispy fries, coleslaw, and house-made tartar sauce.',
      category: 'Mains',
      image_url: 'https://images.unsplash.com/photo-1579208030886-b1a5b0107f87?w=600&h=400&fit=crop',
      sort_order: 4,
      customizations: null
    },
    {
      name: 'Shrimp Scampi',
      price: 23.99,
      description: 'Jumbo shrimp sautéed in garlic butter and white wine, tossed with linguine and fresh herbs.',
      category: 'Mains',
      image_url: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600&h=400&fit=crop',
      sort_order: 5,
      customizations: null
    },
    {
      name: 'BBQ Baby Back Ribs',
      price: 27.99,
      description: 'Full rack of tender baby back ribs slow-smoked and glazed with our signature BBQ sauce. Served with fries and coleslaw.',
      category: 'Mains',
      image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=400&fit=crop',
      sort_order: 6,
      customizations: [
        {
          id: 'ribs-size',
          name: 'Portion Size',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'ribs-full', label: 'Full Rack', price_delta: 0 },
            { id: 'ribs-half', label: 'Half Rack', price_delta: -8.00 }
          ]
        }
      ]
    },

    // -------------------- SIDES --------------------
    {
      name: 'French Fries',
      price: 4.99,
      description: 'Crispy golden fries seasoned with our special blend.',
      category: 'Sides',
      image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&h=400&fit=crop',
      sort_order: 1,
      customizations: [
        {
          id: 'fry-style',
          name: 'Fry Style',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'fry-reg', label: 'Regular', price_delta: 0 },
            { id: 'fry-loaded', label: 'Loaded (Cheese & Bacon)', price_delta: 3.99 },
            { id: 'fry-truffle', label: 'Truffle Parmesan', price_delta: 2.99 }
          ]
        }
      ]
    },
    {
      name: 'Sweet Potato Fries',
      price: 5.99,
      description: 'Crispy sweet potato fries served with chipotle aioli.',
      category: 'Sides',
      image_url: 'https://images.unsplash.com/photo-1529589510304-b7e994a92f60?w=600&h=400&fit=crop',
      sort_order: 2,
      customizations: null
    },
    {
      name: 'Onion Rings',
      price: 5.99,
      description: 'Thick-cut onion rings in a crispy beer batter.',
      category: 'Sides',
      image_url: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=600&h=400&fit=crop',
      sort_order: 3,
      customizations: null
    },
    {
      name: 'Garlic Mashed Potatoes',
      price: 5.49,
      description: 'Creamy mashed potatoes with roasted garlic and butter.',
      category: 'Sides',
      image_url: 'https://images.unsplash.com/photo-1591299177061-2151c67f8f76?w=600&h=400&fit=crop',
      sort_order: 4,
      customizations: null
    },
    {
      name: 'Seasonal Vegetables',
      price: 4.99,
      description: 'Chef\'s selection of roasted seasonal vegetables.',
      category: 'Sides',
      image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&h=400&fit=crop',
      sort_order: 5,
      customizations: null
    },
    {
      name: 'Caesar Side Salad',
      price: 5.99,
      description: 'A smaller portion of our classic Caesar salad.',
      category: 'Sides',
      image_url: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?w=600&h=400&fit=crop',
      sort_order: 6,
      customizations: null
    },
    {
      name: 'Mac & Cheese',
      price: 6.99,
      description: 'Creamy three-cheese macaroni baked to perfection.',
      category: 'Sides',
      image_url: 'https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?w=600&h=400&fit=crop',
      sort_order: 7,
      customizations: [
        {
          id: 'mac-add',
          name: 'Add-Ons',
          selection_type: 'multiple',
          required: false,
          options: [
            { id: 'mac-bacon', label: 'Bacon Bits', price_delta: 1.99 },
            { id: 'mac-truffle', label: 'Truffle Oil', price_delta: 2.49 },
            { id: 'mac-jalapeno', label: 'Jalapeños', price_delta: 0.99 }
          ]
        }
      ]
    },

    // -------------------- DESSERTS --------------------
    {
      name: 'New York Cheesecake',
      price: 8.99,
      description: 'Rich and creamy classic cheesecake with graham cracker crust, topped with fresh berry compote.',
      category: 'Desserts',
      image_url: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&h=400&fit=crop',
      sort_order: 1,
      customizations: [
        {
          id: 'cheese-top',
          name: 'Topping',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'top-berry', label: 'Berry Compote', price_delta: 0 },
            { id: 'top-choc', label: 'Chocolate Drizzle', price_delta: 0 },
            { id: 'top-caramel', label: 'Salted Caramel', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Chocolate Lava Cake',
      price: 9.99,
      description: 'Warm chocolate cake with a molten center, served with vanilla ice cream and raspberry sauce.',
      category: 'Desserts',
      image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&h=400&fit=crop',
      sort_order: 2,
      customizations: null
    },
    {
      name: 'Apple Pie à la Mode',
      price: 7.99,
      description: 'Warm apple pie with cinnamon and a scoop of vanilla ice cream.',
      category: 'Desserts',
      image_url: 'https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?w=600&h=400&fit=crop',
      sort_order: 3,
      customizations: null
    },
    {
      name: 'Tiramisu',
      price: 8.99,
      description: 'Classic Italian dessert with layers of espresso-soaked ladyfingers and mascarpone cream.',
      category: 'Desserts',
      image_url: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&h=400&fit=crop',
      sort_order: 4,
      customizations: null
    },
    {
      name: 'Ice Cream Sundae',
      price: 6.99,
      description: 'Three scoops of premium ice cream with your choice of toppings.',
      category: 'Desserts',
      image_url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&h=400&fit=crop',
      sort_order: 5,
      customizations: [
        {
          id: 'sundae-flavor',
          name: 'Ice Cream Flavors (Pick 3)',
          selection_type: 'multiple',
          required: true,
          options: [
            { id: 'ic-vanilla', label: 'Vanilla', price_delta: 0 },
            { id: 'ic-choc', label: 'Chocolate', price_delta: 0 },
            { id: 'ic-straw', label: 'Strawberry', price_delta: 0 },
            { id: 'ic-mint', label: 'Mint Chip', price_delta: 0 },
            { id: 'ic-cookie', label: 'Cookies & Cream', price_delta: 0 }
          ]
        },
        {
          id: 'sundae-top',
          name: 'Toppings',
          selection_type: 'multiple',
          required: false,
          options: [
            { id: 'st-fudge', label: 'Hot Fudge', price_delta: 0.99 },
            { id: 'st-caramel', label: 'Caramel', price_delta: 0.99 },
            { id: 'st-whip', label: 'Whipped Cream', price_delta: 0.49 },
            { id: 'st-nuts', label: 'Chopped Nuts', price_delta: 0.79 },
            { id: 'st-cherry', label: 'Cherry on Top', price_delta: 0 }
          ]
        }
      ]
    },

    // -------------------- BEVERAGES --------------------
    {
      name: 'Soft Drinks',
      price: 2.99,
      description: 'Coca-Cola, Diet Coke, Sprite, Fanta, or Ginger Ale.',
      category: 'Beverages',
      image_url: 'https://images.unsplash.com/photo-1581006852262-e4307cf6283a?w=600&h=400&fit=crop',
      sort_order: 1,
      customizations: [
        {
          id: 'soda-choice',
          name: 'Choose Drink',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'soda-coke', label: 'Coca-Cola', price_delta: 0 },
            { id: 'soda-diet', label: 'Diet Coke', price_delta: 0 },
            { id: 'soda-sprite', label: 'Sprite', price_delta: 0 },
            { id: 'soda-fanta', label: 'Fanta Orange', price_delta: 0 },
            { id: 'soda-ginger', label: 'Ginger Ale', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Fresh Lemonade',
      price: 3.99,
      description: 'House-made lemonade with fresh-squeezed lemons.',
      category: 'Beverages',
      image_url: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600&h=400&fit=crop',
      sort_order: 2,
      customizations: [
        {
          id: 'lemon-flavor',
          name: 'Flavor',
          selection_type: 'single',
          required: false,
          options: [
            { id: 'lemon-reg', label: 'Classic', price_delta: 0 },
            { id: 'lemon-straw', label: 'Strawberry', price_delta: 0.50 },
            { id: 'lemon-rasp', label: 'Raspberry', price_delta: 0.50 },
            { id: 'lemon-mango', label: 'Mango', price_delta: 0.50 }
          ]
        }
      ]
    },
    {
      name: 'Iced Tea',
      price: 2.99,
      description: 'Freshly brewed iced tea, sweetened or unsweetened.',
      category: 'Beverages',
      image_url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=400&fit=crop',
      sort_order: 3,
      customizations: [
        {
          id: 'tea-sweet',
          name: 'Sweetness',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'tea-unsweet', label: 'Unsweetened', price_delta: 0 },
            { id: 'tea-sweet', label: 'Sweetened', price_delta: 0 },
            { id: 'tea-half', label: 'Half & Half', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Coffee',
      price: 2.99,
      description: 'Fresh-brewed premium coffee.',
      category: 'Beverages',
      image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop',
      sort_order: 4,
      customizations: [
        {
          id: 'coffee-type',
          name: 'Style',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'coffee-reg', label: 'Regular', price_delta: 0 },
            { id: 'coffee-decaf', label: 'Decaf', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Milkshake',
      price: 6.99,
      description: 'Thick and creamy old-fashioned milkshake.',
      category: 'Beverages',
      image_url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&h=400&fit=crop',
      sort_order: 5,
      customizations: [
        {
          id: 'shake-flavor',
          name: 'Flavor',
          selection_type: 'single',
          required: true,
          options: [
            { id: 'shake-choc', label: 'Chocolate', price_delta: 0 },
            { id: 'shake-van', label: 'Vanilla', price_delta: 0 },
            { id: 'shake-straw', label: 'Strawberry', price_delta: 0 },
            { id: 'shake-oreo', label: 'Cookies & Cream', price_delta: 1.00 },
            { id: 'shake-pb', label: 'Peanut Butter', price_delta: 1.00 }
          ]
        },
        {
          id: 'shake-add',
          name: 'Add-Ins',
          selection_type: 'multiple',
          required: false,
          options: [
            { id: 'shake-malt', label: 'Make it a Malt', price_delta: 0.99 },
            { id: 'shake-whip', label: 'Extra Whipped Cream', price_delta: 0.49 },
            { id: 'shake-cherry', label: 'Cherry on Top', price_delta: 0 }
          ]
        }
      ]
    },
    {
      name: 'Sparkling Water',
      price: 2.49,
      description: 'San Pellegrino sparkling mineral water.',
      category: 'Beverages',
      image_url: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=600&h=400&fit=crop',
      sort_order: 6,
      customizations: null
    }
  ]

  // Create all menu items
  for (const item of menuItems) {
    await prisma.menuItem.create({
      data: {
        restaurant_id: restaurant.id,
        name: item.name,
        price: item.price,
        description: item.description,
        category: item.category,
        image_url: item.image_url,
        is_active: true,
        in_stock: true,
        sort_order: item.sort_order,
        customizations: item.customizations ?? undefined
      }
    })
  }
  console.log(`✅ Created ${menuItems.length} menu items`)

  // Set highlight items (popular items to feature)
  const highlightItems = await prisma.menuItem.findMany({
    where: {
      restaurant_id: restaurant.id,
      name: {
        in: ['The Golden Fork Burger', 'Crispy Calamari', 'Chicken Wings', 'NY Strip Steak', 'Chocolate Lava Cake']
      }
    }
  })

  await prisma.restaurant.update({
    where: { id: restaurant.id },
    data: {
      highlight_item_ids: highlightItems.map(item => item.id)
    }
  })
  console.log(`✅ Set ${highlightItems.length} highlight items`)

  console.log('')
  console.log('🎉 Seed complete!')
  console.log('')
  console.log('📋 Demo Restaurant Details:')
  console.log('   Name: The Golden Fork')
  console.log('   URL: /the-golden-fork')
  console.log('')
  console.log('👤 Restaurant Staff Login:')
  console.log('   Username: goldenfork')
  console.log('   Password: staff123')
  console.log('')
  console.log('👤 Admin Login:')
  console.log('   Username: admin')
  console.log('   Password: admin123')
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
