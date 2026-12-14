
import { useState } from 'react';
import {
  CarFront,
  FileText,
  Upload,
  CalendarDays
} from 'lucide-react';

const documentFields = [
  { type: 'RC', label: 'Registration Certificate (RC)', required: true },
  { type: 'INSURANCE', label: 'Vehicle Insurance', required: true },
  { type: 'PERMIT', label: 'Vehicle Permit', required: true },
  { type: 'FITNESS', label: 'Fitness Certificate', required: true },
  { type: 'PUC', label: 'Pollution Certificate (PUC)', required: true },
  { type: 'VEHICLE_PHOTO', label: 'Vehicle Photos', required: true, multiple: true }
];

const initialVehicle = {
  vehicleCategory: 'CAR',
  registrationNumber: '',
  vehicleName: '',
  vehicleModel: '',
  seatingCapacity: '',
  fuelType: 'DIESEL',
  manufacturingYear: '',
  purchaseDate: ''
};

export default function VehicleForm({
  onSubmit,
  saving = false
}) {
  const [vehicle, setVehicle] = useState(initialVehicle);
  const [files, setFiles] = useState({});
  const [error, setError] = useState('');

  const updateVehicle = (field, value) => {
    setVehicle((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const handleFileChange = (type, selectedFiles) => {
    const fileList = Array.from(selectedFiles || []);

    const invalidFile = fileList.find((file) => {
      const validType = [
        'application/pdf',
        'image/jpeg',
        'image/png'
      ].includes(file.type);

      return !validType || file.size > 10 * 1024 * 1024;
    });

    if (invalidFile) {
      setError('Only PDF, JPG and PNG files up to 10MB are allowed.');
      return;
    }

    setError('');

    setFiles((previous) => ({
      ...previous,
      [type]: fileList
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const missingDocument = documentFields.find((doc) => {
      return !files[doc.type] || files[doc.type].length === 0;
    });

    if (missingDocument) {
      setError(`Please upload ${missingDocument.label}.`);
      return;
    }

    if (
      vehicle.purchaseDate &&
      vehicle.manufacturingYear &&
      new Date(vehicle.purchaseDate).getFullYear() <
        Number(vehicle.manufacturingYear)
    ) {
      setError('Purchase date cannot be earlier than manufacturing year.');
      return;
    }

    onSubmit({
      vehicle: {
        ...vehicle,
        registrationNumber: vehicle.registrationNumber.trim().toUpperCase(),
        seatingCapacity: Number(vehicle.seatingCapacity),
        manufacturingYear: Number(vehicle.manufacturingYear)
      },
      documents: files
    });
  };

  const inputClass =
    'mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

  const labelClass = 'text-sm font-semibold text-gray-700';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Vehicle Information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <CarFront size={22} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Vehicle Information</h2>
            <p className="text-xs text-gray-500">Enter your vehicle details</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <label className={labelClass}>Vehicle Category *</label>
            <select
              required
              value={vehicle.vehicleCategory}
              onChange={(e) => updateVehicle('vehicleCategory', e.target.value)}
              className={inputClass}
            >
              <option value="CAR">Car / Cab</option>
              <option value="LUXURY_CAR">Luxury Car</option>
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
              onChange={(e) => updateVehicle('registrationNumber', e.target.value.toUpperCase())}
              placeholder="WB01AB1234"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Vehicle Name / Brand *</label>
            <input
              required
              value={vehicle.vehicleName}
              onChange={(e) => updateVehicle('vehicleName', e.target.value)}
              placeholder="Toyota"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Vehicle Model *</label>
            <input
              required
              value={vehicle.vehicleModel}
              onChange={(e) => updateVehicle('vehicleModel', e.target.value)}
              placeholder="Innova Crysta"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Seating Capacity *</label>
            <input
              required
              type="number"
              min="1"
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
              <option value="ELECTRIC">Electric</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Manufacturing Year *</label>
            <input
              required
              type="number"
              min="1990"
              max={new Date().getFullYear()}
              value={vehicle.manufacturingYear}
              onChange={(e) => updateVehicle('manufacturingYear', e.target.value)}
              placeholder="2023"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Vehicle Purchase Date *</label>
            <div className="relative">
              <CalendarDays
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                required
                type="date"
                value={vehicle.purchaseDate}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => updateVehicle('purchaseDate', e.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

        </div>
      </section>

      {/* Vehicle Documents */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
        <div className="mb-2 flex items-center gap-3">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
            <FileText size={22} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Vehicle Documents</h2>
            <p className="text-xs text-gray-500">
              Upload the documents for this vehicle
            </p>
          </div>
        </div>

        <p className="mb-6 text-xs text-gray-500">
          Accepted formats: PDF, JPG and PNG. Maximum 10MB per file.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">

          {documentFields.map((doc) => (
            <div
              key={doc.type}
              className="rounded-xl border border-gray-200 p-4"
            >
              <label className="text-sm font-semibold text-gray-800">
                {doc.label} *
              </label>

              <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 p-5 text-center transition hover:border-blue-400 hover:bg-blue-50/30">
                <Upload size={22} className="text-blue-600" />

                <span className="mt-2 text-xs font-semibold text-gray-700">
                  {files[doc.type]?.length
                    ? `${files[doc.type].length} file(s) selected`
                    : 'Click to upload'}
                </span>

                <span className="mt-1 text-xs text-gray-400">
                  {doc.multiple ? 'You can select multiple photos' : 'One file required'}
                </span>

                <input
                  type="file"
                  required
                  multiple={Boolean(doc.multiple)}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => handleFileChange(doc.type, e.target.files)}
                />
              </label>

              {files[doc.type]?.map((file, index) => (
                <p
                  key={`${file.name}-${index}`}
                  className="mt-2 truncate text-xs text-emerald-700"
                >
                  {file.name}
                </p>
              ))}
            </div>
          ))}

        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-col justify-end gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            setVehicle(initialVehicle);
            setFiles({});
            setError('');
          }}
          className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Reset Form
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-700 px-7 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {saving ? 'Submitting...' : 'Register Vehicle & Documents'}
        </button>
      </div>

    </form>
  );
}
