import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    RefreshCw,
    Edit2,
    Trash2,
    X,
    CalendarDays,
    CheckCircle2,
    XCircle,
    Save,
    AlertCircle,
} from "lucide-react";
import apiClient from '../../../api/apiClient';

const EMPTY_FORM = {
    title: "",
    description: "",
    purposeTag: "",
    displayOrder: 1,
    active: true,
};

const ITEMS_PER_PAGE = 5;

const getError = (error) =>
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Something went wrong. Please try again.";

export default function RentalOccasionsPanel() {
    const [occasions, setOccasions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const loadOccasions = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await apiClient.get("/admin/rentals/occasions");
            const data = response.data;
            setOccasions(
                Array.isArray(data) ? data : data?.data || data?.content || []
            );
        } catch (err) {
            setError(getError(err));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOccasions();
    }, []);

    const filteredOccasions = useMemo(() => {
        return occasions.filter((item) => {
            const query = search.trim().toLowerCase();

            const matchesSearch =
                item.title?.toLowerCase().includes(query) ||
                item.description?.toLowerCase().includes(query) ||
                item.purposeTag?.toLowerCase().includes(query);

            const matchesFilter =
                filter === "ALL" ||
                (filter === "ACTIVE" && item.active) ||
                (filter === "INACTIVE" && !item.active);

            return matchesSearch && matchesFilter;
        });
    }, [occasions, search, filter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredOccasions.length / ITEMS_PER_PAGE)
    );

    const safePage = Math.min(currentPage, totalPages);

    const paginatedOccasions = filteredOccasions.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE
    );

    const startRecord =
        filteredOccasions.length === 0
            ? 0
            : (safePage - 1) * ITEMS_PER_PAGE + 1;

    const endRecord = Math.min(
        safePage * ITEMS_PER_PAGE,
        filteredOccasions.length
    );

    const activeCount = occasions.filter((item) => item.active).length;
    const inactiveCount = occasions.length - activeCount;

    const openAddModal = () => {
        setEditingId(null);
        setForm({ ...EMPTY_FORM, displayOrder: occasions.length + 1 });
        setError("");
        setModalOpen(true);
    };

    const openEditModal = (item) => {
        setEditingId(item.id);
        setForm({
            title: item.title || "",
            description: item.description || "",
            purposeTag: item.purposeTag || "",
            displayOrder: item.displayOrder ?? 1,
            active: Boolean(item.active),
        });
        setError("");
        setModalOpen(true);
    };

    const updateField = (field, value) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const saveOccasion = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            purposeTag: form.purposeTag.trim(),
            displayOrder: Number(form.displayOrder || 0),
            active: Boolean(form.active),
        };

        if (!payload.title || !payload.purposeTag) {
            setError("Title and purpose tag are required.");
            setSaving(false);
            return;
        }

        try {
            if (editingId !== null) {
                await apiClient.put(
                    `/admin/rentals/occasions/${editingId}`,
                    payload
                );
                setNotice("Occasion updated successfully.");
            } else {
                await apiClient.post("/admin/rentals/occasions", payload);
                setNotice("Occasion added successfully.");
            }

            setModalOpen(false);
            await loadOccasions();
        } catch (err) {
            setError(getError(err));
        } finally {
            setSaving(false);
        }
    };

    const toggleStatus = async (item) => {
        const payload = {
            title: item.title,
            description: item.description,
            purposeTag: item.purposeTag,
            displayOrder: item.displayOrder,
            active: !item.active,
        };

        try {
            await apiClient.put(
                `/admin/rentals/occasions/${item.id}`,
                payload
            );
            setNotice(
                item.active
                    ? "Occasion deactivated."
                    : "Occasion activated."
            );
            await loadOccasions();
        } catch (err) {
            setError(getError(err));
        }
    };

    const deleteOccasion = async (item) => {
        const confirmed = window.confirm(
            `Delete "${item.title}"? This cannot be undone.`
        );

        if (!confirmed) return;

        try {
            await apiClient.delete(`/admin/rentals/occasions/${item.id}`);
            setNotice("Occasion deleted successfully.");
            await loadOccasions();
        } catch (err) {
            setError(getError(err));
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
                    Add Occasion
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

            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">
                            Total Occasions
                        </span>
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
                            <CalendarDays size={19} />
                        </span>
                    </div>
                    <strong className="mt-3 block text-2xl font-extrabold text-[#0B1F3A]">
                        {occasions.length}
                    </strong>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">
                            Active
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
                            Inactive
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

            {/* Search and filter */}
            <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <div className="flex flex-1 items-center gap-2 px-2">
                    <Search size={17} className="text-slate-400" />
                    <input
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setCurrentPage(1);
                        }}
                        placeholder="Search by occasion, description or purpose..."
                        className="w-full bg-transparent py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400"
                    />
                </div>

                <div className="flex gap-2">
                    <select
                        value={filter}
                        onChange={(event) => {
                            setFilter(event.target.value);
                            setCurrentPage(1);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 outline-none"
                    >
                        <option value="ALL">All occasions</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>

                    <button
                        type="button"
                        onClick={loadOccasions}
                        title="Refresh"
                        className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-amber-600"
                    >
                        <RefreshCw size={15} />
                    </button>
                </div>
            </div>

            {/* Occasions Data Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-sm font-extrabold text-[#0B1F3A]">
                            All Occasions
                        </h3>
                        <p className="mt-1 text-[11px] text-slate-400">
                            Manage your rental occasions and website visibility.
                        </p>
                    </div>

                    <span className="text-xs font-semibold text-slate-500">
                        {filteredOccasions.length} records found
                    </span>
                </div>

                {loading ? (
                    <div className="flex min-h-48 items-center justify-center gap-3 text-xs text-slate-500">
                        <RefreshCw size={18} className="animate-spin" />
                        Loading occasions...
                    </div>
                ) : filteredOccasions.length === 0 ? (
                    <div className="py-16 text-center">
                        <CalendarDays className="mx-auto text-slate-300" size={30} />
                        <p className="mt-3 text-sm font-bold text-slate-600">
                            No occasions found
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                            Try another search or add a new occasion.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left">
                                <thead className="bg-slate-50">
                                    <tr className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                        <th className="px-5 py-4">Occasion</th>
                                        <th className="px-5 py-4">Purpose Tag</th>
                                        <th className="px-5 py-4 text-center">Order</th>
                                        <th className="px-5 py-4 text-center">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {paginatedOccasions.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition hover:bg-slate-50/80"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-600">
                                                        <CalendarDays size={17} />
                                                    </div>

                                                    <div className="max-w-[270px]">
                                                        <p className="truncate text-xs font-bold text-[#0B1F3A]">
                                                            {item.title}
                                                        </p>
                                                        <p className="mt-1 truncate text-[10px] text-slate-400">
                                                            {item.description || "No description"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-600">
                                                    {item.purposeTag}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-center text-xs font-semibold text-slate-600">
                                                {item.displayOrder ?? 0}
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-extrabold ${
                                                        item.active
                                                            ? "bg-emerald-50 text-emerald-700"
                                                            : "bg-rose-50 text-rose-600"
                                                    }`}
                                                >
                                                    {item.active ? "ACTIVE" : "INACTIVE"}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(item)}
                                                        title="Edit"
                                                        className="grid h-8 w-8 place-items-center rounded-lg border border-amber-100 bg-amber-50 text-amber-700 hover:bg-amber-100"
                                                    >
                                                        <Edit2 size={14} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => toggleStatus(item)}
                                                        title={item.active ? "Deactivate" : "Activate"}
                                                        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
                                                    >
                                                        {item.active
                                                            ? <XCircle size={14} />
                                                            : <CheckCircle2 size={14} />}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => deleteOccasion(item)}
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
                                <strong>{filteredOccasions.length}</strong> occasions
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
                                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                                    className="rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Add/Edit modal */}
            {modalOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !saving) {
                            setModalOpen(false);
                        }
                    }}
                >
                    <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <p className="text-[10px] font-extrabold tracking-[2px] text-amber-600">
                                    RENTAL CONTENT
                                </p>
                                <h3 className="mt-1 text-lg font-extrabold text-[#0B1F3A]">
                                    {editingId !== null ? "Edit Occasion" : "Add New Occasion"}
                                </h3>
                            </div>

                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => setModalOpen(false)}
                                className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={saveOccasion} className="space-y-4 p-6">
                            <label className="block">
                                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                                    Occasion Title *
                                </span>
                                <input
                                    required
                                    value={form.title}
                                    onChange={(event) => updateField("title", event.target.value)}
                                    placeholder="e.g. Weddings"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                                    Purpose Tag *
                                </span>
                                <input
                                    required
                                    value={form.purposeTag}
                                    onChange={(event) =>
                                        updateField("purposeTag", event.target.value)
                                    }
                                    placeholder="e.g. Wedding, Corporate, Family trip"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-1.5 block text-xs font-bold text-slate-600">
                                    Description
                                </span>
                                <textarea
                                    rows={4}
                                    value={form.description}
                                    onChange={(event) =>
                                        updateField("description", event.target.value)
                                    }
                                    placeholder="Write a short description..."
                                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                                />
                            </label>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <label className="block">
                                    <span className="mb-1.5 block text-xs font-bold text-slate-600">
                                        Display Order
                                    </span>
                                    <input
                                        type="number"
                                        min="0"
                                        value={form.displayOrder}
                                        onChange={(event) =>
                                            updateField("displayOrder", event.target.value)
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-amber-400"
                                    />
                                </label>

                                <label className="flex items-center gap-3 self-end rounded-xl border border-slate-200 px-4 py-3">
                                    <input
                                        type="checkbox"
                                        checked={form.active}
                                        onChange={(event) =>
                                            updateField("active", event.target.checked)
                                        }
                                        className="h-4 w-4 accent-amber-500"
                                    />
                                    <span className="text-xs font-bold text-slate-600">
                                        Show on website
                                    </span>
                                </label>
                            </div>

                            {error && (
                                <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                                    <AlertCircle size={15} />
                                    {error}
                                </div>
                            )}

                            <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:opacity-60"
                                >
                                    <Save size={15} />
                                    {saving
                                        ? "Saving..."
                                        : editingId !== null
                                            ? "Update Occasion"
                                            : "Save Occasion"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}