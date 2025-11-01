// components/CustomerList.tsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Customer, View } from '../types';
import { dataService } from '../services/dataService';
import Spinner from './Spinner';
import CustomerForm from './CustomerForm';

interface CustomerListProps {
  onSelectView: (view: View) => void;
}

const CustomerList: React.FC<CustomerListProps> = ({ onSelectView }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddingCustomer, setIsAddingCustomer] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dataService.getCustomers();
      setCustomers(data);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
      setError('فشل تحميل بيانات العملاء.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // This function is called when CustomerForm successfully adds or updates a customer
  const handleCustomerSaveComplete = () => {
    setIsAddingCustomer(false);
    setEditingCustomer(null);
    fetchCustomers(); // Re-fetch all customers to update the list
  };

  const handleEditClick = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsAddingCustomer(true);
  };

  const handleCancelForm = () => {
    setIsAddingCustomer(false);
    setEditingCustomer(null);
  };

  const filteredCustomers = useMemo(() => {
    if (!searchQuery) {
      return customers;
    }
    const lowerCaseQuery = searchQuery.toLowerCase();
    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(lowerCaseQuery) ||
        customer.address.toLowerCase().includes(lowerCaseQuery) ||
        customer.phone.includes(lowerCaseQuery)
    );
  }, [customers, searchQuery]);

  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return <div className="text-center text-red-500 p-4">{error}</div>;
  }

  if (isAddingCustomer) {
    return (
      <CustomerForm
        onSaveComplete={handleCustomerSaveComplete} // Pass the new handler
        onCancel={handleCancelForm}
        initialCustomer={editingCustomer || undefined}
      />
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-4 sm:mb-0 text-right">العملاء</h2>
        <button
          onClick={() => setIsAddingCustomer(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 whitespace-nowrap"
        >
          + إضافة عميل جديد
        </button>
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="ابحث بالاسم، العنوان، أو رقم الهاتف..."
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm text-right"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="بحث العملاء"
        />
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {filteredCustomers.length === 0 ? (
          <p className="p-4 text-center text-gray-500">لا توجد عملاء لعرضهم.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-right">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الاسم
                  </th>
                  <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    العنوان
                  </th>
                  <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    رقم الهاتف
                  </th>
                  <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    الموقع الجغرافي
                  </th>
                  <th scope="col" className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                    صورة
                  </th> {/* Added column for photo */}
                  <th scope="col" className="relative px-6 py-3">
                    <span className="sr-only">تعديل</span>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {customer.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {customer.address}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {customer.phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {customer.location ? `${customer.location.latitude.toFixed(3)}, ${customer.location.longitude.toFixed(3)}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {customer.photoUrl ? (
                        <img
                          src={customer.photoUrl}
                          alt={customer.name}
                          className="h-10 w-10 rounded-full object-cover shadow"
                        />
                      ) : (
                        'لا يوجد'
                      )}
                    </td> {/* Display customer photo */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEditClick(customer)}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        تعديل
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerList;