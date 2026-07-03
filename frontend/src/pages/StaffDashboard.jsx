import React, { useEffect, useState } from 'react';
import { Heart, ShieldAlert, PlusCircle, Calendar, CheckCircle, XCircle, Trash2, BrainCircuit } from 'lucide-react';
import { inventoryAPI, requestAPI } from '../services/api';

export default function StaffDashboard() {
  const [inventory, setInventory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add stock state
  const [selectedBank, setSelectedBank] = useState('');
  const [stockGroup, setStockGroup] = useState('O-');
  const [stockUnits, setStockUnits] = useState(10);
  const [stockExpiry, setStockExpiry] = useState('');

  // Assign donor state
  const [assigningReq, setAssigningReq] = useState(null);
  const [recommendedDonors, setRecommendedDonors] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    fetchStaffData();
  }, []);

  const fetchStaffData = async () => {
    try {
      const resInv = await inventoryAPI.listStock();
      setInventory(resInv.data);
      
      const resReq = await requestAPI.listRequests();
      setRequests(resReq.data);

      const resBanks = await inventoryAPI.listBanks();
      setBanks(resBanks.data);
      if (resBanks.data.length > 0) {
        setSelectedBank(resBanks.data[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    try {
      await inventoryAPI.addStock({
        blood_bank_id: parseInt(selectedBank),
        blood_group: stockGroup,
        units_available: parseInt(stockUnits),
        expiry_date: stockExpiry
      });
      setStockUnits(10);
      setStockExpiry('');
      fetchStaffData();
      alert("Stock updated successfully!");
    } catch (err) {
      console.error(err);
    }
  };

  const handlePurgeExpired = async () => {
    if (confirm("Are you sure you want to delete all expired stock?")) {
      try {
        const res = await inventoryAPI.clearExpired();
        alert(res.data.message);
        fetchStaffData();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleOpenAssign = async (req) => {
    setAssigningReq(req);
    setLoadingRecs(true);
    try {
      const res = await requestAPI.getRecommendations(req.id);
      setRecommendedDonors(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRecs(false);
    }
  };

  const handleApproveRequest = async (requestId, donorId) => {
    try {
      await requestAPI.updateStatus(requestId, 'Approved', donorId);
      setAssigningReq(null);
      fetchStaffData();
      alert("Request approved and stock units deducted.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await requestAPI.updateStatus(requestId, 'Rejected');
      fetchStaffData();
      alert("Request rejected.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteRequest = async (requestId) => {
    try {
      await requestAPI.updateStatus(requestId, 'Completed');
      fetchStaffData();
      alert("Request marked completed successfully.");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div class="min-h-screen flex items-center justify-center">
        <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 class="text-3xl font-extrabold font-display tracking-tight text-gray-900">Blood Bank Operations Portal</h1>
          <p class="text-sm text-gray-500">Manage blood inventory logs, evaluate hospital supply requests, and assign donors.</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form add inventory */}
        <div class="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 class="text-lg font-bold font-display text-gray-900 flex items-center gap-2">
            <PlusCircle class="h-5 w-5 text-red-600" />
            Add Blood Stock
          </h3>

          <form class="space-y-4" onSubmit={handleAddStock}>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Associate Blood Bank</label>
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
              >
                {banks.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.city})</option>
                ))}
              </select>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Blood Group</label>
                <select
                  value={stockGroup}
                  onChange={(e) => setStockGroup(e.target.value)}
                  class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                >
                  {['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(g => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Units (450ml)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={stockUnits}
                  onChange={(e) => setStockUnits(e.target.value)}
                  class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Expiry Date</label>
              <input
                type="date"
                required
                value={stockExpiry}
                onChange={(e) => setStockExpiry(e.target.value)}
                class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              class="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold text-sm transition shadow"
            >
              Add Stock Units
            </button>
          </form>

          {/* Purge button */}
          <div class="pt-4 border-t border-gray-100">
            <button
              onClick={handlePurgeExpired}
              class="w-full bg-gray-50 hover:bg-red-50 hover:text-red-700 text-gray-500 py-3 rounded-xl font-semibold text-xs transition border border-dashed border-gray-200 flex items-center justify-center gap-2"
            >
              <Trash2 class="h-4 w-4" /> Purge Expired Blood Stock
            </button>
          </div>
        </div>

        {/* Inventory grid and approvals */}
        <div class="lg:col-span-8 space-y-8">
          
          {/* Inventory lists */}
          <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 class="text-lg font-bold font-display text-gray-900">Current Blood Stock Inventory</h3>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {inventory.map((item, i) => (
                <div key={`inv-${i}`} class="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col justify-between h-28 relative">
                  <div class="flex justify-between items-start">
                    <span class="text-xs font-bold text-gray-400">Stock</span>
                    <span class={`px-2 py-0.5 text-[10px] font-extrabold rounded-full ${
                      item.stock_status === 'Low' ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-green-100 text-green-700'
                    }`}>{item.stock_status}</span>
                  </div>
                  <strong class="text-2xl font-extrabold font-display text-gray-900">{item.units_available} U</strong>
                  <span class="absolute bottom-4 right-4 h-10 w-10 bg-red-600 text-white rounded-lg flex items-center justify-center font-bold text-sm shadow">
                    {item.blood_group}
                  </span>
                </div>
              ))}
              {inventory.length === 0 && (
                <div class="col-span-4 text-center py-6 text-xs text-gray-400">No inventory registered. Add stock to initialize dashboard.</div>
              )}
            </div>
          </div>

          {/* Pending approvals lists */}
          <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 class="text-lg font-bold font-display text-gray-900">Hospital Request Approvals Queue</h3>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm text-gray-500">
                <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 font-bold">Patient</th>
                    <th class="px-6 py-3 font-bold">Blood Group</th>
                    <th class="px-6 py-3 font-bold">Units</th>
                    <th class="px-6 py-3 font-bold">Urgency</th>
                    <th class="px-6 py-3 font-bold">Status</th>
                    <th class="px-6 py-3 font-bold">Action Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req, i) => (
                    <tr key={`req-${i}`} class="bg-white border-b hover:bg-gray-50 transition">
                      <td class="px-6 py-4 font-semibold text-gray-900">{req.patient_name}</td>
                      <td class="px-6 py-4"><span class="px-2 py-0.5 bg-red-100 text-red-800 font-bold rounded text-xs">{req.blood_group}</span></td>
                      <td class="px-6 py-4 font-semibold">{req.units_needed}</td>
                      <td class="px-6 py-4 text-xs font-bold text-red-600">{req.urgency_level}</td>
                      <td class="px-6 py-4 capitalize text-xs font-bold">{req.status}</td>
                      <td class="px-6 py-4 flex gap-2">
                        {req.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleOpenAssign(req)}
                              class="flex items-center gap-1 text-xs font-bold text-green-600 hover:text-green-700"
                            >
                              <CheckCircle class="h-4 w-4" /> Approve
                            </button>
                            <button
                              onClick={() => handleRejectRequest(req.id)}
                              class="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700"
                            >
                              <XCircle class="h-4 w-4" /> Reject
                            </button>
                          </>
                        )}
                        {req.status === 'Approved' && (
                          <button
                            onClick={() => handleCompleteRequest(req.id)}
                            class="text-xs font-bold text-blue-600 hover:text-blue-700"
                          >
                            Mark Completed
                          </button>
                        )}
                        {req.status === 'Completed' && (
                          <span class="text-xs text-green-600">Dispatched</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Assign Recommended Donor Modal */}
      {assigningReq && (
        <div class="fixed inset-0 z-50 bg-gray-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[85vh] overflow-y-auto border border-gray-100 animate-fadeIn">
            <div class="flex justify-between items-start pb-4 border-b border-gray-100">
              <div>
                <h3 class="text-xl font-bold font-display text-gray-900 flex items-center gap-2">
                  <BrainCircuit class="h-6 w-6 text-red-600" />
                  Assign Compatible Donor
                </h3>
                <p class="text-xs text-gray-400 mt-1">Recommended available donors for {assigningReq.patient_name} ({assigningReq.blood_group}).</p>
              </div>
              <button 
                onClick={() => setAssigningReq(null)}
                class="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            {loadingRecs ? (
              <div class="py-12 flex justify-center">
                <div class="animate-spin rounded-full h-8 w-8 border-t-2 border-red-600"></div>
              </div>
            ) : (
              <div class="space-y-4">
                {recommendedDonors.map((rec, i) => (
                  <div 
                    key={`rec-${i}`} 
                    class={`p-4 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition ${
                      rec.match_type === 'Best Match' ? 'bg-red-50/50 border-red-200' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div class="space-y-1">
                      <div class="flex items-center gap-2">
                        <strong class="text-gray-900">{rec.full_name}</strong>
                        <span class={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                          rec.match_type === 'Best Match' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                        }`}>
                          Score: {rec.match_score} &bull; {rec.match_type}
                        </span>
                      </div>
                      <div class="text-xs text-gray-500">
                        Age: {rec.age} | Dist: {rec.distance_km} km | Status: {rec.eligibility_status}
                      </div>
                    </div>

                    <button
                      onClick={() => handleApproveRequest(assigningReq.id, rec.user_id)}
                      class="bg-red-600 text-white font-semibold rounded-xl text-xs px-4 py-2 hover:bg-red-700 transition"
                    >
                      Assign & Approve
                    </button>
                  </div>
                ))}
                {recommendedDonors.length === 0 && (
                  <div class="text-center py-6 text-xs text-gray-400">No compatible donors found. Proceeding without matching donor?</div>
                )}
                
                <div class="pt-4 border-t border-gray-100 flex justify-end">
                  <button
                    onClick={() => handleApproveRequest(assigningReq.id, null)}
                    class="bg-gray-950 text-white font-semibold rounded-xl text-xs px-5 py-3.5 hover:bg-gray-800 transition"
                  >
                    Approve Request (No Donor Assignment)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
