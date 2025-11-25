import React from 'react';
import { BuildingLibraryIcon } from '@heroicons/react/24/solid';

const Header: React.FC = () => {
  return (
    <header className="bg-red-900 text-white p-4 shadow-md flex items-center justify-between z-10 relative">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-red-800 rounded-lg shadow-red-900/20 shadow-lg">
          <BuildingLibraryIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Kajiado Business Compliance Estimator</h1>
          <p className="text-xs text-red-200">Finance Bill 2025/2026</p>
        </div>
      </div>
      <div className="text-sm text-red-200 hidden md:block">
        Powered by Gemini 2.5
      </div>
    </header>
  );
};

export default Header;