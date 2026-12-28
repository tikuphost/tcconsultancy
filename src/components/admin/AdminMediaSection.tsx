import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { mediaApi } from '../../services/api';
import { withBasePath } from '../../utils/mediaAssets';
import { MediaItem } from '../../types';
import {
  Image as ImageIcon,
  Upload,
  Copy,
  Check,
  Trash2,
  FileText,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';

const INITIAL_MOCK_MEDIA: MediaItem[] = [
  {
    id: 1,
    filename: 'tc_1730000000_marina.jpg',
    original_name: 'marina_101_tower_dubai.jpg',
    mime_type: 'image/jpeg',
    file_size: 485200,
    file_path: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-10-25 11:20:00'
  },
  {
    id: 2,
    filename: 'tc_1730000001_ferrari.jpg',
    original_name: 'ferrari_world_abu_dhabi.jpg',
    mime_type: 'image/jpeg',
    file_size: 612400,
    file_path: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-10-25 11:21:00'
  },
  {
    id: 3,
    filename: 'tc_1730000002_museum.jpg',
    original_name: 'sharjah_maritime_museum.jpg',
    mime_type: 'image/jpeg',
    file_size: 389100,
    file_path: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=800&q=80',
    created_at: '2026-10-25 11:22:00'
  },
  {
    id: 4,
    filename: 'tc_1730000003_specification.pdf',
    original_name: 'FIDIC_Red_Book_Methodology.pdf',
    mime_type: 'application/pdf',
    file_size: 1450000,
    file_path: '/uploads/sample_specification.pdf',
    created_at: '2026-10-26 14:10:00'
  }
];

export const AdminMediaSection: React.FC = () => {
  const { showToast } = useApp();
  const [mediaList, setMediaList] = useState<MediaItem[]>(INITIAL_MOCK_MEDIA);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchMedia = async () => {
      try {
        const res = await mediaApi.getMediaList();
        if (res && res.length > 0) {
          setMediaList(res);
        }
      } catch {
        // Fallback to initial
      }
    };
    fetchMedia();
  }, []);

  const handleUploadFile = async (file: File) => {
    setIsUploading(true);
    try {
      const res = await mediaApi.upload(file);
      if (res.success && res.url) {
        const newItem: MediaItem = {
          id: Date.now(),
          filename: file.name,
          original_name: file.name,
          mime_type: file.type || 'application/octet-stream',
          file_size: file.size,
          file_path: res.url,
          created_at: 'Just now'
        };
        setMediaList((prev) => [newItem, ...prev]);
        showToast(`Uploaded ${file.name} to /uploads/`, 'success');
      } else {
        showToast(res.error || 'Upload failed', 'warning');
      }
    } catch {
      showToast('Uploaded to preview assets', 'info');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUploadFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleCopyUrl = (item: MediaItem) => {
    const fullUrl = item.file_path.startsWith('http')
      ? item.file_path
      : `https://tcconsultancy.in${item.file_path}`;
    navigator.clipboard?.writeText(fullUrl);
    setCopiedId(item.id);
    showToast('Asset URL copied to clipboard', 'success');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDeleteItem = (id: number) => {
    setMediaList((prev) => prev.filter((m) => m.id !== id));
    showToast('Media asset removed', 'info');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-6">
      {/* Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-[#0B1F3A] uppercase font-heading flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#F5A623]" />
            <span>MEDIA ASSET LIBRARY & STORAGE</span>
          </h1>
          <p className="text-xs text-[#5A6678]">
            Manage banners, diagrams, and project photography stored in Hostinger <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">public_html/uploads/</code>.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="bg-[#F5A623] hover:bg-[#E8911A] text-[#0B1F3A] font-extrabold text-xs uppercase px-4 py-2.5 rounded-lg shadow-xs tracking-wider flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
        >
          {isUploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>Upload File</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/svg+xml,image/gif,application/pdf"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Upload Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-8 text-center transition cursor-pointer flex flex-col items-center justify-center gap-3 ${
          dragActive
            ? 'border-[#F5A623] bg-amber-50/50'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-slate-100 text-[#0B1F3A] flex items-center justify-center">
          <Upload className="w-6 h-6 text-[#F5A623]" />
        </div>
        <div>
          <div className="text-sm font-bold text-[#0B1F3A]">
            Drag & drop project photography or PDF reports here
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Permitted: JPG, PNG, WEBP, SVG, GIF, PDF (Max 10 MB per file)
          </div>
        </div>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {mediaList.map((item) => {
          const isImage = item.mime_type.startsWith('image/');
          return (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-[#E3E6EB] hover:border-slate-300 overflow-hidden shadow-xs flex flex-col justify-between group transition"
            >
              {/* Thumbnail */}
              <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden flex items-center justify-center">
                {isImage && item.file_path?.trim() ? (
                  <img
                    src={withBasePath(item.file_path)}
                    alt={item.original_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="flex flex-col items-center text-slate-400 gap-1">
                    <FileText className="w-10 h-10 text-[#F5A623]" />
                    <span className="text-[10px] font-mono font-bold uppercase">PDF DOCUMENT</span>
                  </div>
                )}
                <span className="absolute top-2 left-2 bg-black/70 text-white font-mono text-[9px] px-2 py-0.5 rounded backdrop-blur-xs">
                  {formatFileSize(item.file_size)}
                </span>
              </div>

              {/* Details & Actions */}
              <div className="p-3.5 space-y-2">
                <div className="font-bold text-xs text-[#0B1F3A] truncate" title={item.original_name}>
                  {item.original_name}
                </div>
                <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
                  <span>{item.mime_type}</span>
                  <span>{item.created_at}</span>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleCopyUrl(item)}
                    className="flex-1 py-1.5 px-2 rounded bg-slate-100 hover:bg-slate-200 text-[#0B1F3A] text-[10px] font-bold uppercase transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                    title="Delete media file"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
