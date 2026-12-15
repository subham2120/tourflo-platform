import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import partnerService from '../services/partnerService';
import DocumentUpload from '../components/DocumentUpload';
import DocumentStatus from '../components/DocumentStatus';

export default function PartnerDocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await partnerService.getDocuments();
      setDocuments(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Documents load nahi ho paye.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleUpload = async (documentType, file) => {
    try {
      setUploading(true);
      setError('');
      setSuccess('');

      await partnerService.uploadDocument(documentType, file);

      setSuccess('Document successfully uploaded.');
      await loadDocuments();
      return true;
    } catch (err) {
      setError(
        err.response?.data?.message || 'Document upload failed.'
      );
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const response = await partnerService.downloadDocument(doc.id);

      const url = URL.createObjectURL(
        new Blob([response.data], {
          type: doc.contentType || 'application/octet-stream',
        })
      );

      const link = document.createElement('a');
      link.href = url;
      link.download = doc.originalFileName || 'document';
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch {
      setError('Document download nahi ho paya.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600">
            Compliance &amp; KYC
          </p>
          <h1 className="text-lg font-black text-[#0B1F3A] sm:text-xl">
            My Documents
          </h1>
          <p className="text-xs text-slate-500">
            Upload and manage your partner verification documents.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDocuments}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A] disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={15} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <DocumentUpload
          uploading={uploading}
          onUpload={handleUpload}
          onValidationError={(msg) => {
            setSuccess('');
            setError(msg);
          }}
        />

        <DocumentStatus
          documents={documents}
          loading={loading}
          onDownload={handleDownload}
        />
      </div>
    </div>
  );
}
