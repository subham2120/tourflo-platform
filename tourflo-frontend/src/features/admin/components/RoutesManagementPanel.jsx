import React, { useState, useMemo } from 'react';
import { Pencil, Trash2, Search, X } from 'lucide-react';
import PaginationBar from './PaginationBar';

const PAGE_SIZE = 6;

const EMPTY_ROUTE = {
  busNumber: '',
  tourTitle: '',
  pickupCity: '',
  destinationCity: '',
  departureTime: '',
  duration: '',
  estimatedTravelMinutes: 60,
  coachType: 'Volvo 9600 AC Recliner',
  farePerSeat: 150,
  totalSeats: 32,
  boardingPointsText: '',
  sightseeingSpotsText: '',
};

const getCorridorLabel = (r) => {
  const fromArea =
    r.boardingPoints && r.boardingPoints.length > 0
      ? r.boardingPoints[0]
      : (r.pickupCity || '').trim();
  const toArea = (r.destinationCity || '').trim();
  return `${fromArea} → ${toArea}`;
};

export default function RoutesManagementPanel({
  routes,
  selectedCityFilter,
  selectedCorridorFilter,
  onSelectCity,
  onSelectCorridor,
  modalOpen,
  onCloseModal,
  onOpenAddModal,
  onSaveRoute,
  onDeleteRoute,
}) {
  const [routeSearch, setRouteSearch] = useState('');
  const [routesPage, setRoutesPage] = useState(1);
  const [editingRouteId, setEditingRouteId] = useState(null);
  const [routeForm, setRouteForm] = useState(EMPTY_ROUTE);
  const [savingRoute, setSavingRoute] = useState(false);

  const cityCounts = useMemo(() => {
    const map = {};
    for (const r of routes) {
      const city = (r.pickupCity || 'Other').trim();
      map[city] = (map[city] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [routes]);

  const cityCorridors = useMemo(() => {
    if (selectedCityFilter === 'ALL') return [];
    const map = {};
    for (const r of routes) {
      const city = (r.pickupCity || 'Other').trim();
      if (city !== selectedCityFilter) continue;
      const corridor = getCorridorLabel(r);
      map[corridor] = (map[corridor] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [routes, selectedCityFilter]);

  const filteredRoutes = useMemo(() => {
    const q = routeSearch.trim().toLowerCase();
    return routes.filter((r) => {
      const city = (r.pickupCity || 'Other').trim();
      const corridor = getCorridorLabel(r);
      const matchesCity = selectedCityFilter === 'ALL' || city === selectedCityFilter;
      const matchesCorridor =
        selectedCorridorFilter === 'ALL' || corridor === selectedCorridorFilter;
      const matchesQuery =
        !q ||
        (r.busNumber || '').toLowerCase().includes(q) ||
        (r.tourTitle || '').toLowerCase().includes(q) ||
        (r.pickupCity || '').toLowerCase().includes(q) ||
        (r.destinationCity || '').toLowerCase().includes(q) ||
        (r.boardingPoints || []).some((bp) => bp.toLowerCase().includes(q));
      return matchesCity && matchesCorridor && matchesQuery;
    });
  }, [routes, selectedCityFilter, selectedCorridorFilter, routeSearch]);

  const paginatedRoutes = useMemo(() => {
    const start = (routesPage - 1) * PAGE_SIZE;
    return filteredRoutes.slice(start, start + PAGE_SIZE);
  }, [filteredRoutes, routesPage]);

  const handleOpenEdit = (r) => {
    setEditingRouteId(r.id);
    setRouteForm({
      busNumber: r.busNumber || '',
      tourTitle: r.tourTitle || '',
      pickupCity: r.pickupCity || '',
      destinationCity: r.destinationCity || '',
      departureTime: r.departureTime || '',
      duration: r.duration || '',
      estimatedTravelMinutes: r.estimatedTravelMinutes ?? 60,
      coachType: r.coachType || '',
      farePerSeat: r.farePerSeat ?? 150,
      totalSeats: r.totalSeats ?? 32,
      boardingPointsText: (r.boardingPoints || []).join(', '),
      sightseeingSpotsText: (r.sightseeingSpots || []).join(', '),
    });
    onOpenAddModal();
  };

  // Sync form when "Add Bus Route" button in AdminHeader is clicked
  React.useEffect(() => {
    if (modalOpen && !editingRouteId) {
      setRouteForm({
        ...EMPTY_ROUTE,
        pickupCity: selectedCityFilter !== 'ALL' ? selectedCityFilter : '',
      });
    }
  }, [modalOpen, editingRouteId, selectedCityFilter]);

  const handleClose = () => {
    setEditingRouteId(null);
    onCloseModal();
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSavingRoute(true);
    const payload = {
      busNumber: routeForm.busNumber.trim().toUpperCase(),
      tourTitle: routeForm.tourTitle.trim(),
      pickupCity: routeForm.pickupCity.trim(),
      destinationCity: routeForm.destinationCity.trim(),
      departureTime: routeForm.departureTime.trim(),
      duration: routeForm.duration.trim(),
      estimatedTravelMinutes: Number(routeForm.estimatedTravelMinutes) || 60,
      coachType: routeForm.coachType.trim(),
      farePerSeat: Number(routeForm.farePerSeat),
      totalSeats: Number(routeForm.totalSeats),
      boardingPoints: routeForm.boardingPointsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sightseeingSpots: routeForm.sightseeingSpotsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      await onSaveRoute(editingRouteId, payload);
      setEditingRouteId(null);
      onCloseModal();
    } finally {
      setSavingRoute(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* City & Corridor Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-300 space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                onSelectCity('ALL');
                setRoutesPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                selectedCityFilter === 'ALL'
                  ? 'bg-[#0B1F3A] text-amber-400 border-[#0B1F3A]'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-400'
              }`}
            >
              All Cities ({routes.length})
            </button>

            {cityCounts.map(([city, count]) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  onSelectCity(city);
                  setRoutesPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                  selectedCityFilter === city
                    ? 'bg-[#0B1F3A] text-amber-400 border-[#0B1F3A]'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-400'
                }`}
              >
                {city} ({count})
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search bus no, stop, route..."
              value={routeSearch}
              onChange={(e) => {
                setRouteSearch(e.target.value);
                setRoutesPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs focus:bg-white focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>

        {selectedCityFilter !== 'ALL' && cityCorridors.length > 0 && (
          <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                onSelectCorridor('ALL');
                setRoutesPage(1);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                selectedCorridorFilter === 'ALL'
                  ? 'bg-amber-400 text-[#0B1F3A] border-amber-500'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-400'
              }`}
            >
              All {selectedCityFilter} Corridors
            </button>

            {cityCorridors.map(([corridor, count]) => (
              <button
                key={corridor}
                type="button"
                onClick={() => {
                  onSelectCorridor(corridor);
                  setRoutesPage(1);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                  selectedCorridorFilter === corridor
                    ? 'bg-amber-400 text-[#0B1F3A] border-amber-500'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-400'
                }`}
              >
                {corridor} ({count})
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Routes Table */}
      <div className="bg-white rounded-2xl border border-slate-300 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <th className="py-3 px-4">Bus No.</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Route &amp; Corridor</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Coach</th>
                <th className="py-3 px-4">Fare</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {paginatedRoutes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-500 font-medium">
                    No routes match your current filter.
                  </td>
                </tr>
              ) : (
                paginatedRoutes.map((r) => (
                  <tr key={r.id} className="hover:bg-amber-50/30 transition">
                    <td className="py-3 px-4 font-extrabold text-[#0B1F3A] whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-md bg-[#0B1F3A] text-amber-400">
                        {r.busNumber || `TF-${String(r.id).padStart(3, '0')}`}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-700 whitespace-nowrap">
                      {r.pickupCity}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-extrabold text-[#0B1F3A]">
                        {getCorridorLabel(r)}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-xs">
                        {r.tourTitle}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">
                      {r.departureTime}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                      {r.coachType} ({r.totalSeats} seats)
                    </td>
                    <td className="py-3 px-4 font-extrabold text-emerald-700 whitespace-nowrap">
                      ₹{r.farePerSeat}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(r)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-300 hover:bg-amber-100 text-[#0B1F3A] font-bold transition"
                      >
                        <Pencil size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRoute(r)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-300 hover:bg-rose-100 text-rose-700 font-bold transition"
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          currentPage={routesPage}
          totalItems={filteredRoutes.length}
          pageSize={PAGE_SIZE}
          onPageChange={setRoutesPage}
        />
      </div>

      {/* Add / Edit Route Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-300">
            <div className="flex items-center justify-between border-b pb-3.5 mb-4">
              <h2 className="text-lg font-extrabold text-[#0B1F3A]">
                {editingRouteId ? `Edit Bus Route #${editingRouteId}` : 'Add New AC Bus & Route'}
              </h2>
              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Bus Reg. No.</label>
                  <input
                    type="text"
                    placeholder="MH-01-TF-409"
                    value={routeForm.busNumber}
                    onChange={(e) => setRouteForm({ ...routeForm, busNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-600 block mb-1">Route Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Borivali West → BKC Express"
                    value={routeForm.tourTitle}
                    onChange={(e) => setRouteForm({ ...routeForm, tourTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">City Hub</label>
                  <input
                    type="text"
                    required
                    placeholder="Mumbai / Hyderabad / Delhi NCR / Kolkata"
                    value={routeForm.pickupCity}
                    onChange={(e) => setRouteForm({ ...routeForm, pickupCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Destination Area</label>
                  <input
                    type="text"
                    required
                    placeholder="BKC / HITEC City / Sector V"
                    value={routeForm.destinationCity}
                    onChange={(e) => setRouteForm({ ...routeForm, destinationCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Departure Time</label>
                  <input
                    type="text"
                    required
                    placeholder="08:15 AM"
                    value={routeForm.departureTime}
                    onChange={(e) => setRouteForm({ ...routeForm, departureTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Fare Per Seat (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={routeForm.farePerSeat}
                    onChange={(e) => setRouteForm({ ...routeForm, farePerSeat: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Total Seats (Max 32)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="32"
                    value={routeForm.totalSeats}
                    onChange={(e) => setRouteForm({ ...routeForm, totalSeats: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Coach Type</label>
                  <input
                    type="text"
                    required
                    placeholder="Volvo 9600 AC Recliner"
                    value={routeForm.coachType}
                    onChange={(e) => setRouteForm({ ...routeForm, coachType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Duration</label>
                  <input
                    type="text"
                    placeholder="1 hr 15 mins"
                    value={routeForm.duration}
                    onChange={(e) => setRouteForm({ ...routeForm, duration: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Boarding Stops (Comma-separated, first stop = starting area)
                </label>
                <input
                  type="text"
                  placeholder="Borivali Station West, Kandivali, Malad, Andheri"
                  value={routeForm.boardingPointsText}
                  onChange={(e) => setRouteForm({ ...routeForm, boardingPointsText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Key Landmarks (Comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Western Express Highway, Bandra Kurla Complex"
                  value={routeForm.sightseeingSpotsText}
                  onChange={(e) => setRouteForm({ ...routeForm, sightseeingSpotsText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRoute}
                  className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold border border-amber-500"
                >
                  {savingRoute ? 'Saving...' : editingRouteId ? 'Update Route' : 'Create Route'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}