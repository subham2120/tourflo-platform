import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Users,
  Plus,
  RefreshCw,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  UserRound,
} from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import partnerService from '../services/partnerService';

const initialForm = {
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

const documentFields = [
  { key: 'photo', type: 'DRIVER_PHOTO', label: 'Driver Photo', accept: 'image/png,image/jpeg' },
  { key: 'license', type: 'DRIVING_LICENSE', label: 'Driving License', accept: '.pdf,image/png,image/jpeg' },
  { key: 'identity', type: 'DRIVER_ID_PROOF', label: 'Identity Proof', accept: '.pdf,image/png,image/jpeg' },
];

const inputClass =
  'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0B1F3A] outline-none transition focus:border-amber-400';

function StatusBadge({ status }) {
  const value = (status || 'PENDING').toUpperCase();
  const styles = {
    APPROVED: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    REJECTED: 'border-rose-300 bg-rose-50 text-rose-700',
    PENDING: 'border-amber-300 bg-amber-50 text-amber-800',
    ACTIVE: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    INACTIVE: 'border-slate-300 bg-slate-100 text-slate-600',
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
        styles[value] || styles.PENDING
      }`}
    >
      {value}
    </span>
  );
}

export default function PartnerDriversPage() {
  const { user, authLoading } = useAuth();

  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState(initialForm);
  const [files, setFiles] = useState({
    photo: null,
    license: null,
    identity: null,
  });

  const loadDrivers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await partnerService.getDrivers();
      setDrivers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load drivers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user) loadDrivers();
  }, [authLoading, user, loadDrivers]);

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const updateFile = (key, file) => {
    setFiles((prev) => ({ ...prev, [key]: file || null }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setFiles({ photo: null, license: null, identity: null });
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.driverName.trim() || !form.phone.trim() || !form.licenseNumber.trim()) {
      setError('Driver name, phone and license number are required.');
      return;
    }

    if (!/^[0-9]{10,15}$/.test(form.phone)) {
      setError('Enter a valid phone number (10–15 digits).');
      return;
    }

    if (
      form.emergencyContactNumber &&
      !/^[0-9]{10,15}$/.test(form.emergencyContactNumber)
    ) {
      setError('Enter a valid emergency contact number.');
      return;
    }

    const payload = {
      ...form,
      experienceYears: form.experienceYears === '' ? null : Number(form.experienceYears),
      salary: form.salary === '' ? null : Number(form.salary),
      dateOfBirth: form.dateOfBirth || null,
      dateOfJoining: form.dateOfJoining || null,
      licenseExpiryDate: form.licenseExpiryDate || null,
    };

    setSaving(true);

    try {
      const response = await partnerService.createDriver(payload);
      const driverId = response.data?.id;

      if (!driverId) {
        throw new Error('Driver was created but the server did not return an ID.');
      }

      const uploadResults = await Promise.allSettled(
        documentFields
          .filter((item) => files[item.key])
          .map((item) =>
            partnerService.uploadDriverDocument(driverId, item.type, files[item.key])
          )
      );

      const failedUploads = uploadResults.filter(
        (result) => result.status === 'rejected'
      );

      await loadDrivers();
      resetForm();

      if (failedUploads.length) {
        setSuccess(
          `Driver registered. ${failedUploads.length} document upload(s) failed.`
        );
      } else {
        setSuccess('Driver registered successfully. Documents submitted for verification.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Unable to register driver.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return <div className="py-12 text-center text-xs text-slate-500">Loading...</div>;
  }

  if (!user) return <Navigate to="/partner/login" replace />;

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600">
            Fleet Management
          </p>
          <h1 className="text-lg font-black text-[#0B1F3A] sm:text-xl">My Drivers</h1>
          <p className="text-xs text-slate-500">
            Register drivers and manage their documents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDrivers}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A] disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowForm(true);
              setError('');
              setSuccess('');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500 bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-amber-300"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>Add Driver</span>
          </button>
        </div>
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

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-slate-300 bg-white"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-5">
            <div>
              <h2 className="text-sm font-black text-[#0B1F3A]">Register New Driver</h2>
              <p className="text-[11px] text-slate-500">
                Enter driver details and upload documents.
              </p>
            </div>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X size={17} />
            </button>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            <section>
              <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1F3A]">
                Personal Information
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="text-[11px] font-bold text-slate-600">
                  Driver Full Name *
                  <input
                    className={inputClass}
                    name="driverName"
                    value={form.driverName}
                    onChange={updateField}
                    required
                    placeholder="Enter full name"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  Father&apos;s Name
                  <input
                    className={inputClass}
                    name="fatherName"
                    value={form.fatherName}
                    onChange={updateField}
                    placeholder="Father's name"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  Date of Birth
                  <input
                    className={inputClass}
                    type="date"
                    name="dateOfBirth"
                    value={form.dateOfBirth}
                    onChange={updateField}
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  Phone Number *
                  <input
                    className={inputClass}
                    name="phone"
                    value={form.phone}
                    onChange={updateField}
                    required
                    inputMode="numeric"
                    maxLength={15}
                    placeholder="10 digit mobile number"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  Emergency Contact
                  <input
                    className={inputClass}
                    name="emergencyContactNumber"
                    value={form.emergencyContactNumber}
                    onChange={updateField}
                    inputMode="numeric"
                    maxLength={15}
                    placeholder="Emergency number"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  PAN Number
                  <input
                    className={inputClass}
                    name="panNumber"
                    value={form.panNumber}
                    onChange={updateField}
                    maxLength={20}
                    placeholder="PAN number"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600 sm:col-span-2 lg:col-span-3">
                  Full Address
                  <textarea
                    className={inputClass}
                    rows={2}
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    placeholder="House, street, city, state and PIN code"
                  />
                </label>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-4">
              <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1F3A]">
                Driving &amp; Experience
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <label className="text-[11px] font-bold text-slate-600">
                  Driving License Number *
                  <input
                    className={inputClass}
                    name="licenseNumber"
                    value={form.licenseNumber}
                    onChange={updateField}
                    required
                    placeholder="License number"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  License Expiry Date
                  <input
                    className={inputClass}
                    type="date"
                    name="licenseExpiryDate"
                    value={form.licenseExpiryDate}
                    onChange={updateField}
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  Qualification
                  <input
                    className={inputClass}
                    name="qualification"
                    value={form.qualification}
                    onChange={updateField}
                    placeholder="e.g. 10th pass"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  Experience (Years)
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    name="experienceYears"
                    value={form.experienceYears}
                    onChange={updateField}
                    placeholder="e.g. 5"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  Monthly Salary (₹)
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    step="0.01"
                    name="salary"
                    value={form.salary}
                    onChange={updateField}
                    placeholder="e.g. 18000"
                  />
                </label>
                <label className="text-[11px] font-bold text-slate-600">
                  Date of Joining
                  <input
                    className={inputClass}
                    type="date"
                    name="dateOfJoining"
                    value={form.dateOfJoining}
                    onChange={updateField}
                  />
                </label>
              </div>
            </section>

            <section className="border-t border-slate-100 pt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F3A]">
                Driver Documents
              </h3>
              <p className="mb-2.5 text-[11px] text-slate-500">
                PDF, JPG or PNG. Maximum 10 MB per file.
              </p>
              <div className="grid gap-3 md:grid-cols-3">
                {documentFields.map((item) => (
                  <label
                    key={item.key}
                    className="cursor-pointer rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-3 transition hover:border-amber-400 hover:bg-amber-50/30"
                  >
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1F3A]">
                      <FileText size={15} className="text-amber-600" />
                      {item.label}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                      <Upload size={13} />
                      <span className="truncate">
                        {files[item.key]?.name || 'Choose file'}
                      </span>
                    </div>
                    <input
                      type="file"
                      accept={item.accept}
                      className="hidden"
                      onChange={(e) => updateFile(item.key, e.target.files?.[0])}
                    />
                  </label>
                ))}
              </div>
            </section>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] px-5 py-2 text-xs font-extrabold text-amber-400 hover:bg-slate-800 disabled:opacity-60"
            >
              {saving && <RefreshCw size={13} className="animate-spin" />}
              <span>{saving ? 'Registering...' : 'Register Driver'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Compact Stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-300 bg-white p-3.5">
          <p className="text-[11px] font-bold text-slate-500">Total Drivers</p>
          <p className="mt-1 text-xl font-black text-[#0B1F3A]">{drivers.length}</p>
        </div>
        <div className="rounded-xl border border-emerald-400 bg-white p-3.5">
          <p className="text-[11px] font-bold text-slate-500">Approved</p>
          <p className="mt-1 text-xl font-black text-emerald-700">
            {drivers.filter((d) => d.verificationStatus === 'APPROVED').length}
          </p>
        </div>
        <div className="rounded-xl border border-amber-400 bg-white p-3.5">
          <p className="text-[11px] font-bold text-slate-500">Pending Verification</p>
          <p className="mt-1 text-xl font-black text-amber-700">
            {
              drivers.filter(
                (d) => !d.verificationStatus || d.verificationStatus === 'PENDING'
              ).length
            }
          </p>
        </div>
      </div>

      {/* Drivers List */}
      <section className="overflow-hidden rounded-2xl border border-slate-300 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="text-sm font-black text-[#0B1F3A]">Registered Drivers</h2>
            <p className="text-[11px] text-slate-500">Your registered driver records.</p>
          </div>
          <Users size={18} className="text-slate-400" />
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <RefreshCw size={20} className="animate-spin text-[#0B1F3A]" />
          </div>
        ) : drivers.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <UserRound size={32} className="mx-auto text-slate-300" />
            <h3 className="mt-2 text-xs font-extrabold text-slate-800">
              No drivers registered
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Add your first driver to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70">
            {drivers.map((driver) => (
              <div
                key={driver.id}
                className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-amber-400">
                    <UserRound size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[#0B1F3A]">
                      {driver.driverName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {driver.phone} · License: {driver.licenseNumber} ·{' '}
                      {driver.experienceYears ?? 0} yrs exp
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={driver.verificationStatus} />
                  <StatusBadge status={driver.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
