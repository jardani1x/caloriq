import { useState, useEffect } from 'react';
import api from '../services/api';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { UserSettings } from '../types';

export function ProfilePage() {
  const [settings, setSettings] = useState<UserSettings>({
    id: '',
    userId: '',
    weightUnit: 'kg',
    calorieGoal: 2000,
    proteinGoal: 150,
    carbGoal: 200,
    fatGoal: 65,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      setSettings(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/settings', settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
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
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Card>
        <h3 className="font-semibold mb-4">Goals & Preferences</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Weight Unit</label>
            <select
              value={settings.weightUnit}
              onChange={(e) => setSettings({ ...settings, weightUnit: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg bg-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="kg">Kilograms (kg)</option>
              <option value="lbs">Pounds (lbs)</option>
            </select>
          </div>

          <Input
            label="Daily Calorie Goal"
            type="number"
            value={settings.calorieGoal}
            onChange={(e) => setSettings({ ...settings, calorieGoal: parseInt(e.target.value) })}
          />

          <Input
            label="Protein Goal (g)"
            type="number"
            value={settings.proteinGoal}
            onChange={(e) => setSettings({ ...settings, proteinGoal: parseInt(e.target.value) })}
          />

          <Input
            label="Carbs Goal (g)"
            type="number"
            value={settings.carbGoal}
            onChange={(e) => setSettings({ ...settings, carbGoal: parseInt(e.target.value) })}
          />

          <Input
            label="Fat Goal (g)"
            type="number"
            value={settings.fatGoal}
            onChange={(e) => setSettings({ ...settings, fatGoal: parseInt(e.target.value) })}
          />

          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>

          {saved && <p className="text-green-600 text-sm">Saved!</p>}
        </div>
      </Card>
    </div>
  );
}
