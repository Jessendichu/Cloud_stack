
import React from 'react';
import { FileItem } from '../types';
import { formatDate, formatFileSize } from '../utils/formatters';
import { LoadingSpinner } from './LoadingSpinner';

interface FileDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: FileItem | null;
}

export const FileDetailModal: React.FC<FileDetailModalProps> = ({ isOpen, onClose, file }) => {
  if (!isOpen || !file) return null;

  const isImage = file.type.startsWith('image/');
  const fileUrl = isImage ? `data:${file.type};base64,${file.content}` : undefined;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white truncate pr-4" title={file.name}>{file.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          {isImage && (
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-300 mb-2">Preview</h3>
              <img src={fileUrl} alt={file.name} className="max-w-full max-h-64 rounded-md mx-auto" />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
            <div><strong className="text-gray-400">File Size:</strong> <span className="text-white">{formatFileSize(file.size)}</span></div>
            <div><strong className="text-gray-400">File Type:</strong> <span className="text-white">{file.type}</span></div>
            <div><strong className="text-gray-400">Last Modified:</strong> <span className="text-white">{formatDate(new Date(file.lastModified), true)}</span></div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-300 mb-2">AI Summary</h3>
            <div className="bg-gray-900 rounded-md p-4 min-h-[100px] text-gray-300">
              {file.summaryLoading && (
                <div className="flex items-center justify-center h-full">
                  <LoadingSpinner className="w-6 h-6" />
                  <span className="ml-2">Generating summary...</span>
                </div>
              )}
              {!file.summaryLoading && (
                file.summary ? <p>{file.summary}</p> : <p className="text-gray-500">No summary available. Generate one from the file menu.</p>
              )}
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-700 text-right">
          <button 
            onClick={onClose}
            className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
