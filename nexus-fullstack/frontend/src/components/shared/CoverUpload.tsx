import { useState, useRef } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface CoverUploadProps {
  currentCover?: string | null;
  onUpdate?: (url: string | null) => void;
  editable?: boolean;
}

export default function CoverUpload({ currentCover, onUpdate, editable = true }: CoverUploadProps) {
  const { updateUser } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) { setError('Please select an image file'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Image must be under 5MB'); return; }

    setError('');
    setUploading(true);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const r = await api.upload.cover(base64);
        updateUser({ coverImage: r.coverImage });
        onUpdate?.(r.coverImage);
      } catch (err: any) {
        setError(err.message || 'Upload failed');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="relative h-48 md:h-56 bg-gradient-to-br from-indigo-500/30 to-purple-500/40 rounded-b-none overflow-hidden">
      {currentCover && <img src={currentCover} className="w-full h-full object-cover" alt="Cover" />}

      {uploading && (
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
        </div>
      )}

      {editable && (
        <div className="absolute bottom-3 right-3 flex gap-2">
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-2 px-3 py-2 bg-black/40 backdrop-blur-md border border-white/20 rounded-xl text-white text-xs font-medium hover:bg-black/60 transition-all"
          >
            <Camera size={14} /> Change Cover
          </button>
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

      {error && (
        <div className="absolute bottom-12 right-3 text-red-300 text-xs bg-red-500/20 border border-red-400/30 px-3 py-1 rounded-full">
          {error}
        </div>
      )}
    </div>
  );
}
