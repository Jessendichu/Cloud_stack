
import React from 'react';
import { ImageIcon } from '../components/icons/ImageIcon';
import { TextFileIcon } from '../components/icons/TextFileIcon';
import { PdfFileIcon } from '../components/icons/PdfFileIcon';
import { ZipFileIcon } from '../components/icons/ZipFileIcon';
import { CodeFileIcon } from '../components/icons/CodeFileIcon';
import { FileIcon } from '../components/icons/FileIcon';

type IconComponent = React.FC<React.SVGProps<SVGSVGElement>>;

export const getFileIcon = (mimeType: string): IconComponent => {
  if (mimeType.startsWith('image/')) {
    return ImageIcon;
  }
  if (mimeType.startsWith('text/')) {
    if (mimeType.includes('html') || mimeType.includes('css') || mimeType.includes('javascript')) {
      return CodeFileIcon;
    }
    return TextFileIcon;
  }
  if (mimeType === 'application/pdf') {
    return PdfFileIcon;
  }
  if (mimeType === 'application/zip' || mimeType === 'application/x-rar-compressed') {
    return ZipFileIcon;
  }
  return FileIcon;
};
