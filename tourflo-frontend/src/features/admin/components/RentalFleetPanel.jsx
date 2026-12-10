import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Bus,
  Users,
  Luggage,
  IndianRupee,
  RefreshCw,
  Image as ImageIcon,
  CheckCircle2,
  XCircle,
  Save,
  AlertCircle,
} from "lucide-react";
import apiClient from '../../../api/apiClient';
import "./RentalFleetPanel.css";

const emptyForm = {
  slug: "",
  vehicleName: "",
  vehicleType: "",
  passengerCapacity: "",
  luggageCapacity: "",
  imageUrl: "",
  description: "",
  featuresText: "",
  startingPrice: "",
  displayOrder: 1,
  active: true,
};

const ITEMS_PER_PAGE = 6;

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong";

export default function RentalFleetPanel() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const loadVehicles = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get("/admin/rentals/fleet");
      const payload = response.data;
      const list = Array.isArray(payload)
        ? payload
        : payload?.data || payload?.content || [];

      setVehicles(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        vehicle.vehicleName?.toLowerCase().includes(query) ||
        vehicle.vehicleType?.toLowerCase().includes(query) ||
        vehicle.slug?.toLowerCase().includes(query);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && vehicle.active) ||
        (filter === "INACTIVE" && !vehicle.active);

      return matchesSearch && matchesFilter;
    });
  }, [vehicles, search, filter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedVehicles = filteredVehicles.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const startRecord =
    filteredVehicles.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;

  const endRecord = Math.min(
    safePage * ITEMS_PER_PAGE,
    filteredVehicles.length
  );

  const activeCount = vehicles.filter((v) => v.active).length;
  const inactiveCount = vehicles.length - activeCount;

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...emptyForm, displayOrder: vehicles.length + 1 });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (vehicle) => {
    setEditingId(vehicle.id);
    setForm({
      slug: vehicle.slug || "",
      vehicleName: vehicle.vehicleName || "",
      vehicleType: vehicle.vehicleType || "",
      passengerCapacity: vehicle.passengerCapacity ?? "",
      luggageCapacity: vehicle.luggageCapacity ?? "",
      imageUrl: vehicle.imageUrl || "",
      description: vehicle.description || "",
      featuresText: Array.isArray(vehicle.features)
        ? vehicle.features.join(", ")
        : vehicle.features || "",
      startingPrice: vehicle.startingPrice ?? "",
      displayOrder: vehicle.displayOrder ?? 1,
      active: Boolean(vehicle.active),
    });
    setError("");
    setModalOpen(true);
  };

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      slug: form.slug.trim(),
      vehicleName: form.vehicleName.trim(),
      vehicleType: form.vehicleType.trim(),
      passengerCapacity: Number(form.passengerCapacity),
      luggageCapacity: Number(form.luggageCapacity || 0),
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
      features: form.featuresText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      startingPrice: Number(form.startingPrice || 0),
      displayOrder: Number(form.displayOrder || 1),
      active: Boolean(form.active),
    };

    try {
      if (editingId) {
        await apiClient.put(`/admin/rentals/fleet/${editingId}`, payload);
        setNotice("Vehicle updated successfully.");
      } else {
        await apiClient.post("/admin/rentals/fleet", payload);
        setNotice("Vehicle added successfully.");
      }

      setModalOpen(false);
      await loadVehicles();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (vehicle) => {
    const payload = {
      slug: vehicle.slug,
      vehicleName: vehicle.vehicleName,
      vehicleType: vehicle.vehicleType,
      passengerCapacity: vehicle.passengerCapacity,
      luggageCapacity: vehicle.luggageCapacity,
      imageUrl: vehicle.imageUrl,
      description: vehicle.description,
      features: vehicle.features || [],
      startingPrice: vehicle.startingPrice,
      displayOrder: vehicle.displayOrder,
      active: !vehicle.active,
    };

    try {
      await apiClient.put(`/admin/rentals/fleet/${vehicle.id}`, payload);
      setNotice(
        vehicle.active ? "Vehicle deactivated." : "Vehicle activated."
      );
      await loadVehicles();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteVehicle = async (vehicle) => {
    const confirmed = window.confirm(
      `Delete ${vehicle.vehicleName}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await apiClient.delete(`/admin/rentals/fleet/${vehicle.id}`);
      setNotice("Vehicle deleted successfully.");
      await loadVehicles();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section className="space-y-6">
      {/* Action Bar */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-sm transition"
        >
          <Plus size={16} />
          Add Vehicle
        </button>
      </div>

      {/* Alerts */}
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={16} />
          <span className="flex-1">{notice}</span>
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}

      {error && !modalOpen && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          <AlertCircle size={16} />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Vehicles
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Bus size={19} />
            </span>
          </div>
          <strong className="mt-3 block text-2xl font-extrabold text-[#0B1F3A]">
            {vehicles.length}
          </strong>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Active Vehicles
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={19} />
            </span>
          </div>
          <strong className="mt-3 block text-2xl font-extrabold text-[#0B1F3A]">
            {activeCount}
          </strong>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Inactive Vehicles
            </span>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-500">
              <XCircle size={19} />
            </span>
          </div>
          <strong className="mt-3 block text-2xl font-extrabold text-[#0B1F3A]">
            {inactiveCount}
          </strong>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-1 items-center gap-2 px-2">
          <Search size={17} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by vehicle name, type or slug..."
            className="w-full bg-transparent py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 outline-none"
          >
            <option value="ALL">All Vehicles</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <button
            type="button"
            onClick={loadVehicles}
            title="Refresh vehicles"
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-amber-600"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* Fleet Data Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#0B1F3A]">
              All Vehicles
            </h3>
            <p className="mt-1 text-[11px] text-slate-400">
              Manage your rental fleet, pricing and website visibility.
            </p>
          </div>

          <span className="text-xs font-semibold text-slate-500">
            {filteredVehicles.length} records found
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center gap-3 text-xs text-slate-500">
            <RefreshCw size={18} className="animate-spin" />
            Loading fleet...
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="py-16 text-center">
            <Bus className="mx-auto text-slate-300" size={30} />
            <p className="mt-3 text-sm font-bold text-slate-600">
              No vehicles found
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try another search or add a new vehicle.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Vehicle</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Capacity</th>
                    <th className="px-5 py-4">Starting Price</th>
                    <th className="px-5 py-4 text-center">Order</th>
                    <th className="px-5 py-4 text-center">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paginatedVehicles.map((vehicle) => (
                    <tr
                      key={vehicle.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {vehicle.imageUrl ? (
                            <img
                              src={vehicle.imageUrl}
                              alt={vehicle.vehicleName}
                              className="h-10 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="grid h-10 w-14 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-600">
                              <ImageIcon size={17} />
                            </div>
                          )}

                          <div className="max-w-[230px]">
                            <p className="truncate text-xs font-bold text-[#0B1F3A]">
                              {vehicle.vehicleName}
                            </p>
                            <p className="mt-1 truncate text-[10px] text-slate-400">
                              {vehicle.description || vehicle.slug || "No description"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-600">
                          {vehicle.vehicleType || "Vehicle"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1 text-[11px] font-semibold text-slate-600">
                          <span className="inline-flex items-center gap-1.5">
                            <Users size={13} className="text-slate-400" />
                            {vehicle.passengerCapacity} Pax
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400">
                            <Luggage size={12} />
                            {vehicle.luggageCapacity ?? 0} Bags
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center text-xs font-extrabold text-[#0B1F3A]">
                          <IndianRupee size={13} />
                          {Number(vehicle.startingPrice || 0).toLocaleString("en-IN")}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center text-xs font-semibold text-slate-600">
                        {vehicle.displayOrder ?? 0}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-extrabold ${
                            vehicle.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {vehicle.active ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(vehicle)}
                            title="Edit"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-amber-100 bg-amber-50 text-amber-700 hover:bg-amber-100"
                          >
                            <Edit2 size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleStatus(vehicle)}
                            title={vehicle.active ? "Deactivate" : "Activate"}
                            className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                          >
                            {vehicle.active ? (
                              <XCircle size={14} />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteVehicle(vehicle)}
                            title="Delete"
                            className="grid h-8 w-8 place-items-center rounded-lg border border-rose-100 bg-rose-50 text-rose-600 hover:bg-rose-100"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-slate-500">
                Showing <strong>{startRecord}</strong> to{" "}
                <strong>{endRecord}</strong> of{" "}
                <strong>{filteredVehicles.length}</strong> vehicles
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="rounded-lg bg-[#0B1F3A] px-3 py-2 text-[11px] font-bold text-white">
                  {safePage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div
          className="fleet-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <div className="fleet-modal">
            <div className="fleet-modal-header">
              <div>
                <span>FLEET DETAILS</span>
                <h3>{editingId ? "Edit Vehicle" : "Add New Vehicle"}</h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="fleet-form-grid">
                <label>
                  Vehicle Name *
                  <input
                    required
                    value={form.vehicleName}
                    onChange={(e) => updateField("vehicleName", e.target.value)}
                    placeholder="Toyota Innova Crysta"
                  />
                </label>

                <label>
                  Slug *
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => updateField("slug", e.target.value)}
                    placeholder="toyota-innova-crysta"
                  />
                </label>

                <label>
                  Vehicle Type *
                  <input
                    required
                    value={form.vehicleType}
                    onChange={(e) => updateField("vehicleType", e.target.value)}
                    placeholder="Premium SUV"
                  />
                </label>

                <label>
                  Passenger Capacity *
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.passengerCapacity}
                    onChange={(e) =>
                      updateField("passengerCapacity", e.target.value)
                    }
                    placeholder="7"
                  />
                </label>

                <label>
                  Luggage Capacity
                  <input
                    type="number"
                    min="0"
                    value={form.luggageCapacity}
                    onChange={(e) =>
                      updateField("luggageCapacity", e.target.value)
                    }
                    placeholder="4"
                  />
                </label>

                <label>
                  Starting Price (₹)
                  <input
                    type="number"
                    min="0"
                    value={form.startingPrice}
                    onChange={(e) =>
                      updateField("startingPrice", e.target.value)
                    }
                    placeholder="2500"
                  />
                </label>

                <label>
                  Display Order
                  <input
                    type="number"
                    min="0"
                    value={form.displayOrder}
                    onChange={(e) =>
                      updateField("displayOrder", e.target.value)
                    }
                  />
                </label>

                <label>
                  Image URL
                  <input
                    value={form.imageUrl}
                    onChange={(e) => updateField("imageUrl", e.target.value)}
                    placeholder="https://example.com/vehicle.jpg"
                  />
                </label>

                <label className="fleet-full-field">
                  Description
                  <textarea
                    rows="3"
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Write a short vehicle description..."
                  />
                </label>

                <label className="fleet-full-field">
                  Features
                  <textarea
                    rows="2"
                    value={form.featuresText}
                    onChange={(e) =>
                      updateField("featuresText", e.target.value)
                    }
                    placeholder="AC, Comfortable Seats, Music System (comma separated)"
                  />
                  <small>Separate each feature with a comma.</small>
                </label>
              </div>

              {form.imageUrl && (
                <div className="fleet-preview">
                  <span>Image Preview</span>
                  <img
                    src={form.imageUrl}
                    alt="Vehicle preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}

              <label className="fleet-active-toggle">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => updateField("active", e.target.checked)}
                />
                <span>Show this vehicle on the public website</span>
              </label>

              {error && (
                <div className="fleet-modal-error">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              <div className="fleet-modal-actions">
                <button
                  type="button"
                  className="fleet-cancel-btn"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="fleet-primary-btn"
                  disabled={saving}
                >
                  <Save size={17} />
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Vehicle"
                    : "Save Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}