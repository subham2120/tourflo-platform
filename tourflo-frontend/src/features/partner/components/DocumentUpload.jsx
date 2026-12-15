import { useRef, useState } from 'react';
import { UploadCloud, FileUp, X } from 'lucide-react';

const DOCUMENT_TYPES = [
  { value: 'PAN', label: 'PAN Card' },
  { value: 'IDENTITY_PROOF', label: 'Identity Proof' },
  { value: 'PROFILE_PHOTO', label: 'Profile Photo' },
  { value: 'BUSINESS_PROOF', label: 'Business Proof' },
];

export default function DocumentUpload({ uploading, onUpload, onValidationError }) {
  const [documentType, setDocumentType] = useState('PAN');
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0] || null;
    if (!selected) {
      setFile(null);
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      onValidationError?.('Maximum file size 10 MB hai.');
      e.target.value = '';
      setFile(null);
      return;
    }

    onValidationError?.('');
    setFile(selected);
  };

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      onValidationError?.('Please select a document.');
      return;
    }

    const ok = await onUpload(documentType, file);
    if (ok) {
      clearFile();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="h-fit space-y-4 rounded-2xl border border-slate-300 bg-white p-4 sm:p-5"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-amber-400">
          <UploadCloud size={19} />
        </div>
        <div>
          <h2 className="text-sm font-black text-[#0B1F3A]">
            Upload Document
          </h2>
          <p className="text-[11px] text-slate-500">
            PDF, JPG or PNG · Maximum 10 MB
          </p>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-slate-700">
          Document Type
        </label>

        <select
          value={documentType}
          onChange={(e) => setDocumentType(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-[#0B1F3A] outline-none transition focus:border-amber-400"
        >
          {DOCUMENT_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold text-slate-700">
          Select File
        </label>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-4 text-center transition hover:border-amber-400 hover:bg-amber-50/30">
          <FileUp size={20} className="text-amber-600" />
          <span className="mt-1.5 text-xs font-extrabold text-[#0B1F3A]">
            Click to choose file
          </span>
          <span className="mt-0.5 text-[11px] text-slate-500">
            Supports PDF, JPG, PNG up to 10 MB
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {file && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50/60 px-3 py-2 text-xs">
            <span className="truncate font-bold text-[#0B1F3A]">
              {file.name}
            </span>
            <button
              type="button"
              onClick={clearFile}
              className="rounded-md p-0.5 text-slate-500 hover:bg-amber-100 hover:text-[#0B1F3A]"
              aria-label="Remove selected file"
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={uploading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500 bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-amber-300 disabled:opacity-50"
      >
        <UploadCloud size={15} />
        <span>{uploading ? 'Uploading...' : 'Upload Document'}</span>
      </button>
    </form>
  );
}
