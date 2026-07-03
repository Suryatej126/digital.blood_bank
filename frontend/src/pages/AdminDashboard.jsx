import React, { useEffect, useState } from 'react';
import { Users, Building2, Calendar, ShieldAlert, Heart, Bot, BrainCircuit, Play, ArrowRight } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { donorAPI, hospitalAPI, inventoryAPI, requestAPI, aiAPI } from '../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function AdminDashboard() {
  const [stats, setStats] = useState({ donors: 0, hospitals: 0, requests: 0, lowStock: 0 });
  const [lowStockAlerts, setLowStockAlerts] = useState([]);
  const [emergencyQueue, setEmergencyQueue] = useState([]);
  const [allDonors, setAllDonors] = useState([]);
  const [allHospitals, setAllHospitals] = useState([]);
  
  // Forecast Panel State
  const [forecastGroup, setForecastGroup] = useState('O-');
  const [forecastMonth, setForecastMonth] = useState(6);
  const [forecastStock, setForecastStock] = useState(10);
  const [forecastResult, setForecastResult] = useState(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  useEffect(() => {
    // Fetch system counters
    donorAPI.listDonors().then(res => {
      setStats(prev => ({ ...prev, donors: res.data.length }));
      setAllDonors(res.data);
    }).catch(err => console.error(err));

    hospitalAPI.listHospitals().then(res => {
      setStats(prev => ({ ...prev, hospitals: res.data.length }));
      setAllHospitals(res.data);
    }).catch(err => console.error(err));

    requestAPI.listRequests().then(res => {
      setStats(prev => ({ ...prev, requests: res.data.length }));
    }).catch(err => console.error(err));

    inventoryAPI.listAlerts().then(res => {
      setStats(prev => ({ ...prev, lowStock: res.data.length }));
      setLowStockAlerts(res.data);
    }).catch(err => console.error(err));

    requestAPI.getEmergencyQueue().then(res => {
      setEmergencyQueue(res.data.slice(0, 5)); // show top 5 urgent pending
    }).catch(err => console.error(err));
  }, []);

  const handleForecast = async () => {
    setLoadingForecast(true);
    setForecastResult(null);
    try {
      const res = await aiAPI.getForecast(forecastGroup, forecastMonth, forecastStock, 60, 5);
      setForecastResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingForecast(false);
    }
  };

  // Chart Data: Stock levels per Blood Group
  const stockChartData = {
    labels: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    datasets: [
      {
        label: 'Units Available',
        data: [15, 45, 12, 55, 8, 35, 6, 22], // demo placeholders, can merge dynamic inventory data
        backgroundColor: 'rgba(239, 68, 68, 0.7)',
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 1.5,
        borderRadius: 8,
      },
    ],
  };

  const statusChartData = {
    labels: ['Critical/High Urgency', 'Medium Urgency', 'Low Urgency'],
    datasets: [
      {
        data: [4, 10, 15],
        backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 class="text-3xl font-extrabold font-display tracking-tight text-gray-900">Admin Command Center</h1>
          <p class="text-sm text-gray-500">System overview, AI forecasting models, and geospatial tracking.</p>
        </div>
        <div class="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-xl border border-red-100 text-xs font-semibold uppercase tracking-wider">
          <Activity class="h-4 w-4 animate-pulse" /> Live Monitoring Active
        </div>
      </div>

      {/* Stats Cards */}
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <div class="text-2xl font-extrabold font-display text-gray-900">{stats.donors}</div>
            <div class="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">Total Donors</div>
          </div>
          <div class="h-12 w-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
            <Users class="h-6 w-6" />
          </div>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <div class="text-2xl font-extrabold font-display text-gray-900">{stats.hospitals}</div>
            <div class="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">Partner Clinics</div>
          </div>
          <div class="h-12 w-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
            <Building2 class="h-6 w-6" />
          </div>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <div class="text-2xl font-extrabold font-display text-gray-900">{stats.requests}</div>
            <div class="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">Blood Requests</div>
          </div>
          <div class="h-12 w-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
            <Calendar class="h-6 w-6" />
          </div>
        </div>

        <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <div class="text-2xl font-extrabold font-display text-gray-900">{stats.lowStock}</div>
            <div class="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-1">Low Stock Alerts</div>
          </div>
          <div class="h-12 w-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
            <ShieldAlert class="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Grid Panels */}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Visual Analytics / Charts */}
        <div class="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 class="text-lg font-bold font-display text-gray-900">Inventory Supply Breakdown</h3>
          <div class="h-80 flex items-center justify-center">
            <Bar data={stockChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>

        <div class="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6 flex flex-col justify-between">
          <h3 class="text-lg font-bold font-display text-gray-900 font-display">Priority Distribution</h3>
          <div class="h-56 flex items-center justify-center">
            <Doughnut data={statusChartData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
          <div class="text-xs text-gray-400 text-center leading-relaxed">
            *Emergency alerts auto-bump critical requirements to the top of staff rosters.
          </div>
        </div>
      </div>

      {/* Geoplot maps and ML Forecast panels */}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Mapping panel */}
        <div class="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h3 class="text-lg font-bold font-display text-gray-900">Geospatial Donor & Clinic Map</h3>
          <p class="text-xs text-gray-400">Heat zones indicating registered available donors and clinic targets.</p>
          <div class="h-96 w-full rounded-xl overflow-hidden shadow-inner border border-gray-100">
            {/* Center Map around NYC coords */}
            <MapContainer center={[40.7128, -74.0060]} zoom={12} scrollWheelZoom={false}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {/* Plot Hospitals */}
              {allHospitals.map((h, i) => (
                <Marker key={`hosp-${i}`} position={[h.latitude, h.longitude]}>
                  <Popup>
                    <div class="text-xs">
                      <strong class="text-red-600">🏥 {h.name}</strong><br/>
                      Reg: {h.registration_number}<br/>
                      City: {h.city}
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* Plot Donors */}
              {allDonors.map((d, i) => (
                <Circle
                  key={`donor-${i}`}
                  center={[d.latitude, d.longitude]}
                  pathOptions={{ color: d.eligibility_status === 'Eligible' ? 'red' : 'gray', fillColor: 'red', fillOpacity: 0.2 }}
                  radius={500}
                >
                  <Popup>
                    <div class="text-xs">
                      <strong>🩸 {d.full_name} ({d.blood_group})</strong><br/>
                      Status: {d.eligibility_status}<br/>
                      Age: {d.age} | City: {d.city}
                    </div>
                  </Popup>
                </Circle>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* AI Forecast Panel */}
        <div class="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6 flex flex-col">
          <div class="space-y-2">
            <h3 class="text-lg font-bold font-display text-gray-900 flex items-center gap-2">
              <BrainCircuit class="h-5 w-5 text-red-600" />
              AI Demand Forecaster
            </h3>
            <p class="text-xs text-gray-500">Run the Random Forest ML prediction model to forecast blood shortages.</p>
          </div>

          <div class="space-y-4 flex-grow">
            <div>
              <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Blood Group</label>
              <select 
                value={forecastGroup}
                onChange={(e) => setForecastGroup(e.target.value)}
                class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none"
              >
                {['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(g => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>

            <div>
              <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Forecast Month</label>
              <select 
                value={forecastMonth}
                onChange={(e) => setForecastMonth(parseInt(e.target.value))}
                class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none"
              >
                {[1,2,3,4,5,6,7,8,9,10,11,12].map(m => (
                  <option key={m} value={m}>Month {m}</option>
                ))}
              </select>
            </div>

            <div>
              <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Current Stock Units</label>
              <input
                type="number"
                value={forecastStock}
                onChange={(e) => setForecastStock(parseInt(e.target.value) || 0)}
                class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none"
              />
            </div>

            <button
              onClick={handleForecast}
              disabled={loadingForecast}
              class="w-full bg-red-600 text-white rounded-xl py-3 font-semibold text-sm hover:bg-red-700 disabled:opacity-50 transition flex items-center justify-center gap-2 shadow"
            >
              {loadingForecast ? 'Executing Model...' : (
                <>
                  <Play class="h-4 w-4" /> Run Prediction Model
                </>
              )}
            </button>
          </div>

          {forecastResult && (
            <div class="mt-4 p-4 rounded-xl text-xs space-y-2 bg-red-50 border border-red-100 text-red-900 animate-fadeIn">
              <div class="flex justify-between font-bold text-sm">
                <span>Predicted Demand:</span>
                <span class="text-red-600">{forecastResult.predicted_demand_units} Units</span>
              </div>
              <p class="leading-relaxed font-medium text-[11px]">{forecastResult.explanation}</p>
            </div>
          )}
        </div>
      </div>

      {/* Emergency Request Roster */}
      <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <h3 class="text-lg font-bold font-display text-gray-900">Priority Emergency Request Roster</h3>
        
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-gray-500">
            <thead class="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th class="px-6 py-3 font-bold">Patient</th>
                <th class="px-6 py-3 font-bold">Hospital</th>
                <th class="px-6 py-3 font-bold">Blood Group</th>
                <th class="px-6 py-3 font-bold">Units Needed</th>
                <th class="px-6 py-3 font-bold">Urgency</th>
                <th class="px-6 py-3 font-bold">Priority Score</th>
                <th class="px-6 py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {emergencyQueue.map((req, i) => (
                <tr key={`req-${i}`} class="bg-white border-b hover:bg-gray-50 transition">
                  <td class="px-6 py-4 font-semibold text-gray-900">{req.patient_name}</td>
                  <td class="px-6 py-4">{req.hospital_name}</td>
                  <td class="px-6 py-4"><span class="px-2 py-1 bg-red-100 text-red-800 font-bold rounded text-xs">{req.blood_group}</span></td>
                  <td class="px-6 py-4 font-semibold">{req.units_needed}</td>
                  <td class="px-6 py-4">
                    <span class={`px-2.5 py-1 text-xs font-bold rounded-full ${
                      req.urgency_level === 'Critical' ? 'bg-red-100 text-red-700 animate-pulse border border-red-200' :
                      req.urgency_level === 'High' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {req.urgency_level}
                    </span>
                  </td>
                  <td class="px-6 py-4 font-bold text-gray-700">{req.priority_score?.toFixed(1) || 'N/A'}</td>
                  <td class="px-6 py-4 text-xs font-semibold capitalize text-amber-600">{req.status}</td>
                </tr>
              ))}
              {emergencyQueue.length === 0 && (
                <tr>
                  <td colSpan="7" class="text-center py-6 text-xs text-gray-400">No emergency requests active in the queue.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
