import { useState } from 'react';
import { GeneratorSettings } from '../types';
import { generateUsernames, generatePassword, MAX_USERNAMES } from '../generator';
import { getGeneratorSettings, saveGeneratorSettings } from '../store';
import { Wand2, Copy, Check, RefreshCw, Download } from 'lucide-react';

export default function Generator() {
  const [settings, setSettings] = useState<GeneratorSettings>(getGeneratorSettings());
  const [results, setResults] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [generated, setGenerated] = useState(false);

  const handleGenerate = () => {
    const usernames = generateUsernames(settings);
    setResults(usernames);
    setGenerated(true);
    saveGeneratorSettings(settings);
  };

  const handleGeneratePassword = () => {
    setGeneratedPassword(generatePassword(16));
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(results.join('\n')).catch(() => {});
  };

  const handleExport = () => {
    const blob = new Blob([results.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'usernames.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Username Generator</h2>
        <p className="text-gray-500 text-sm mt-1">Generate unique usernames with different styles</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Panel */}
        <div className="lg:col-span-1">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Wand2 size={18} className="text-purple-400" />
              Settings
            </h3>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Count</label>
              <input
                type="number"
                min={1}
                max={MAX_USERNAMES}
                value={settings.count}
                onChange={e => setSettings({ ...settings, count: Math.min(parseInt(e.target.value) || 1, MAX_USERNAMES) })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Style</label>
              <select
                value={settings.style}
                onChange={e => setSettings({ ...settings, style: e.target.value as GeneratorSettings['style'] })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="Mixed">Mixed (Adjective + Noun)</option>
                <option value="Short">Short (2-3 syllables)</option>
                <option value="Natural">Natural (Cozy/Sunny + Noun)</option>
                <option value="Gaming">Gaming (Shadow/Pixel + Noun)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Min Length</label>
                <input
                  type="number"
                  min={3}
                  max={30}
                  value={settings.min_len}
                  onChange={e => setSettings({ ...settings, min_len: parseInt(e.target.value) || 10 })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Max Length</label>
                <input
                  type="number"
                  min={3}
                  max={30}
                  value={settings.max_len}
                  onChange={e => setSettings({ ...settings, max_len: parseInt(e.target.value) || 14 })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Numbers</label>
              <select
                value={settings.numbers}
                onChange={e => setSettings({ ...settings, numbers: e.target.value as GeneratorSettings['numbers'] })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="None">None</option>
                <option value="Optional">Optional (22% chance)</option>
                <option value="Always">Always</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">Separator</label>
              <select
                value={settings.separator}
                onChange={e => setSettings({ ...settings, separator: e.target.value as GeneratorSettings['separator'] })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:border-purple-500"
              >
                <option value="None">None</option>
                <option value="Underscore">Underscore (_)</option>
                <option value="Dot">Dot (.)</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg text-sm font-medium transition-colors"
            >
              <RefreshCw size={16} />
              Generate Usernames
            </button>

            {/* Password Generator */}
            <div className="border-t border-gray-800 pt-4">
              <label className="block text-sm text-gray-400 mb-2">Password Generator</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={generatedPassword}
                  placeholder="Click generate..."
                  className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm font-mono focus:outline-none"
                />
                <button
                  onClick={handleGeneratePassword}
                  className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2">
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <h3 className="font-semibold">
                Results {results.length > 0 && <span className="text-gray-500 text-sm">({results.length})</span>}
              </h3>
              {results.length > 0 && (
                <div className="flex gap-2">
                  <button
                    onClick={handleCopyAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs transition-colors"
                  >
                    <Copy size={12} />
                    Copy All
                  </button>
                  <button
                    onClick={handleExport}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs transition-colors"
                  >
                    <Download size={12} />
                    Export
                  </button>
                </div>
              )}
            </div>
            <div className="max-h-[600px] overflow-y-auto">
              {results.length === 0 ? (
                <div className="text-center py-16 text-gray-500">
                  <Wand2 size={32} className="mx-auto mb-3 opacity-50" />
                  <p>
                    {generated
                      ? 'No usernames fit these settings. Try a wider length range.'
                      : 'Configure settings and click Generate'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-3">
                  {results.map((name, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-800/50 group transition-colors"
                    >
                      <span className="font-mono text-sm">{name}</span>
                      <button
                        onClick={() => handleCopy(name, idx)}
                        className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-gray-300 transition-all"
                      >
                        {copiedIdx === idx ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
