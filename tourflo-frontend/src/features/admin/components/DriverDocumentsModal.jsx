import { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  UploadCloud,
  Download,
  Eye,
  X,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

import apiClient from '../../../api/apiClient';

const DOCUMENT_OPTIONS = [
  { value: 'DRIVER_PHOTO', label: 'Driver Photo', accept: 'image/png,image/jpeg' },
  { value: 'DRIVING_LICENSE_FRONT', label: 'Driving License - Front', accept: '.pdf,.jpg,.jpeg,.png' },
  { value: 'DRIVING_LICENSE_BACK', label: 'Driving License - Back', accept: '.pdf,.jpg,.jpeg,.png' },
  { value: 'PAN_CARD', label: 'PAN Card', accept: '.pdf,.jpg,.jpeg,.png' },
  { value: 'AADHAAR_MASKED', label: 'Masked Aadhaar', accept: '.pdf,.jpg,.jpeg,.png' },
  { value: 'OTHER_ID_PROOF', label: 'Other ID Proof', accept: '.pdf,.jpg,.jpeg,.png' },
];

export default function DriverDocumentsModal({ driver, onClose }) {
  const [documents, setDocuments] = useState([]);
  const [documentType, setDocumentType] = useState('DRIVER_PHOTO');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [preview, setPreview] = useState(null);

  const baseUrl = `/admin/drivers/${driver.id}/documents`;

  const loadDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await apiClient.get(baseUrl);
      setDocuments(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load documents.');
    } finally {
      setLoading(false);
    }
  }, [baseUrl]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    return () => {
      if (preview?.url) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!file) {
      setError('Please select a document.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Maximum file size is 10 MB.');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('documentType', documentType);
      formData.append('file', file);

      await apiClient.post(baseUrl, formData);

      setFile(null);
      setSuccess('Document uploaded successfully.');

      await loadDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (doc) => {
    try {
      const response = await apiClient.get(
        `${baseUrl}/${doc.id}/preview`,
        { responseType: 'blob' }
      );

      if (preview?.url) URL.revokeObjectURL(preview.url);

      setPreview({
        url: URL.createObjectURL(response.data),
        name: doc.originalFileName,
      });
    } catch (err) {
      setError('Preview unavailable. Try downloading the document.');
    }
  };

  const handleDownload = async (doc) => {
    try {
      const response = await apiClient.get(
        `${baseUrl}/${doc.id}/download`,
        { responseType: 'blob' }
      );

      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');

      link.href = url;
      link.download = doc.originalFileName || 'driver-document';
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError('Could not download document.');
    }
  };

  const handleVerify = async (doc, status) => {
    let remarks = '';

    if (status === 'REJECTED') {
      remarks = window.prompt('Enter rejection reason:') || '';
      if (!remarks.trim()) return;
    }

    try {
      setError('');
      await apiClient.put(`${baseUrl}/${doc.id}/verification`, {
        status,
        remarks,
      });

      setSuccess('Document verification updated.');
      await loadDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Verification update failed.');
    }
  };

  const labelFor = (type) =>
    DOCUMENT_OPTIONS.find((item) => item.value === type)?.label || type;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-black text-[#0B1F3A]">
              Driver Documents
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {driver.driverName} · Driver ID #{driver.id}
            </p>
          </div>

          <button onClick={onClose} className="rounded-xl bg-slate-100 p-2">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle size={14} className="mr-2 inline" />
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">
              <CheckCircle2 size={14} className="mr-2 inline" />
              {success}
            </div>
          )}

          <form
            onSubmit={handleUpload}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 p-4 sm:grid-cols-2"
          >
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Document Type
              </label>
              <select
                value={documentType}
                onChange={(e) => {
                  setDocumentType(e.target.value);
                  setFile(null);
                }}
                className="w-full rounded-xl border px-3 py-2.5 text-sm"
              >
                {DOCUMENT_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Select File
              </label>
              <input
                type="file"
                accept={DOCUMENT_OPTIONS.find((item) => item.value === documentType)?.accept}
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full rounded-xl border p-2 text-xs"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] text-slate-500">
                Maximum 10 MB per file. PDF, JPG and PNG supported.
              </p>

              <button
                type="submit"
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-amber-400 disabled:opacity-50"
              >
                {uploading ? <Loader2 size={15} className="animate-spin" /> : <UploadCloud size={15} />}
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </div>
          </form>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0B1F3A]">
                Uploaded Documents ({documents.length})
              </h3>

              <button
                onClick={loadDocuments}
                disabled={loading}
                className="rounded-lg border p-2 text-slate-600"
              >
                <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>

            {loading ? (
              <div className="py-10 text-center text-sm text-slate-500">
                <Loader2 size={24} className="mx-auto animate-spin" />
                Loading documents...
              </div>
            ) : documents.length === 0 ? (
              <div className="rounded-xl border border-dashed p-8 text-center">
                <FileText size={30} className="mx-auto text-slate-300" />
                <p className="mt-2 text-sm font-bold text-slate-600">
                  No documents uploaded
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-xl bg-slate-100 p-3">
                        <FileText size={20} className="text-slate-600" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-slate-800">
                          {labelFor(doc.documentType)}
                        </p>
                        <p className="mt-1 truncate text-[10px] text-slate-500">
                          {doc.originalFileName}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                          {doc.verificationStatus}
                        </span>
                        {doc.adminRemarks && (
                          <p className="mt-1 text-[10px] text-rose-600">
                            {doc.adminRemarks}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {doc.contentType?.startsWith('image/') && (
                        <button
                          onClick={() => handlePreview(doc)}
                          className="rounded-lg border p-2 text-blue-700"
                          title="Preview"
                        >
                          <Eye size={14} />
                        </button>
                      )}

                      <button
                        onClick={() => handleDownload(doc)}
                        className="rounded-lg border p-2 text-slate-700"
                        title="Download"
                      >
                        <Download size={14} />
                      </button>

                      <button
                        onClick={() => handleVerify(doc, 'APPROVED')}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() => handleVerify(doc, 'REJECTED')}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {preview && (
            <div className="rounded-2xl border p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="truncate text-xs font-bold">{preview.name}</p>
                <button
                  onClick={() => {
                    URL.revokeObjectURL(preview.url);
                    setPreview(null);
                  }}
                  className="rounded-lg bg-slate-100 p-1.5"
                >
                  <X size={14} />
                </button>
              </div>
              <img
                src={preview.url}
                alt={preview.name}
                className="max-h-80 w-full rounded-xl object-contain"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}