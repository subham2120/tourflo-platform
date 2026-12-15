
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Pencil,
  Eye,
  X,
  Phone,
  IdCard,
  CalendarDays,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Loader2,
  ShieldCheck,
  UserRound,
  BriefcaseBusiness,
  FileText,
} from 'lucide-react';

import apiClient from '../../../api/apiClient';
import DriverDocumentsModal from './DriverDocumentsModal';

const EMPTY_FORM = {
  driverName: '',
  fatherName: '',
  dateOfBirth: '',
  phone: '',
  emergencyContactNumber: '',
  address: '',
  panNumber: '',
  licenseNumber: '',
  licenseExpiryDate: '',
  qualification: '',
  experienceYears: '',
  salary: '',
  dateOfJoining: '',
};

const DRIVER_DOCUMENT_FIELDS = [
  { type: 'DRIVER_PHOTO', label: 'Driver Photo', required: true, accept: 'image/*' },
  { type: 'DRIVING_LICENSE_FRONT', label: 'Driving License - Front', required: true, accept: 'image/*,.pdf' },
  { type: 'DRIVING_LICENSE_BACK', label: 'Driving License - Back', required: true, accept: 'image/*,.pdf' },
  { type: 'PAN_CARD', label: 'PAN Card', required: true, accept: 'image/*,.pdf' },
  { type: 'AADHAAR_MASKED', label: 'Masked Aadhaar (Optional)', required: false, accept: 'image/*,.pdf' },
  { type: 'OTHER_ID_PROOF', label: 'Other ID Proof (Optional)', required: false, accept: 'image/*,.pdf' },
];

const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100';

const formatDate = (value) => {
  if (!value) return 'Not provided';

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) return 'Not provided';

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatCurrency = (value) => {
  if (value === null || value === undefined || value === '') {
    return 'Not provided';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value));
};

const getErrorMessage = (error, fallback) => {
  const data = error.response?.data;

  if (typeof data === 'string') return data;

  return (
    data?.message ||
    data?.detail ||
    error.message ||
    fallback
  );
};

const toDateInput = (value) => {
  return value ? String(value).slice(0, 10) : '';
};

function StatusBadge({ value }) {
  const styles = {
    ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    INACTIVE: 'border-slate-200 bg-slate-100 text-slate-600',
    APPROVED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    REJECTED: 'border-rose-200 bg-rose-50 text-rose-700',
    PENDING: 'border-amber-200 bg-amber-50 text-amber-700',
    TOURFLO: 'border-blue-200 bg-blue-50 text-blue-700',
    OWNER: 'border-violet-200 bg-violet-50 text-violet-700',
  };

  const icons = {
    ACTIVE: CheckCircle2,
    APPROVED: CheckCircle2,
    INACTIVE: XCircle,
    REJECTED: XCircle,
    PENDING: Clock,
  };

  const Icon = icons[value] || ShieldCheck;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${
        styles[value] || 'border-slate-200 bg-slate-50 text-slate-600'
      }`}
    >
      <Icon size={11} />
      {value || 'UNKNOWN'}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-black text-[#0B1F3A]">
            {value}
          </p>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = false,
  placeholder,
  maxLength,
  min,
  max,
  step,
  wide = false,
}) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label className="mb-1.5 block text-xs font-bold text-slate-700">
        {label}{required ? ' *' : ''}
      </label>

      <input
        name={name}
        type={type}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        min={min}
        max={max}
        step={step}
        className={inputClass}
      />
    </div>
  );
}

// ======================================================
// DRIVER ADD / EDIT MODAL
// ======================================================

function DriverModal({
  open,
  editingDriver,
  onClose,
  onSave,
  saving,
}) {
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formError, setFormError] = useState('');
  const [documents, setDocuments] = useState({});
  const [createdDriverId, setCreatedDriverId] = useState(null);

  useEffect(() => {
    if (!open) return;

    if (editingDriver) {
      setForm({
        driverName: editingDriver.driverName || '',
        fatherName: editingDriver.fatherName || '',
        dateOfBirth: toDateInput(editingDriver.dateOfBirth),
        phone: editingDriver.phone || '',
        emergencyContactNumber:
          editingDriver.emergencyContactNumber || '',
        address: editingDriver.address || '',
        panNumber: editingDriver.panNumber || '',
        licenseNumber: editingDriver.licenseNumber || '',
        licenseExpiryDate: toDateInput(editingDriver.licenseExpiryDate),
        qualification: editingDriver.qualification || '',
        experienceYears:
          editingDriver.experienceYears === null ||
          editingDriver.experienceYears === undefined
            ? ''
            : String(editingDriver.experienceYears),
        salary:
          editingDriver.salary === null ||
          editingDriver.salary === undefined
            ? ''
            : String(editingDriver.salary),
        dateOfJoining: toDateInput(editingDriver.dateOfJoining),
      });
    } else {
      setForm({ ...EMPTY_FORM });
    }

    setFormError('');
    setDocuments({});
    setCreatedDriverId(null);
  }, [open, editingDriver]);

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleDocumentChange = (event, documentType) => {
    const file = event.target.files?.[0] || null;

    if (file && file.size > MAX_DOCUMENT_SIZE) {
      setFormError('Each document must be 10 MB or smaller.');
      event.target.value = '';
      return;
    }

    setFormError('');
    setDocuments((previous) => ({ ...previous, [documentType]: file }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const payload = {
      driverName: form.driverName.trim(),
      fatherName: form.fatherName.trim() || null,
      dateOfBirth: form.dateOfBirth || null,
      phone: form.phone.trim(),
      emergencyContactNumber:
        form.emergencyContactNumber.trim() || null,
      address: form.address.trim() || null,
      panNumber: form.panNumber.trim().toUpperCase() || null,
      licenseNumber: form.licenseNumber.trim().toUpperCase(),
      licenseExpiryDate: form.licenseExpiryDate || null,
      qualification: form.qualification.trim() || null,
      experienceYears:
        form.experienceYears === ''
          ? null
          : Number(form.experienceYears),
      salary:
        form.salary === ''
          ? null
          : Number(form.salary),
      dateOfJoining: form.dateOfJoining || null,
    };

    if (
      !payload.driverName ||
      !payload.phone ||
      !payload.licenseNumber
    ) {
      setFormError(
        'Driver name, phone and license number are required.'
      );
      return;
    }

    if (!/^[0-9]{10,15}$/.test(payload.phone)) {
      setFormError('Phone number must contain 10 to 15 digits.');
      return;
    }

    if (
      payload.emergencyContactNumber &&
      !/^[0-9]{10,15}$/.test(payload.emergencyContactNumber)
    ) {
      setFormError('Enter a valid emergency contact number.');
      return;
    }

    if (payload.experienceYears !== null &&
        (!Number.isInteger(payload.experienceYears) ||
         payload.experienceYears < 0)) {
      setFormError('Experience must be a valid non-negative whole number.');
      return;
    }

    if (
      payload.salary !== null &&
      (!Number.isFinite(payload.salary) || payload.salary < 0)
    ) {
      setFormError('Salary must be a valid non-negative amount.');
      return;
    }

    if (
      payload.panNumber &&
      !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(payload.panNumber)
    ) {
      setFormError('Enter a valid PAN number.');
      return;
    }

    const requiredDocuments = DRIVER_DOCUMENT_FIELDS.filter(
      (document) => document.required
    );
    const missingDocuments = !editingDriver && !createdDriverId
      ? requiredDocuments.filter((document) => !documents[document.type])
      : [];

    if (missingDocuments.length > 0) {
      setFormError(
        `Please upload: ${missingDocuments.map((document) => document.label).join(', ')}.`
      );
      return;
    }

    try {
      const result = await onSave(payload, documents, editingDriver?.id || createdDriverId);
      if (result?.driverId) setCreatedDriverId(result.driverId);
      if (result?.uploadedTypes?.length) {
        setDocuments((previous) => {
          const next = { ...previous };
          result.uploadedTypes.forEach((type) => delete next[type]);
          return next;
        });
      }
    } catch (error) {
      if (error.driverId) setCreatedDriverId(error.driverId);
      if (error.uploadedTypes?.length) {
        setDocuments((previous) => {
          const next = { ...previous };
          error.uploadedTypes.forEach((type) => delete next[type]);
          return next;
        });
      }
      setFormError(error.message || 'Unable to save driver and documents.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-black text-[#0B1F3A]">
              {editingDriver ? 'Edit Driver Details' : 'Register New Driver'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Add the driver's personal, identity and professional information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5">
          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* PERSONAL INFORMATION */}
          <section>
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <UserRound size={18} className="text-amber-600" />
              <h3 className="text-sm font-extrabold text-[#0B1F3A]">
                Personal Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Driver Full Name"
                name="driverName"
                value={form.driverName}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Enter full name"
              />

              <FormField
                label="Father Name"
                name="fatherName"
                value={form.fatherName}
                onChange={handleChange}
                maxLength={100}
                placeholder="Enter father name"
              />

              <FormField
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
                max={new Date().toISOString().slice(0, 10)}
              />

              <FormField
                label="Phone Number"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                required
                maxLength={15}
                placeholder="10-15 digit phone number"
              />

              <FormField
                label="Emergency Contact Number"
                name="emergencyContactNumber"
                type="tel"
                value={form.emergencyContactNumber}
                onChange={handleChange}
                maxLength={15}
                placeholder="Emergency contact"
              />

              <FormField
                label="PAN Number"
                name="panNumber"
                value={form.panNumber}
                onChange={handleChange}
                maxLength={10}
                placeholder="ABCDE1234F"
              />

              <FormField
                label="Address"
                name="address"
                value={form.address}
                onChange={handleChange}
                maxLength={500}
                placeholder="Complete residential address"
                wide
              />
            </div>
          </section>

          {/* LICENSE INFORMATION */}
          <section>
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <IdCard size={18} className="text-amber-600" />
              <h3 className="text-sm font-extrabold text-[#0B1F3A]">
                Driving License Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Driving License Number"
                name="licenseNumber"
                value={form.licenseNumber}
                onChange={handleChange}
                required
                maxLength={50}
                placeholder="Enter license number"
              />

              <FormField
                label="License Expiry Date"
                name="licenseExpiryDate"
                type="date"
                value={form.licenseExpiryDate}
                onChange={handleChange}
              />
            </div>
          </section>

          {/* PROFESSIONAL INFORMATION */}
          <section>
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <BriefcaseBusiness size={18} className="text-amber-600" />
              <h3 className="text-sm font-extrabold text-[#0B1F3A]">
                Professional Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Qualification"
                name="qualification"
                value={form.qualification}
                onChange={handleChange}
                maxLength={100}
                placeholder="e.g. 12th Pass"
              />

              <FormField
                label="Driving Experience (Years)"
                name="experienceYears"
                type="number"
                value={form.experienceYears}
                onChange={handleChange}
                min="0"
                step="1"
                placeholder="e.g. 5"
              />

              <FormField
                label="Monthly Salary (₹)"
                name="salary"
                type="number"
                value={form.salary}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="e.g. 18000"
              />

              <FormField
                label="Date of Joining"
                name="dateOfJoining"
                type="date"
                value={form.dateOfJoining}
                onChange={handleChange}
              />
            </div>
          </section>

          {/* DRIVER DOCUMENTS */}
          <section>
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileText size={18} className="text-amber-600" />
              <div>
                <h3 className="text-sm font-extrabold text-[#0B1F3A]">
                  Driver Documents
                </h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  PDF, JPG or PNG. Maximum 10 MB per file. Required documents are marked with *.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DRIVER_DOCUMENT_FIELDS.map((document) => (
                <div key={document.type} className="rounded-xl border border-slate-200 p-3">
                  <label className="mb-2 block text-xs font-bold text-slate-700">
                    {document.label}{document.required ? ' *' : ''}
                  </label>
                  <input
                    type="file"
                    accept={document.accept}
                    onChange={(event) => handleDocumentChange(event, document.type)}
                    className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-slate-700 hover:file:bg-slate-200"
                  />
                  {documents[document.type] && (
                    <p className="mt-2 truncate text-[11px] font-semibold text-emerald-700">
                      Selected: {documents[document.type].name}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {createdDriverId && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                Driver profile #{createdDriverId} is saved. Upload the remaining documents and submit again; a duplicate driver profile will not be created.
              </p>
            )}
          </section>

          {editingDriver && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">
              Source, operational status and verification status are managed
              separately. Editing this form will not change those values.
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-extrabold text-amber-400 hover:bg-slate-800 disabled:opacity-60"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving
                ? 'Saving...'
                : editingDriver
                  ? 'Update Driver & Upload Documents'
                  : createdDriverId
                    ? 'Upload Remaining Documents'
                    : 'Register Driver & Upload Documents'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ======================================================
// DRIVER DETAILS MODAL
// ======================================================

function DriverDetailsModal({
  driver,
  onClose,
  onVerificationChange,
  updatingVerification,
}) {
  if (!driver) return null;

  const detailRows = [
    ['Driver ID', `#${driver.id}`],
    ['Father Name', driver.fatherName],
    ['Date of Birth', formatDate(driver.dateOfBirth)],
    ['Phone Number', driver.phone],
    ['Emergency Contact', driver.emergencyContactNumber],
    ['Address', driver.address],
    ['PAN Number', driver.panNumber],
    ['License Number', driver.licenseNumber],
    ['License Expiry', formatDate(driver.licenseExpiryDate)],
    ['Qualification', driver.qualification],
    [
      'Experience',
      driver.experienceYears !== null && driver.experienceYears !== undefined
        ? `${driver.experienceYears} years`
        : null,
    ],
    ['Monthly Salary', formatCurrency(driver.salary)],
    ['Date of Joining', formatDate(driver.dateOfJoining)],
    ['Created At', formatDate(driver.createdAt)],
  ];

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-black text-[#0B1F3A]">
              Driver Profile
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Complete registration information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#0B1F3A] p-5 text-white">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-xl font-black text-[#0B1F3A]">
              {(driver.driverName || 'D').charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-black">
                {driver.driverName || 'Unnamed Driver'}
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                Driver ID #{driver.id}
                {driver.ownerId
                  ? ` · Owner ID #${driver.ownerId}`
                  : ' · Tourflo'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <StatusBadge value={driver.sourceType || 'TOURFLO'} />
              <StatusBadge value={driver.status || 'UNKNOWN'} />
              <StatusBadge value={driver.verificationStatus || 'PENDING'} />
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-extrabold text-[#0B1F3A]">
              Driver Information
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {detailRows.map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 p-3"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value || 'Not provided'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-4">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck size={17} className="text-amber-600" />
              <h3 className="text-sm font-extrabold text-[#0B1F3A]">
                Driver Verification
              </h3>
            </div>

            <p className="mb-3 text-xs text-slate-500">
              Review the driver's information and uploaded documents before
              changing verification status.
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={
                  updatingVerification ||
                  driver.verificationStatus === 'APPROVED'
                }
                onClick={() => onVerificationChange(driver, 'APPROVED')}
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-40"
              >
                Approve
              </button>

              <button
                type="button"
                disabled={
                  updatingVerification ||
                  driver.verificationStatus === 'REJECTED'
                }
                onClick={() => onVerificationChange(driver, 'REJECTED')}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-rose-700 disabled:opacity-40"
              >
                Reject
              </button>

              <button
                type="button"
                disabled={
                  updatingVerification ||
                  driver.verificationStatus === 'PENDING'
                }
                onClick={() => onVerificationChange(driver, 'PENDING')}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Mark Pending
              </button>
            </div>

            {updatingVerification && (
              <p className="mt-3 text-xs font-semibold text-slate-500">
                Updating verification...
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ======================================================
// MAIN DRIVER MANAGEMENT
// ======================================================

export default function DriverManagementPanel() {
  const [drivers, setDrivers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [updatingId, setUpdatingId] = useState(null);
  const [updatingVerificationId, setUpdatingVerificationId] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [verificationFilter, setVerificationFilter] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);

  const [selectedDriver, setSelectedDriver] = useState(null);
  const [documentsDriver, setDocumentsDriver] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // LOAD DRIVERS
  const loadDrivers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get('/admin/drivers');

      setDrivers(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load drivers.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDrivers();
  }, [loadDrivers]);

  // STATISTICS
  const stats = useMemo(() => ({
    total: drivers.length,

    active: drivers.filter(
      (driver) => driver.status === 'ACTIVE'
    ).length,

    inactive: drivers.filter(
      (driver) => driver.status === 'INACTIVE'
    ).length,

    pending: drivers.filter(
      (driver) => driver.verificationStatus === 'PENDING'
    ).length,
  }), [drivers]);

  // FILTER DRIVERS
  const filteredDrivers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return drivers.filter((driver) => {
      const searchableValues = [
        driver.driverName,
        driver.phone,
        driver.licenseNumber,
        driver.panNumber,
        driver.fatherName,
      ];

      const matchesSearch =
        !query ||
        searchableValues.some((value) =>
          String(value || '').toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === 'ALL' ||
        driver.status === statusFilter;

      const matchesSource =
        sourceFilter === 'ALL' ||
        driver.sourceType === sourceFilter;

      const matchesVerification =
        verificationFilter === 'ALL' ||
        driver.verificationStatus === verificationFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesSource &&
        matchesVerification
      );
    });
  }, [
    drivers,
    search,
    statusFilter,
    sourceFilter,
    verificationFilter,
  ]);

  // OPEN ADD FORM
  const openAddModal = () => {
    setEditingDriver(null);
    setModalOpen(true);
    setError('');
    setSuccess('');
  };

  // OPEN EDIT FORM
  const openEditModal = (driver) => {
    setEditingDriver(driver);
    setModalOpen(true);
    setError('');
    setSuccess('');
  };

  // CREATE / UPDATE DRIVER
  const handleSaveDriver = async (payload, documents = {}, existingDriverId = null) => {
    setSaving(true);
    setError('');
    setSuccess('');

    let driverId = existingDriverId;
    const uploadedTypes = [];

    try {
      if (editingDriver) {
        driverId = editingDriver.id;
        await apiClient.put(`/admin/drivers/${driverId}`, payload);
      } else if (!driverId) {
        const response = await apiClient.post('/admin/drivers', payload);
        driverId = response.data?.id || response.data?.driverId;

        if (!driverId) {
          throw new Error('Driver was created, but the API did not return a driver ID. Please refresh the driver list before retrying.');
        }
      }

      for (const [documentType, file] of Object.entries(documents)) {
        if (!file) continue;

        const formData = new FormData();
        formData.append('documentType', documentType);
        formData.append('file', file);

        try {
          await apiClient.post(
            `/admin/drivers/${driverId}/documents`,
            formData
          );
          uploadedTypes.push(documentType);
        } catch (uploadError) {
          const message = getErrorMessage(
            uploadError,
            `Could not upload ${documentType.replaceAll('_', ' ').toLowerCase()}.`
          );
          const error = new Error(message);
          error.driverId = driverId;
          error.uploadedTypes = [...uploadedTypes];
          throw error;
        }
      }

      setModalOpen(false);
      setEditingDriver(null);
      setSuccess(
        editingDriver
          ? 'Driver details and documents updated successfully.'
          : 'Driver registered and documents uploaded successfully.'
      );
      await loadDrivers();
      return { driverId, uploadedTypes };
    } catch (err) {
      if (driverId && !err.driverId) err.driverId = driverId;
      if (!err.uploadedTypes) err.uploadedTypes = [...uploadedTypes];
      throw err;
    } finally {
      setSaving(false);
    }
  };

  // ACTIVATE / DEACTIVATE
  const handleStatusToggle = async (driver) => {
    const nextStatus =
      driver.status === 'ACTIVE'
        ? 'INACTIVE'
        : 'ACTIVE';

    if (
      nextStatus === 'ACTIVE' &&
      driver.verificationStatus !== 'APPROVED'
    ) {
      setError(
        'Approve driver verification before activating this driver.'
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark ${driver.driverName} as ${nextStatus}?`
    );

    if (!confirmed) return;

    setUpdatingId(driver.id);
    setError('');
    setSuccess('');

    try {
      await apiClient.put(
        `/admin/drivers/${driver.id}/status`,
        null,
        {
          params: { status: nextStatus },
        }
      );

      setSuccess(
        `${driver.driverName} is now ${nextStatus.toLowerCase()}.`
      );

      await loadDrivers();
    } catch (err) {
      setError(
        getErrorMessage(err, 'Could not update driver status.')
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // DRIVER VERIFICATION
  const handleVerificationChange = async (driver, nextStatus) => {
    const confirmed = window.confirm(
      `Change ${driver.driverName}'s verification to ${nextStatus}?`
    );

    if (!confirmed) return;

    setUpdatingVerificationId(driver.id);
    setError('');
    setSuccess('');

    try {
      await apiClient.put(
        `/admin/drivers/${driver.id}/verification`,
        {
          verificationStatus: nextStatus,
        }
      );

      setSuccess(
        `${driver.driverName}'s verification is now ${nextStatus.toLowerCase()}.`
      );

      const response = await apiClient.get(
        `/admin/drivers/${driver.id}`
      );

      setSelectedDriver(response.data);

      await loadDrivers();
    } catch (err) {
      setError(
        getErrorMessage(err, 'Could not update driver verification.')
      );
    } finally {
      setUpdatingVerificationId(null);
    }
  };

  return (
    <div className="space-y-5">

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Drivers"
          value={stats.total}
          icon={Users}
          color="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Active Drivers"
          value={stats.active}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          title="Inactive Drivers"
          value={stats.inactive}
          icon={XCircle}
          color="bg-slate-100 text-slate-600"
        />

        <StatCard
          title="Pending Verification"
          value={stats.pending}
          icon={Clock}
          color="bg-amber-50 text-amber-700"
        />
      </div>

      {/* MAIN DRIVER PANEL */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        {/* TOOLBAR */}
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:p-5">

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-black text-[#0B1F3A]">
                Driver Directory
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Manage Tourflo and partner drivers, profiles and verification.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-extrabold text-amber-400 transition hover:bg-slate-800"
            >
              <UserPlus size={16} />
              Add Tourflo Driver
            </button>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">

            <div className="relative sm:col-span-2 xl:col-span-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, phone, license..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-xs outline-none transition focus:border-amber-400 focus:bg-white"
              />
            </div>

            <select
              value={sourceFilter}
              onChange={(event) => setSourceFilter(event.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B1F3A] outline-none focus:border-amber-400"
            >
              <option value="ALL">All Sources</option>
              <option value="TOURFLO">Tourflo Drivers</option>
              <option value="OWNER">Owner Drivers</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B1F3A] outline-none focus:border-amber-400"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            <select
              value={verificationFilter}
              onChange={(event) => setVerificationFilter(event.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B1F3A] outline-none focus:border-amber-400"
            >
              <option value="ALL">All Verification</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={loadDrivers}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3A] transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mx-4 mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 sm:mx-5">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError('')}
              className="ml-auto"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="mx-4 mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 sm:mx-5">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess('')}
              className="ml-auto"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* DRIVER TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1150px] text-left text-xs">

            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Driver</th>
                <th className="px-5 py-4">Source</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">License</th>
                <th className="px-5 py-4">Verification</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <Loader2
                      size={26}
                      className="mx-auto animate-spin text-amber-500"
                    />

                    <p className="mt-3 text-xs font-semibold text-slate-500">
                      Loading drivers...
                    </p>
                  </td>
                </tr>
              ) : filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <Users
                      size={30}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 font-bold text-slate-600">
                      No drivers found
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      Change filters or register a new Tourflo driver.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((driver) => (
                  <tr
                    key={driver.id}
                    className="transition hover:bg-amber-50/30"
                  >

                    {/* DRIVER */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-sm font-black text-amber-400">
                          {(driver.driverName || 'D')
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <p className="font-extrabold text-[#0B1F3A]">
                            {driver.driverName || 'Unnamed Driver'}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-400">
                            ID: #{driver.id}
                            {driver.ownerId
                              ? ` · Owner #${driver.ownerId}`
                              : ''}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* SOURCE */}
                    <td className="px-5 py-4">
                      <StatusBadge
                        value={driver.sourceType || 'TOURFLO'}
                      />
                    </td>

                    {/* CONTACT */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 font-semibold text-slate-700">
                        <Phone size={13} className="text-slate-400" />
                        {driver.phone || '—'}
                      </div>
                    </td>

                    {/* LICENSE */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 font-bold text-[#0B1F3A]">
                        <IdCard size={14} className="text-slate-400" />
                        {driver.licenseNumber || '—'}
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
                        <CalendarDays size={12} />
                        Expires: {formatDate(driver.licenseExpiryDate)}
                      </div>
                    </td>

                    {/* VERIFICATION */}
                    <td className="px-5 py-4">
                      <StatusBadge
                        value={driver.verificationStatus || 'PENDING'}
                      />
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-4">
                      <StatusBadge
                        value={driver.status || 'UNKNOWN'}
                      />
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">

                        <button
                          type="button"
                          onClick={() => setSelectedDriver(driver)}
                          title="View driver details"
                          className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-700 transition hover:bg-blue-100"
                        >
                          <Eye size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(driver)}
                          title="Edit driver"
                          className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-800 transition hover:bg-amber-100"
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDocumentsDriver(driver)}
                          title="Manage driver documents"
                          className="rounded-lg border border-violet-200 bg-violet-50 p-2 text-violet-700 transition hover:bg-violet-100"
                        >
                          <FileText size={14} />
                        </button>

                        <button
                          type="button"
                          disabled={updatingId === driver.id}
                          onClick={() => handleStatusToggle(driver)}
                          title={
                            driver.status === 'ACTIVE'
                              ? 'Deactivate driver'
                              : 'Activate driver'
                          }
                          className={`min-w-[88px] rounded-lg border px-2.5 py-2 text-[10px] font-extrabold transition disabled:opacity-50 ${
                            driver.status === 'ACTIVE'
                              ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {updatingId === driver.id
                            ? 'Updating...'
                            : driver.status === 'ACTIVE'
                              ? 'Deactivate'
                              : 'Activate'}
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] font-medium text-slate-500">
            Showing{' '}
            <strong className="text-[#0B1F3A]">
              {filteredDrivers.length}
            </strong>{' '}
            of{' '}
            <strong className="text-[#0B1F3A]">
              {drivers.length}
            </strong>{' '}
            drivers
          </p>

          <p className="flex items-center gap-1 text-[10px] text-slate-400">
            <Clock size={12} />
            Data synced with Tourflo backend
          </p>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      <DriverModal
        open={modalOpen}
        editingDriver={editingDriver}
        onClose={() => {
          if (!saving) {
            setModalOpen(false);
            setEditingDriver(null);
          }
        }}
        onSave={handleSaveDriver}
        saving={saving}
      />

      {/* VIEW DRIVER DETAILS */}
      <DriverDetailsModal
        driver={selectedDriver}
        onClose={() => setSelectedDriver(null)}
        onVerificationChange={handleVerificationChange}
        updatingVerification={
          selectedDriver
            ? updatingVerificationId === selectedDriver.id
            : false
        }
      />

      {/* DRIVER DOCUMENTS */}
      {documentsDriver && (
        <DriverDocumentsModal
          driver={documentsDriver}
          onClose={() => setDocumentsDriver(null)}
        />
      )}

    </div>
  );
}
