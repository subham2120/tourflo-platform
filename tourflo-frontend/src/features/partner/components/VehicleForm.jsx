import { useState } from 'react';
import {
  CarFront,
  FileText,
  Upload,
  CalendarDays,
  CheckCircle2,
  X,
  AlertCircle,
} from 'lucide-react';

const documentFields = [
  { type: 'RC', label: 'Registration Certificate (RC)', required: true },
  { type: 'INSURANCE', label: 'Vehicle Insurance', required: true },
  { type: 'PERMIT', label: 'Vehicle Permit', required: true },
  { type: 'FITNESS', label: 'Fitness Certificate', required: true },
  { type: 'PUC', label: 'Pollution Certificate (PUC)', required: true },
  { type: 'VEHICLE_PHOTO', label: 'Vehicle Photos', required: true, multiple: true },
];

const initialVehicle = {
  vehicleCategory: 'CAR',
  registrationNumber: '',
  vehicleName: '',
  vehicleModel: '',
  seatingCapacity: '',
  fuelType: 'DIESEL',
  manufacturingYear: '',
  purchaseDate: '',
};

export default function VehicleForm({ onSubmit, saving = false }) {
  const [vehicle, setVehicle] = useState(initialVehicle);
  const [files, setFiles] = useState({});
  const [error, setError] = useState('');

  const updateVehicle = (field, value) => {
    setVehicle((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleFileChange = (type, selectedFiles, isMultiple = false) => {
    const fileList = Array.from(selectedFiles || []);
    if (fileList.length === 0) return;

    const invalidFile = fileList.find((file) => {
      const validType = [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
      ].includes(file.type);

      return !validType || file.size > 10 * 1024 * 1024;
    });

    if (invalidFile) {
      setError('Only PDF, JPG, and PNG files up to 10MB are allowed.');
      return;
    }

    setError('');
    setFiles((previous) => ({
      ...previous,
      [type]: isMultiple ? [...(previous[type] || []), ...fileList] : fileList,
    }));
  };

  const removeFile = (type, indexToRemove) => {
    setFiles((previous) => {
      const updated = (previous[type] || []).filter((_, idx) => idx !== indexToRemove);
      if (updated.length === 0) {
        const copy = { ...previous };
        delete copy[type];
        return copy;
      }
      return { ...previous, [type]: updated };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const missingDocument = documentFields.find(
      (doc) => doc.required && (!files[doc.type] || files[doc.type].length === 0)
    );

    if (missingDocument) {
      setError(`Please upload ${missingDocument.label}.`);
      return;
    }

    if (
      vehicle.purchaseDate &&
      vehicle.manufacturingYear &&
      new Date(vehicle.purchaseDate).getFullYear() < Number(vehicle.manufacturingYear)
    ) {
      setError('Purchase date cannot be earlier than manufacturing year.');
      return;
    }

    onSubmit({
      vehicle: {
        ...vehicle,
        registrationNumber: vehicle.registrationNumber.trim().toUpperCase(),
        seatingCapacity: Number(vehicle.seatingCapacity),
        manufacturingYear: Number(vehicle.manufacturingYear),
        purchaseDate: vehicle.purchaseDate || null,
      },
      documents: files,
    });
  };

  const inputClass =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0B1F3A] outline-none transition focus:border-amber-400';

  const labelClass = 'text-[11px] font-bold text-slate-600';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 1. Vehicle Information */}
      <section className="rounded-2xl border border-slate-300 bg-white p-4 sm:p-5">
        <div className="mb-3.5 flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-amber-400">
            <CarFront size={18} />
          </div>
          <div>
            <h2 className="text-sm font-black text-[#0B1F3A]">Vehicle Information</h2>
            <p className="text-[11px] text-slate-500">
              Enter accurate RC &amp; fleet specifications
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>Vehicle Category *</label>
            <select
              required
              value={vehicle.vehicleCategory}
              onChange={(e) => updateVehicle('vehicleCategory', e.target.value)}
              className={inputClass}
            >
              <option value="CAR">Car / Cab</option>
              <option value="LUXURY_CAR">Luxury Car (BYD / Sedan)</option>
              <option value="TEMPO_TRAVELLER">Tempo Traveller</option>
              <option value="MINI_BUS">Mini Bus</option>
              <option value="AC_BUS">AC Bus / Coach</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Registration Number *</label>
            <input
              required
              value={vehicle.registrationNumber}
              onChange={(e) =>
                updateVehicle('registrationNumber', e.target.value.toUpperCase())
              }
              placeholder="MH01AB1234"
              className={`${inputClass} uppercase font-bold`}
            />
          </div>

          <div>
            <label className={labelClass}>Vehicle Brand *</label>
            <input
              required
              value={vehicle.vehicleName}
              onChange={(e) => updateVehicle('vehicleName', e.target.value)}
              placeholder="e.g. Toyota / BYD / Volvo"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Vehicle Model *</label>
            <input
              required
              value={vehicle.vehicleModel}
              onChange={(e) => updateVehicle('vehicleModel', e.target.value)}
              placeholder="e.g. Innova Crysta / eMAX 7"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Seating Capacity *</label>
            <input
              required
              type="number"
              min="1"
              max="60"
              value={vehicle.seatingCapacity}
              onChange={(e) => updateVehicle('seatingCapacity', e.target.value)}
              placeholder="7"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Fuel Type *</label>
            <select
              required
              value={vehicle.fuelType}
              onChange={(e) => updateVehicle('fuelType', e.target.value)}
              className={inputClass}
            >
              <option value="DIESEL">Diesel</option>
              <option value="PETROL">Petrol</option>
              <option value="CNG">CNG</option>
              <option value="ELECTRIC">Electric (EV)</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Manufacturing Year *</label>
            <input
              required
              type="number"
              min="1995"
              max={new Date().getFullYear()}
              value={vehicle.manufacturingYear}
              onChange={(e) => updateVehicle('manufacturingYear', e.target.value)}
              placeholder="2024"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Vehicle Purchase Date *</label>
            <div className="relative">
              <CalendarDays
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                type="date"
                value={vehicle.purchaseDate}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => updateVehicle('purchaseDate', e.target.value)}
                className={`${inputClass} pl-8`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Vehicle Documents */}
      <section className="rounded-2xl border border-slate-300 bg-white p-4 sm:p-5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <FileText size={18} />
            </div>
            <div>
              <h2 className="text-sm font-black text-[#0B1F3A]">Vehicle Documents</h2>
              <p className="text-[11px] text-slate-500">
                PDF, JPG, or PNG · Max 10MB per file
              </p>
            </div>
          </div>

          <span className="rounded-full bg-[#0B1F3A] px-3 py-1 text-[11px] font-extrabold text-amber-400">
            {Object.keys(files).length} / {documentFields.length} Uploaded
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {documentFields.map((doc) => {
            const uploadedList = files[doc.type] || [];
            const hasFiles = uploadedList.length > 0;

            return (
              <div
                key={doc.type}
                className={`rounded-xl border p-3 transition ${
                  hasFiles
                    ? 'border-emerald-300 bg-emerald-50/20'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0B1F3A]">
                    {doc.label} *
                  </span>
                  {hasFiles && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700">
                      <CheckCircle2 size={12} /> Ready
                    </span>
                  )}
                </div>

                <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] p-3 text-center transition hover:border-amber-400 hover:bg-amber-50/30">
                  <Upload size={16} className="text-[#0B1F3A]" />
                  <span className="mt-1 text-[11px] font-extrabold text-[#0B1F3A]">
                    {hasFiles
                      ? doc.multiple
                        ? 'Add more photos'
                        : 'Replace file'
                      : 'Click to upload'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {doc.multiple ? 'Multiple JPG/PNG allowed' : 'Single PDF, JPG or PNG'}
                  </span>

                  <input
                    type="file"
                    multiple={Boolean(doc.multiple)}
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      handleFileChange(doc.type, e.target.files, doc.multiple);
                      e.target.value = '';
                    }}
                  />
                </label>

                {uploadedList.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {uploadedList.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-2 py-1 text-[11px]"
                      >
                        <span className="truncate font-semibold text-emerald-800">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFile(doc.type, index)}
                          aria-label={`Remove ${file.name}`}
                          className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Submit Actions */}
      <div className="flex flex-col-reverse justify-end gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            setVehicle(initialVehicle);
            setFiles({});
            setError('');
          }}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
        >
          Reset Form
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl border border-amber-500 bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-amber-300 disabled:opacity-50"
        >
          {saving ? 'Submitting...' : 'Register Vehicle & Documents'}
        </button>
      </div>
    </form>
  );
}
