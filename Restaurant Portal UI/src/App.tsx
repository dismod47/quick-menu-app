import { RestaurantSidebar } from './components/RestaurantSidebar';
import { RestaurantDashboard } from './components/RestaurantDashboard';

export default function App() {
  return (
    <div className="flex h-screen bg-gray-50">
      <RestaurantSidebar />
      <RestaurantDashboard />
    </div>
  );
}