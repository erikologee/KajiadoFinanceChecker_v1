import React from 'react';
import { DocumentCheckIcon, ShieldCheckIcon } from '@heroicons/react/24/solid';

interface DocumentStatusProps {
  isCompact?: boolean;
}

const DocumentStatus: React.FC<DocumentStatusProps> = ({ isCompact = false }) => {
  if (isCompact) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-700 shrink-0">
            <DocumentCheckIcon className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <h3 className="text-xs font-bold text-slate-900 leading-tight">Finance Bill 2025</h3>
            <span className="text-[10px] text-green-600 flex items-center gap-1 font-medium">
              <ShieldCheckIcon className="w-3 h-3" /> Verified Active
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">Active Regulation</h2>
        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
           <ShieldCheckIcon className="w-3 h-3" />
           Verified
        </span>
      </div>
      <div className="p-5 flex items-start gap-4">
        <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0 text-red-700">
           <DocumentCheckIcon className="w-6 h-6" />
        </div>
        <div>
           <h3 className="text-sm font-bold text-slate-900 leading-snug">Kajiado County Finance Bill</h3>
           <p className="text-xs text-slate-500 mt-1">Financial Year 2025/2026</p>
           <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-600">Full Schedule</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-600">Zone A & B</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentStatus;