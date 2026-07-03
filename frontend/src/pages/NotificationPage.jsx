import React, { useEffect, useState } from 'react';
import { Bell, Heart, ShieldAlert, Phone, Send, Info } from 'lucide-react';
import { notificationAPI } from '../services/api';

export default function NotificationPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Dummy SMS Simulator form state
  const [smsPhone, setSmsPhone] = useState('');
  const [smsMessage, setSmsMessage] = useState('Urgent O- blood match alert! St. Jude Clinic needs you.');
  const [smsLogs, setSmsLogs] = useState([]);
  const [sendingSms, setSendingSms] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await notificationAPI.listNotifications();
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateSms = async (e) => {
    e.preventDefault();
    if (!smsPhone) return;
    setSendingSms(true);
    try {
      const res = await notificationAPI.logDummySMS(smsPhone, smsMessage);
      setSmsLogs(prev => [res.data.log, ...prev]);
      setSmsPhone('');
      alert("Simulated Twilio API transmission successful! Check console log console output.");
    } catch (err) {
      console.error(err);
    } finally {
      setSendingSms(false);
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
      <div>
        <h1 class="text-3xl font-extrabold font-display tracking-tight text-gray-900">Notification & Alert Center</h1>
        <p class="text-sm text-gray-500">View real-time alerts, system logs, and simulate SMS message delivery pipelines.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Notifications Log */}
        <div class="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 class="text-lg font-bold font-display text-gray-900 flex items-center gap-2">
            <Bell class="h-5 w-5 text-red-600" />
            System Alert Feed
          </h3>

          <div class="space-y-4">
            {notifications.map((notif, i) => (
              <div 
                key={`notif-${i}`} 
                class={`p-4 rounded-xl border flex justify-between items-start gap-4 transition ${
                  notif.read_status ? 'bg-white border-gray-100 opacity-60' : 'bg-red-50/30 border-red-100'
                }`}
              >
                <div class="space-y-1">
                  <strong class="text-gray-900 block text-sm">{notif.title}</strong>
                  <p class="text-xs text-gray-500">{notif.message}</p>
                  <span class="block text-[10px] text-gray-400">{new Date(notif.created_at).toLocaleString()}</span>
                </div>
                
                {!notif.read_status && (
                  <button
                    onClick={() => handleMarkAsRead(notif.id)}
                    class="text-xs text-red-600 hover:text-red-700 font-semibold px-2 py-1 rounded bg-red-50 transition"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            ))}
            {notifications.length === 0 && (
              <div class="text-center py-6 text-xs text-gray-400">No recent alerts or notifications found.</div>
            )}
          </div>
        </div>

        {/* Dummy SMS Simulator */}
        <div class="lg:col-span-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6 flex flex-col justify-between">
          <div class="space-y-4">
            <div class="space-y-1">
              <h3 class="text-lg font-bold font-display text-gray-900 flex items-center gap-2">
                <Phone class="h-5 w-5 text-red-600" />
                SMS Logs Simulator
              </h3>
              <p class="text-xs text-gray-400">Mock Twilio/Nexmo SMS gateway notifications pipeline for placements demonstration.</p>
            </div>

            <form onSubmit={handleSimulateSms} class="space-y-3">
              <div>
                <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">Target Phone Number</label>
                <input
                  type="tel"
                  required
                  value={smsPhone}
                  onChange={(e) => setSmsPhone(e.target.value)}
                  placeholder="Ex. +91 9988776655"
                  class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-600 focus:border-red-600 transition"
                />
              </div>

              <div>
                <label class="block text-[10px] font-bold text-gray-500 uppercase mb-1">SMS Body Message</label>
                <textarea
                  rows="3"
                  required
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                  class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={sendingSms}
                class="w-full bg-gray-950 text-white rounded-xl py-3 text-xs font-semibold hover:bg-gray-800 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send class="h-3.5 w-3.5" /> Simulate SMS Broadcast
              </button>
            </form>
          </div>

          {smsLogs.length > 0 && (
            <div class="mt-6 space-y-2">
              <span class="block text-[10px] font-bold text-gray-400 uppercase">Gateway Broadcast Logs</span>
              <div class="bg-gray-950 text-green-400 p-3 rounded-xl font-mono text-[9px] h-36 overflow-y-auto space-y-1">
                {smsLogs.map((log, index) => (
                  <div key={index} class="border-b border-gray-900 pb-1">{log}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
