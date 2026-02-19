import { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { searchWithLLM } from '../services/llm';

type Provider = 'gemini' | 'openai' | 'claude';

const providerConfig = {
  gemini: {
    name: 'Google Gemini',
    keyName: 'llm_gemini_key',
    models: ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'],
  },
  openai: {
    name: 'OpenAI',
    keyName: 'llm_openai_key',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo'],
  },
  claude: {
    name: 'Anthropic Claude',
    keyName: 'llm_claude_key',
    models: ['claude-haiku-4-5-20251001', 'claude-sonnet-4-5-20251001', 'claude-opus-4-5-20251001'],
  },
};

export function ApiKeysPage() {
  const [activeProvider, setActiveProvider] = useState<Provider | null>(null);
  const [keys, setKeys] = useState<Record<Provider, string>>({
    gemini: '',
    openai: '',
    claude: '',
  });
  const [models, setModels] = useState<Record<Provider, string>>({
    gemini: 'gemini-2.0-flash',
    openai: 'gpt-4o-mini',
    claude: 'claude-haiku-4-5-20251001',
  });
  const [testing, setTesting] = useState<Provider | null>(null);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    // Load saved keys and active provider
    const savedKeys: Record<Provider, string> = {
      gemini: localStorage.getItem('llm_gemini_key') || '',
      openai: localStorage.getItem('llm_openai_key') || '',
      claude: localStorage.getItem('llm_claude_key') || '',
    };
    setKeys(savedKeys);

    const savedActive = localStorage.getItem('llm_active_provider') as Provider | null;
    if (savedActive) setActiveProvider(savedActive);

    // Load saved models
    const savedModels: Record<Provider, string> = {
      gemini: localStorage.getItem('llm_gemini_model') || 'gemini-2.0-flash',
      openai: localStorage.getItem('llm_openai_model') || 'gpt-4o-mini',
      claude: localStorage.getItem('llm_claude_model') || 'claude-haiku-4-5-20251001',
    };
    setModels(savedModels);
  }, []);

  const handleSave = (provider: Provider) => {
    localStorage.setItem(providerConfig[provider].keyName, keys[provider]);
    localStorage.setItem(`llm_${provider}_model`, models[provider]);
    if (activeProvider === provider) {
      localStorage.setItem('llm_active_provider', provider);
    }
    setTestResult({ success: true, message: 'Saved!' });
    setTimeout(() => setTestResult(null), 2000);
  };

  const handleTest = async (provider: Provider) => {
    if (!keys[provider]) return;
    setTesting(provider);
    setTestResult(null);

    try {
      localStorage.setItem(providerConfig[provider].keyName, keys[provider]);
      await searchWithLLM('chicken breast', provider);
      setTestResult({ success: true, message: 'API key works!' });
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Test failed' });
    } finally {
      setTesting(null);
    }
  };

  const handleSetActive = (provider: Provider) => {
    setActiveProvider(provider);
    localStorage.setItem('llm_active_provider', provider);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">API Keys</h1>

      <div className="p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">
        🔒 Your API keys are stored locally in your browser and never sent to our servers.
      </div>

      {(Object.keys(providerConfig) as Provider[]).map((provider) => (
        <Card key={provider}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">{providerConfig[provider].name}</h3>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="activeProvider"
                checked={activeProvider === provider}
                onChange={() => handleSetActive(provider)}
                className="text-primary"
              />
              Active
            </label>
          </div>

          <div className="space-y-3">
            <Input
              label="API Key"
              type="password"
              value={keys[provider]}
              onChange={(e) => setKeys({ ...keys, [provider]: e.target.value })}
              placeholder={`Enter your ${providerConfig[provider].name} API key`}
            />

            <div>
              <label className="block text-sm font-medium text-text mb-1">Model</label>
              <select
                value={models[provider]}
                onChange={(e) => setModels({ ...models, [provider]: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {providerConfig[provider].models.map((model) => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => handleTest(provider)}
                disabled={!keys[provider] || testing === provider}
              >
                {testing === provider ? 'Testing...' : 'Test'}
              </Button>
              <Button onClick={() => handleSave(provider)}>
                Save
              </Button>
            </div>

            {testResult && (
              <p className={`text-sm ${testResult.success ? 'text-green-600' : 'text-red-600'}`}>
                {testResult.message}
              </p>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
