import { RestaurantSidebar } from './components/RestaurantSidebar';
import { OrdersPage } from './components/OrdersPage';

export default function App() {
  return (
    <div className="flex h-screen bg-gray-50">
      <RestaurantSidebar />
      <OrdersPage />
    </div>
  );
}