
import React, { useState, useRef, useEffect } from 'react';
import { FileSystemItem } from '../types';
import { getFileIcon } from '../utils/getFileIcon';
import { FolderIcon } from './icons/FolderIcon';
import { formatFileSize, formatDate } from '../utils/formatters';
import { MoreVerticalIcon } from './icons/MoreVerticalIcon';
import { ViewIcon } from './icons/ViewIcon';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { SummaryIcon } from './icons/SummaryIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { MoveIcon } from './icons/MoveIcon';
import { LoadingSpinner } from './LoadingSpinner';


interface FileListItemProps {
  item: FileSystemItem;
  isSelected: boolean;
  onSelectionChange: (itemId: string, checked: boolean) => void;
  onItemClick: (item: FileSystemItem) => void;
  onView: (item: FileSystemItem) => void;
  onRename: (item: FileSystemItem) => void;
  onDelete: (item: FileSystemItem) => void;
  onMove: (item: FileSystemItem) => void;
  onDownload: (item: FileSystemItem) => void;
  onGenerateSummary: (fileId: string) => void;
}

export const FileListItem: React.FC<FileListItemProps> = ({ 
    item, 
    isSelected,
    onSelectionChange,
    onItemClick,
    onView, 
    onRename, 
    onDelete, 
    onMove,
    onDownload,
    onGenerateSummary
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const isFile = 'size' in item;
  const Icon = isFile ? getFileIcon(item.type) : FolderIcon;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node) && !buttonRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleAction = (action: (item: FileSystemItem) => void) => {
      action(item);
      setIsMenuOpen(false);
  };
  
  const handleGenerateSummary = () => {
      if (isFile) {
        onGenerateSummary(item.id);
      }
      setIsMenuOpen(false);
  }

  const handleItemClick = (e: React.MouseEvent) => {
      // Prevent navigation when clicking on checkbox or actions menu
      const target = e.target as HTMLElement;
      if (target.closest('.action-menu') || target.closest('input[type="checkbox"]')) {
          return;
      }
      onItemClick(item);
  }

  return (
    <tr 
        className="border-b border-gray-700 hover:bg-gray-800/50 transition-colors duration-200 cursor-pointer"
        onClick={handleItemClick}
    >
      <td className="p-4 w-10">
          <input 
            type="checkbox" 
            className="w-4 h-4 bg-gray-700 border-gray-600 text-blue-600 rounded focus:ring-blue-500"
            checked={isSelected}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onSelectionChange(item.id, e.target.checked)}
          />
      </td>
      <td className="p-4 text-white font-medium flex items-center gap-3">
        <Icon className="w-6 h-6 flex-shrink-0" />
        <span className="truncate" title={item.name}>{item.name}</span>
      </td>
      <td className="p-4 text-gray-400">{isFile ? formatFileSize(item.size) : '—'}</td>
      <td className="p-4 text-gray-400 hidden md:table-cell">{isFile ? formatDate(new Date(item.lastModified)) : '—'}</td>
      <td className="p-4 text-right relative action-menu">
        <button
          ref={buttonRef}
          onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
          }}
          className="p-2 rounded-full hover:bg-gray-700 text-gray-400 hover:text-white"
        >
          <MoreVerticalIcon className="w-5 h-5" />
        </button>
        {isMenuOpen && (
          <div ref={menuRef} className="absolute right-0 top-10 mt-2 w-56 bg-gray-800 rounded-md shadow-lg z-20 border border-gray-700">
            <ul className="py-1 text-sm text-gray-300">
              <li onClick={() => handleAction(onView)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-700">
                <ViewIcon className="w-4 h-4"/> View Details
              </li>
              {isFile && (
                <li onClick={() => handleAction(onDownload)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-700">
                  <DownloadIcon className="w-4 h-4" /> Download
                </li>
              )}
               {isFile && item.type.startsWith('text/') && (
                <li onClick={handleGenerateSummary} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-700">
                  { item.summaryLoading ? <LoadingSpinner className="w-4 h-4" /> : <SummaryIcon className="w-4 h-4" /> }
                  { item.summary ? 'Regenerate Summary' : 'Generate Summary'}
                </li>
              )}
              <div className="my-1 border-t border-gray-700"></div>
              <li onClick={() => handleAction(onMove)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-700">
                <MoveIcon className="w-4 h-4"/> Move
              </li>
              <li onClick={() => handleAction(onRename)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-700">
                <EditIcon className="w-4 h-4"/> Rename
              </li>
              <li onClick={() => handleAction(onDelete)} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-700 text-red-400 hover:text-red-300">
                <TrashIcon className="w-4 h-4"/> Delete
              </li>
            </ul>
          </div>
        )}
      </td>
    </tr>
  );
};
