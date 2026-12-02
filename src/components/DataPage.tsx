import { useRef, useState } from 'react';
import { getAccounts, createBackup, restoreBackup, clearAccounts } from '../store';
import { downloadText, readFileText, dateStamp } from '../download';
import { Database, Download, Upload, Trash2, ShieldAlert } from 'lucide-react';

type Message = { kind: 'ok' | 'error'; text: string } | null;

export default function DataPage() {
  const [count, setCount] = useState(() => getAccounts().length);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [message, setMessage] = useState<Message>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const show = (m: Message) => {
    setMessage(m);
    setTimeout(() => setMessage(null), 6000);
  };

  const handleBackup = () => {
    downloadText(`raca-backup-${dateStamp()}.json`, createBackup(), 'application/json');
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (mode === 'replace' && !confirm('Replace ALL current accounts with the backup?')) return;
    try {
      const n = restoreBackup(await readFileText(file), mode);
      setCount(getAccounts().length);
      show({ kind: 'ok', text: mode === 'replace' ? `Restored ${n} accounts` : `Added ${n} new accounts` });
    } catch (err) {
      show({ kind: 'error', text: err instanceof Error ? err.message : 'Restore failed' });
    }
  };

  const handleClear = () => {
    if (!confirm(`Delete all ${count} accounts? Make a backup first if you may need them.`)) return;
    clearAccounts();
    setCount(0);
    show({ kind: 'ok', text: 'All accounts deleted' });
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Data</h2>
        <p className="text-gray-500 text-sm mt-1">
          {count} accounts are stored locally on this computer (not synced anywhere)
        </p>
      </div>

      {message && (
        <div
          className={`mb-4 px-4 py-2.5 rounded-lg text-sm border ${
            message.kind === 'ok'
              ? 'bg-green-500/10 border-green-500/30 text-green-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Database size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Backup</h3>
              <p className="text-xs text-gray-500">Full copy of the list as a .json file</p>
            </div>
          </div>
          <div className="space-y-4">
            <button
              onClick={handleBackup}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Download size={16} />
              Download backup
            </button>

            <div className="border-t border-gray-800 pt-4">
              <label className="block text-sm text-gray-400 mb-2">Restore from backup</label>
              <div className="flex gap-2 mb-3">
                {(['merge', 'replace'] as const).map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      mode === m ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    }`}
                  >
                    {m === 'merge' ? 'Add new only' : 'Replace all'}
                  </button>
                ))}
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 py-2.5 rounded-lg text-sm transition-colors"
              >
                <Upload size={16} />
                Choose backup file…
              </button>
              <input ref={fileRef} type="file" accept=".json,application/json" onChange={handleRestore} className="hidden" />
            </div>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
              <ShieldAlert size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Danger zone</h3>
              <p className="text-xs text-gray-500">Passwords are stored as plain text in the app's local storage</p>
            </div>
          </div>
          <button
            onClick={handleClear}
            disabled={count === 0}
            className="w-full flex items-center justify-center gap-2 bg-red-600/90 hover:bg-red-600 text-white py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 size={16} />
            Delete all accounts
          </button>
        </div>
      </div>
    </div>
  );
}
