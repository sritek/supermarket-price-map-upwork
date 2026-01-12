'use client';

import { useState, useRef } from 'react';
import { parseCSV, generateCSVTemplate } from '@/lib/csv-parser';

interface AdminUploadProps {
  onSuccess: () => void;
}

export default function AdminUpload({ onSuccess }: AdminUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [successCount, setSuccessCount] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setErrors([]);
    setSuccessCount(null);

    // Read and validate CSV
    const text = await selectedFile.text();
    setPreview(text.slice(0, 500) + (text.length > 500 ? '...' : ''));

    const { data, errors: parseErrors } = parseCSV(text);
    
    if (parseErrors.length > 0) {
      setErrors(parseErrors);
    } else {
      setErrors([]);
      // Show preview count
      setPreview(`${data.length} valid supermarket entries found.\n\nPreview:\n${text.slice(0, 400)}${text.length > 400 ? '...' : ''}`);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setErrors([]);

    try {
      const text = await file.text();
      const { data, errors: parseErrors } = parseCSV(text);

      if (parseErrors.length > 0) {
        setErrors(parseErrors);
        setIsUploading(false);
        return;
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ supermarkets: data }),
      });

      const result = await response.json();

      if (!response.ok) {
        setErrors([result.error || 'Upload failed']);
      } else {
        setSuccessCount(result.count);
        setFile(null);
        setPreview(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        onSuccess();
      }
    } catch {
      setErrors(['Network error. Please try again.']);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const template = generateCSVTemplate();
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'supermarket-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'text/csv') {
      // Trigger file input change handler
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(droppedFile);
      if (fileInputRef.current) {
        fileInputRef.current.files = dataTransfer.files;
        const event = new Event('change', { bubbles: true });
        fileInputRef.current.dispatchEvent(event);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Template download */}
      <div className="bg-stone-50 rounded-lg p-4 border border-stone-200">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-medium text-stone-900 text-sm">CSV Format</h3>
            <p className="text-xs text-stone-500 mt-1">
              Required columns: name, latitude, longitude, price, updated_date
            </p>
          </div>
          <button
            onClick={handleDownloadTemplate}
            className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Template
          </button>
        </div>
      </div>

      {/* File drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors
                    ${file ? 'border-green-400 bg-green-50' : 'border-stone-300 hover:border-stone-400'}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="hidden"
          id="csv-upload"
        />
        <label htmlFor="csv-upload" className="cursor-pointer">
          <div className="flex flex-col items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center
                           ${file ? 'bg-green-100' : 'bg-stone-100'}`}>
              {file ? (
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-6 h-6 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              )}
            </div>
            {file ? (
              <div>
                <p className="font-medium text-stone-900">{file.name}</p>
                <p className="text-sm text-stone-500">Click to change file</p>
              </div>
            ) : (
              <div>
                <p className="font-medium text-stone-900">Drop CSV file here</p>
                <p className="text-sm text-stone-500">or click to browse</p>
              </div>
            )}
          </div>
        </label>
      </div>

      {/* Preview */}
      {preview && (
        <div className="bg-stone-900 rounded-lg p-4 overflow-auto max-h-48 custom-scrollbar">
          <pre className="text-xs text-stone-300 whitespace-pre-wrap font-mono">
            {preview}
          </pre>
        </div>
      )}

      {/* Errors */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 className="font-medium text-red-800 text-sm mb-2">Validation Errors</h4>
          <ul className="text-xs text-red-600 space-y-1">
            {errors.slice(0, 10).map((error, i) => (
              <li key={i}>• {error}</li>
            ))}
            {errors.length > 10 && (
              <li className="text-red-500">...and {errors.length - 10} more errors</li>
            )}
          </ul>
        </div>
      )}

      {/* Success message */}
      {successCount !== null && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-green-800">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-medium text-sm">
              Successfully uploaded {successCount} supermarket entries
            </span>
          </div>
        </div>
      )}

      {/* Upload button */}
      <button
        onClick={handleUpload}
        disabled={!file || errors.length > 0 || isUploading}
        className="w-full px-4 py-3 text-sm font-medium text-white bg-green-600 
                   rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50
                   disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isUploading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spinner" />
            Uploading...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload & Replace Data
          </>
        )}
      </button>

      <p className="text-xs text-stone-500 text-center">
        This will replace all existing supermarket data
      </p>
    </div>
  );
}
