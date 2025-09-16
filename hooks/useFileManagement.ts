
import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { User, FileItem, FolderItem, SortKey, SortDirection, FileSystemItem } from '../types';
import { generateFileSummary } from '../services/geminiService';

const getFileStorageKey = (userId: string) => `charity-file-hub-files-${userId}`;
const getFolderStorageKey = (userId: string) => `charity-file-hub-folders-${userId}`;

const readFileAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Failed to read file as base64 string.'));
      }
    };
    reader.onerror = error => reject(error);
    reader.readAsDataURL(file);
  });
};

const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read file as text.'));
        }
      };
      reader.onerror = error => reject(error);
      reader.readAsText(file);
    });
};


export const useFileManagement = (user: User | null) => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'name', direction: 'asc' });

  const userId = user?.email;

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  };
  
  const saveData = useCallback((newFiles: FileItem[], newFolders: FolderItem[]) => {
      if (!userId) return;
      try {
        localStorage.setItem(getFileStorageKey(userId), JSON.stringify(newFiles));
        localStorage.setItem(getFolderStorageKey(userId), JSON.stringify(newFolders));
      } catch (error) {
        console.error('Failed to save data to localStorage:', error);
        showToast('Failed to save changes.', 'error');
      }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setFiles([]);
      setFolders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const storedFiles = localStorage.getItem(getFileStorageKey(userId));
      const storedFolders = localStorage.getItem(getFolderStorageKey(userId));
      setFiles(storedFiles ? JSON.parse(storedFiles) : []);
      setFolders(storedFolders ? JSON.parse(storedFolders) : []);
    } catch (error) {
      console.error('Failed to load data from localStorage:', error);
      showToast('Failed to load your files.', 'error');
    } finally {
      setLoading(false);
    }
  }, [userId]);
  
  const handleFileUpload = useCallback(async (uploadedFiles: File[]) => {
    if (!userId) return;
    setLoading(true);
    showToast(`Uploading ${uploadedFiles.length} file(s)...`, 'success');

    const newUploadedFiles: FileItem[] = [];
    for (const file of uploadedFiles) {
        try {
            const base64Content = await readFileAsBase64(file);
            const newFile: FileItem = {
                id: uuidv4(),
                name: file.name,
                type: file.type,
                size: file.size,
                content: base64Content,
                lastModified: file.lastModified,
                parentId: currentFolderId,
                summaryLoading: file.type.startsWith('text/'),
            };
            newUploadedFiles.push(newFile);
        } catch (error) {
            console.error('Error processing file upload:', error);
            showToast(`Failed to upload ${file.name}.`, 'error');
        }
    }

    const allFiles = [...files, ...newUploadedFiles];
    setFiles(allFiles);
    saveData(allFiles, folders);
    setLoading(false);
    showToast('Upload complete!', 'success');

    for (const newFile of newUploadedFiles) {
        if (newFile.type.startsWith('text/')) {
            const originalFile = uploadedFiles.find(f => f.name === newFile.name && f.lastModified === newFile.lastModified);
            if(originalFile) {
                const textContent = await readFileAsText(originalFile);
                 generateFileSummary(textContent)
                    .then(summary => {
                        setFiles(currentFiles => {
                           const updatedFiles = currentFiles.map(f => f.id === newFile.id ? { ...f, summary, summaryLoading: false } : f);
                           saveData(updatedFiles, folders);
                           return updatedFiles;
                        });
                    })
                    .catch(err => {
                        console.error('Failed to generate summary:', err);
                         setFiles(currentFiles => currentFiles.map(f => f.id === newFile.id ? { ...f, summaryLoading: false } : f));
                    });
            }
        }
    }
  }, [userId, files, folders, currentFolderId, saveData]);

  const createFolder = useCallback((name: string) => {
    if (!userId) return;
    if (folders.some(f => f.parentId === currentFolderId && f.name.toLowerCase() === name.toLowerCase())) {
        showToast(`A folder named "${name}" already exists here.`, 'error');
        return;
    }
    const newFolder: FolderItem = {
      id: uuidv4(),
      name,
      parentId: currentFolderId,
    };
    const newFolders = [...folders, newFolder];
    setFolders(newFolders);
    saveData(files, newFolders);
    showToast(`Folder "${name}" created.`, 'success');
  }, [userId, folders, currentFolderId, files, saveData]);

  const deleteItem = useCallback((item: FileSystemItem) => {
    if (!userId) return;
    let newFiles = [...files];
    let newFolders = [...folders];

    if ('size' in item) { // It's a file
        newFiles = files.filter(f => f.id !== item.id);
    } else { // It's a folder
        const folderIdsToDelete = new Set<string>([item.id]);
        let queue = [item.id];

        // Find all sub-folders recursively
        while (queue.length > 0) {
            const parentId = queue.shift();
            const children = folders.filter(f => f.parentId === parentId);
            for (const child of children) {
                folderIdsToDelete.add(child.id);
                queue.push(child.id);
            }
        }
        
        newFolders = folders.filter(f => !folderIdsToDelete.has(f.id));
        newFiles = files.filter(f => f.parentId === null || !folderIdsToDelete.has(f.parentId));
    }
    
    setFiles(newFiles);
    setFolders(newFolders);
    saveData(newFiles, newFolders);
    showToast(`"${item.name}" was deleted.`, 'success');
  }, [userId, files, folders, saveData]);
  
  const renameItem = useCallback((item: FileSystemItem, newName: string) => {
    if (!userId) return;
    if ('size' in item) { // It's a file
        const newFiles = files.map(f => f.id === item.id ? { ...f, name: newName } : f);
        setFiles(newFiles);
        saveData(newFiles, folders);
    } else { // It's a folder
        const newFolders = folders.map(f => f.id === item.id ? { ...f, name: newName } : f);
        setFolders(newFolders);
        saveData(files, newFolders);
    }
    showToast(`Renamed to "${newName}".`, 'success');
  }, [userId, files, folders, saveData]);

  const moveItems = useCallback((itemsToMove: FileSystemItem[], targetFolderId: string | null) => {
      if (!userId) return;
      
      const fileIdsToMove = itemsToMove.filter(i => 'size' in i).map(i => i.id);
      const folderIdsToMove = itemsToMove.filter(i => !('size' in i)).map(i => i.id);

      const newFiles = files.map(f => fileIdsToMove.includes(f.id) ? { ...f, parentId: targetFolderId } : f);
      const newFolders = folders.map(f => folderIdsToMove.includes(f.id) ? { ...f, parentId: targetFolderId } : f);

      setFiles(newFiles);
      setFolders(newFolders);
      saveData(newFiles, newFolders);
      showToast(`Moved ${itemsToMove.length} item(s).`, 'success');
  }, [userId, files, folders, saveData]);

  const generateSummaryForFile = useCallback(async (fileId: string) => {
      if (!userId) return;
      const file = files.find(f => f.id === fileId);
      if (!file || !file.type.startsWith('text/')) {
          showToast('Summary can only be generated for text files.', 'error');
          return;
      }
      
      setFiles(currentFiles => currentFiles.map(f => f.id === fileId ? { ...f, summaryLoading: true } : f));

      try {
        const textContent = atob(file.content); // Assumes base64 content is valid text
        const summary = await generateFileSummary(textContent);
        setFiles(currentFiles => {
            const updatedFiles = currentFiles.map(f => f.id === fileId ? { ...f, summary, summaryLoading: false } : f);
            saveData(updatedFiles, folders);
            return updatedFiles;
        });
        showToast('Summary generated!', 'success');
      } catch (error) {
        console.error('Error generating summary:', error);
        showToast('Failed to generate summary.', 'error');
        setFiles(currentFiles => currentFiles.map(f => f.id === fileId ? { ...f, summaryLoading: false } : f));
      }

  }, [userId, files, folders, saveData]);

  const handleSort = (key: SortKey) => {
    setSortConfig(prevConfig => {
        const direction: SortDirection = prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc';
        return { key, direction };
    });
  };

  return {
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
  };
};
