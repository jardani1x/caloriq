import { useState, useEffect } from 'react';
import api from '../services/api';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { WeightLog, UserSettings } from '../types';
import { Trash2 } from 'lucide-react';

export function WeightPage() {
  const [weight, setWeight] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [logs, setLogs] = useState<WeightLog[]>([]);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [weightRes, settingsRes] = await Promise.all([
        api.get('/weight?days=30'),
        api.get('/settings'),
      ]);
      setLogs(weightRes.data);
      setSettings(settingsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;

    const weightKg = settings?.weightUnit === 'lbs' 
      ? parseFloat(weight) / 2.20462 
      : parseFloat(weight);

    try {
      await api.post('/weight', { weight: weightKg, date });
      setWeight('');
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/weight/${id}`);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const formatWeight = (kg: number) => {
    if (settings?.weightUnit === 'lbs') {
      return (kg * 2.20462).toFixed(1);
    }
    return kg.toFixed(1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Weight Log</h1>

      <Card>
        <form onSubmit={handleSubmit} className="flex gap-3 items-end">
          <div className="flex-1">
            <Input
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="flex-1">
            <Input
              label={`Weight (${settings?.weightUnit || 'kg'})`}
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder={settings?.weightUnit === 'lbs' ? 'Weight in lbs' : 'Weight in kg'}
            />
          </div>
          <Button type="submit">Add</Button>
        </form>
      </Card>

      <Card>
        <h3 className="font-semibold mb-4">Last 30 Entries</h3>
        {logs.length === 0 ? (
          <p className="text-muted text-center py-4">No weight logged yet</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-muted border-b border-border">
                <th className="pb-2">Date</th>
                <th className="pb-2">Weight</th>
                <th className="pb-2"></th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-border last:border-0">
                  <td className="py-2">{new Date(log.date).toLocaleDateString()}</td>
                  <td className="py-2">{formatWeight(log.weight)} {settings?.weightUnit || 'kg'}</td>
                  <td className="py-2">
                    <button
                      onClick={() => handleDelete(log.id)}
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
