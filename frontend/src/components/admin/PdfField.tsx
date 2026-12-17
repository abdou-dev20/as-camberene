import React, { useRef, useState } from 'react';
import { FilePlus, FileText, Loader2, X } from 'lucide-react';
import { uploadImage } from '../../services/site/content.service';
import { siteMediaUrl } from '../../services/site/media';
import { ApiError } from '../../lib/api';

/**
 * Document PDF joint à une actualité (journal, communiqué). Le téléversement
 * passe par la même route que les images ; le nom du fichier sert de titre
 * par défaut, modifiable ensuite.
 */
const PdfField: React.FC<{
  value: string;
  name: string;
  onChange: (value: string, name: string) => void;
}> = ({ value, name, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const url = await uploadImage(file);
      onChange(url, name || file.name.replace(/\.pdf$/i, ''));
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.fullMessage : 'Téléversement impossible');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {value ? (
        <div className="space-y-2 rounded-lg border border-white/10 bg-white/[0.03] p-2">
          <div className="flex items-center gap-2">
            <FileText size={16} className="shrink-0 text-club-yellow" />
            <a
              href={siteMediaUrl(value)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate text-[11px] text-white/60 underline hover:text-white"
            >
              {value}
            </a>
            <button
              type="button"
              onClick={() => onChange('', '')}
              className="rounded-full p-1 text-white/50 hover:bg-white/10 hover:text-white"
              aria-label="Retirer le PDF"
            >
              <X size={14} />
            </button>
          </div>
          <input
            value={name}
            onChange={(e) => onChange(value, e.target.value)}
            placeholder="Titre du document (ex. Journal du club — décembre 2026)"
            maxLength={200}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none focus:border-club-yellow"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 px-3 py-3 text-white/70 hover:border-club-yellow hover:text-white disabled:opacity-50"
        >
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <FilePlus size={14} />}
          {uploading ? 'Envoi du PDF…' : 'Joindre un document PDF (journal, communiqué…)'}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      {error && <p className="text-[11px] text-red-300">{error}</p>}
    </div>
  );
};

export default PdfField;
