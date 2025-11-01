// components/VisitsScreen.tsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Visit, VisitType, Supervisor, Customer, SalesRep, View } from '../types';
import { dataService } from '../services/dataService';
import Spinner from './Spinner';
import VisitCard from './VisitCard'; // New VisitCard component
import VisitForm from './VisitForm';

interface VisitsScreenProps {
  onSelectView: (view: View) => void;
  onSelectVisit: (visitId: string) => void;
}

const VisitsScreen: React.FC<VisitsScreenProps> = ({ onSelectView, onSelectVisit }) => {
  const [allVisits, setAllVisits] = useState<Visit[]>([]);
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [salesReps, setSalesReps] = useState<SalesRep[]>([]);
  const [selectedSupervisorId, setSelectedSupervisorId] = useState<string>('');
  const [visitTypeFilter, setVisitTypeFilter] = useState<'All' | VisitType>('All');
  const [completionStatusFilter, setCompletionStatusFilter] = useState<'All' | 'Completed' | 'Pending'>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddingVisit, setIsAddingVisit] = useState(false);

  const fetchAllDependencies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedVisits = await dataService.getVisits();
      const fetchedSupervisors = await dataService.getSupervisors();
      const fetchedCustomers = await dataService.getCustomers();
      const fetchedSalesReps = await dataService.getSalesReps();

      setAllVisits(fetchedVisits.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setSupervisors(fetchedSupervisors);
      setCustomers(fetchedCustomers);
      setSalesReps(fetchedSalesReps);

      // Set default supervisor if available and not already set
      if (selectedSupervisorId === '' && fetchedSupervisors.length > 0) {
        setSelectedSupervisorId(fetchedSupervisors[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch visits or dependencies:', err);
      setError('فشل تحميل بيانات الزيارات أو البيانات الأساسية.');
    } finally {
      setLoading(false);
    }
  }, [selectedSupervisorId]);

  useEffect(() => {
    fetchAllDependencies();
  }, [fetchAllDependencies]);

  const getCustomerName = (customerId: string) => {
    return customers.find(c => c.id === customerId)?.name || 'غير معروف';
  };

  const getCustomerAddress = (customerId: string) => {
    return customers.find(c => c.id === customerId)?.address || 'غير معروف';
  };

  const getSalesRepName = (salesRepId: string) => {
    return salesReps.find(r => r.id === salesRepId)?.name || 'غير معروف';
  };

  const handleSupervisorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSupervisorId(e.target.value);
  };

  const handleVisitTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setVisitTypeFilter(e.target.value as 'All' | VisitType);
  };

  const handleCompletionStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCompletionStatusFilter(e.target.value as 'All' | 'Completed' | 'Pending');
  };

  const handleSaveVisit = async (newVisit: Omit<Visit, 'id'>) => {
    setLoading(true);
    try {
      await dataService.addVisit(newVisit);
      setIsAddingVisit(false);
      fetchAllDependencies(); // Re-fetch all visits to update the list
    } catch (err) {
      console.error('Failed to add visit:', err);
      setError('فشل في حفظ الزيارة الجديدة.');
    } finally {
      setLoading(false);
    }
  };

  const filteredVisits = useMemo(() => {
    let currentFiltered = selectedSupervisorId
      ? allVisits.filter(visit => visit.supervisorId === selectedSupervisorId)
      : allVisits;

    if (visitTypeFilter !== 'All') {
      currentFiltered = currentFiltered.filter(visit => visit.type === visitTypeFilter);
    }

    if (completionStatusFilter !== 'All') {
      currentFiltered = currentFiltered.filter(visit => {
        if (completionStatusFilter === 'Completed') {
          return visit.isCompleted === true;
        } else { // 'Pending'
          return visit.isCompleted === false;
        }
      });
    }
    return currentFiltered;
  }, [allVisits, selectedSupervisorId, visitTypeFilter, completionStatusFilter]);

  const today = new Date().toISOString().split('T')[0];
  const todaysVisits = filteredVisits.filter(visit => visit.date === today);
  const visitHistory = filteredVisits.filter(visit => visit.date !== today);

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return <div className="text-center text-red-500 p-4">{error}</div>;
  }

  if (isAddingVisit) {
    return (
      <VisitForm
        onSave={handleSaveVisit}
        onCancel={() => setIsAddingVisit(false)}
        selectedSupervisorId={selectedSupervisorId}
      />
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-4 sm:mb-0 text-right">الزيارات</h2>
        <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2 sm:space-x-reverse w-full sm:w-auto">
          <button
            onClick={() => setIsAddingVisit(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 whitespace-nowrap"
          >
            + إضافة زيارة فعلية
          </button>
        </div>
      </div>

      {/* Filter controls */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="supervisorFilter" className="block text-sm font-medium text-gray-700 text-right">المشرف:</label>
          <select
            id="supervisorFilter"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 focus:ring-red-500 focus:border-red-500 text-sm sm:text-base text-right"
            value={selectedSupervisorId}
            onChange={handleSupervisorChange}
          >
            {supervisors.length > 0 ? (
              supervisors.map((sup) => (
                <option key={sup.id} value={sup.id}>{sup.name}</option>
              ))
            ) : (
              <option value="">لا يوجد مشرفون</option>
            )}
          </select>
        </div>
        <div>
          <label htmlFor="visitTypeFilter" className="block text-sm font-medium text-gray-700 text-right">نوع الزيارة:</label>
          <select
            id="visitTypeFilter"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 focus:ring-red-500 focus:border-red-500 text-sm sm:text-base text-right"
            value={visitTypeFilter}
            onChange={handleVisitTypeChange}
          >
            <option value="All">الكل</option>
            <option value={VisitType.Planned}>مخطط لها</option>
            <option value={VisitType.Actual}>فعلية</option>
          </select>
        </div>
        <div>
          <label htmlFor="completionStatusFilter" className="block text-sm font-medium text-gray-700 text-right">حالة الإنجاز:</label>
          <select
            id="completionStatusFilter"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 focus:ring-red-500 focus:border-red-500 text-sm sm:text-base text-right"
            value={completionStatusFilter}
            onChange={handleCompletionStatusChange}
          >
            <option value="All">الكل</option>
            <option value="Completed">مكتملة</option>
            <option value="Pending">معلقة</option>
          </select>
        </div>
      </div>

      {/* Today's Visits Section */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 text-right">زيارات اليوم</h3>
        {todaysVisits.length === 0 ? (
          <p className="p-4 text-center text-gray-500 bg-white rounded-lg shadow-md">لا توجد زيارات اليوم.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {todaysVisits.map((visit) => (
              <VisitCard
                key={visit.id}
                visit={visit}
                customerName={getCustomerName(visit.customerId)}
                customerAddress={getCustomerAddress(visit.customerId)} // Pass customer address
                salesRepName={getSalesRepName(visit.salesRepId)} // Pass sales rep name
                onSelectVisit={onSelectVisit}
              />
            ))}
          </div>
        )}
      </div>

      {/* Visit History Section */}
      <div className="mb-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 text-right">تاريخ الزيارات</h3>
        {visitHistory.length === 0 ? (
          <p className="p-4 text-center text-gray-500 bg-white rounded-lg shadow-md">لا توجد زيارات سابقة لعرضها.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visitHistory.map((visit) => (
              <VisitCard
                key={visit.id}
                visit={visit}
                customerName={getCustomerName(visit.customerId)}
                customerAddress={getCustomerAddress(visit.customerId)} // Pass customer address
                salesRepName={getSalesRepName(visit.salesRepId)} // Pass sales rep name
                onSelectVisit={onSelectVisit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VisitsScreen;