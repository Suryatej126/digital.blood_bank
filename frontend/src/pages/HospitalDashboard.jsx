import React, { useEffect, useState, useContext } from 'react';
import { Heart, PlusCircle, Search, Calendar, CheckCircle, ShieldAlert, Award, BrainCircuit, Activity } from 'lucide-react';
import { AuthContext } from '../App';
import { hospitalAPI, requestAPI, inventoryAPI } from '../services/api';

export default function HospitalDashboard() {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Submit Request Form State
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O-');
  const [unitsNeeded, setUnitsNeeded] = useState(2);
  const [urgency, setUrgency] = useState('Critical');
  const [reqTime, setReqTime] = useState('');
  const [location, setLocation] = useState('');
  
  // Search Stock State
  const [searchGroup, setSearchGroup] = useState('O-');
  const [searchCity, setSearchCity] = useState('');
  const [stockResults, setStockResults] = useState([]);
  const [searchingStock, setSearchingStock] = useState(false);

  // Recommendation Modal State
  const [selectedReq, setSelectedReq] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    fetchHospitalData();
  }, []);

  const fetchHospitalData = async () => {
    try {
      const resMe = await hospitalAPI.getMe();
      setProfile(resMe.data);
      setLocation(resMe.data.address);
      
      const resReq = await requestAPI.listRequests();
      setRequests(resReq.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!profile) return;
    try {
      const parsedTime = new Date(reqTime).toISOString();
      await requestAPI.createRequest({
        patient_name: patientName,
        hospital_id: profile.user_id,
        blood_group: bloodGroup,
        units_needed: parseInt(unitsNeeded),
        urgency_level: urgency,
        required_time: parsedTime,
        location: location
      });
      // Reset
      setPatientName('');
      setUnitsNeeded(2);
      setReqTime('');
      // Re-fetch
      const resReq = await requestAPI.listRequests();
      setRequests(resReq.data);
      alert("Blood request submitted. Alerts broadcasted successfully!");
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearchStock = async (e) => {
    e.preventDefault();
    setSearchingStock(true);
    try {
      const res = await inventoryAPI.listStock(searchGroup, searchCity);
      setStockResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSearchingStock(false);
    }
  };

  const handleOpenMatches = async (req) => {
    setSelectedReq(req);
    setLoadingRecs(true);
    setRecommendations([]);
    try {
      const res = await requestAPI.getRecommendations(req.id);
      setRecommendations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRecs(false);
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
      {/* Welcome header */}
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-6">
        <div>
          <h1 class="text-3xl font-extrabold font-display tracking-tight text-gray-900">Hospital Coordinator Portal</h1>
          <p class="text-sm text-gray-500">Welcome, {profile?.name || 'Clinic Coordinator'}. Request stock and search donor matching scoring.</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Request Form */}
        <div class="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 class="text-lg font-bold font-display text-gray-900 flex items-center gap-2">
            <PlusCircle class="h-5 w-5 text-red-600" />
            Request Blood Stock
          </h3>

          <form class="space-y-4" onSubmit={handleSubmitRequest}>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Patient Full Name</label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                placeholder="Ex. Robert Downey"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                >
                  {['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(g => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Units Needed</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={unitsNeeded}
                  onChange={(e) => setUnitsNeeded(e.target.value)}
                  class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Urgency</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                  class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                >
                  <option>Critical</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Required By</label>
                <input
                  type="datetime-local"
                  required
                  value={reqTime}
                  onChange={(e) => setReqTime(e.target.value)}
                  class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">Delivery Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              class="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold text-sm transition shadow shadow-red-600/10"
            >
              Submit Blood Request
            </button>
          </form>
        </div>

        {/* List of Requests & Availability Checkers */}
        <div class="lg:col-span-8 space-y-8">
          
          {/* Availability Search Panel */}
          <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 class="text-lg font-bold font-display text-gray-900 flex items-center gap-2">
              <Search class="h-5 w-5 text-red-600" />
              Check Blood Bank Stock
            </h3>

            <form class="grid grid-cols-1 sm:grid-cols-3 gap-3" onSubmit={handleSearchStock}>
              <div>
                <select
                  value={searchGroup}
                  onChange={(e) => setSearchGroup(e.target.value)}
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none"
                >
                  {['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(g => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <input
                  type="text"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  placeholder="Enter city..."
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none"
                />
              </div>

              <button
                type="submit"
                class="bg-gray-950 text-white font-semibold rounded-xl text-sm hover:bg-gray-800 transition"
              >
                {searchingStock ? 'Searching...' : 'Search Inventory'}
              </button>
            </form>

            {stockResults.length > 0 ? (
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {stockResults.map((item, i) => (
                  <div key={`stock-${i}`} class="p-4 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
                    <div>
                      <span class="block text-xs font-bold text-gray-400">Metro City Bank</span>
                      <strong class="text-lg text-gray-900">{item.units_available} Units</strong>
                    </div>
                    <span class="px-2 py-0.5 bg-red-100 text-red-800 font-extrabold rounded text-xs">{item.blood_group}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p class="text-xs text-gray-400">Search to discover matching stock quantities.</p>
            )}
          </div>

          {/* Requests Roster */}
          <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 class="text-lg font-bold font-display text-gray-900">Your Requested Supply Logs</h3>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm text-gray-500">
                <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 font-bold">Patient</th>
                    <th class="px-6 py-3 font-bold">Blood Group</th>
                    <th class="px-6 py-3 font-bold">Units Needed</th>
                    <th class="px-6 py-3 font-bold">Urgency</th>
                    <th class="px-6 py-3 font-bold">Status</th>
                    <th class="px-6 py-3 font-bold">Donor Match</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req, i) => (
                    <tr key={`req-${i}`} class="bg-white border-b hover:bg-gray-50 transition">
                      <td class="px-6 py-4 font-semibold text-gray-900">{req.patient_name}</td>
                      <td class="px-6 py-4"><span class="px-2 py-0.5 bg-red-100 text-red-800 font-bold rounded text-xs">{req.blood_group}</span></td>
                      <td class="px-6 py-4 font-semibold">{req.units_needed}</td>
                      <td class="px-6 py-4 text-xs font-bold text-red-600">{req.urgency_level}</td>
                      <td class="px-6 py-4 font-medium capitalize text-amber-600">{req.status}</td>
                      <td class="px-6 py-4">
                        {req.status === 'Pending' ? (
                          <button
                            onClick={() => handleOpenMatches(req)}
                            class="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700"
                          >
                            <BrainCircuit class="h-4 w-4" /> Match Donors
                          </button>
                        ) : (
                          <span class="text-xs text-gray-400">Match Locked</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {requests.length === 0 && (
                    <tr>
                      <td colSpan="6" class="text-center py-6 text-xs text-gray-400">No requests submitted yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Donors Modal Panel */}
      {selectedReq && (
        <div class="fixed inset-0 z-50 bg-gray-950/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[85vh] overflow-y-auto border border-gray-100 animate-fadeIn">
            <div class="flex justify-between items-start pb-4 border-b border-gray-100">
              <div>
                <h3 class="text-xl font-bold font-display text-gray-900 flex items-center gap-2">
                  <BrainCircuit class="h-6 w-6 text-red-600" />
                  AI Matchmaking Scores
                </h3>
                <p class="text-xs text-gray-400 mt-1">Recommended eligible donors for {selectedReq.patient_name} ({selectedReq.blood_group}).</p>
              </div>
              <button 
                onClick={() => setSelectedReq(null)}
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
                {recommendations.map((rec, i) => (
                  <div 
                    key={`rec-${i}`} 
                    class={`p-4 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition ${
                      rec.match_type === 'Best Match' ? 'bg-red-50/50 border-red-200' :
                      rec.match_type === 'Good Match' ? 'bg-amber-50/30 border-amber-200/50' : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div class="space-y-1">
                      <div class="flex items-center gap-2">
                        <strong class="text-gray-900">{rec.full_name}</strong>
                        <span class={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                          rec.match_type === 'Best Match' ? 'bg-red-100 text-red-700' :
                          rec.match_type === 'Good Match' ? 'bg-amber-100 text-amber-700' : 'bg-gray-200 text-gray-700'
                        }`}>
                          {rec.match_type}
                        </span>
                      </div>
                      <div class="text-xs text-gray-500 space-x-2">
                        <span>Age: {rec.age}</span>
                        <span>&bull;</span>
                        <span>Distance: {rec.distance_km} km</span>
                        <span>&bull;</span>
                        <span>Status: {rec.eligibility_status}</span>
                      </div>
                    </div>

                    <div class="flex items-center gap-4 w-full sm:w-auto justify-between border-t sm:border-t-0 pt-2 sm:pt-0">
                      <div class="text-right">
                        <span class="block text-[10px] text-gray-400 font-bold uppercase">Match Score</span>
                        <strong class="text-lg text-red-600 font-display">{rec.match_score}/100</strong>
                      </div>
                    </div>
                  </div>
                ))}
                {recommendations.length === 0 && (
                  <div class="text-center py-6 text-xs text-gray-400">No compatible donors matching this blood request in the system.</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
