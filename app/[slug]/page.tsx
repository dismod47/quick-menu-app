import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { formatPrice } from '@/lib/utils';
import MenuSection from '@/components/menu/MenuSection';
import { HoursDisplay } from '@/components/menu/HoursDisplay';

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface CustomizationOption {
  id: string;
  label: string;
  price_delta: number;
}

interface CustomizationGroup {
  id: string;
  name: string;
  selection_type: 'single' | 'multiple';
  required: boolean;
  options: CustomizationOption[];
}

interface MenuItem {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  description: string | null;
  category: string | null;
  is_active: boolean;
  in_stock: boolean;
  sort_order: number;
  customizations: CustomizationGroup[] | null;
}

interface Restaurant {
  id: number;
  name: string;
  slug: string;
  status: string;  // "active" or "suspended"
  address: string | null;
  phone: string | null;
  description: string | null;
  hours: Record<string, string> | null;
  banner_image_url: string | null;
  highlight_item_ids: number[] | null;
  category_order: string[] | null;
  ordering_paused: boolean;
  ordering_paused_message: string | null;
  order_lead_time_minutes: number;
  menu_items: MenuItem[];
}

// Group items by category
function groupByCategory(items: MenuItem[], categoryOrder: string[] | null) {
  const groups: Record<string, MenuItem[]> = {};

  // Only show active items
  const activeItems = items.filter(item => item.is_active !== false);

  activeItems.forEach(item => {
    const cat = item.category || 'Other';
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(item);
  });

  // Sort items within each category
  Object.values(groups).forEach(categoryItems => {
    categoryItems.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  });

  // Get ordered categories
  let orderedCategories: string[];
  if (categoryOrder && categoryOrder.length > 0) {
    orderedCategories = [...categoryOrder];
    // Add any categories not in the order
    Object.keys(groups).forEach(cat => {
      if (!orderedCategories.includes(cat)) {
        orderedCategories.push(cat);
      }
    });
  } else {
    orderedCategories = Object.keys(groups).sort();
  }

  return orderedCategories
    .filter(cat => groups[cat] && groups[cat].length > 0)
    .map(cat => ({ name: cat, items: groups[cat] }));
}

export default async function RestaurantMenuPage({ params }: PageProps) {
  const { slug } = await params;

  const restaurant = await prisma.restaurant.findUnique({
    where: { slug },
    include: {
      menu_items: {
        orderBy: [
          { sort_order: 'asc' },
          { name: 'asc' }
        ]
      }
    }
  }) as Restaurant | null;

  if (!restaurant) {
    notFound();
  }

  // Check if restaurant is suspended
  if (restaurant.status === 'suspended') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-neutral-100 flex items-center justify-center">
            <svg className="w-10 h-10 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-neutral-900 mb-3">Temporarily Unavailable</h1>
          <p className="text-neutral-600 max-w-md mx-auto">
            This restaurant is currently not accepting orders. Please check back later.
          </p>
        </div>
      </div>
    );
  }

  // Parse JSON fields (stored as strings in SQLite)
  const categoryOrder = typeof restaurant.category_order === 'string'
    ? JSON.parse(restaurant.category_order) as string[]
    : (restaurant.category_order as string[] | null);

  const highlightIdsRaw = typeof restaurant.highlight_item_ids === 'string'
    ? JSON.parse(restaurant.highlight_item_ids) as number[]
    : (restaurant.highlight_item_ids as number[] | null);
  const highlightIds = highlightIdsRaw || [];

  const categoryGroups = groupByCategory(restaurant.menu_items, categoryOrder);

  // Get highlight items, preserving order from highlight_item_ids
  const activeItems = restaurant.menu_items.filter(item => item.is_active !== false);
  const highlightItems = highlightIds
    .map(id => activeItems.find(item => item.id === id))
    .filter((item): item is MenuItem => item !== undefined);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <header id="hero-section" className="relative">
        {/* Banner Image */}
        {restaurant.banner_image_url ? (
          <div className="h-[280px] md:h-[360px] relative overflow-hidden">
            <img
              src={restaurant.banner_image_url}
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          </div>
        ) : (
          <div className="h-[200px] md:h-[280px] bg-gradient-to-br from-neutral-900 to-neutral-800" />
        )}

        {/* Restaurant Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-6">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-white tracking-tight">
              {restaurant.name}
            </h1>
            {restaurant.description && (
              <p className="mt-2 text-white/80 text-sm md:text-base max-w-2xl line-clamp-2">
                {restaurant.description}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Restaurant Meta Bar */}
      <div className="border-b border-neutral-100 bg-white sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-neutral-600">
            {restaurant.hours && (
              <HoursDisplay hours={restaurant.hours as Record<string, string>} />
            )}
            {restaurant.address && (
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{restaurant.address}</span>
              </div>
            )}
            {restaurant.phone && (
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>{restaurant.phone}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {restaurant.menu_items.filter(i => i.is_active !== false).length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-neutral-900 mb-2">Menu Coming Soon</h3>
            <p className="text-neutral-500">We're preparing something delicious. Check back soon.</p>
          </div>
        ) : (
          <MenuSection
            categoryGroups={categoryGroups}
            highlightItems={highlightItems}
            restaurant={{
              id: restaurant.id,
              slug: restaurant.slug,
              name: restaurant.name
            }}
            hours={restaurant.hours}
            orderingPaused={restaurant.ordering_paused}
            orderingPausedMessage={restaurant.ordering_paused_message}
            orderLeadTimeMinutes={restaurant.order_lead_time_minutes}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-100 bg-neutral-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-neutral-900">{restaurant.name}</h3>
            {restaurant.description && (
              <p className="mt-1 text-sm text-neutral-500 max-w-md mx-auto">{restaurant.description}</p>
            )}
            {(restaurant.address || restaurant.phone) && (
              <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm text-neutral-500">
                {restaurant.address && <span>{restaurant.address}</span>}
                {restaurant.phone && <span>{restaurant.phone}</span>}
              </div>
            )}
            <p className="mt-8 text-xs text-neutral-400">
              &copy; {new Date().getFullYear()} {restaurant.name}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
