// components/VisitDetailsScreen.tsx
import React, { useEffect, useState } from 'react';
import { Visit, Customer, SalesRep, LatLng, VisitType } from '../types';
import { dataService } from '../services/dataService';
import { getCurrentLocation } from '../utils/geolocation';
import { fileToBase64 } from '../utils/fileUtils';
import Spinner from './Spinner';

interface VisitDetailsScreenProps {
  visitId: string;
  onBack: () => void;
}

const VisitDetailsScreen: React.FC<VisitDetailsScreenProps> = ({ visitId, onBack }) => {
  const [visit, setVisit] = useState<Visit | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [salesRep, setSalesRep] = useState<SalesRep | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  useEffect(() => {
    const fetchVisitDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const fetchedVisit = await dataService.getVisitById(visitId);
        if (fetchedVisit) {
          setVisit(fetchedVisit);
          setNotes(fetchedVisit.notes || ''); // Initialize notes field
          setPhotoPreview(fetchedVisit.planogramPhotoUrl || null); // Initialize photo preview
          const fetchedCustomer = await dataService.getCustomers();
          setCustomer(fetchedCustomer.find(c => c.id === fetchedVisit.customerId) || null);
          const fetchedSalesReps = await dataService.getSalesReps();
          setSalesRep(fetchedSalesReps.find(r => r.id === fetchedVisit.salesRepId) || null);
        } else {
          setError('لم يتم العثور على تفاصيل الزيارة.');
        }
      } catch (err) {
        console.error('Failed to fetch visit details:', err);
        setError('فشل تحميل تفاصيل الزيارة.');
      } finally {
        setLoading(false);
      }
    };
    fetchVisitDetails();
  }, [visitId]);

  const handleCheckIn = async () => {
    if (!visit) return;
    setIsGettingLocation(true);
    const currentLocation = await getCurrentLocation();
    setIsGettingLocation(false);

    if (currentLocation) {
      const updatedVisit: Visit = {
        ...visit,
        checkInLocation: currentLocation,
        checkInTime: new Date().toISOString(),
        type: visit.type === VisitType.Planned ? VisitType.Actual : visit.type, // If planned, make it actual
      };
      try {
        await dataService.updateVisit(updatedVisit);
        setVisit(updatedVisit); // Update local state
      } catch (err) {
        setError('فشل في تسجيل الدخول.');
        console.error('Check-in failed:', err);
      }
    } else {
      setError('تعذر الحصول على موقعك الحالي لتسجيل الدخول.');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!visit) return;
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        setPhotoPreview(base64Data);
        setIsProcessingPhoto(true);
        try {
          // Simulate AI analysis
          const aiResult = await dataService.analyzePlanogram(base64Data);
          const updatedVisit: Visit = {
            ...visit,
            planogramPhotoUrl: base64Data,
            planogramComplianceScore: aiResult.complianceScore,
            aiFeedback: aiResult.feedback,
          };
          await dataService.updateVisit(updatedVisit);
          setVisit(updatedVisit);
          setShowSuccessMessage(true);
          setTimeout(() => setShowSuccessMessage(false), 3000); // Hide after 3 seconds
        } catch (aiErr) {
          console.error('AI Planogram analysis failed:', aiErr);
          setError('فشل تحليل البلانوجرام بواسطة الذكاء الاصطناعي.');
        } finally {
          setIsProcessingPhoto(false);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setPhotoFile(null);
      setPhotoPreview(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!visit) return;
    const updatedVisit: Visit = {
      ...visit,
      notes: notes,
    };
    try {
      await dataService.updateVisit(updatedVisit);
      setVisit(updatedVisit);
      // Optionally show a confirmation message
    } catch (err) {
      setError('فشل في حفظ الملاحظات.');
      console.error('Save notes failed:', err);
    }
  };

  const handleCheckOut = async () => {
    if (!visit) return;
    setIsGettingLocation(true);
    const currentLocation = await getCurrentLocation();
    setIsGettingLocation(false);

    if (currentLocation) {
      const updatedVisit: Visit = {
        ...visit,
        checkOutLocation: currentLocation,
        checkOutTime: new Date().toISOString(),
        isCompleted: true,
      };
      try {
        await dataService.updateVisit(updatedVisit);
        setVisit(updatedVisit); // Update local state
        setShowSuccessMessage(true); // Show checkout success
        setTimeout(() => onBack(), 2000); // Go back after a short delay
      } catch (err) {
        setError('فشل في تسجيل الخروج.');
        console.error('Check-out failed:', err);
      }
    } else {
      setError('تعذر الحصول على موقعك الحالي لتسجيل الخروج.');
    }
  };


  if (loading) {
    return <Spinner />;
  }

  if (error) {
    return <div className="text-center text-red-500 p-4">{error}</div>;
  }

  if (!visit || !customer || !salesRep) {
    return <div className="text-center text-gray-500 p-4">لم يتم العثور على بيانات الزيارة.</div>;
  }

  const isCheckedIn = !!visit.checkInTime;
  const isCheckedOut = !!visit.checkOutTime || visit.isCompleted;

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6 text-right flex-row-reverse">
        <h2 className="text-3xl font-bold text-gray-800">تفاصيل الزيارة</h2>
        <button
          onClick={onBack}
          className="flex items-center text-red-600 hover:text-red-800 transition-colors duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          العودة
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-6 text-right">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">{customer.name}</h3>
        <p className="text-gray-600 mb-2"><strong>المندوب:</strong> {salesRep.name}</p>
        <p className="text-gray-600 mb-2"><strong>العنوان:</strong> {customer.address}</p>
        <p className="text-gray-600 mb-2"><strong>التاريخ:</strong> {new Date(visit.date).toLocaleDateString('ar-EG')}</p>
        <p className="text-gray-600 mb-2">
          <strong>النوع:</strong>
          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full mr-2
            ${visit.type === VisitType.Actual ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
            {visit.type === VisitType.Actual ? 'فعلية' : 'مخطط لها'}
          </span>
        </p>

        {visit.checkInTime && (
          <p className="text-gray-600 mb-2"><strong>وقت تسجيل الدخول:</strong> {new Date(visit.checkInTime).toLocaleTimeString('ar-EG')}</p>
        )}
        {visit.checkOutTime && (
          <p className="text-gray-600 mb-2"><strong>وقت تسجيل الخروج:</strong> {new Date(visit.checkOutTime).toLocaleTimeString('ar-EG')}</p>
        )}
        <p className="text-gray-600 mb-2">
          <strong>الحالة:</strong>
          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full mr-2
            ${visit.isCompleted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
            {visit.isCompleted ? 'مكتملة' : 'معلقة'}
          </span>
        </p>
      </div>

      {showSuccessMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4 text-right" role="alert">
          <strong className="font-bold">نجاح!</strong>
          <span className="block sm:inline mr-2"> تم حفظ بيانات الزيارة بنجاح.</span>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 text-right" role="alert">
          <strong className="font-bold">خطأ!</strong>
          <span className="block sm:inline mr-2"> {error}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6 space-y-4 text-right">
        {!isCheckedIn && !isCheckedOut && (
          <button
            onClick={handleCheckIn}
            disabled={isGettingLocation}
            className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-lg font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-50"
          >
            {isGettingLocation ? <Spinner /> : 'تسجيل الدخول (CHECK-IN)'}
          </button>
        )}

        {isCheckedIn && !isCheckedOut && (
          <>
            {/* Planogram Photo Upload */}
            <div>
              <label htmlFor="planogramPhoto" className="block text-md font-medium text-gray-700 mb-2">صورة الرف / البلانوجرام:</label>
              <input
                id="planogramPhoto"
                type="file"
                accept="image/*"
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
                onChange={handlePhotoUpload}
                disabled={isProcessingPhoto}
              />
              {isProcessingPhoto && <Spinner />}
              {photoPreview && (
                <div className="mt-4 flex justify-center">
                  <img src={photoPreview} alt="Planogram photo preview" className="max-w-full h-auto rounded-md shadow-sm border border-gray-200" />
                </div>
              )}
              {visit.planogramComplianceScore !== undefined && (
                <div className="mt-4 text-sm bg-gray-50 p-3 rounded-md">
                  <p><strong>نتيجة امتثال البلانوجرام (AI):</strong> {visit.planogramComplianceScore}%</p>
                  <p><strong>ملاحظات الذكاء الاصطناعي:</strong> {visit.aiFeedback}</p>
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-md font-medium text-gray-700 mb-2">ملاحظات:</label>
              <textarea
                id="notes"
                rows={4}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm text-right"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={handleSaveNotes} // Save notes when focus leaves
                placeholder="أضف أي ملاحظات حول الزيارة..."
              ></textarea>
            </div>

            <button
              onClick={handleCheckOut}
              disabled={isGettingLocation || isProcessingPhoto}
              className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-lg font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              {isGettingLocation ? <Spinner /> : 'تسجيل الخروج (DONE)'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default VisitDetailsScreen;