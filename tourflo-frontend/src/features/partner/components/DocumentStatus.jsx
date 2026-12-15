import {
  FileText,
  Download,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
} from 'lucide-react';

const STATUS_BADGE = {
  APPROVED: {
    style: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    Icon: CheckCircle2,
  },
  REJECTED: {
    style: 'border-rose-300 bg-rose-50 text-rose-700',
    Icon: XCircle,
  },
  PENDING: {
    style: 'border-amber-300 bg-amber-50 text-amber-800',
    Icon: Clock3,
  },
};

export default function DocumentStatus({ documents, loading, onDownload }) {
  return (
    <section className="rounded-2xl border border-slate-300 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-black text-[#0B1F3A]">
            Uploaded Documents
          </h2>
          <p className="text-[11px] text-slate-500">
            Track KYC approval status &amp; download copies
          </p>
        </div>

        <span className="rounded-full bg-[#0B1F3A] px-3 py-1 text-[11px] font-extrabold text-amber-400">
          {documents.length} Documents
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-10 text-xs text-slate-500">
          <RefreshCw size={16} className="mr-2 animate-spin text-[#0B1F3A]" />
          <span>Loading documents...</span>
        </div>
      ) : documents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] py-10 text-center">
          <FileText size={32} className="mx-auto mb-2 text-slate-300" />
          <p className="text-xs font-extrabold text-[#0B1F3A]">
            No documents uploaded yet
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Upload your first verification document using the form.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {documents.map((doc) => {
            const status = (doc.verificationStatus || 'PENDING').toUpperCase();
            const badge = STATUS_BADGE[status] || STATUS_BADGE.PENDING;
            const Icon = badge.Icon;

            return (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 transition hover:border-amber-400 hover:bg-white"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-amber-400">
                    <FileText size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[#0B1F3A]">
                      {doc.originalFileName || 'Document'}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500">
                        {doc.documentType}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${badge.style}`}
                      >
                        <Icon size={11} />
                        {status}
                      </span>
                    </div>

                    {doc.adminRemarks && (
                      <p className="mt-1 text-[11px] font-semibold text-rose-600">
                        Remarks: {doc.adminRemarks}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDownload(doc)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A]"
                >
                  <Download size={13} />
                  <span>Download</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
