// components/CustomerForm.tsx
import React, { useEffect, useState } from 'react';
import { Customer, LatLng } from '../types';
import { getCurrentLocation } from '../utils/geolocation';
import { fileToBase64 } from '../utils/fileUtils'; // Import fileToBase64
import Spinner from './Spinner';
import { dataService } from '../services/dataService'; // Import dataService

interface CustomerFormProps {
  onSaveComplete: () => void; // Changed prop name to reflect direct data service call within form
  onCancel: () => void;
  initialCustomer?: Customer;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ onSaveComplete, onCancel, initialCustomer }) => {
  const [name, setName] = useState(initialCustomer?.name || '');
  const [address, setAddress] = useState(initialCustomer?.address || '');
  const [phone, setPhone] = useState(initialCustomer?.phone || '');
  const [location, setLocation] = useState<LatLng | null>(initialCustomer?.location || null);
  const [photoFile, setPhotoFile] = useState<File | null>(null); // State for the selected photo file
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialCustomer?.photoUrl || null); // State for photo preview
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialCustomer) {
      setName(initialCustomer.name);
      setAddress(initialCustomer.address);
      setPhone(initialCustomer.phone);
      setLocation(initialCustomer.location || null);
      setPhotoPreview(initialCustomer.photoUrl || null); // Set initial photo preview if exists
      setPhotoFile(null); // Clear file input when editing existing customer
    }
  }, [initialCustomer]);

  const handleGetLocation = async () => {
    setIsGettingLocation(true);
    const currentLocation = await getCurrentLocation();
    setLocation(currentLocation);
    setIsGettingLocation(false);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPhotoFile(null);
      setPhotoPreview(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!name || !address || !phone) {
      setError('يرجى ملء جميع الحقول المطلوبة.');
      setLoading(false);
      return;
    }

    let photoUrl: string | undefined = initialCustomer?.photoUrl;
    if (photoFile) {
      try {
        photoUrl = await fileToBase64(photoFile);
      } catch (fileError) {
        console.error('Error converting file to base64:', fileError);
        setError('فشل في تحميل الصورة.');
        setLoading(false);
        return;
      }
    } else if (photoPreview && !photoFile) {
      // If there's a preview but no new file, it means the existing photo should be kept.
      photoUrl = initialCustomer?.photoUrl;
    } else {
      // If no new file and no existing photo, clear photoUrl
      photoUrl = undefined;
    }

    const customerData: Omit<Customer, 'id'> = {
      name,
      address,
      phone,
      location: location || undefined,
      photoUrl: photoUrl,
    };

    try {
      if (initialCustomer) {
        // Update existing customer
        await dataService.updateCustomer({ ...customerData, id: initialCustomer.id });
      } else {
        // Add new customer
        await dataService.addCustomer(customerData);
      }
      onSaveComplete(); // Notify parent of success
    } catch (err) {
      console.error('Failed to save customer:', err);
      setError('فشل في حفظ بيانات العميل.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6 max-w-lg mx-auto">
      <h3 className="text-2xl font-semibold text-gray-800 mb-4 text-right">
        {initialCustomer ? 'تعديل العميل' : 'إضافة عميل جديد'}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4 text-right">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">الاسم:</label>
          <input
            type="text"
            id="name"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="اسم العميل"
          />
        </div>

        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700">العنوان:</label>
          <input
            type="text"
            id="address"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            placeholder="عنوان العميل"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">رقم الهاتف:</label>
          <input
            type="tel"
            id="phone"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            placeholder="رقم هاتف العميل"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">الموقع الجغرافي (GPS):</label>
          <div className="flex items-center mt-1">
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isGettingLocation}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              {isGettingLocation ? (
                <>
                  <Spinner />
                  <span className="mr-2">جاري تحديد الموقع...</span>
                </>
              ) : (
                'تحديد الموقع الحالي'
              )}
            </button>
            {location && (
              <span className="mr-3 text-sm text-gray-600">
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </span>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="customerPhoto" className="block text-sm font-medium text-gray-700">صورة العميل:</label>
          <input
            id="customerPhoto"
            type="file"
            accept="image/*"
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
            onChange={handlePhotoChange}
          />
          {photoPreview && (
            <div className="mt-4 flex justify-center">
              <img src={photoPreview} alt="Customer photo preview" className="max-w-xs h-auto rounded-md shadow-sm" />
            </div>
          )}
        </div>

        {error && <p className="text-red-500 text-sm text-right">{error}</p>}

        <div className="flex justify-end space-x-2 space-x-reverse mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            disabled={loading}
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            disabled={loading}
          >
            {loading ? 'جاري الحفظ...' : 'حفظ العميل'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerForm;