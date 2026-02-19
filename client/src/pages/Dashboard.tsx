import { useEffect, useState } from 'react';
import api from '../services/api';
import { Card } from '../components/Card';
import { DashboardData, UserSettings } from '../types';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dashRes, settingsRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/settings'),
      ]);
      setData(dashRes.data);
      setSettings(settingsRes.data);
      setWeightUnit((settingsRes.data.weightUnit as 'kg' | 'lbs') || 'kg');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  const calorieGoal = settings?.calorieGoal || 2000;
  const proteinGoal = settings?.proteinGoal || 150;
  const carbGoal = settings?.carbGoal || 200;
  const fatGoal = settings?.fatGoal || 65;

  const caloriePercent = Math.min(100, ((data?.todayCalories || 0) / calorieGoal) * 100);

  const donutData = [
    { name: 'consumed', value: data?.todayCalories || 0 },
    { name: 'remaining', value: Math.max(0, calorieGoal - (data?.todayCalories || 0)) },
  ];

  const macroData = [
    { name: 'Protein', current: data?.todayMacros?.protein || 0, goal: proteinGoal, color: '#10B981' },
    { name: 'Carbs', current: data?.todayMacros?.carbs || 0, goal: carbGoal, color: '#F59E0B' },
    { name: 'Fat', current: data?.todayMacros?.fat || 0, goal: fatGoal, color: '#EF4444' },
  ];

  const convertWeight = (kg: number) => weightUnit === 'lbs' ? kg * 2.20462 : kg;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Calories Donut */}
        <Card>
          <h3 className="font-semibold mb-4">Today's Calories</h3>
          <div className="h-48 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                >
                  <Cell fill="#4F46E5" />
                  <Cell fill="#E5E7EB" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-2xl font-semibold">{data?.todayCalories || 0}</p>
              <p className="text-muted text-sm">/ {calorieGoal} kcal</p>
              <p className="text-primary font-medium">{Math.round(caloriePercent)}%</p>
            </div>
          </div>
        </Card>

        {/* Macros */}
        <Card>
          <h3 className="font-semibold mb-4">Macros</h3>
          <div className="space-y-4">
            {macroData.map((m) => {
              const percent = Math.min(100, (m.current / m.goal) * 100);
              return (
                <div key={m.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{m.name}</span>
                    <span className="text-muted">{m.current}g / {m.goal}g</span>
                  </div>
                  <div className="h-2 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${percent}%`, backgroundColor: m.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Weekly Calories */}
        <Card className="md:col-span-2">
          <h3 className="font-semibold mb-4">Weekly Calories</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.weeklyData || []}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="calories"
                  stroke="#9CA3AF"
                  strokeWidth={1}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="avg7d"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Weight Chart */}
        <Card className="md:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Weight</h3>
            <button
              onClick={() => setWeightUnit(w => w === 'kg' ? 'lbs' : 'kg')}
              className="text-sm text-primary hover:underline"
            >
              {weightUnit.toUpperCase()}
            </button>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.weightData || []}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey={(d) => convertWeight(d.weight)}
                  stroke="#4F46E5"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
