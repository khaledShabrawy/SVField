// components/AdminPanel.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { Supervisor, SalesRep } from '../types';
import { dataService } from '../services/dataService';
import Spinner from './Spinner';

interface AdminPanelProps {
  // onSelectView: (view: View) => void; // Not needed if admin panel is self-contained
}

const AdminPanel: React.FC<AdminPanelProps> = () => {
  const [activeTab, setActiveTab] = useState<'supervisors' | 'salesReps'>('supervisors');
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [salesReps, setSalesReps] = useState<SalesRep[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isSupervisorFormOpen, setIsSupervisorFormOpen] = useState(false);
  const [editingSupervisor, setEditingSupervisor] = useState<Supervisor | null>(null);
  const [newSupervisorName, setNewSupervisorName] = useState('');
  const [newSupervisorRegion, setNewSupervisorRegion] = useState('');

  const [isSalesRepFormOpen, setIsSalesRepFormOpen] = useState(false);
  const [editingSalesRep, setEditingSalesRep] = useState<SalesRep | null>(null);
  const [newSalesRepName, setNewSalesRepName] = useState('');
  const [newSalesRepRegion, setNewSalesRepRegion] = useState('');
  const [newSalesRepSupervisorId, setNewSalesRepSupervisorId] = useState('');


  const fetchSupervisorsAndReps = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedSupervisors = await dataService.getSupervisors();
      const fetchedSalesReps = await dataService.getSalesReps();
      setSupervisors(fetchedSupervisors);
      setSalesReps(fetchedSalesReps);
      if (fetchedSupervisors.length > 0 && !newSalesRepSupervisorId) {
        setNewSalesRepSupervisorId(fetchedSupervisors[0].id); // Default to first supervisor if available
      }
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
      setError('فشل تحميل بيانات لوحة تحكم المسؤول.');
    } finally {
      setLoading(false);
    }
  }, [newSalesRepSupervisorId]);

  useEffect(() => {
    fetchSupervisorsAndReps();
  }, [fetchSupervisorsAndReps]);

  // --- Supervisor CRUD ---
  const handleAddSupervisor = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await dataService.addSupervisor({ name: newSupervisorName, region: newSupervisorRegion });
      setNewSupervisorName('');
      setNewSupervisorRegion('');
      setIsSupervisorFormOpen(false);
      await fetchSupervisorsAndReps();
    } catch (err) {
      console.error('Failed to add supervisor:', err);
      setError('فشل إضافة مشرف جديد.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSupervisor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupervisor) return;
    setLoading(true);
    try {
      await dataService.updateSupervisor({ ...editingSupervisor, name: newSupervisorName, region: newSupervisorRegion });
      setNewSupervisorName('');
      setNewSupervisorRegion('');
      setEditingSupervisor(null);
      setIsSupervisorFormOpen(false);
      await fetchSupervisorsAndReps();
    } catch (err) {
      console.error('Failed to update supervisor:', err);
      setError('فشل تحديث بيانات المشرف.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSupervisor = async (id: string) => {
    if (!window.confirm('هل أنت متأكد أنك تريد حذف هذا المشرف؟ سيتم حذف جميع المندوبين التابعين له أيضاً.')) return;
    setLoading(true);
    try {
      await dataService.deleteSupervisor(id);
      await fetchSupervisorsAndReps();
    } catch (err) {
      console.error('Failed to delete supervisor:', err);
      setError('فشل حذف المشرف.');
    } finally {
      setLoading(false);
    }
  };

  const openSupervisorForm = (supervisor?: Supervisor) => {
    setEditingSupervisor(supervisor || null);
    setNewSupervisorName(supervisor?.name || '');
    setNewSupervisorRegion(supervisor?.region || '');
    setIsSupervisorFormOpen(true);
  };

  const closeSupervisorForm = () => {
    setIsSupervisorFormOpen(false);
    setEditingSupervisor(null);
    setNewSupervisorName('');
    setNewSupervisorRegion('');
  };

  // --- Sales Rep CRUD ---
  const handleAddSalesRep = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await dataService.addSalesRep({ name: newSalesRepName, region: newSalesRepRegion, supervisorId: newSalesRepSupervisorId });
      setNewSalesRepName('');
      setNewSalesRepRegion('');
      setNewSalesRepSupervisorId(supervisors.length > 0 ? supervisors[0].id : ''); // Reset to first supervisor
      setIsSalesRepFormOpen(false);
      await fetchSupervisorsAndReps();
    } catch (err) {
      console.error('Failed to add sales rep:', err);
      setError('فشل إضافة مندوب جديد.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSalesRep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSalesRep) return;
    setLoading(true);
    try {
      await dataService.updateSalesRep({ ...editingSalesRep, name: newSalesRepName, region: newSalesRepRegion, supervisorId: newSalesRepSupervisorId });
      setNewSalesRepName('');
      setNewSalesRepRegion('');
      setNewSalesRepSupervisorId(''); // Clear or reset as appropriate
      setEditingSalesRep(null);
      setIsSalesRepFormOpen(false);
      await fetchSupervisorsAndReps();
    } catch (err) {
      console.error('Failed to update sales rep:', err);
      setError('فشل تحديث بيانات المندوب.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSalesRep = async (id: string) => {
    if (!window.confirm('هل أنت متأكد أنك تريد حذف هذا المندوب؟')) return;
    setLoading(true);
    try {
      await dataService.deleteSalesRep(id);
      await fetchSupervisorsAndReps();
    } catch (err) {
      console.error('Failed to delete sales rep:', err);
      setError('فشل حذف المندوب.');
    } finally {
      setLoading(false);
    }
  };

  const openSalesRepForm = (salesRep?: SalesRep) => {
    setEditingSalesRep(salesRep || null);
    setNewSalesRepName(salesRep?.name || '');
    setNewSalesRepRegion(salesRep?.region || '');
    setNewSalesRepSupervisorId(salesRep?.supervisorId || (supervisors.length > 0 ? supervisors[0].id : ''));
    setIsSalesRepFormOpen(true);
  };

  const closeSalesRepForm = () => {
    setIsSalesRepFormOpen(false);
    setEditingSalesRep(null);
    setNewSalesRepName('');
    setNewSalesRepRegion('');
    setNewSalesRepSupervisorId('');
  };

  const getSupervisorNameById = (id: string) => supervisors.find(s => s.id === id)?.name || 'غير معروف';


  if (loading && supervisors.length === 0 && salesReps.length === 0) {
    return <Spinner />;
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-right">لوحة تحكم المسؤول</h2>

      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="flex justify-end space-x-4 space-x-reverse border-b border-gray-200 mb-4">
          <button
            onClick={() => setActiveTab('supervisors')}
            className={`px-4 py-2 text-lg font-medium ${
              activeTab === 'supervisors' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            المشرفون
          </button>
          <button
            onClick={() => setActiveTab('salesReps')}
            className={`px-4 py-2 text-lg font-medium ${
              activeTab === 'salesReps' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            المندوبون
          </button>
        </div>

        {error && <p className="text-red-500 text-sm text-right mb-4">{error}</p>}

        {activeTab === 'supervisors' && (
          <div>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => openSupervisorForm()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                + إضافة مشرف جديد
              </button>
            </div>
            {supervisors.length === 0 ? (
              <p className="text-center text-gray-500 p-4">لا يوجد مشرفون لعرضهم.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-right">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">الاسم</th>
                      <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">المنطقة</th>
                      <th scope="col" className="relative px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {supervisors.map((supervisor) => (
                      <tr key={supervisor.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{supervisor.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{supervisor.region}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium flex items-center justify-end space-x-2 space-x-reverse">
                          <button
                            onClick={() => openSupervisorForm(supervisor)}
                            className="text-indigo-600 hover:text-indigo-900 ml-2"
                          >
                            تعديل
                          </button>
                          <button
                            onClick={() => handleDeleteSupervisor(supervisor.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            حذف
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'salesReps' && (
          <div>
            <div className="flex justify-end mb-4">
              <button
                onClick={() => openSalesRepForm()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                + إضافة مندوب جديد
              </button>
            </div>
            {salesReps.length === 0 ? (
              <p className="text-center text-gray-500 p-4">لا يوجد مندوبون لعرضهم.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 text-right">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">الاسم</th>
                      <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">المنطقة</th>
                      <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">المشرف</th>
                      <th scope="col" className="relative px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {salesReps.map((rep) => (
                      <tr key={rep.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{rep.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rep.region}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getSupervisorNameById(rep.supervisorId)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium flex items-center justify-end space-x-2 space-x-reverse">
                          <button
                            onClick={() => openSalesRepForm(rep)}
                            className="text-indigo-600 hover:text-indigo-900 ml-2"
                          >
                            تعديل
                          </button>
                          <button
                            onClick={() => handleDeleteSalesRep(rep.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            حذف
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Supervisor Form Modal */}
      {isSupervisorFormOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 text-right">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">{editingSupervisor ? 'تعديل مشرف' : 'إضافة مشرف جديد'}</h3>
            <form onSubmit={editingSupervisor ? handleUpdateSupervisor : handleAddSupervisor} className="space-y-4">
              <div>
                <label htmlFor="supervisorName" className="block text-sm font-medium text-gray-700">الاسم:</label>
                <input
                  type="text"
                  id="supervisorName"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  value={newSupervisorName}
                  onChange={(e) => setNewSupervisorName(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="supervisorRegion" className="block text-sm font-medium text-gray-700">المنطقة:</label>
                <input
                  type="text"
                  id="supervisorRegion"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  value={newSupervisorRegion}
                  onChange={(e) => setNewSupervisorRegion(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse mt-6">
                <button
                  type="button"
                  onClick={closeSupervisorForm}
                  className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  disabled={loading}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  disabled={loading}
                >
                  {loading ? <Spinner /> : (editingSupervisor ? 'حفظ التعديلات' : 'إضافة')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sales Rep Form Modal */}
      {isSalesRepFormOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 text-right">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">{editingSalesRep ? 'تعديل مندوب' : 'إضافة مندوب جديد'}</h3>
            <form onSubmit={editingSalesRep ? handleUpdateSalesRep : handleAddSalesRep} className="space-y-4">
              <div>
                <label htmlFor="salesRepName" className="block text-sm font-medium text-gray-700">الاسم:</label>
                <input
                  type="text"
                  id="salesRepName"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  value={newSalesRepName}
                  onChange={(e) => setNewSalesRepName(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="salesRepRegion" className="block text-sm font-medium text-gray-700">المنطقة:</label>
                <input
                  type="text"
                  id="salesRepRegion"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  value={newSalesRepRegion}
                  onChange={(e) => setNewSalesRepRegion(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="salesRepSupervisor" className="block text-sm font-medium text-gray-700">المشرف:</label>
                <select
                  id="salesRepSupervisor"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  value={newSalesRepSupervisorId}
                  onChange={(e) => setNewSalesRepSupervisorId(e.target.value)}
                  required
                  disabled={loading || supervisors.length === 0}
                >
                  {supervisors.length === 0 && <option value="">لا يوجد مشرفون لإسنادهم</option>}
                  {supervisors.map((sup) => (
                    <option key={sup.id} value={sup.id}>{sup.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse mt-6">
                <button
                  type="button"
                  onClick={closeSalesRepForm}
                  className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  disabled={loading}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  disabled={loading}
                >
                  {loading ? <Spinner /> : (editingSalesRep ? 'حفظ التعديلات' : 'إضافة')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;