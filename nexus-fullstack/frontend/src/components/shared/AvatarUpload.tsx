import { useState, useRef } from 'react';
import { Camera, Trash2, Upload, X } from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface AvatarUploadProps {
  currentAvatar?: string | null;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onUpdate?: (url: string | null) => void;
  editable?: boolean;
}

const sizeMap = {
  sm: 'w-12 h-12 text-base',
  md: 'w-16 h-16 text-xl',
  lg: 'w-24 h-24 text-3xl',
  xl: 'w-32 h-32 text-4xl',
};

export default function AvatarUpload({ currentAvatar, name = '', size = 'lg', onUpdate, editable = true }: AvatarUploadProps) {
  const { updateUser } = useAuth();
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const displaySrc = preview || currentAvatar;
  const initial = name?.[0]?.toUpperCase() || '?';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) { setError('Please select an image file'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Image must be under 5MB'); return; }

    setError('');
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setPreview(base64);
      setShowMenu(false);
      await uploadImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const uploadImage = async (base64: string) => {
    setUploading(true);
    try {
      const r = await api.upload.avatar(base64);
      updateUser({ avatar: r.avatar });
      onUpdate?.(r.avatar);
      setPreview(null);
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    setShowMenu(false);
    setUploading(true);
    try {
      await api.upload.removeAvatar();
      updateUser({ avatar: null });
      onUpdate?.(null);
    } catch {}
    finally { setUploading(false); }
  };

  return (
    <div className="relative inline-block">
      {/* Avatar */}
      <div className={`${sizeMap[size]} rounded-full bg-white/20 border-4 border-white/30 flex items-center justify-center overflow-hidden relative`}>
        {uploading ? (
          <div className="w-full h-full flex items-center justify-center bg-black/30">
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
        ) : displaySrc ? (
          <img src={displaySrc} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="font-bold text-white">{initial}</span>
        )}
      </div>

      {/* Edit Button */}
      {editable && (
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="absolute bottom-0 right-0 w-8 h-8 bg-white/30 backdrop-blur-md border-2 border-white/40 rounded-full flex items-center justify-center hover:bg-white/40 transition-all shadow-lg"
        >
          <Camera size={14} className="text-white" />
        </button>
      )}

      {/* Dropdown Menu */}
      {showMenu && editable && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl overflow-hidden min-w-[180px]">
            <button
              onClick={() => { setShowMenu(false); fileRef.current?.click(); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-white text-sm hover:bg-white/15 transition-all"
            >
              <Upload size={16} /> Upload Photo
            </button>
            {(currentAvatar || preview) && (
              <button
                onClick={handleRemove}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-300 text-sm hover:bg-red-500/10 transition-all border-t border-white/10"
              >
                <Trash2 size={16} /> Remove Photo
              </button>
            )}
            <button
              onClick={() => setShowMenu(false)}
              className="w-full flex items-center gap-3 px-4 py-3 text-white/50 text-sm hover:bg-white/10 transition-all border-t border-white/10"
            >
              <X size={16} /> Cancel
            </button>
          </div>
        </>
      )}

      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFileChange} className="hidden" />

      {error && (
        <p className="absolute top-full mt-2 left-1/2 -translate-x-1/2 text-red-300 text-xs whitespace-nowrap bg-red-500/20 border border-red-400/30 px-3 py-1 rounded-full">
          {error}
        </p>
      )}
    </div>
  );
}
