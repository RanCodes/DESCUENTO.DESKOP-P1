
import React from 'react';
import { 
  Building2, 
  LayoutDashboard, 
  Settings, 
  HelpCircle,
  Percent,
  Search
} from 'lucide-react';

interface SidebarProps {
  activeTab: 'dashboard' | 'companies' | 'explore';
  setActiveTab: (tab: 'dashboard' | 'companies' | 'explore') => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onOpenSettings }) => {
  const menuItems = [
    { id: 'explore', icon: Search, label: 'EXPLORAR' },
    { id: 'companies', icon: Building2, label: 'EMPRESAS' },
    { id: 'dashboard', icon: LayoutDashboard, label: 'DASHBOARD' },
  ];

  return (
    <aside className="w-64 bg-navy flex flex-col border-r border-teal/20">
      <div className="p-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-neon rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(219,242,39,0.3)]">
            <Percent className="text-navy w-6 h-6" />
          </div>
          <span className="text-neon font-black text-xl tracking-tighter uppercase">DESCUENTOS</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black transition-all tracking-widest ${
              activeTab === item.id 
                ? 'bg-teal/40 text-neon border border-neon/30 shadow-[0_0_20px_rgba(219,242,39,0.05)]' 
                : 'text-olive hover:text-neon hover:bg-teal/20'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 space-y-2 border-t border-teal/20">
        <button 
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black tracking-widest text-olive hover:text-neon hover:bg-teal/20 transition-all"
        >
          <Settings className="w-5 h-5" />
          CONFIGURACIÓN
        </button>
        
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black tracking-widest text-olive hover:text-neon hover:bg-teal/20 transition-all">
          <HelpCircle className="w-5 h-5" />
          AYUDA
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
