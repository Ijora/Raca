import { TabType } from '../types';
import { Database, Wand2, HardDrive, Sparkles } from 'lucide-react';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  accountCount: number;
}

const tabs: { id: TabType; label: string; icon: React.ReactNode; description: string }[] = [
  { id: 'accounts', label: 'Accounts', icon: <Database size={20} />, description: 'Manage accounts' },
  { id: 'generator', label: 'Generator', icon: <Wand2 size={20} />, description: 'Create usernames' },
  { id: 'data', label: 'Data', icon: <HardDrive size={20} />, description: 'Backup & restore' },
];

export default function Sidebar({ activeTab, onTabChange, accountCount }: SidebarProps) {
  return (
    <aside className="w-72 bg-gray-900/50 backdrop-blur-xl border-r border-gray-800/50 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text">
              Account Manager
            </h1>
            <p className="text-xs text-gray-500">v{__APP_VERSION__}</p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300 group ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/20 text-white border border-purple-500/30 shadow-lg shadow-purple-500/10'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
            }`}
          >
            <div className={`p-2 rounded-lg transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-br from-purple-500 to-blue-500 text-white shadow-lg'
                : 'bg-gray-800 text-gray-400 group-hover:bg-gray-700'
            }`}>
              {tab.icon}
            </div>
            <div className="text-left">
              <div className="font-semibold">{tab.label}</div>
              <div className="text-xs text-gray-500 group-hover:text-gray-400">{tab.description}</div>
            </div>
          </button>
        ))}
      </nav>

      {/* Status */}
      <div className="p-4 border-t border-gray-800/50">
        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl p-4 border border-gray-700/50">
          <p className="text-xs text-gray-400 font-medium mb-1">Stored locally</p>
          <p className="text-sm text-gray-200 font-semibold">{accountCount} accounts</p>
        </div>
      </div>
    </aside>
  );
}
