import { useState, useEffect } from 'react';
import { Account, ACCOUNT_STATUSES } from '../types';
import { getAccounts, deleteAccount, addAccount, updateAccount, importAccountLines, exportAccountLines, newId, ImportResult } from '../store';
import { generatePassword } from '../generator';
import { downloadText, readFileText, dateStamp } from '../download';
import { Plus, Trash2, Edit3, Search, Filter, Copy, Check, X, Shield, Ban, Clock, Zap, Upload, Download, RefreshCw } from 'lucide-react';

export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [search, setSearch] = useState('');
  const [filterGroup, setFilterGroup] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [showDialog, setShowDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [notice, setNotice] = useState('');
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setAccounts(getAccounts());
  }, []);

  const groups = ['All', ...new Set(accounts.map(a => a.group_name))];
  const statuses = ['All', ...ACCOUNT_STATUSES];

  const filtered = accounts.filter(a => {
    const matchSearch = a.username.toLowerCase().includes(search.toLowerCase()) ||
      a.notes.toLowerCase().includes(search.toLowerCase());
    const matchGroup = filterGroup === 'All' || a.group_name === filterGroup;
    const matchStatus = filterStatus === 'All' || a.status === filterStatus;
    return matchSearch && matchGroup && matchStatus;
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this account?')) {
      deleteAccount(id);
      setAccounts(getAccounts());
    }
  };

  const handleEdit = (account: Account) => {
    setEditingAccount(account);
    setShowDialog(true);
  };

  const handleAdd = () => {
    setEditingAccount(null);
    setShowDialog(true);
  };

  const handleImport = (text: string, groupName: string) => {
    const result: ImportResult = importAccountLines(text, groupName);
    setAccounts(getAccounts());
    setShowImportDialog(false);
    const parts = [`Imported ${result.added}`];
    if (result.skippedDuplicates) parts.push(`${result.skippedDuplicates} already in the list`);
    if (result.invalidLines) parts.push(`${result.invalidLines} invalid lines skipped`);
    setNotice(parts.join(' · '));
    setTimeout(() => setNotice(''), 6000);
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    downloadText(`accounts-${dateStamp()}.txt`, exportAccountLines(filtered));
  };

  const handleSave = (data: Partial<Account>) => {
    if (editingAccount) {
      updateAccount(editingAccount.id, data);
    } else {
      const newAccount: Account = {
        id: newId(),
        username: data.username || '',
        password_enc: data.password_enc || '',
        status: (data.status as Account['status']) || 'Unverified',
        group_name: data.group_name || 'Default',
        notes: data.notes || '',
        created_at: new Date().toISOString(),
      };
      addAccount(newAccount);
    }
    setAccounts(getAccounts());
    setShowDialog(false);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case 'Verified': return <Check size={14} className="text-green-400" />;
      case 'Banned': return <Ban size={14} className="text-red-400" />;
      case 'Active': return <Zap size={14} className="text-blue-400" />;
      case 'Locked': return <Shield size={14} className="text-yellow-400" />;
      default: return <Clock size={14} className="text-gray-400" />;
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'Verified': return 'bg-green-500/10 text-green-400 border-green-500/30';
      case 'Banned': return 'bg-red-500/10 text-red-400 border-red-500/30';
      case 'Active': return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Locked': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Accounts</h2>
          <p className="text-gray-500 text-sm mt-1">{accounts.length} total accounts</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowImportDialog(true)}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 px-4 py-2 rounded-lg transition-colors"
          >
            <Upload size={18} />
            Import
          </button>
          <button
            onClick={handleExport}
            disabled={filtered.length === 0}
            title="Download the accounts shown below as login:password"
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 px-4 py-2 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download size={18} />
            Export
          </button>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Plus size={18} />
            Add Account
          </button>
        </div>
      </div>

      {notice && (
        <div className="mb-4 px-4 py-2.5 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm">
          {notice}
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search accounts..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-500" />
          <select
            value={filterGroup}
            onChange={e => setFilterGroup(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          >
            {groups.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          >
            {statuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Username</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Password</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Group</th>
                <th className="text-left px-4 py-3 text-gray-400 font-medium">Created</th>
                <th className="text-right px-4 py-3 text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    {accounts.length === 0
                      ? 'No accounts yet. Click "Add Account" or "Import".'
                      : 'No accounts match the search or filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map(account => (
                  <tr key={account.id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{account.username}</span>
                        <button
                          onClick={() => handleCopy(account.username, `u-${account.id}`)}
                          className="text-gray-600 hover:text-gray-300 transition-colors"
                        >
                          {copiedId === `u-${account.id}` ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 font-mono text-xs">••••••••</span>
                        <button
                          onClick={() => handleCopy(account.password_enc, `p-${account.id}`)}
                          className="text-gray-600 hover:text-gray-300 transition-colors"
                        >
                          {copiedId === `p-${account.id}` ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${statusColor(account.status)}`}>
                        {statusIcon(account.status)}
                        {account.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{account.group_name}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {new Date(account.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleEdit(account)}
                          className="p-2 text-gray-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(account.id)}
                          className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dialog */}
      {showDialog && (
        <AccountDialog
          account={editingAccount}
          onSave={handleSave}
          onClose={() => setShowDialog(false)}
        />
      )}

      {/* Import Dialog */}
      {showImportDialog && (
        <ImportDialog
          onImport={handleImport}
          onClose={() => setShowImportDialog(false)}
        />
      )}
    </div>
  );
}

function AccountDialog({ account, onSave, onClose }: {
  account: Account | null;
  onSave: (data: Partial<Account>) => void;
  onClose: () => void;
}) {
  const [username, setUsername] = useState(account?.username || '');
  const [password, setPassword] = useState(account?.password_enc || '');
  const [status, setStatus] = useState<Account['status']>(account?.status || 'Unverified');
  const [group, setGroup] = useState(account?.group_name || 'Default');
  const [notes, setNotes] = useState(account?.notes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ username: username.trim(), password_enc: password, status, group_name: group.trim() || 'Default', notes });
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <h3 className="text-lg font-semibold">{account ? 'Edit Account' : 'New Account'}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Password</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm font-mono focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setPassword(generatePassword(16))}
                title="Generate a random password"
                className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as Account['status'])}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              >
                {ACCOUNT_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Group</label>
              <input
                type="text"
                value={group}
                onChange={e => setGroup(e.target.value)}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {account ? 'Save Changes' : 'Create Account'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ImportDialog({ onImport, onClose }: {
  onImport: (text: string, groupName: string) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState('');
  const [groupName, setGroupName] = useState('Imported');
  const [error, setError] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setText(await readFileText(file));
      setError('');
    } catch {
      setError('Could not read this file');
    }
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Paste accounts or choose a file first');
      return;
    }
    onImport(text, groupName);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <div>
            <h3 className="text-lg font-semibold">Import Accounts</h3>
            <p className="text-xs text-gray-500">One account per line: login:password</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 transition-colors">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <textarea
            value={text}
            onChange={e => { setText(e.target.value); setError(''); }}
            rows={8}
            placeholder={'player_one:password123\nplayer_two:secret456'}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm font-mono focus:outline-none focus:border-blue-500 resize-none"
          />
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm cursor-pointer transition-colors">
              <Upload size={14} />
              Choose .txt file
              <input type="file" accept=".txt,text/plain" onChange={handleFile} className="hidden" />
            </label>
            <span className="text-xs text-gray-500">Existing logins are skipped</span>
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Group</label>
            <input
              type="text"
              value={groupName}
              onChange={e => setGroupName(e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <Upload size={16} />
              Import
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
