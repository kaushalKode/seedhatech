'use client';

import React, { useId, useState } from 'react';
import { UploadCloud, X, Link, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxImages?: number;
  maxDimension?: number;
}

export default function ImageUpload({ value = [], onChange, maxImages = 5, maxDimension }: ImageUploadProps) {
  const inputId = useId();
  const [urlInput, setUrlInput] = useState('');
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const addImage = (url: string) => {
    if (value.length >= maxImages) return;
    onChange([...value, url]);
  };

  const removeImage = (indexToRemove: number) => {
    onChange(value.filter((_, idx) => idx !== indexToRemove));
  };

  // Handle file select and convert to base64
  const handleFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      if (value.length >= maxImages) return;
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          if (!maxDimension) {
            addImage(reader.result);
            return;
          }

          const image = new Image();
          image.onload = () => {
            const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            const context = canvas.getContext('2d');
            if (!context) {
              addImage(reader.result as string);
              return;
            }
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            addImage(canvas.toDataURL('image/webp', 0.82));
          };
          image.onerror = () => addImage(reader.result as string);
          image.src = reader.result;
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const onDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    addImage(urlInput.trim());
    setUrlInput('');
    setIsUrlMode(false);
  };

  return (
    <div className="space-y-4">
      {/* Previews grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
        {value.map((url, idx) => (
          <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border border-neutral-100 bg-neutral-50 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Preview ${idx + 1}`} className="object-cover w-full h-full" />
            <button
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute top-2 right-2 p-1 bg-black/50 hover:bg-black/75 rounded-full text-white cursor-pointer transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <div className="absolute bottom-2 left-2 bg-neutral-900/60 text-white text-[10px] px-1.5 py-0.5 rounded font-mono">
              {idx === 0 ? 'Cover' : `Img ${idx + 1}`}
            </div>
          </div>
        ))}
        
        {value.length < maxImages && (
          <div
            onDragEnter={onDrag}
            onDragOver={onDrag}
            onDragLeave={onDrag}
            onDrop={onDrop}
            className={cn(
              "border-2 border-dashed rounded-xl aspect-square flex flex-col items-center justify-center cursor-pointer transition-all duration-200 bg-neutral-50 hover:bg-neutral-100/50",
              dragActive ? "border-primary-500 bg-primary-50/50" : "border-neutral-200",
              isUrlMode ? "hidden" : "flex"
            )}
            onClick={() => document.getElementById(inputId)?.click()}
          >
            <UploadCloud className="h-6 w-6 text-neutral-400 mb-2 animate-pulse" />
            <span className="text-[12px] text-neutral-500 font-medium text-center px-2">Drag image or click</span>
            <input
              id={inputId}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={onFileChange}
            />
          </div>
        )}
      </div>

      {/* URL Mode Toggle & Input */}
      {value.length < maxImages && (
        <div className="flex flex-col gap-2">
          {!isUrlMode ? (
            <button
              type="button"
              onClick={() => setIsUrlMode(true)}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1.5 cursor-pointer mt-1 self-start"
            >
              <Link className="h-3 w-3" />
              Add image via URL instead
            </button>
          ) : (
            <form onSubmit={handleUrlSubmit} className="flex gap-2 items-center bg-white p-2 border border-neutral-200 rounded-xl max-w-md shadow-xs">
              <ImageIcon className="h-4 w-4 text-neutral-400 ml-2 flex-shrink-0" />
              <input
                type="url"
                placeholder="Paste image URL here..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 text-xs focus:outline-none bg-transparent"
                required
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-neutral-900 text-white rounded-lg text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setIsUrlMode(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-400 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
