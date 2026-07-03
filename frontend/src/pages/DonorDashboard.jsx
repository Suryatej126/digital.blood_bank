import React, { useEffect, useState, useContext } from 'react';
import { Heart, Calendar, CheckCircle, Clock, MapPin, ShieldAlert, Award, Phone } from 'lucide-react';
import { AuthContext } from '../App';
import { donorAPI, requestAPI, notificationAPI } from '../services/api';

export default function DonorDashboard() {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [nearbyRequests, setNearbyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingLoc, setUpdatingLoc] = useState(false);

  useEffect(() => {
    fetchDonorData();
  }, []);

  const fetchDonorData = async () => {
    try {
      const resMe = await donorAPI.getMe();
      setProfile(resMe.data);
      
      const resHist = await donorAPI.getHistory(resMe.data.user_id);
      setHistory(resHist.data);

      const resReq = await requestAPI.listRequests();
      // Filter pending requests matching their blood group or compatible
      const compatible = resReq.data.filter(r => 
        r.status === 'Pending' && r.blood_group === resMe.data.blood_group
      );
      setNearbyRequests(compatible);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async () => {
    if (!profile) return;
    try {
      const updated = await donorAPI.updateProfile({
        availability_status: !profile.availability_status
      });
      setProfile(updated.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateLocation = () => {
    if (navigator.geolocation) {
      setUpdatingLoc(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            await donorAPI.updateLocation(
              position.coords.latitude,
              position.coords.longitude
            );
            // Re-fetch profile coordinates
            const resMe = await donorAPI.getMe();
            setProfile(resMe.data);
            alert("Live GPS coordinates saved to profile!");
          } catch (err) {
            console.error(err);
          } finally {
            setUpdatingLoc(false);
          }
        },
        () => {
          setUpdatingLoc(false);
          alert("Could not access browser location permissions.");
        }
      );
    }
  };

  if (loading) {
    return (
      <div class="min-h-screen flex items-center justify-center">
        <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-red-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div class="max-w-md mx-auto my-12 text-center bg-white p-8 rounded-2xl border border-gray-100">
        <ShieldAlert class="h-12 w-12 text-red-600 mx-auto mb-4" />
        <h3 class="text-xl font-bold">No Profile Configured</h3>
        <p class="text-xs text-gray-500 mt-2">Please register profile details to activate your account.</p>
      </div>
    );
  }

  return (
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div class="bg-gradient-to-r from-red-600 to-red-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div class="space-y-2">
          <h1 class="text-2xl sm:text-3xl font-extrabold font-display">Welcome Back, {profile.full_name}!</h1>
          <p class="text-red-100 text-sm">Thank you for being a part of our lifesaving network.</p>
        </div>
        
        <div class="flex items-center gap-3 bg-white/10 px-5 py-3 rounded-2xl border border-white/10 backdrop-blur-sm">
          <div class="text-right">
            <span class="block text-[10px] text-red-200 uppercase font-bold">Eligibility Status</span>
            <strong class="text-sm">{profile.eligibility_status}</strong>
          </div>
          {profile.eligibility_status === 'Eligible' ? (
            <CheckCircle class="h-8 w-8 text-green-300 fill-current" />
          ) : (
            <Clock class="h-8 w-8 text-amber-300" />
          )}
        </div>
      </div>

      {/* Profile Details and Availability Toggles */}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Profile Card */}
        <div class="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div class="flex justify-between items-center pb-4 border-b border-gray-100">
            <h3 class="text-lg font-bold font-display text-gray-900">Donor Information</h3>
            <span class="h-10 w-10 bg-red-100 text-red-700 font-extrabold text-sm rounded-xl flex items-center justify-center shadow-inner">
              {profile.blood_group}
            </span>
          </div>

          <div class="space-y-4 text-sm text-gray-600">
            <div>
              <span class="block text-[10px] font-bold text-gray-400 uppercase">Age / Gender</span>
              <span class="font-semibold text-gray-800">{profile.age} Years Old &bull; {profile.gender}</span>
            </div>
            
            <div>
              <span class="block text-[10px] font-bold text-gray-400 uppercase">Phone</span>
              <span class="font-semibold text-gray-800 flex items-center gap-1"><Phone class="h-4.5 w-4.5 text-gray-400" /> {profile.phone}</span>
            </div>

            <div>
              <span class="block text-[10px] font-bold text-gray-400 uppercase">City Address</span>
              <span class="font-semibold text-gray-800 flex items-center gap-1"><MapPin class="h-4 w-4 text-gray-400" /> {profile.address}, {profile.city}</span>
            </div>

            <div>
              <span class="block text-[10px] font-bold text-gray-400 uppercase">Coordinates</span>
              <span class="text-xs font-mono text-gray-500">Lat: {profile.latitude} &bull; Lng: {profile.longitude}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div class="pt-4 border-t border-gray-100 space-y-3">
            <button 
              onClick={handleToggleAvailability}
              class={`w-full py-3 px-4 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 ${
                profile.availability_status 
                  ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <CheckCircle class="h-4.5 w-4.5" />
              <span>{profile.availability_status ? 'Marked Available' : 'Marked Unavailable'}</span>
            </button>

            <button
              onClick={handleUpdateLocation}
              disabled={updatingLoc}
              class="w-full bg-red-50 text-red-700 hover:bg-red-100 py-3 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 border border-red-100 disabled:opacity-50"
            >
              <MapPin class="h-4.5 w-4.5" />
              <span>{updatingLoc ? 'Accessing GPS...' : 'Update Live Location'}</span>
            </button>
          </div>
        </div>

        {/* History and Compatibility Requests */}
        <div class="lg:col-span-8 space-y-8">
          
          {/* Nearby blood requests */}
          <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 class="text-lg font-bold font-display text-gray-900">Compatible Requests Nearby</h3>
            
            <div class="space-y-4">
              {nearbyRequests.map((req, i) => (
                <div key={`req-${i}`} class="flex items-center justify-between p-4 bg-red-50/50 rounded-xl border border-red-100/50">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 bg-red-100 text-red-800 font-bold rounded text-xs">{req.blood_group} Needed</span>
                      <span class="text-xs text-red-600 font-extrabold animate-pulse uppercase tracking-wider">{req.urgency_level} urgency</span>
                    </div>
                    <p class="text-xs text-gray-500">Required {req.units_needed} units at {req.location}.</p>
                  </div>
                  <a href={`tel:${profile.phone}`} class="bg-red-600 text-white rounded-xl px-4 py-2 text-xs font-semibold hover:bg-red-700 transition">
                    Accept Match
                  </a>
                </div>
              ))}
              {nearbyRequests.length === 0 && (
                <div class="text-center py-6 text-xs text-gray-400">No matching pending blood requests found in your area.</div>
              )}
            </div>
          </div>

          {/* Donation logs list */}
          <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 class="text-lg font-bold font-display text-gray-900">Your Donation History</h3>
            
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm text-gray-500">
                <thead class="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 font-bold">Donation Date</th>
                    <th class="px-6 py-3 font-bold">Units Donated</th>
                    <th class="px-6 py-3 font-bold">Health Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((log, i) => (
                    <tr key={`log-${i}`} class="bg-white border-b hover:bg-gray-50 transition">
                      <td class="px-6 py-4 font-semibold text-gray-900">{log.donation_date}</td>
                      <td class="px-6 py-4 font-semibold">{log.units_donated} Unit(s)</td>
                      <td class="px-6 py-4 text-xs"><span class="px-2.5 py-1 bg-green-50 text-green-700 rounded-full font-bold">{log.health_status_at_donation}</span></td>
                    </tr>
                  ))}
                  {history.length === 0 && (
                    <tr>
                      <td colSpan="3" class="text-center py-6 text-xs text-gray-400">No previous donations registered.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
