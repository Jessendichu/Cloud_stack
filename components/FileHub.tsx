
import React, { useState, useMemo, useEffect } from 'react';
import { User, FileItem, FolderItem, FileSystemItem } from '../types';
import { useFileManagement } from '../hooks/useFileManagement';
import { FileUpload } from './FileUpload';
import { FileList } from './FileList';
import { Toast } from './Toast';
import { FileDetailModal } from './FileDetailModal';
import { RenameModal } from './RenameModal';
import { DeleteModal } from './DeleteModal';
import { CreateFolderModal } from './CreateFolderModal';
import { MoveModal } from './MoveModal';
import { Breadcrumbs } from './Breadcrumbs';
import { LoadingSpinner } from './LoadingSpinner';
import { UserIcon } from './icons/UserIcon';
import { SignOutIcon } from './icons/SignOutIcon';
import { AddFolderIcon } from './icons/AddFolderIcon';
import { TrashIcon } from './icons/TrashIcon';
import { MoveIcon } from './icons/MoveIcon';


interface FileHubProps {
  user: User;
  onSignOut: () => void;
}

export const FileHub: React.FC<FileHubProps> = ({ user, onSignOut }) => {
  const {
    files,
    folders,
    currentFolderId,
    loading,
    toast,
    sortConfig,
    setToast,
    handleFileUpload,
    createFolder,
    deleteItem,
    renameItem,
    moveItems,
    generateSummaryForFile,
    setCurrentFolderId,
    handleSort,
  } = useFileManagement(user);

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [activeModal, setActiveModal] = useState<
    'detail' | 'rename' | 'delete' | 'createFolder' | 'move' | null
  >(null);
  const [modalItem, setModalItem] = useState<FileSystemItem | null>(null);

  const itemsInCurrentFolder = useMemo(() => {
    const currentFolders: FolderItem[] = folders.filter(f => f.parentId === currentFolderId);
    const currentFiles: FileItem[] = files.filter(f => f.parentId === currentFolderId);
    
    const combined: FileSystemItem[] = [...currentFolders, ...currentFiles];

    return combined.sort((a, b) => {
      // Always show folders first
      const aIsFolder = !('size' in a);
      const bIsFolder = !('size' in b);
      if (aIsFolder !== bIsFolder) {
        return aIsFolder ? -1 : 1;
      }

      const { key, direction } = sortConfig;
      const valA = a[key as keyof FileSystemItem] ?? 0;
      const valB = b[key as keyof FileSystemItem] ?? 0;

      if (typeof valA === 'string' && typeof valB === 'string') {
        return direction === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return direction === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });
  }, [files, folders, currentFolderId, sortConfig]);

  useEffect(() => {
      setSelectedItems([]);
  }, [currentFolderId]);

  // Modal handlers
  const openModal = (modal: 'detail' | 'rename' | 'delete' | 'move', item: FileSystemItem) => {
    setModalItem(item);
    setActiveModal(modal);
  };

  const openBulkModal = (modal: 'delete' | 'move') => {
      if (selectedItems.length === 0) return;
      setActiveModal(modal);
  }

  const closeModal = () => {
    setActiveModal(null);
    setModalItem(null);
  };

  // Action handlers
  const handleItemClick = (item: FileSystemItem) => {
    if (!('size' in item)) { // is folder
      setCurrentFolderId(item.id);
    } else {
        openModal('detail', item);
    }
  };

  const handleRename = (newName: string) => {
    if (modalItem) {
      renameItem(modalItem, newName);
    }
    closeModal();
  };
  
  const handleDelete = () => {
    if (modalItem) {
      deleteItem(modalItem);
    }
    closeModal();
  };

  const handleCreateFolder = (name: string) => {
    createFolder(name);
    setActiveModal(null);
  };
  
  const handleMove = (targetFolderId: string | null) => {
    const itemsToMove = modalItem ? [modalItem] : itemsInCurrentFolder.filter(i => selectedItems.includes(i.id));
    if (itemsToMove.length > 0) {
        moveItems(itemsToMove, targetFolderId);
    }
    closeModal();
    setSelectedItems([]);
  };

  const handleDownload = (item: FileSystemItem) => {
      if ('content' in item) {
          const link = document.createElement('a');
          link.href = `data:${item.type};base64,${item.content}`;
          link.download = item.name;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      }
  };
  
  const handleSelectionChange = (itemId: string, checked: boolean) => {
      setSelectedItems(prev => checked ? [...prev, itemId] : prev.filter(id => id !== itemId));
  };
  
  const handleSelectAll = (checked: boolean) => {
      setSelectedItems(checked ? itemsInCurrentFolder.map(i => i.id) : []);
  };
  
  const handleBulkDelete = () => {
      itemsInCurrentFolder.filter(i => selectedItems.includes(i.id)).forEach(deleteItem);
      setSelectedItems([]);
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200">
      <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-30 border-b border-gray-700">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                <h1 className="text-2xl font-bold text-white">Charity File Hub</h1>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-sm">
                        <UserIcon className="w-5 h-5 text-gray-400"/>
                        <span>{user.email}</span>
                    </div>
                    <button onClick={onSignOut} className="flex items-center gap-2 p-2 rounded-md text-gray-400 hover:bg-gray-700 hover:text-white transition-colors">
                        <SignOutIcon className="w-5 h-5"/>
                        <span className="hidden sm:inline">Sign Out</span>
                    </button>
                </div>
            </div>
        </div>
      </header>
      
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <FileUpload onFileUpload={handleFileUpload} />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
            <Breadcrumbs folders={folders} currentFolderId={currentFolderId} onNavigate={setCurrentFolderId} />
            <div className="flex items-center gap-2">
                {selectedItems.length > 0 && (
                    <>
                        <button onClick={() => openBulkModal('move')} className="flex items-center gap-2 bg-gray-700 text-white font-semibold py-2 px-3 rounded-lg hover:bg-gray-600 transition-colors text-sm">
                            <MoveIcon className="w-4 h-4"/> Move ({selectedItems.length})
                        </button>
                         <button onClick={handleBulkDelete} className="flex items-center gap-2 bg-red-800 text-white font-semibold py-2 px-3 rounded-lg hover:bg-red-700 transition-colors text-sm">
                            <TrashIcon className="w-4 h-4"/> Delete ({selectedItems.length})
                        </button>
                    </>
                )}
                <button onClick={() => setActiveModal('createFolder')} className="flex items-center gap-2 bg-blue-600 text-white font-semibold py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-sm">
                    <AddFolderIcon className="w-5 h-5"/> New Folder
                </button>
            </div>
        </div>

        {loading && itemsInCurrentFolder.length === 0 ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner className="w-12 h-12"/>
          </div>
        ) : (
          <FileList
            items={itemsInCurrentFolder}
            sortConfig={sortConfig}
            onSort={handleSort}
            selectedItems={selectedItems}
            onSelectionChange={handleSelectionChange}
            onSelectAll={handleSelectAll}
            onItemClick={handleItemClick}
            onView={(item) => openModal('detail', item)}
            onRename={(item) => openModal('rename', item)}
            onDelete={(item) => openModal('delete', item)}
            onMove={(item) => openModal('move', item)}
            onDownload={handleDownload}
            onGenerateSummary={generateSummaryForFile}
          />
        )}
      </main>

      <Toast message={toast?.message ?? null} type={toast?.type ?? null} onHide={() => setToast(null)} />
      
      <FileDetailModal isOpen={activeModal === 'detail'} onClose={closeModal} file={modalItem as FileItem} />
      <RenameModal isOpen={activeModal === 'rename'} onClose={closeModal} item={modalItem} onRename={handleRename} />
      <DeleteModal isOpen={activeModal === 'delete'} onClose={closeModal} item={modalItem} onDelete={handleDelete} />
      <CreateFolderModal isOpen={activeModal === 'createFolder'} onClose={closeModal} onCreate={handleCreateFolder} />
      <MoveModal 
        isOpen={activeModal === 'move'} 
        onClose={closeModal} 
        onMove={handleMove}
        itemsToMove={modalItem ? [modalItem] : itemsInCurrentFolder.filter(i => selectedItems.includes(i.id))}
        folders={folders}
        currentFolderId={currentFolderId}
      />
    </div>
  );
};
