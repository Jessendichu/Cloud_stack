
import React, { useMemo } from 'react';
import { FolderItem } from '../types';
import { FolderIcon } from './icons/FolderIcon';

interface BreadcrumbsProps {
  folders: FolderItem[];
  currentFolderId: string | null;
  onNavigate: (folderId: string | null) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ folders, currentFolderId, onNavigate }) => {
  const path = useMemo(() => {
    const breadcrumbs: ({ id: string | null; name: string })[] = [{ id: null, name: 'Home' }];
    let currentId = currentFolderId;
    
    const folderMap = new Map(folders.map(f => [f.id, f]));

    while (currentId) {
      const folder = folderMap.get(currentId);
      if (!folder) break;
      breadcrumbs.unshift({ id: folder.id, name: folder.name });
      currentId = folder.parentId;
    }
    
    return breadcrumbs;
  }, [folders, currentFolderId]);

  return (
    <nav className="flex items-center text-sm text-gray-400 mb-6" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        {path.map((item, index) => (
          <li key={item.id || 'root'} className="inline-flex items-center">
            {index > 0 && (
              <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
              </svg>
            )}
            <button
              onClick={() => onNavigate(item.id)}
              className={`inline-flex items-center font-medium ${
                index === path.length - 1
                  ? 'text-white cursor-default'
                  : 'text-gray-400 hover:text-white'
              }`}
              disabled={index === path.length - 1}
            >
              {item.id === null && <FolderIcon className="w-4 h-4 mr-2" />}
              {item.name}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
};
