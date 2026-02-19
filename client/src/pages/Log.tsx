import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { searchWithLLM } from '../services/llm';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Food, FoodLog } from '../types';
import { Trash2, Search, Loader2 } from 'lucide-react';

export function LogPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Food[]>([]);
  const [llmResults, setLlmResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [llmLoading, setLlmLoading] = useState(false);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [grams, setGrams] = useState('');
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeProvider, setActiveProvider] = useState<string | null>(null);

  useEffect(() => {
    fetchLogs();
    checkLLMProvider();
  }, []);

  const checkLLMProvider = () => {
    const providers = ['llm_gemini_key', 'llm_openai_key', 'llm_claude_key'];
    for (const p of providers) {
      if (localStorage.getItem(p)) {
        setActiveProvider(p.replace('llm_', '').replace('_key', ''));
        break;
      }
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await api.get('/log');
      setLogs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const searchFood = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setLlmResults([]);
      setShowDropdown(false);
      return;
    }

    setLoading(true);
    try {
      const res = await api.get(`/food/search?q=${encodeURIComponent(q)}`);
      setResults(res.data);
      setShowDropdown(true);

      // If fewer than 3 results and LLM is configured
      if (res.data.length < 3 && activeProvider) {
        setLlmLoading(true);
        try {
          const llmData = await searchWithLLM(q, activeProvider as 'gemini' | 'openai' | 'claude');
          setLlmResults(llmData);
        } catch (err) {
          console.error('LLM search failed', err);
        } finally {
          setLlmLoading(false);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [activeProvider]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) searchFood(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, searchFood]);

  const handleSelectFood = async (food: Food) => {
    setSelectedFood(food);
    setQuery('');
    setResults([]);
    setLlmResults([]);
    setShowDropdown(false);
  };

  const handleSelectLLMResult = async (result: any) => {
    try {
      const res = await api.post('/food', {
        name: result.name,
        brand: result.brand,
        calories: result.calories,
        protein: result.protein,
        carbs: result.carbs,
        fat: result.fat,
        fiber: result.fiber,
      });
      setSelectedFood(res.data);
      setQuery('');
      setResults([]);
      setLlmResults([]);
      setShowDropdown(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLog = async () => {
    if (!selectedFood || !grams) return;

    try {
      await api.post('/log', {
        foodId: selectedFood.id,
        grams: parseFloat(grams),
      });
      setSelectedFood(null);
      setGrams('');
      fetchLogs();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLog = async (id: string) => {
    try {
      await api.delete(`/log/${id}`);
      fetchLogs();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Log Food</h1>

      <Card>
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search food..."
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 text-muted animate-spin" size={20} />
            )}
          </div>

          {/* Dropdown */}
          {showDropdown && (results.length > 0 || llmResults.length > 0 || llmLoading) && (
            <div className="absolute z-10 w-full mt-1 bg-surface border border-border rounded-lg shadow-lg max-h-80 overflow-auto">
              {llmLoading && (
                <div className="p-3 text-sm text-muted flex items-center gap-2">
                  <Loader2 className="animate-spin" size={16} />
                  Searching with AI...
                </div>
              )}
              
              {results.map((food) => (
                <button
                  key={food.id}
                  onClick={() => handleSelectFood(food)}
                  className="w-full p-3 text-left hover:bg-gray-50 border-b border-border last:border-0"
                >
                  <div className="font-medium">{food.name}</div>
                  {food.brand && <div className="text-sm text-muted">{food.brand}</div>}
                  <div className="text-sm text-muted mt-1">
                    {food.calories} kcal · P:{food.protein} C:{food.carbs} F:{food.fat}
                  </div>
                </button>
              ))}

              {llmResults.map((result, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectLLMResult(result)}
                  className="w-full p-3 text-left hover:bg-gray-50 border-b border-border last:border-0"
                >
                  <div className="font-medium flex items-center gap-2">
                    {result.name} ✨
                  </div>
                  <div className="text-sm text-muted">
                    {result.calories} kcal · P:{result.protein} C:{result.carbs} F:{result.fat}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected food input */}
        {selectedFood && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-medium">{selectedFood.name}</div>
                {selectedFood.brand && <div className="text-sm text-muted">{selectedFood.brand}</div>}
              </div>
              <button
                onClick={() => setSelectedFood(null)}
                className="text-muted hover:text-text"
              >
                ✕
              </button>
            </div>
            <div className="flex gap-3">
              <Input
                type="number"
                placeholder="Grams"
                value={grams}
                onChange={(e) => setGrams(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleAddLog}>Add</Button>
            </div>
          </div>
        )}
      </Card>

      {/* Today's logs */}
      <Card>
        <h3 className="font-semibold mb-4">Today's Log</h3>
        {logs.length === 0 ? (
          <p className="text-muted text-center py-4">No food logged today</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-muted border-b border-border">
                <th className="pb-2">Food</th>
                <th className="pb-2">Grams</th>
                <th className="pb-2">Cal</th>
                <th className="pb-2">P</th>
                <th className="pb-2">C</th>
                <th className="pb-2">F</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-border last:border-0">
                  <td className="py-2">{log.food.name}</td>
                  <td className="py-2">{log.grams}g</td>
                  <td className="py-2">{Math.round((log.food.calories / 100) * log.grams)}</td>
                  <td className="py-2">{Math.round((log.food.protein / 100) * log.grams)}g</td>
                  <td className="py-2">{Math.round((log.food.carbs / 100) * log.grams)}g</td>
                  <td className="py-2">{Math.round((log.food.fat / 100) * log.grams)}g</td>
                  <td className="py-2">
                    <button
                      onClick={() => handleDeleteLog(log.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
