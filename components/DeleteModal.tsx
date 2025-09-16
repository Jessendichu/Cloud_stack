
import React from 'react';
import { FileSystemItem } from '../types';

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: FileSystemItem | null;
  onDelete: () => void;
}

export const DeleteModal: React.FC<DeleteModalProps> = ({ isOpen, onClose, item, onDelete }) => {
  if (!isOpen || !item) return null;

  const isFolder = !('size' in item);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Confirm Deletion</h2>
          <p className="text-gray-300 mb-2">
            Are you sure you want to permanently delete "{item.name}"?
          </p>
          {isFolder && <p className="text-red-400 text-sm mb-6">All contents of this folder will also be deleted.</p>}
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors">
              Cancel
            </button>
            <button onClick={onDelete} className="bg-red-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-700 transition-colors">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
