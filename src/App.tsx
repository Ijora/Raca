import { useEffect, useState } from 'react';
import { TabType } from './types';
import { getAccounts, ACCOUNTS_CHANGED_EVENT } from './store';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Generator from './components/Generator';
import DataPage from './components/DataPage';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('accounts');
  const [accountCount, setAccountCount] = useState(() => getAccounts().length);

  useEffect(() => {
    const update = () => setAccountCount(getAccounts().length);
    window.addEventListener(ACCOUNTS_CHANGED_EVENT, update);
    return () => window.removeEventListener(ACCOUNTS_CHANGED_EVENT, update);
  }, []);

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} accountCount={accountCount} />
      <main className="flex-1 overflow-y-auto">
        {activeTab === 'accounts' && <Dashboard />}
        {activeTab === 'generator' && <Generator />}
        {activeTab === 'data' && <DataPage />}
      </main>
    </div>
  );
}
