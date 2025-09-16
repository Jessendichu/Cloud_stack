
import React from 'react';
import { FileSystemItem, SortKey, SortDirection } from '../types';
import { FileListItem } from './FileListItem';
import { ArrowUpIcon } from './icons/ArrowUpIcon';
import { ArrowDownIcon } from './icons/ArrowDownIcon';

interface FileListProps {
  items: FileSystemItem[];
  selectedItems: string[];
  onSelectionChange: (itemId: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onItemClick: (item: FileSystemItem) => void;
  onView: (item: FileSystemItem) => void;
  onRename: (item: FileSystemItem) => void;
  onDelete: (item: FileSystemItem) => void;
  onMove: (item: FileSystemItem) => void;
  onDownload: (item: FileSystemItem) => void;
  onGenerateSummary: (fileId: string) => void;
  sortConfig: { key: SortKey; direction: SortDirection };
  onSort: (key: SortKey) => void;
}

export const FileList: React.FC<FileListProps> = (props) => {
  const { items, sortConfig, onSort, selectedItems, onSelectAll, ...itemProps } = props;

  const SortableHeader: React.FC<{ sortKey: SortKey, label: string, className?: string }> = ({ sortKey, label, className }) => {
    const isSorted = sortConfig.key === sortKey;
    const Icon = sortConfig.direction === 'asc' ? ArrowUpIcon : ArrowDownIcon;
    return (
      <th scope="col" className={`p-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider ${className}`}>
        <button onClick={() => onSort(sortKey)} className="flex items-center gap-1 hover:text-white">
          {label}
          {isSorted && <Icon className="w-4 h-4" />}
        </button>
      </th>
    );
  };

  const isAllSelected = items.length > 0 && selectedItems.length === items.length;

  return (
    <div className="bg-gray-900/50 rounded-lg overflow-hidden border border-gray-700">
        <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-800">
                <tr>
                    <th scope="col" className="p-4 w-10">
                        <input 
                            type="checkbox" 
                            className="w-4 h-4 bg-gray-700 border-gray-600 text-blue-600 rounded focus:ring-blue-500"
                            checked={isAllSelected}
                            onChange={(e) => onSelectAll(e.target.checked)}
                        />
                    </th>
                    <SortableHeader sortKey="name" label="Name" />
                    <SortableHeader sortKey="size" label="Size" />
                    <SortableHeader sortKey="lastModified" label="Last Modified" className="hidden md:table-cell" />
                    <th scope="col" className="relative px-6 py-3">
                        <span className="sr-only">Actions</span>
                    </th>
                </tr>
            </thead>
            <tbody className="bg-gray-900 divide-y divide-gray-700">
                {items.length === 0 ? (
                    <tr>
                        <td colSpan={5} className="text-center p-8 text-gray-500">
                            This folder is empty.
                        </td>
                    </tr>
                ) : (
                    items.map(item => (
                        <FileListItem
                            key={item.id}
                            item={item}
                            isSelected={selectedItems.includes(item.id)}
                            {...itemProps}
                        />
                    ))
                )}
            </tbody>
        </table>
    </div>
  );
};
