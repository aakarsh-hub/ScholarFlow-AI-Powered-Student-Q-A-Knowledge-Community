import React from 'react';
import { User, Role } from '../types';
import { BookOpen, HelpCircle, BarChart3, Settings, LogOut, Menu, User as UserIcon } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onRoleSwitch: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, onRoleSwitch, activeTab, onTabChange }) => {
  const [isSidebarOpen, setSidebarOpen] = React.useState(true);

  const navItems = [
    { id: 'courses', label: 'My Courses', icon: BookOpen },
    { id: 'qa', label: 'Q&A Community', icon: HelpCircle },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'knowledge', label: 'Knowledge Base', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-20`}>
        <div className="p-4 flex items-center justify-between border-b border-slate-100">
          <div className={`flex items-center gap-2 ${!isSidebarOpen && 'justify-center w-full'}`}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
              S
            </div>
            {isSidebarOpen && <span className="font-bold text-lg text-slate-800">ScholarFlow</span>}
          </div>
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-slate-100 rounded text-slate-500 lg:hidden">
            <Menu size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
                activeTab === item.id 
                  ? 'bg-indigo-50 text-indigo-700 font-medium' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <item.icon size={20} />
              {isSidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className={`flex items-center gap-3 ${!isSidebarOpen && 'justify-center'}`}>
            <img src={user.avatar} alt="User" className="w-9 h-9 rounded-full bg-slate-200" />
            {isSidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
                <p className="text-xs text-slate-500 truncate capitalize">{user.role}</p>
              </div>
            )}
          </div>
          {isSidebarOpen && (
            <button 
              onClick={onRoleSwitch}
              className="mt-4 w-full text-xs border border-slate-200 py-1.5 rounded text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2"
            >
              <UserIcon size={12} />
              Switch to {user.role === Role.STUDENT ? 'Instructor' : 'Student'} View
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-slate-800 capitalize">
            {navItems.find(i => i.id === activeTab)?.label}
          </h1>
          <div className="text-sm text-slate-500">
            {user.role === Role.INSTRUCTOR ? 'Instructor Mode' : 'Student Mode'}
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
