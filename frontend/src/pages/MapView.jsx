import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Map as MapIcon, Info, Heart, Building2, MapPin } from 'lucide-react';
import { donorAPI, hospitalAPI, inventoryAPI } from '../services/api';

// Custom Marker design using pure HTML/CSS to bypass Vite asset bundling path errors
const createCustomIcon = (color) => {
  return new L.DivIcon({
    html: `<div style="background-color: ${color}; width: 16px; height: 16px; border-radius: 50%; border: 2.5px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3); transform: translate(-2px, -2px);"></div>`,
    className: 'custom-leaflet-marker',
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

const hospitalIcon = createCustomIcon('#3b82f6'); // Blue for hospitals
const bankIcon = createCustomIcon('#10b981');     // Green for blood banks
const donorIcon = createCustomIcon('#ef4444');    // Red for donors

export default function MapView() {
  const [donors, setDonors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      donorAPI.listDonors(),
      hospitalAPI.listHospitals(),
      inventoryAPI.listBanks()
    ]).then(([resDonors, resHospitals, resBanks]) => {
      setDonors(resDonors.data);
      setHospitals(resHospitals.data);
      setBanks(resBanks.data);
    }).catch(err => {
      console.error(err);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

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
      <div class="flex justify-between items-center border-b border-gray-100 pb-6">
        <div>
          <h1 class="text-3xl font-extrabold font-display tracking-tight text-gray-900 flex items-center gap-2">
            <MapIcon class="h-8 w-8 text-red-600" />
            Geospatial Network Tracker
          </h1>
          <p class="text-sm text-gray-500">Live locations of partner hospitals, regional blood depositories, and registered donors.</p>
        </div>
      </div>

      {/* Main Map Box */}
      <div class="bg-white p-4 rounded-3xl border border-gray-100 shadow-xl space-y-4">
        <div class="h-[65vh] w-full rounded-2xl overflow-hidden shadow-inner relative">
          <MapContainer center={[40.7128, -74.0060]} zoom={12} class="h-full w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Plot Hospitals */}
            {hospitals.map((h, i) => (
              <Marker key={`h-${i}`} position={[h.latitude, h.longitude]} icon={hospitalIcon}>
                <Popup>
                  <div class="text-xs space-y-1">
                    <strong class="text-blue-600 font-display text-sm block">🏥 {h.name}</strong>
                    <span>Reg: {h.registration_number}</span><br/>
                    <span>Contact: {h.contact_person}</span><br/>
                    <span>Phone: {h.phone}</span><br/>
                    <span class="text-gray-400 block pt-1">{h.address}, {h.city}</span>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Plot Blood Banks */}
            {banks.map((b, i) => (
              <Marker key={`b-${i}`} position={[b.latitude, b.longitude]} icon={bankIcon}>
                <Popup>
                  <div class="text-xs space-y-1">
                    <strong class="text-green-600 font-display text-sm block">🏢 {b.name}</strong>
                    <span>Phone: {b.phone}</span><br/>
                    <span>Email: {b.email}</span><br/>
                    <span class="text-gray-400 block pt-1">{b.address}, {b.city}</span>
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Plot Donors */}
            {donors.map((d, i) => (
              <React.Fragment key={`d-${i}`}>
                <Marker position={[d.latitude, d.longitude]} icon={donorIcon}>
                  <Popup>
                    <div class="text-xs space-y-1">
                      <strong class="text-red-600 font-display text-sm block">🩸 {d.full_name} ({d.blood_group})</strong>
                      <span>Status: {d.eligibility_status}</span><br/>
                      <span>Availability: {d.availability_status ? 'Active' : 'Offline'}</span><br/>
                      <span class="text-gray-400 block pt-1">{d.address}, {d.city}</span>
                    </div>
                  </Popup>
                </Marker>
                {/* 1km radius circle */}
                <Circle 
                  center={[d.latitude, d.longitude]} 
                  radius={1000} 
                  pathOptions={{ color: 'red', fillColor: '#ef4444', fillOpacity: 0.05, stroke: false }} 
                />
              </React.Fragment>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Legend Map guide */}
      <div class="bg-gray-50 border border-gray-100 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div class="flex items-center gap-3">
          <div class="h-5 w-5 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
            <div class="h-2.5 w-2.5 bg-red-600 rounded-full"></div>
          </div>
          <div>
            <strong class="text-xs font-semibold text-gray-900 block">Registered Blood Donors</strong>
            <span class="text-[10px] text-gray-400">Red indicators display active volunteer networks.</span>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="h-5 w-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <div class="h-2.5 w-2.5 bg-blue-600 rounded-full"></div>
          </div>
          <div>
            <strong class="text-xs font-semibold text-gray-900 block">Partner General Hospitals</strong>
            <span class="text-[10px] text-gray-400">Blue markers indicate clinic target hubs.</span>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="h-5 w-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
            <div class="h-2.5 w-2.5 bg-green-600 rounded-full"></div>
          </div>
          <div>
            <strong class="text-xs font-semibold text-gray-900 block">Regional Blood Depositories</strong>
            <span class="text-[10px] text-gray-400">Green circles outline active repository storage.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
