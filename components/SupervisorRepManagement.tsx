// components/SupervisorRepManagement.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { Supervisor, SalesRep, View } from '../types';
import { dataService } from '../services/dataService';
import Spinner from './Spinner';

interface SupervisorRepManagementProps {
  onSelectView: (view: View) => void;
}

const SupervisorRepManagement: React.FC<SupervisorRepManagementProps> = ({ onSelectView }) => {
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [salesReps, setSalesReps] = useState<SalesRep[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedSupervisors = await dataService.getSupervisors();
      const fetchedSalesReps = await dataService.getSalesReps();
      setSupervisors(fetchedSupervisors);
      setSalesReps(fetchedSalesReps);
    } catch (err) {
      console.error('Failed to fetch supervisors and sales reps:', err);
      setError('فشل تحميل بيانات المشرفين والمندوبين.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Group sales reps by supervisor
  const repsBySupervisorId = salesReps.reduce((acc, rep) => {
    acc[rep.supervisorId] = acc[rep.supervisorId] || [];
    acc[rep.supervisorId].push(rep);
    return acc;
  }, {} as { [key: string]: SalesRep[] });

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return <div className="text-center text-red-500 p-4">{error}</div>;
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-right">المشرفون والمندوبون</h2>

      <div className="space-y-6">
        {supervisors.length === 0 ? (
          <p className="p-4 text-center text-gray-500 bg-white shadow-md rounded-lg">لا توجد بيانات مشرفين لعرضها.</p>
        ) : (
          supervisors.map((supervisor) => (
            <div key={supervisor.id} className="bg-white p-6 rounded-lg shadow-md border-r-4 border-red-600">
              <h3 className="text-xl font-semibold text-gray-800 mb-2 text-right">
                {supervisor.name} <span className="text-gray-500 text-sm">({supervisor.region})</span>
              </h3>
              <div className="mt-4">
                <p className="text-lg font-medium text-gray-700 mb-2 text-right">المندوبون التابعون:</p>
                {repsBySupervisorId[supervisor.id] && repsBySupervisorId[supervisor.id].length > 0 ? (
                  <ul className="list-disc pr-6 space-y-1 text-gray-600">
                    {repsBySupervisorId[supervisor.id].map((rep) => (
                      <li key={rep.id} className="text-right">
                        {rep.name} <span className="text-sm">({rep.region})</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-right">لا يوجد مندوبون تابعون لهذا المشرف.</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SupervisorRepManagement;