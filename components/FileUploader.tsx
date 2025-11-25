import React, { useRef } from 'react';
import { DocumentArrowUpIcon, PhotoIcon } from '@heroicons/react/24/outline';
import { UploadedFile } from '../types';

interface FileUploaderProps {
  onFileUpload: (file: UploadedFile) => void;
  currentFile: UploadedFile | null;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileUpload, currentFile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      
      onFileUpload({
        name: file.name,
        type: file.type,
        data: base64Data
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Source Document</h2>
      
      <div className="flex-1 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors relative overflow-hidden group">
        
        {currentFile ? (
          <div className="relative h-full w-full flex flex-col items-center justify-center p-4">
             {/* Preview if it's an image */}
             {currentFile.type.startsWith('image/') && (
                <img 
                  src={`data:${currentFile.type};base64,${currentFile.data}`} 
                  alt="Preview" 
                  className="max-h-full max-w-full object-contain shadow-sm rounded-md"
                />
             )}
             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white text-slate-900 px-4 py-2 rounded-full font-medium text-sm shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all"
                >
                  Replace Document
                </button>
             </div>
             <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm p-2 text-xs text-center border-t text-slate-600 truncate">
                {currentFile.name}
             </div>
          </div>
        ) : (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="h-full flex flex-col items-center justify-center cursor-pointer text-slate-400 p-6 text-center"
          >
            <DocumentArrowUpIcon className="w-12 h-12 mb-3 text-slate-300" />
            <p className="font-medium text-slate-600">Upload Scanned Document</p>
            <p className="text-xs mt-1">Supports JPG, PNG (Updates, Fee Schedules)</p>
          </div>
        )}
        
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/png, image/jpeg, image/webp"
          className="hidden"
        />
      </div>
    </div>
  );
};

export default FileUploader;