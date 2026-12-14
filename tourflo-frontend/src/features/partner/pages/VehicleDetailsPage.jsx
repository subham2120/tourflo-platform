
import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, RefreshCw, FileText } from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import partnerService from '../services/partnerService';

export default function VehicleDetailsPage() {
  const { id } = useParams();
  const { user, authLoading } = useAuth();

  const [vehicle, setVehicle] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(null);

  const loadDetails = async () => {
    setLoading(true);
    setError('');

    try {
      const [vehicleResponse, documentResponse] = await Promise.all([
        partnerService.getVehicles(),
        partnerService.getDocuments()
      ]);

      const foundVehicle = vehicleResponse.data.find(
        (item) => String(item.id) === String(id)
      );

      if (!foundVehicle) {
        setError('Vehicle not found.');
        return;
      }

      setVehicle(foundVehicle);

      setDocuments(
        documentResponse.data.filter(
          (doc) => String(doc.vehicleId) === String(id)
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load vehicle details.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      loadDetails();
    }
  }, [id, authLoading, user]);

  const downloadDocument = async (document) => {
    try {
      setDownloading(document.id);

      const response = await partnerService.downloadDocument(document.id);

      const blobUrl = URL.createObjectURL(response.data);
      const anchor = documentElement();

      anchor.href = blobUrl;
      anchor.download = document.originalFileName || 'document';
      anchor.click();

      URL.revokeObjectURL(blobUrl);
    } catch {
      setError('Unable to download this document.');
    } finally {
      setDownloading(null);
    }
  };

  const documentElement = () => {
    return window.document.createElement('a');
  };

  if (authLoading || (user && loading)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-700" size={28} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/partner/login" replace />;
  }

  return (
    <div className="space-y-6">

      <Link
        to="/partner/vehicles"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-700"
      >
        <ArrowLeft size={17} />
        Back to Vehicles
      </Link>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {vehicle && (
        <>
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">Vehicle Details</p>
                <h1 className="mt-1 text-2xl font-bold text-gray-900">
                  {vehicle.vehicleName} {vehicle.vehicleModel}
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  {vehicle.registrationNumber}
                </p>
              </div>

              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                {vehicle.verificationStatus}
              </span>
            </div>

            <div className="mt-6 grid gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <p className="text-xs text-gray-400">Category</p>
                <p className="mt-1 font-semibold">{vehicle.vehicleCategory}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Seating Capacity</p>
                <p className="mt-1 font-semibold">{vehicle.seatingCapacity} seats</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Fuel Type</p>
                <p className="mt-1 font-semibold">{vehicle.fuelType}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Manufacturing Year</p>
                <p className="mt-1 font-semibold">{vehicle.manufacturingYear}</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Availability</p>
                <p className="mt-1 font-semibold">{vehicle.availabilityStatus}</p>
              </div>
            </div>

            {vehicle.adminRemarks && (
              <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                <strong>Admin Remarks:</strong> {vehicle.adminRemarks}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <FileText className="text-blue-700" size={22} />
              <div>
                <h2 className="font-bold text-gray-900">Vehicle Documents</h2>
                <p className="text-sm text-gray-500">
                  Documents submitted for this vehicle.
                </p>
              </div>
            </div>

            {documents.length === 0 ? (
              <p className="mt-6 text-sm text-gray-500">
                No documents uploaded for this vehicle.
              </p>
            ) : (
              <div className="mt-5 divide-y divide-gray-100">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {doc.documentType}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {doc.originalFileName}
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                        {doc.verificationStatus}
                      </span>
                      {doc.adminRemarks && (
                        <p className="mt-1 text-xs text-red-600">
                          {doc.adminRemarks}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={downloading === doc.id}
                      onClick={() => downloadDocument(doc)}
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      <Download size={16} />
                      {downloading === doc.id ? 'Downloading...' : 'Download'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

    </div>
  );
}
