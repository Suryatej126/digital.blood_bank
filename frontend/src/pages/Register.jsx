import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Mail, Lock, User as UserIcon, Building2, MapPin, ShieldAlert } from 'lucide-react';
import { authAPI, donorAPI, hospitalAPI } from '../services/api';
import { AuthContext } from '../App';

export default function Register() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  
  // Registration States
  const [step, setStep] = useState(1); // 1: User details, 2: Profile details
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('donor'); // donor, hospital, staff, admin
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Profile States (Shared / Conditional)
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState('Male');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [lat, setLat] = useState(40.7128);
  const [lng, setLng] = useState(-74.0060);
  
  // Hospital specific
  const [hospName, setHospName] = useState('');
  const [regNum, setRegNum] = useState('');
  const [contactPerson, setContactPerson] = useState('');

  const handleLocateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLat(parseFloat(position.coords.latitude.toFixed(6)));
          setLng(parseFloat(position.coords.longitude.toFixed(6)));
        },
        (err) => {
          console.warn("Geolocation permission denied. Using fallback coordinates.");
        }
      );
    }
  };

  const handleUserRegistration = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      // 1. Register base user
      const resReg = await authAPI.register(email, password, role);
      
      // 2. Perform mock login to get auth token context
      const resLogin = await authAPI.login(email, password);
      
      // Cache token locally temporarily to allow subsequent profile creation API calls
      localStorage.setItem('token', resLogin.data.access_token);

      // If user is donor or hospital, proceed to Step 2 for profile info. Otherwise complete.
      if (role === 'donor' || role === 'hospital') {
        setStep(2);
      } else {
        // Staff / Admin registration finished
        login(resLogin.data.access_token, role, email, resLogin.data.user_id);
        navigate(`/${role}`);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Registration failed. Email might already exist.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProfileRegistration = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      if (role === 'donor') {
        await donorAPI.createProfile({
          full_name: fullName,
          age: parseInt(age),
          gender,
          blood_group: bloodGroup,
          phone,
          email,
          address,
          city,
          latitude: parseFloat(lat),
          longitude: parseFloat(lng)
        });
      } else if (role === 'hospital') {
        await hospitalAPI.createProfile({
          name: hospName,
          registration_number: regNum,
          contact_person: contactPerson,
          email,
          phone,
          address,
          city,
          latitude: parseFloat(lat),
          longitude: parseFloat(lng)
        });
      }

      // Complete login flow
      login(token, role, email, 0); // User id handled by context fetchMe
      navigate(`/${role}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to save profile. Please verify your fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div class="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-gray-100">
        <div class="text-center space-y-3">
          <div class="flex justify-center">
            <div class="h-12 w-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
              <Heart class="h-6 w-6 fill-current animate-pulse" />
            </div>
          </div>
          <h2 class="text-3xl font-extrabold font-display text-gray-900">
            {step === 1 ? 'Create Account' : 'Set Up Profile'}
          </h2>
          {step === 1 && (
            <p class="text-sm text-gray-500">
              Or{' '}
              <Link to="/login" class="font-semibold text-red-600 hover:text-red-700 transition">
                sign in to existing account
              </Link>
            </p>
          )}
        </div>

        {error && (
          <div class="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100">
            <ShieldAlert class="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {step === 1 ? (
          <form class="space-y-6" onSubmit={handleUserRegistration}>
            <div class="space-y-4">
              <div>
                <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                  Select User Role
                </label>
                <div class="grid grid-cols-2 gap-2">
                  {[
                    { id: 'donor', label: 'Blood Donor', icon: UserIcon },
                    { id: 'hospital', label: 'Hospital', icon: Building2 },
                    { id: 'staff', label: 'Blood Staff', icon: Heart },
                    { id: 'admin', label: 'Admin', icon: Lock }
                  ].map((item) => {
                    const Icon = item.icon;
                    const isSelected = role === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRole(item.id)}
                        class={`flex items-center gap-2 p-3 rounded-xl border text-sm font-semibold transition ${
                          isSelected
                            ? 'bg-red-50 border-red-600 text-red-700 shadow-sm'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <Icon class="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="email" class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                  Email address
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Mail class="h-5 w-5" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    class="pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                  Password
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock class="h-5 w-5" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    class="pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-600 transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              class="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 disabled:opacity-50 transition"
            >
              {submitting ? 'Creating User...' : role === 'donor' || role === 'hospital' ? 'Continue Setup' : 'Register Account'}
            </button>
          </form>
        ) : (
          <form class="space-y-5" onSubmit={handleProfileRegistration}>
            {role === 'donor' ? (
              <div class="space-y-4">
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:border-red-600"
                    placeholder="John Doe"
                  />
                </div>
                
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Age</label>
                    <input
                      type="number"
                      required
                      min="18"
                      max="65"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:border-red-600"
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Blood Group</label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:border-red-600"
                    >
                      {['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(g => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Phone</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none focus:border-red-600"
                      placeholder="555-0100"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div class="space-y-4">
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Hospital Name</label>
                  <input
                    type="text"
                    required
                    value={hospName}
                    onChange={(e) => setHospName(e.target.value)}
                    class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                    placeholder="City General Clinic"
                  />
                </div>
                
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Reg Number</label>
                    <input
                      type="text"
                      required
                      value={regNum}
                      onChange={(e) => setRegNum(e.target.value)}
                      class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                      placeholder="REG-88122"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Contact Person</label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                      placeholder="Dr. Jenkins"
                    />
                  </div>
                </div>
                
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                    placeholder="555-0900"
                  />
                </div>
              </div>
            )}

            {/* Common Location Fields */}
            <div class="space-y-4 pt-2 border-t border-gray-100">
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                    placeholder="Metroville"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-sm focus:outline-none"
                    placeholder="45 Hospital Square"
                  />
                </div>
              </div>

              <div>
                <div class="flex justify-between items-center mb-1.5">
                  <label class="block text-xs font-semibold uppercase tracking-wider text-gray-500">Geospatial Coordinates</label>
                  <button
                    type="button"
                    onClick={handleLocateMe}
                    class="flex items-center gap-1 text-[10px] font-bold text-red-600 hover:text-red-700"
                  >
                    <MapPin class="h-3 w-3" /> Locate Me (GPS)
                  </button>
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="number"
                      step="any"
                      required
                      value={lat}
                      onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                      class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                      placeholder="Latitude"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      step="any"
                      required
                      value={lng}
                      onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                      class="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                      placeholder="Longitude"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              class="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 transition"
            >
              {submitting ? 'Saving Profile...' : 'Complete Profile Setup'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
