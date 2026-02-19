import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Utensils, 
  Scale, 
  Settings, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/log', icon: Utensils, label: 'Log Food' },
  { to: '/weight', icon: Scale, label: 'Weight' },
  { to: '/settings/profile', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const { user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  
  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const closeMobile = () => setIsOpen(false);

  return (
    <>
      {/* Mobile hamburger */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-surface border-b border-border flex items-center px-4 z-50">
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 -ml-2">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <span className="ml-2 font-semibold text-lg">Caloriq</span>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={closeMobile}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-60 bg-surface border-r border-border z-40
        flex flex-col transition-transform duration-200
        md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        pt-14 md:pt-0
      `}>
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-semibold text-primary">Caloriq</h1>
        </div>

        <nav className="flex-1 p-2">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
                           to={to}
              onClick={closeMobile}
 key={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                  isActive 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-muted hover:bg-gray-100 hover:text-text'
                }`
              }
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <p className="text-sm text-muted truncate mb-2">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-muted hover:text-text"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
