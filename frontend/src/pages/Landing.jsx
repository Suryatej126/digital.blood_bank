import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Activity, MapPin, Users, Award, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div class="relative overflow-hidden bg-white">
      {/* Decorative backdrop blobs */}
      <div class="absolute inset-y-0 right-0 w-1/2 bg-red-50/50 rounded-l-[100px] -z-10 transform translate-x-12 hidden lg:block"></div>
      
      {/* Hero Section */}
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div class="lg:grid lg:grid-cols-12 lg:gap-8 items-center">
          <div class="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left space-y-8">
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-xs font-semibold uppercase tracking-wider">
              <Award class="h-4 w-4" /> Next-Gen Healthcare Platform
            </div>
            
            <h1 class="text-4xl sm:text-6xl font-extrabold tracking-tight font-display text-gray-900 leading-tight">
              AI-Powered Digital <br/>
              <span class="text-red-600">Blood Bank</span> System
            </h1>
            
            <p class="text-base sm:text-lg text-gray-500 leading-relaxed">
              Empowering hospitals, blood banks, and donors with real-time analytics, geospatial matching scoring, and predictive AI model forecasting to save lives faster.
            </p>
            
            <div class="flex flex-col sm:flex-row gap-4 sm:justify-center lg:justify-start">
              <Link
                to="/register"
                class="flex items-center justify-center gap-2 px-8 py-4 bg-red-600 text-white font-semibold rounded-xl shadow-lg shadow-red-600/20 hover:bg-red-700 transition"
              >
                Become a Donor <ArrowRight class="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                class="flex items-center justify-center px-8 py-4 bg-gray-100 hover:bg-gray-200 text-gray-950 font-semibold rounded-xl transition"
              >
                Portal Login
              </Link>
            </div>
          </div>
          
          {/* Hero Image / Visual Element */}
          <div class="mt-12 sm:mt-16 lg:mt-0 lg:col-span-6 flex justify-center">
            <div class="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-gray-100 space-y-6">
              <div class="absolute -top-6 -right-6 h-12 w-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                <Heart class="h-6 w-6 fill-current" />
              </div>
              
              <h3 class="text-lg font-bold font-display text-gray-900 border-b border-gray-100 pb-3">AI Live Recommendation Feed</h3>
              
              <div class="space-y-4">
                {/* Simulated matches */}
                <div class="flex items-start gap-4 p-3 bg-red-50/50 rounded-xl border border-red-100/50">
                  <div class="h-10 w-10 bg-red-600 text-white font-bold rounded-lg flex items-center justify-center shadow">O-</div>
                  <div class="flex-grow">
                    <div class="flex justify-between">
                      <span class="font-semibold text-sm text-gray-900">Critical Matching Alert</span>
                      <span class="text-red-600 font-bold text-xs">96% Score</span>
                    </div>
                    <p class="text-xs text-gray-500">Universal donor matched within 1.8 km of City General.</p>
                  </div>
                </div>
                
                <div class="flex items-start gap-4 p-3 bg-green-50/50 rounded-xl border border-green-100/50">
                  <div class="h-10 w-10 bg-red-600 text-white font-bold rounded-lg flex items-center justify-center shadow">A+</div>
                  <div class="flex-grow">
                    <div class="flex justify-between">
                      <span class="font-semibold text-sm text-gray-900">Donation Complete</span>
                      <span class="text-green-600 font-semibold text-xs">Verified</span>
                    </div>
                    <p class="text-xs text-gray-500">Jane Smith completed donation. Inventory levels restored.</p>
                  </div>
                </div>

                <div class="flex items-start gap-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div class="h-10 w-10 bg-gray-800 text-white font-bold rounded-lg flex items-center justify-center shadow">AI</div>
                  <div class="flex-grow">
                    <span class="font-semibold text-sm text-gray-900">Demand Forecast Loaded</span>
                    <p class="text-xs text-gray-500">Random Forest forecast estimates stable O+ requirements.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Stats Counter Section */}
      <div class="bg-red-600 text-white py-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div class="text-3xl sm:text-4xl font-extrabold font-display">12,000+</div>
            <div class="text-xs sm:text-sm text-red-100 mt-1 uppercase font-semibold">Registered Donors</div>
          </div>
          <div>
            <div class="text-3xl sm:text-4xl font-extrabold font-display">150+</div>
            <div class="text-xs sm:text-sm text-red-100 mt-1 uppercase font-semibold">Partner Clinics</div>
          </div>
          <div>
            <div class="text-3xl sm:text-4xl font-extrabold font-display">98.4%</div>
            <div class="text-xs sm:text-sm text-red-100 mt-1 uppercase font-semibold">Scoring Accuracy</div>
          </div>
          <div>
            <div class="text-3xl sm:text-4xl font-extrabold font-display">&lt; 15 mins</div>
            <div class="text-xs sm:text-sm text-red-100 mt-1 uppercase font-semibold">Emergency Match Time</div>
          </div>
        </div>
      </div>

      {/* Feature Grids */}
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div class="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <h2 class="text-3xl font-bold font-display text-gray-900">Platform Pillars</h2>
          <p class="text-gray-500 text-sm sm:text-base">Designed for critical health infrastructure using state-of-the-art software practices.</p>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="p-6 bg-white border border-gray-100 hover:border-red-200 rounded-2xl shadow-sm space-y-4 hover:-translate-y-1 transition duration-300">
            <div class="h-12 w-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
              <Users class="h-6 w-6" />
            </div>
            <h3 class="text-xl font-bold font-display text-gray-900">Geospatial Recommender</h3>
            <p class="text-gray-500 text-xs sm:text-sm leading-relaxed">
              Considers location distances (Haversine formula), blood suitability ratios, and cooldown intervals to recommend matches grouped by suitability rankings.
            </p>
          </div>

          <div class="p-6 bg-white border border-gray-100 hover:border-red-200 rounded-2xl shadow-sm space-y-4 hover:-translate-y-1 transition duration-300">
            <div class="h-12 w-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
              <Activity class="h-6 w-6" />
            </div>
            <h3 class="text-xl font-bold font-display text-gray-900">Demand Forecasting</h3>
            <p class="text-gray-500 text-xs sm:text-sm leading-relaxed">
              Uses a trained Random Forest Regressor model to evaluate historical logs and output stock warnings before critical depletion events take place.
            </p>
          </div>

          <div class="p-6 bg-white border border-gray-100 hover:border-red-200 rounded-2xl shadow-sm space-y-4 hover:-translate-y-1 transition duration-300">
            <div class="h-12 w-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
              <ShieldCheck class="h-6 w-6" />
            </div>
            <h3 class="text-xl font-bold font-display text-gray-900">Role-Based Access</h3>
            <p class="text-gray-500 text-xs sm:text-sm leading-relaxed">
              Separate secure portals for admins, hospital coordinators, blood bank operators, and public donors to maintain integrity and data separation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
