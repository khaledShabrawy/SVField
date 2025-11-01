// components/VisitForm.tsx
import React, { useCallback, useEffect, useState } from 'react';
import { Customer, LatLng, SalesRep, Visit, VisitType } from '../types';
import { dataService } from '../services/dataService';
import { getCurrentLocation } from '../utils/geolocation';
import { fileToBase64 } from '../utils/fileUtils';
import Spinner from './Spinner';

interface VisitFormProps {
  onSave: (visit: Omit<Visit, 'id'>) => void;
  onCancel: () => void;
  selectedSupervisorId?: string;
  initialVisit?: Visit;
}

const VisitForm: React.FC<VisitFormProps> = ({ onSave, onCancel, selectedSupervisorId, initialVisit }) => {
  const [salesRepId, setSalesRepId] = useState(initialVisit?.salesRepId || '');
  const [customerId, setCustomerId] = useState(initialVisit?.customerId || '');
  const [notes, setNotes] = useState(initialVisit?.notes || '');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialVisit?.planogramPhotoUrl || null);
  const [location, setLocation] = useState<LatLng | null>(initialVisit?.location || null);
  const [visitDate, setVisitDate] = useState<string>(initialVisit?.date || new Date().toISOString().split('T')[0]); // New state for visit date
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false); // New state for AI processing
  const [planogramComplianceScore, setPlanogramComplianceScore] = useState<number | undefined>(initialVisit?.planogramComplianceScore);
  const [aiFeedback, setAiFeedback] = useState<string | undefined>(initialVisit?.aiFeedback);

  const [salesReps, setSalesReps] = useState<SalesRep[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const fetchDependencies = useCallback(async () => {
    setFormLoading(true);
    setFormError(null);
    try {
      const allReps = await dataService.getSalesReps();
      if (selectedSupervisorId) {
        setSalesReps(allReps.filter(rep => rep.supervisorId === selectedSupervisorId));
        if (!initialVisit && allReps.filter(rep => rep.supervisorId === selectedSupervisorId).length > 0) {
          setSalesRepId(allReps.filter(rep => rep.supervisorId === selectedSupervisorId)[0].id);
        }
      } else {
        setSalesReps(allReps);
        if (!initialVisit && allReps.length > 0) {
          setSalesRepId(allReps[0].id);
        }
      }
      const allCustomers = await dataService.getCustomers();
      setCustomers(allCustomers);
      if (!initialVisit && allCustomers.length > 0) {
        setCustomerId(allCustomers[0].id);
      }
    } catch (err) {
      console.error('Failed to fetch form dependencies:', err);
      setFormError('فشل تحميل البيانات الأساسية للنموذج.');
    } finally {
      setFormLoading(false);
    }
  }, [selectedSupervisorId, initialVisit]);

  useEffect(() => {
    fetchDependencies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchDependencies]);


  const handleGetLocation = async () => {
    setIsGettingLocation(true);
    const currentLocation = await getCurrentLocation();
    setLocation(currentLocation);
    setIsGettingLocation(false);
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        setPhotoPreview(base64Data);

        setIsProcessingPhoto(true);
        try {
          // Perform AI analysis
          const aiResult = await dataService.analyzePlanogram(base64Data);
          setPlanogramComplianceScore(aiResult.complianceScore);
          setAiFeedback(aiResult.feedback);

          // If it's an existing visit, update it immediately with AI results
          if (initialVisit) {
            const updatedVisit: Visit = {
              ...initialVisit,
              planogramPhotoUrl: base64Data,
              planogramComplianceScore: aiResult.complianceScore,
              aiFeedback: aiResult.feedback,
            };
            await dataService.updateVisit(updatedVisit);
            // Parent component will refetch after form submission for new visits
          }
        } catch (aiErr) {
          console.error('AI Planogram analysis failed:', aiErr);
          setFormError('فشل تحليل البلانوجرام بواسطة الذكاء الاصطناعي.');
          setPlanogramComplianceScore(undefined);
          setAiFeedback(undefined);
        } finally {
          setIsProcessingPhoto(false);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setPhotoFile(null);
      setPhotoPreview(null);
      setPlanogramComplianceScore(undefined);
      setAiFeedback(undefined);
      if (initialVisit) {
        // If photo is cleared, also clear AI analysis data
        const updatedVisit: Visit = {
          ...initialVisit,
          planogramPhotoUrl: undefined,
          planogramComplianceScore: undefined,
          aiFeedback: undefined,
        };
        try {
          await dataService.updateVisit(updatedVisit);
        } catch (err) {
          console.error('Failed to clear photo and AI data:', err);
        }
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    if (!selectedSupervisorId) {
      setFormError('يجب اختيار مشرف.');
      setFormLoading(false);
      return;
    }

    let currentPlanogramPhotoUrl: string | undefined = initialVisit?.planogramPhotoUrl;
    let currentComplianceScore: number | undefined = planogramComplianceScore;
    let currentAiFeedback: string | undefined = aiFeedback;

    if (photoFile) {
      // If a new file was selected, `handlePhotoChange` would have already processed it
      // and updated `planogramComplianceScore` and `aiFeedback` states.
      // So, we just need to ensure the `planogramPhotoUrl` is updated.
      currentPlanogramPhotoUrl = photoPreview || undefined;
    } else if (photoPreview === null && initialVisit?.planogramPhotoUrl) {
      // Photo was explicitly cleared
      currentPlanogramPhotoUrl = undefined;
      currentComplianceScore = undefined;
      currentAiFeedback = undefined;
    }


    const newVisit: Omit<Visit, 'id'> = {
      supervisorId: selectedSupervisorId,
      salesRepId,
      customerId,
      type: VisitType.Actual,
      date: visitDate, // Use the selected visitDate
      location: location || undefined,
      notes: notes || undefined,
      planogramPhotoUrl: currentPlanogramPhotoUrl,
      planogramComplianceScore: currentComplianceScore,
      aiFeedback: currentAiFeedback,
      isCompleted: true, // Actual visits are always completed
    };

    onSave(newVisit);
    setFormLoading(false);
  };

  if (formLoading) {
    return <Spinner />;
  }

  if (formError) {
    return <div className="text-center text-red-500 p-4">{formError}</div>;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6 max-w-lg mx-auto">
      <h3 className="text-2xl font-semibold text-gray-800 mb-4 text-right">
        {initialVisit ? 'تعديل الزيارة' : 'تسجيل زيارة فعلية جديدة'}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4 text-right">
        <div>
          <label htmlFor="salesRep" className="block text-sm font-medium text-gray-700">المندوب:</label>
          <select
            id="salesRep"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
            value={salesRepId}
            onChange={(e) => setSalesRepId(e.target.value)}
            required
            disabled={!selectedSupervisorId || formLoading || isProcessingPhoto}
          >
            {salesReps.length === 0 && <option value="">لا يوجد مندوبون لهذا المشرف</option>}
            {salesReps.map((rep) => (
              <option key={rep.id} value={rep.id}>{rep.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="customer" className="block text-sm font-medium text-gray-700">العميل:</label>
          <select
            id="customer"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            required
            disabled={formLoading || isProcessingPhoto}
          >
            {customers.length === 0 && <option value="">لا يوجد عملاء متاحون</option>}
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>{customer.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="visitDate" className="block text-sm font-medium text-gray-700">تاريخ الزيارة:</label>
          <input
            type="date"
            id="visitDate"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            required
            aria-label="تاريخ الزيارة"
            disabled={formLoading || isProcessingPhoto}
          />
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">ملاحظات:</label>
          <textarea
            id="notes"
            rows={3}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:ring-red-500 focus:border-red-500 sm:text-sm"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="أضف أي ملاحظات حول الزيارة..."
            disabled={formLoading || isProcessingPhoto}
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">الموقع الجغرافي (GPS):</label>
          <div className="flex items-center mt-1">
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isGettingLocation || formLoading || isProcessingPhoto}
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
          <label htmlFor="photo" className="block text-sm font-medium text-gray-700">صورة الرف/البلانوجرام:</label>
          <input
            id="photo"
            type="file"
            accept="image/*"
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
            onChange={handlePhotoChange}
            disabled={formLoading || isProcessingPhoto}
          />
          {photoPreview && (
            <div className="mt-4 flex flex-col items-center justify-center">
              <img src={photoPreview} alt="Photo preview" className="max-w-xs h-auto rounded-md shadow-sm" />
              {(planogramComplianceScore !== undefined || initialVisit?.planogramComplianceScore !== undefined) && (
                <div className="mt-2 text-sm bg-gray-50 p-3 rounded-md w-full max-w-xs text-right">
                  <p><strong>نتيجة امتثال البلانوجرام (AI):</strong> {planogramComplianceScore ?? initialVisit?.planogramComplianceScore}%</p>
                  <p><strong>ملاحظات الذكاء الاصطناعي:</strong> {aiFeedback ?? initialVisit?.aiFeedback}</p>
                </div>
              )}
            </div>
          )}
          {isProcessingPhoto && <Spinner />} {/* Show spinner during AI processing */}
        </div>

        <div className="flex justify-end space-x-2 space-x-reverse mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            disabled={formLoading || isProcessingPhoto}
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            disabled={formLoading || isProcessingPhoto}
          >
            {formLoading || isProcessingPhoto ? 'جاري الحفظ...' : 'حفظ الزيارة'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default VisitForm;