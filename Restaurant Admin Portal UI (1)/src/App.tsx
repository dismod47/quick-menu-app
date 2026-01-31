import { AdminSidebar } from './components/AdminSidebar';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <AdminDashboard />
    </div>
  );
}
