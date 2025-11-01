// components/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { KpiData, ChartDataPoint } from '../types';
import { dataService } from '../services/dataService';
import Spinner from './Spinner';

const COLORS = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#6366F1', '#A855F7', '#EC4899'];

const Dashboard: React.FC = () => {
  const [kpiData, setKpiData] = useState<KpiData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiExpansion, setAiExpansion] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const data = await dataService.getKpiData();
        setKpiData(data);
        const summary = await dataService.getAIInsights('summary');
        setAiSummary(summary);
        const expansion = await dataService.getAIInsights('expansion');
        setAiExpansion(expansion);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError('فشل تحميل بيانات لوحة المتابعة.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return <div className="text-center text-red-500 p-4">{error}</div>;
  }

  const visitsCompletionData: ChartDataPoint[] = kpiData.map(d => ({
    name: d.supervisorName,
    value: d.totalPlannedVisits > 0 ? (d.visitsCompleted / d.totalPlannedVisits) * 100 : 0,
  }));

  const newCustomersData: ChartDataPoint[] = kpiData.map(d => ({
    name: d.supervisorName,
    value: d.newCustomersAdded,
  }));

  const dailyVisitRateData: ChartDataPoint[] = kpiData.map(d => ({
    name: d.supervisorName,
    value: d.dailyVisitRate,
  }));

  const onTimeExecutionData: ChartDataPoint[] = kpiData.map(d => ({
    name: d.supervisorName,
    value: d.onTimeExecutionPercentage || 0,
  }));

  const planogramAccuracyData: ChartDataPoint[] = kpiData.map(d => ({
    name: d.supervisorName,
    value: d.planogramAccuracyPercentage || 0,
  }));

  const totalVisitsCompleted = kpiData.reduce((sum, d) => sum + d.visitsCompleted, 0);
  const totalNewCustomers = kpiData.reduce((sum, d) => sum + d.newCustomersAdded, 0);
  const totalPlannedVisits = kpiData.reduce((sum, d) => sum + d.totalPlannedVisits, 0);
  const avgOnTimeExecution = kpiData.length > 0 ? kpiData.reduce((sum, d) => sum + (d.onTimeExecutionPercentage || 0), 0) / kpiData.length : 0;
  const avgPlanogramAccuracy = kpiData.length > 0 ? kpiData.reduce((sum, d) => sum + (d.planogramAccuracyPercentage || 0), 0) / kpiData.length : 0;


  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-right">لوحة المتابعة</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md text-center border-b-4 border-red-500">
          <p className="text-lg text-gray-500 mb-2">إجمالي الزيارات المكتملة</p>
          <p className="text-4xl font-extrabold text-red-600">{totalVisitsCompleted}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md text-center border-b-4 border-orange-500">
          <p className="text-lg text-gray-500 mb-2">إجمالي العملاء الجدد</p>
          <p className="text-4xl font-extrabold text-orange-600">{totalNewCustomers}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md text-center border-b-4 border-green-500">
          <p className="text-lg text-gray-500 mb-2">إجمالي الزيارات المخطط لها</p>
          <p className="text-4xl font-extrabold text-green-600">{totalPlannedVisits}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md text-center border-b-4 border-blue-500">
          <p className="text-lg text-gray-500 mb-2">متوسط التنفيذ في الموعد</p>
          <p className="text-4xl font-extrabold text-blue-600">{avgOnTimeExecution.toFixed(1)}%</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md text-center border-b-4 border-purple-500">
          <p className="text-lg text-gray-500 mb-2">متوسط دقة البلانوجرام</p>
          <p className="text-4xl font-extrabold text-purple-600">{avgPlanogramAccuracy.toFixed(1)}%</p>
        </div>
      </div>

      {/* AI Insights Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-red-500">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 text-right flex items-center justify-end">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 ml-2 text-red-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L18.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
            </svg>
            رؤى الذكاء الاصطناعي - ملخص الأداء الأسبوعي
          </h3>
          <p className="text-gray-600 text-right">{aiSummary}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-orange-500">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 text-right flex items-center justify-end">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 ml-2 text-orange-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9M20.25 20.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
            </svg>
            توصيات التوسع في السوق
          </h3>
          <p className="text-gray-600 text-right">{aiExpansion}</p>
        </div>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Visit Completion Rate */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 text-right">نسبة إنجاز الزيارات (%) لكل مشرف</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={visitsCompletionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-30} textAnchor="end" height={60} interval={0} style={{ fontSize: '0.8rem' }} />
              <YAxis domain={[0, 100]} label={{ value: '%', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
              <Legend />
              <Bar dataKey="value" name="نسبة الإنجاز" fill="#EF4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* New Customers Added */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 text-right">عدد العملاء الجدد لكل مشرف</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={newCustomersData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-30} textAnchor="end" height={60} interval={0} style={{ fontSize: '0.8rem' }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" name="عميل جديد" fill="#F97316" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Visit Rate */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 text-right">معدل الزيارات اليومية لكل مشرف</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dailyVisitRateData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-30} textAnchor="end" height={60} interval={0} style={{ fontSize: '0.8rem' }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" name="معدل الزيارات" fill="#22C55E" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* On-time Execution Percentage */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 text-right">نسبة التنفيذ في الموعد (%) لكل مشرف</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={onTimeExecutionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-30} textAnchor="end" height={60} interval={0} style={{ fontSize: '0.8rem' }} />
              <YAxis domain={[0, 100]} label={{ value: '%', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
              <Legend />
              <Bar dataKey="value" name="في الموعد" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Planogram Accuracy Percentage */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 text-right">متوسط دقة البلانوجرام (%) لكل مشرف</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={planogramAccuracyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-30} textAnchor="end" height={60} interval={0} style={{ fontSize: '0.8rem' }} />
              <YAxis domain={[0, 100]} label={{ value: '%', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
              <Legend />
              <Bar dataKey="value" name="دقة البلانوجرام" fill="#A855F7" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Overall Visits by Supervisor (Pie Chart Example) */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-700 mb-4 text-right">توزيع الزيارات المكتملة حسب المشرف</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={kpiData.map(d => ({ name: d.supervisorName, value: d.visitsCompleted }))}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {kpiData.map((_entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number, name: string) => [`${value} زيارة`, name]} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;