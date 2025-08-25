import React, { useRef } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { ImageFile } from '../types';

// For API - strips data URL prefix
const fileToBase64Api = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = (reader.result as string).split(',')[1];
      resolve(result);
    };
    reader.onerror = (error) => reject(error);
  });
};

// For UI - keeps data URL prefix
const fileToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

const PlusIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

const XCircleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
    </svg>
);

interface ImageUploaderProps {
  label: string;
  required?: boolean;
  maxFiles?: number;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ label, required = false, maxFiles = Infinity }) => {
  const { images, setImages } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canUploadMore = images.length < maxFiles;
  const isInvalid = required && images.length === 0;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const availableSlots = maxFiles - images.length;
      if (availableSlots <= 0) return;

      const fileList = Array.from(event.target.files).slice(0, availableSlots);
      const newImages: ImageFile[] = await Promise.all(
        fileList.map(async (file: File) => ({
          name: file.name,
          type: file.type,
          base64: await fileToBase64Api(file),
          previewUrl: await fileToDataURL(file),
        }))
      );
      setImages([...images, ...newImages]);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleRemoveClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    removeImage(index);
  }

  return (
    <div 
        className={`w-full bg-white border rounded-lg ${isInvalid ? 'border-pink-400' : 'border-gray-300'} ${canUploadMore ? 'cursor-pointer hover:bg-gray-50/70' : 'bg-gray-50 cursor-not-allowed opacity-70'} transition-all`}
        onClick={() => canUploadMore && fileInputRef.current?.click()}
        role="button"
        tabIndex={canUploadMore ? 0 : -1}
        onKeyDown={(e) => canUploadMore && (e.key === 'Enter' || e.key === ' ') && fileInputRef.current?.click()}
        aria-label={label}
        aria-disabled={!canUploadMore}
    >
      <input
        type="file"
        multiple
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        disabled={!canUploadMore}
      />
       <div className="w-full flex items-center justify-between px-4 py-3" aria-hidden="true">
          <span className="text-sm font-medium text-gray-600">
            {label}
            {!required && <span className="text-gray-400 font-normal"> (Opsional)</span>}
            {required && <span className="text-purple-600 font-semibold"> (Wajib)</span>}
          </span>
          {canUploadMore 
            ? <PlusIcon className="w-5 h-5 text-gray-600" />
            : <span className="text-xs font-semibold text-gray-500">{images.length}/{maxFiles}</span>
          }
      </div>
      {images.length > 0 && (
        <div className="border-t border-gray-200 p-4">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group aspect-square">
                <img
                  src={image.previewUrl}
                  alt={image.name}
                  className="w-full h-full object-cover rounded-md shadow-sm"
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-200 rounded-md flex items-center justify-center">
                   <button 
                      onClick={(e) => handleRemoveClick(e, index)} 
                      className="absolute top-1 right-1 text-white bg-black bg-opacity-50 rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label={`Remove ${image.name}`}
                    >
                    <XCircleIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;