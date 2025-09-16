
import React, { useState, useMemo } from 'react';
import { FileSystemItem, FolderItem } from '../types';
import { FolderIcon } from './icons/FolderIcon';

interface MoveModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemsToMove: FileSystemItem[];
  folders: FolderItem[];
  currentFolderId: string | null;
  onMove: (targetFolderId: string | null) => void;
}

export const MoveModal: React.FC<MoveModalProps> = ({ isOpen, onClose, itemsToMove, folders, currentFolderId, onMove }) => {
  const [targetFolderId, setTargetFolderId] = useState<string | null>(null);

  const availableFolders = useMemo(() => {
    // Cannot move a folder into itself or its children
    const forbiddenFolderIds = new Set<string>();
    const foldersToMove = itemsToMove.filter((i): i is FolderItem => !('size' in i));

    if (foldersToMove.length > 0) {
      const queue = foldersToMove.map(i => i.id);
      queue.forEach(id => forbiddenFolderIds.add(id));
      
      const folderMapByParent = folders.reduce((acc, folder) => {
          const parentId = folder.parentId || 'root';
          if (!acc[parentId]) acc[parentId] = [];
          acc[parentId].push(folder);
          return acc;
      }, {} as Record<string, FolderItem[]>);

      while (queue.length > 0) {
          const parentId = queue.shift();
          const children = folderMapByParent[parentId!] || [];
          for(const child of children) {
              forbiddenFolderIds.add(child.id);
              queue.push(child.id);
          }
      }
    }
    
    return folders.filter(f => !forbiddenFolderIds.has(f.id));
  }, [itemsToMove, folders]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onMove(targetFolderId);
  };
  
  const renderFolderTree = (parentId: string | null, depth = 0) => {
    return availableFolders
      .filter(folder => folder.parentId === parentId)
      .map(folder => (
        <React.Fragment key={folder.id}>
          <div
            onClick={() => setTargetFolderId(folder.id)}
            style={{ paddingLeft: `${depth * 20 + 12}px` }}
            className={`flex items-center p-2 rounded-md cursor-pointer ${
              targetFolderId === folder.id ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'
            }`}
          >
            <FolderIcon className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="truncate">{folder.name}</span>
          </div>
          {renderFolderTree(folder.id, depth + 1)}
        </React.Fragment>
      ));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-md flex flex-col max-h-[80vh]" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">Move {itemsToMove.length} Item(s)</h2>
        </div>
        <div className="p-4 overflow-y-auto">
          <p className="text-gray-400 text-sm mb-4">Select a destination folder:</p>
          <div
            onClick={() => setTargetFolderId(null)}
            className={`flex items-center p-3 rounded-md cursor-pointer ${
              targetFolderId === null ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'
            }`}
          >
            <FolderIcon className="w-5 h-5 mr-2" />
            <span>Home (Root)</span>
          </div>
          {renderFolderTree(null)}
        </div>
        <div className="p-4 mt-auto border-t border-gray-700 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit} className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors" disabled={targetFolderId === currentFolderId}>
            Move Here
          </button>
        </div>
      </div>
    </div>
  );
};
