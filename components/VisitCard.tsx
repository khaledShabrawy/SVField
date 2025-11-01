// components/VisitCard.tsx
import React from 'react';
import { Visit, VisitType } from '../types';

interface VisitCardProps {
  visit: Visit;
  customerName: string;
  salesRepName: string; // Added sales representative's name
  customerAddress: string; // Added customer's address
  onSelectVisit: (visitId: string) => void;
}

const VisitCard: React.FC<VisitCardProps> = ({ visit, customerName, salesRepName, customerAddress, onSelectVisit }) => {
  const statusIcon = visit.isCompleted
    ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
    : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.257 3.099c.765-1.3 2.624-1.3 3.389 0l2.77 4.704a1.5 1.5 0 01-.842 2.067l-2.006.744-.662 2.213a.75.75 0 01-1.414 0l-.662-2.213-2.006-.744a1.5 1.5 0 01-.842-2.067l2.77-4.704zM12.75 16.25a.75.75 0 10-1.5 0 .75.75 0 001.5 0z" clipRule="evenodd" /></svg>; // Pending icon

  const visitTypeLabel = visit.type === VisitType.Planned ? 'مخطط لها' : 'فعلية';
  const visitTypeColor = visit.type === VisitType.Planned ? 'text-blue-600' : 'text-red-600';
  const completionStatusLabel = visit.isCompleted ? 'مكتملة' : 'معلقة';
  const completionStatusColor = visit.isCompleted ? 'text-green-600' : 'text-yellow-600';

  return (
    <div
      className="bg-white p-4 rounded-lg shadow-md mb-3 flex justify-between items-center cursor-pointer hover:bg-gray-50 transition-colors duration-200"
      onClick={() => onSelectVisit(visit.id)}
      role="button"
      tabIndex={0}
      aria-label={`عرض تفاصيل زيارة العميل ${customerName}`}
    >
      <div className="flex-grow text-right">
        <p className="text-lg font-semibold text-gray-800">{customerName}</p>
        <p className="text-sm text-gray-600">{customerAddress}</p>
        <p className="text-xs text-gray-500">المندوب: {salesRepName}</p>
        <div className="flex items-center justify-end text-xs mt-1 space-x-1 space-x-reverse">
          <span className={`${visitTypeColor} font-medium`}>{visitTypeLabel}</span>
          <span className="text-gray-400">|</span>
          <span className={`${completionStatusColor} font-medium`}>{completionStatusLabel}</span>
        </div>
      </div>
      <div className="flex items-center space-x-2 space-x-reverse">
        {statusIcon}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </div>
    </div>
  );
};

export default VisitCard;