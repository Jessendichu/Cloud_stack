
export interface User {
  email: string;
  password?: string;
  secretQuestion?: string;
  secretAnswer?: string;
}

export interface FileItem {
  id: string;
  name: string;
  type: string; // mime type
  size: number;
  content: string; // base64 encoded content
  summary?: string;
  summaryLoading?: boolean;
  lastModified: number; // timestamp
  parentId: string | null; // null for root
}

export interface FolderItem {
  id: string;
  name: string;
  parentId: string | null;
}

export type FileSystemItem = FileItem | FolderItem;

export type SortKey = 'name' | 'size' | 'lastModified';
export type SortDirection = 'asc' | 'desc';
