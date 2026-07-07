import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams, Link } from 'react-router-dom';
import { 
  Activity, 
  User, 
  Mic, 
  QrCode, 
  History, 
  Search, 
  Plus, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Phone, 
  Mail, 
  Shield, 
  Clock, 
  Play, 
  Square, 
  FileDown, 
  Trash2, 
  ArrowRight,
  Send,
  Sparkles,
  RefreshCw,
  LogOut,
  Sliders
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import API from './services/api';

// --- MAIN NAV COMPONENT ---
function Header({ user, onLogout }) {
  return (
    <header className="glass-panel border-b border-slate-800/80 sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-3">
        <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
          <Activity className="h-6 w-6 text-white" />
        </div>
        <div>
          <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
            SmartRx <span className="text-indigo-400">AI</span>
          </span>
          <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Voice-to-Prescription</span>
        </div>
      </Link>

      {user && (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="h-8 w-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <User className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-semibold text-slate-200">{user.name}</p>
              <span className="text-[10px] text-indigo-400 font-bold px-1.5 py-0.5 rounded bg-indigo-500/10">
                {user.role}
              </span>
            </div>
          </div>
          <button 
            onClick={onLogout} 
            className="p-2.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 border border-transparent hover:border-red-500/20"
            title="Log Out"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      )}
    </header>
  );
}

// --- AUTH PAGE ---
function AuthPage({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('DOCTOR');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    specialization: '',
    whatsapp: '',
    age: '',
    gender: 'MALE'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const response = await API.post('/auth/login', {
          email: formData.email,
          password: formData.password
        });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLoginSuccess(response.data.user);
        navigate(response.data.user.role === 'DOCTOR' ? '/doctor' : `/patient/${response.data.user.id}`);
      } else {
        const response = await API.post('/auth/register', {
          role,
          email: formData.email,
          password: formData.password,
          name: formData.name,
          phone: formData.phone,
          specialization: role === 'DOCTOR' ? formData.specialization : undefined,
          age: role === 'PATIENT' ? formData.age : undefined,
          gender: role === 'PATIENT' ? formData.gender : undefined,
          whatsapp: role === 'PATIENT' ? formData.whatsapp : undefined
        });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        onLoginSuccess(response.data.user);
        navigate(role === 'DOCTOR' ? '/doctor' : `/patient/${response.data.user.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full glass-panel border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        
        <div className="text-center mb-8">
          <Activity className="h-10 w-10 text-indigo-400 mx-auto mb-3" />
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            {isLogin ? 'Sign in to access your prescriptions workspace' : 'Join SmartRx AI to start prescribing'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="flex gap-2 p-1 bg-slate-900 border border-slate-800 rounded-xl mb-4">
              <button
                type="button"
                onClick={() => setRole('DOCTOR')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                  role === 'DOCTOR' ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                I am a Doctor
              </button>
              <button
                type="button"
                onClick={() => setRole('PATIENT')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                  role === 'PATIENT' ? 'bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                I am a Patient
              </button>
            </div>
          )}

          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                placeholder="Dr. John Doe / Jane Doe"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
              placeholder="john@hospital.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Password</label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleInputChange}
              className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          {!isLogin && role === 'DOCTOR' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Specialization</label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleInputChange}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                placeholder="Cardiologist, General Physician, etc."
              />
            </div>
          )}

          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Mobile Number (required)</label>
              <input
                type="text"
                name="phone"
                required
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                placeholder="+91 9988776655"
              />
            </div>
          )}

          {!isLogin && role === 'PATIENT' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  placeholder="25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>
          )}

          {!isLogin && role === 'PATIENT' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">WhatsApp Number (optional)</label>
              <input
                type="text"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleInputChange}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                placeholder="+91 9988776655"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-bold rounded-xl py-3.5 px-4 shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 mt-6 cursor-pointer"
          >
            {loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-slate-800/80 pt-6">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-indigo-400 hover:text-indigo-300 text-sm font-semibold transition-all"
          >
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- DOCTOR DASHBOARD ---
function DoctorDashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const statsRes = await API.get('/prescriptions/stats');
        setStats(statsRes.data.stats);
        setChartData(statsRes.data.chartData);

        const listRes = await API.get('/prescriptions');
        setPrescriptions(listRes.data);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.get(`/prescriptions?search=${search}`);
      setPrescriptions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="px-6 py-8 max-w-7xl mx-auto space-y-8">
      {/* Welcome header & CTA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Doctor Dashboard</h1>
          <p className="text-slate-400 mt-1">Manage prescriptions, scan patient QR codes, and generate voice scripts.</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/patient/new"
            className="px-5 py-3 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Register Patient
          </Link>
          <Link
            to="/prescriptions/new"
            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" /> Create New Prescription
          </Link>
        </div>
      </div>

      {/* KPI Widgets */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="glass-card rounded-2xl p-5 text-left">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Total Rx</span>
            <p className="text-3xl font-black text-white mt-1.5">{stats.totalPrescriptions}</p>
          </div>
          <div className="glass-card rounded-2xl p-5 text-left">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Today Rx</span>
            <p className="text-3xl font-black text-white mt-1.5">{stats.todayPrescriptions}</p>
          </div>
          <div className="glass-card rounded-2xl p-5 text-left">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Patients Served</span>
            <p className="text-3xl font-black text-white mt-1.5">{stats.totalPatientsServed}</p>
          </div>
          <div className="glass-card rounded-2xl p-5 text-left">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">SMS Dispatch</span>
            <p className="text-3xl font-black text-emerald-400 mt-1.5">{stats.smsSent}</p>
          </div>
          <div className="glass-card rounded-2xl p-5 text-left">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">WhatsApp</span>
            <p className="text-3xl font-black text-emerald-400 mt-1.5">{stats.whatsappSent}</p>
          </div>
          <div className="glass-card rounded-2xl p-5 text-left">
            <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Emails Sent</span>
            <p className="text-3xl font-black text-emerald-400 mt-1.5">{stats.emailsSent}</p>
          </div>
        </div>
      )}

      {/* Analytics Chart Block */}
      {chartData && chartData.length > 0 && (
        <div className="glass-panel rounded-3xl p-6 border border-slate-800/80">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-indigo-400" /> Prescriptions Trend (Daily)
            </h3>
          </div>
          <div className="flex items-end justify-between gap-2 h-48 pt-6 px-4">
            {chartData.map((data, idx) => {
              const maxVal = Math.max(...chartData.map(d => d.count), 1);
              const pct = (data.count / maxVal) * 100;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center group">
                  <div className="relative w-full flex justify-center">
                    <span className="absolute -top-7 text-xs bg-slate-900 border border-slate-800 text-indigo-300 font-bold px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      {data.count} Rx
                    </span>
                  </div>
                  <div 
                    style={{ height: `${Math.max(pct, 5)}%` }} 
                    className="w-full max-w-[40px] rounded-t-lg bg-gradient-to-t from-indigo-600 to-purple-500 shadow-md shadow-indigo-600/10 group-hover:from-indigo-500 group-hover:to-purple-400 transition-all duration-200"
                  ></div>
                  <span className="text-[10px] font-semibold text-slate-500 mt-3 truncate w-full text-center">
                    {data.date}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Listing */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-xl font-bold text-white">Prescription History</h3>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-md w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search patient name, id, or medicine..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none transition-all"
              />
            </div>
            <button type="submit" className="px-5 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-sm font-semibold transition-all cursor-pointer">
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <RefreshCw className="h-6 w-6 animate-spin text-indigo-400" />
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="glass-panel rounded-3xl py-16 px-4 text-center border border-slate-800/80">
            <FileText className="h-12 w-12 text-slate-600 mx-auto mb-3" />
            <h4 className="text-lg font-bold text-slate-400">No prescriptions found</h4>
            <p className="text-slate-500 text-sm mt-1">Try refining your search keyword or create a new script.</p>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl overflow-hidden border border-slate-800/80">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-900/50 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="px-6 py-4">Patient Details</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Medicines</th>
                    <th className="px-6 py-4">Created Date</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {prescriptions.map((rx) => (
                    <tr key={rx.id} className="hover:bg-slate-900/30 transition-all">
                      <td className="px-6 py-4.5">
                        <p className="font-bold text-white text-base">{rx.patient.name}</p>
                        <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">{rx.patient.id}</span>
                      </td>
                      <td className="px-6 py-4.5">
                        {rx.isApproved ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle className="h-3 w-3" /> Approved & Sent
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <AlertTriangle className="h-3 w-3" /> Draft / Pending Review
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4.5">
                        <p className="text-slate-300 font-medium line-clamp-1 max-w-xs">
                          {rx.medicines.map(m => `${m.name} (${m.strength})`).join(', ') || 'No medicines yet'}
                        </p>
                      </td>
                      <td className="px-6 py-4.5 text-slate-400 text-xs font-medium">
                        {new Date(rx.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4.5 text-right">
                        <Link
                          to={rx.isApproved ? `/prescriptions/${rx.id}` : `/prescriptions/${rx.id}/review`}
                          className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-lg border transition-all ${
                            rx.isApproved
                              ? 'border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-300 hover:text-white'
                              : 'border-indigo-500/30 hover:border-indigo-500 bg-indigo-500/10 text-indigo-400 hover:text-white'
                          }`}
                        >
                          {rx.isApproved ? 'View Summary' : 'Review Draft'} <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- REGISTER PATIENT (DOCTOR PORTAL) ---
function NewPatientPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    whatsapp: '',
    age: '',
    gender: 'MALE'
  });
  const [loading, setLoading] = useState(false);
  const [newPatient, setNewPatient] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await API.post('/patients', {
        ...formData,
        age: formData.age ? parseInt(formData.age) : undefined
      });
      setNewPatient(response.data.patient);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Check details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <div className="glass-panel border border-slate-800 rounded-3xl p-8 relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>

        {!newPatient ? (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-black text-white">Register Patient</h2>
              <p className="text-slate-400 text-sm mt-1">Create a digital profile for the patient. A QR code will be generated automatically.</p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex gap-2">
                <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  placeholder="Patient Name"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Mobile Number (required)</label>
                <input
                  type="text"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  placeholder="+91 9988776655"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Age</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                    placeholder="30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white outline-none transition-all"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Email (optional)</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  placeholder="patient@gmail.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">WhatsApp Number (optional)</label>
                <input
                  type="text"
                  name="whatsapp"
                  value={formData.whatsapp}
                  onChange={handleInputChange}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  placeholder="+91 9988776655"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl py-3.5 mt-6 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30"
              >
                {loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : 'Register & Generate QR'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-6 space-y-6">
            <div className="inline-flex items-center justify-center p-3 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-2">
              <CheckCircle className="h-10 w-10" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">Patient Profile Created</h2>
              <p className="text-slate-400 text-sm mt-1">Successfully registered patient: <strong className="text-white">{newPatient.name}</strong></p>
            </div>

            <div className="flex justify-center p-6 bg-white rounded-2xl max-w-[260px] mx-auto shadow-xl">
              <QRCodeSVG 
                value={JSON.stringify({ patientId: newPatient.id })} 
                size={200}
                fgColor="#0f172a"
              />
            </div>

            <div className="space-y-1 text-slate-400 text-xs">
              <p>Patient ID: <span className="font-bold text-white text-sm">{newPatient.id}</span></p>
              <p className="text-indigo-400 font-medium">Never store private info in QR. Only the ID is encoded.</p>
            </div>

            <div className="flex gap-3 max-w-sm mx-auto pt-4">
              <button
                onClick={() => {
                  const svg = document.querySelector('svg');
                  if (svg) {
                    const svgData = new XMLSerializer().serializeToString(svg);
                    const canvas = document.createElement("canvas");
                    const svgSize = svg.getBoundingClientRect();
                    canvas.width = svgSize.width * 2;
                    canvas.height = svgSize.height * 2;
                    const ctx = canvas.getContext("2d");
                    const img = new Image();
                    img.onload = () => {
                      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                      const a = document.createElement("a");
                      a.download = `${newPatient.name}_QR.png`;
                      a.href = canvas.toDataURL("image/png");
                      a.click();
                    };
                    img.src = "data:image/svg+xml;base64," + btoa(svgData);
                  }
                }}
                className="flex-1 py-3 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-sm font-semibold transition-all hover:bg-slate-850 flex items-center justify-center gap-2 cursor-pointer"
              >
                <FileDown className="h-4 w-4" /> Download QR
              </button>
              <button
                onClick={() => navigate('/doctor')}
                className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-505 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- PATIENT PROFILE DETAILS VIEW ---
function PatientProfilePage() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const res = await API.get(`/patients/${id}`);
        setPatient(res.data);
      } catch (err) {
        console.error('Failed to load patient:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white">Patient profile not found</h2>
        <button onClick={() => navigate('/doctor')} className="mt-4 px-4 py-2 bg-slate-800 text-white rounded-lg">Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Profile Header card */}
      <div className="glass-panel border border-slate-800/80 rounded-3xl p-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left w-full">
          {/* QR Code Container */}
          <div className="p-4 bg-white rounded-2xl shadow-xl shrink-0">
            <QRCodeSVG 
              value={JSON.stringify({ patientId: patient.id })} 
              size={130}
              fgColor="#0f172a"
            />
          </div>

          <div className="space-y-3 w-full">
            <div>
              <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest px-2 py-0.5 rounded bg-indigo-500/10">Patient Profile</span>
              <h2 className="text-3xl font-black text-white mt-1.5">{patient.name}</h2>
              <p className="text-slate-400 text-xs mt-1">ID: <span className="font-semibold text-slate-300">{patient.id}</span></p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-slate-800/60">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Age</span>
                <p className="text-slate-200 text-sm font-semibold mt-0.5">{patient.age || 'N/A'}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Gender</span>
                <p className="text-slate-200 text-sm font-semibold mt-0.5 capitalize">{patient.gender?.toLowerCase() || 'N/A'}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">SMS Mobile</span>
                <p className="text-slate-200 text-sm font-semibold mt-0.5">{patient.phone}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">WhatsApp</span>
                <p className="text-slate-200 text-sm font-semibold mt-0.5">{patient.whatsapp || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prescription History log */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white text-left flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-400" /> Received Prescriptions History
        </h3>

        {patient.prescriptions.length === 0 ? (
          <div className="glass-panel rounded-3xl py-16 px-4 text-center border border-slate-800/80">
            <FileText className="h-12 w-12 text-slate-650 mx-auto mb-3" />
            <h4 className="text-lg font-bold text-slate-400">No prescriptions found</h4>
            <p className="text-slate-500 text-sm mt-1">This patient has not received any prescriptions yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {patient.prescriptions.map((rx) => (
              <Link 
                key={rx.id} 
                to={rx.isApproved ? `/prescriptions/${rx.id}` : `/prescriptions/${rx.id}/review`}
                className="glass-card rounded-2xl p-5 text-left flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-semibold">
                      {new Date(rx.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                    {rx.isApproved ? (
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                        Approved
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
                        Draft
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] text-indigo-400 font-bold">Prescribed By:</span>
                    <p className="text-sm font-bold text-white">Dr. {rx.doctor.name}</p>
                    <span className="text-xs text-slate-400">{rx.doctor.specialization}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-indigo-400 font-bold block mb-1">Medicines:</span>
                    <ul className="text-xs text-slate-300 space-y-1.5">
                      {rx.medicines.map((m, idx) => (
                        <li key={idx} className="bg-slate-900/40 px-2 py-1.5 rounded border border-slate-800/50">
                          <strong>{m.name} {m.strength}</strong> - {m.dosage} ({m.timing?.join(' + ')})
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-3 mt-4 flex items-center justify-between text-xs text-slate-400 hover:text-white transition-all font-bold">
                  View Prescription details <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// --- CREATE PRESCRIPTION / SCAN QR PAGE ---
function CreatePrescriptionPage() {
  const [patientIdInput, setPatientIdInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [scanResult, setScanResult] = useState('');
  const [patient, setPatient] = useState(null);
  const [scannerActive, setScannerActive] = useState(false);
  const navigate = useNavigate();

  const handleFetchPatient = async (id) => {
    setLoading(true);
    setError('');
    try {
      const res = await API.get(`/patients/${id}`);
      setPatient(res.data);
    } catch (err) {
      setError('Patient profile not found. Verify the Patient ID.');
    } finally {
      setLoading(false);
    }
  };

  const handleScanMock = (id) => {
    setScanResult(id);
    handleFetchPatient(id);
  };

  const handleStartPrescription = async () => {
    if (!patient) return;
    setLoading(true);
    try {
      const response = await API.post('/prescriptions', { patientId: patient.id });
      navigate(`/prescriptions/${response.data.id}/workspace`);
    } catch (err) {
      setError('Failed to initiate prescription transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="glass-panel border border-slate-800 rounded-3xl p-8 relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>

        <div className="mb-8">
          <h2 className="text-2xl font-black text-white">Prescription: Patient Scan</h2>
          <p className="text-slate-400 text-sm mt-1">Scan the patient's unique QR code or enter their Patient ID manually to pull secure files.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex gap-2">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}

        {!patient ? (
          <div className="space-y-6">
            {/* Manual ID Input */}
            <div className="space-y-3 text-left">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Patient ID</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. PAT_9X4K21"
                  value={patientIdInput}
                  onChange={(e) => setPatientIdInput(e.target.value.toUpperCase())}
                  className="flex-1 bg-slate-900/60 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => handleFetchPatient(patientIdInput)}
                  className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all cursor-pointer shadow-lg shadow-indigo-600/25"
                >
                  Verify Patient
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <span className="relative bg-[#0b0f19] px-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Or Scan QR</span>
            </div>

            {/* QR Mock Scanner Box */}
            <div className="border border-dashed border-slate-850 hover:border-indigo-500/30 rounded-2xl p-6 bg-slate-900/20 transition-all flex flex-col items-center justify-center py-10 space-y-4">
              <QrCode className="h-12 w-12 text-indigo-400/80 animate-pulse" />
              <div className="text-center max-w-sm">
                <h4 className="font-bold text-white">Simulate Patient scan</h4>
                <p className="text-slate-400 text-xs mt-1">For web testing, select a quick test patient to mock the scan trigger.</p>
              </div>
              
              <div className="flex flex-wrap gap-2 justify-center pt-2">
                <button
                  onClick={() => handleScanMock('PAT_SAMPLE1')}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-750 transition-all cursor-pointer"
                >
                  Scan Patient 1 (PAT_SAMPLE1)
                </button>
                <button
                  onClick={() => handleScanMock('PAT_SAMPLE2')}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-750 transition-all cursor-pointer"
                >
                  Scan Patient 2 (PAT_SAMPLE2)
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 text-left">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <h3 className="font-bold text-lg text-white">Scan Verified</h3>
                <span className="px-2 py-0.5 text-[10px] font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                  Connected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm text-slate-400">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Patient Name</span>
                  <p className="text-white font-bold text-base mt-0.5">{patient.name}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Patient ID</span>
                  <p className="text-indigo-400 font-bold text-base mt-0.5">{patient.id}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Phone / SMS</span>
                  <p className="text-white font-bold mt-0.5">{patient.phone}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Age/Gender</span>
                  <p className="text-white font-bold mt-0.5">{patient.age} / {patient.gender || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setPatient(null)}
                className="flex-1 py-3.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-200 text-sm font-semibold transition-all cursor-pointer"
              >
                Scan Another
              </button>
              <button
                onClick={handleStartPrescription}
                disabled={loading}
                className="flex-1 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : 'Begin Dictation Workspace'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- DICTATION WORKSPACE (DOCTOR CAPTURES AUDIO) ---
function DictationWorkspace() {
  const { id } = useParams();
  const [prescription, setPrescription] = useState(null);
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRx = async () => {
      try {
        const res = await API.get(`/prescriptions/${id}`);
        setPrescription(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRx();
  }, [id]);

  const startRecording = async () => {
    setError('');
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(10);
      setRecording(true);
      setSeconds(0);
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error(err);
      setError('Microphone access denied or audio device not found.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const handleMockRecordSubmit = async (scriptText) => {
    setProcessing(true);
    setError('');
    try {
      // Mock submit using a default WAV file format or form-data mock
      const form = new FormData();
      const mockBlob = new Blob(["mock-wav-data"], { type: 'audio/wav' });
      form.append('audio', mockBlob, 'voice.wav');

      const res = await API.post(`/prescriptions/${id}/voice`, form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate(`/prescriptions/${id}/review`);
    } catch (err) {
      setError(err.response?.data?.error || 'Audio analysis failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmitAudio = async () => {
    if (!audioBlob) return;
    setProcessing(true);
    setError('');
    try {
      const form = new FormData();
      form.append('audio', audioBlob, 'voice-prescription.wav');

      await API.post(`/prescriptions/${id}/voice`, form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate(`/prescriptions/${id}/review`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to parse audio. Try again.');
    } finally {
      setProcessing(false);
    }
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="glass-panel border border-slate-800 rounded-3xl p-8 relative space-y-6">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>

        <div>
          <h2 className="text-2xl font-black text-white">Voice prescription Dictation</h2>
          <p className="text-slate-400 text-sm mt-1">Dictate naturally in English, Hindi, or Hinglish. AI will extract structured medicines automatically.</p>
        </div>

        {prescription && (
          <div className="p-4 bg-slate-900/50 border border-slate-850 rounded-xl flex justify-between items-center text-xs">
            <span className="text-slate-400">Patient: <strong className="text-white">{prescription.patient.name}</strong></span>
            <span className="text-indigo-400 font-bold uppercase tracking-wider">{prescription.patient.id}</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex gap-2 text-left">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}

        {/* Recorder Box Visual */}
        <div className="border border-slate-800 rounded-2xl bg-slate-900/40 p-8 flex flex-col items-center justify-center min-h-[220px] relative overflow-hidden">
          {recording && (
            <div className="absolute bottom-0 left-0 w-full h-1 bg-indigo-500/20">
              <div className="h-full bg-indigo-500 animate-pulse" style={{ width: '100%' }}></div>
            </div>
          )}

          {recording ? (
            <div className="space-y-6 text-center">
              {/* Animated audio wave bars */}
              <div className="flex items-center justify-center gap-1.5 h-12">
                {[...Array(9)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-1 bg-indigo-500 rounded-full voice-bar" 
                    style={{ animationDelay: `${i * 0.1}s`, height: `${30 + Math.random() * 70}%` }}
                  ></div>
                ))}
              </div>
              <p className="text-3xl font-black text-white">{formatTime(seconds)}</p>
              <button
                onClick={stopRecording}
                className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 flex items-center gap-2 cursor-pointer transition-all mx-auto"
              >
                <Square className="h-4 w-4" /> Stop Dictation
              </button>
            </div>
          ) : audioBlob ? (
            <div className="space-y-6 text-center">
              <div className="h-12 w-12 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-bold text-white">Audio Captured Successfully</h4>
                <p className="text-slate-400 text-xs mt-0.5">Ready for AI parsing and validation</p>
              </div>

              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => setAudioBlob(null)}
                  className="px-4 py-2.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Discard & Re-record
                </button>
                <button
                  onClick={handleSubmitAudio}
                  disabled={processing}
                  className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-850 text-white text-xs font-bold flex items-center gap-2 shadow shadow-indigo-600/35 cursor-pointer"
                >
                  {processing ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Transcribe & Generate'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6 text-center">
              <div 
                onClick={startRecording}
                className="h-20 w-20 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center mx-auto cursor-pointer shadow-lg shadow-indigo-600/30 transition-all transform hover:scale-105"
              >
                <Mic className="h-10 w-10" />
              </div>
              <p className="text-slate-400 text-sm font-semibold">Click to Start Recording</p>
            </div>
          )}
        </div>

        {/* Mock triggers for sandbox testing */}
        {!recording && !audioBlob && (
          <div className="pt-4 border-t border-slate-850 space-y-3">
            <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Sandbox Quick-Try</span>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleMockRecordSubmit('Paracetamol 650')}
                disabled={processing}
                className="w-full py-2.5 rounded-xl border border-slate-850 hover:border-indigo-500/30 bg-slate-950/40 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                {processing ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3 text-indigo-400" />}
                Submit Mock English Rx (Paracetamol 650)
              </button>
              <button
                onClick={() => handleMockRecordSubmit('Azithromycin 500')}
                disabled={processing}
                className="w-full py-2.5 rounded-xl border border-slate-850 hover:border-indigo-500/30 bg-slate-950/40 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                {processing ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3 text-indigo-400" />}
                Submit Mock Hinglish Rx (Azithromycin 500)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// --- REVIEW & EDIT SCREEN (HUMAN IN THE LOOP) ---
function ReviewPrescriptionPage() {
  const { id } = useParams();
  const [prescription, setPrescription] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [precautions, setPrecautions] = useState([]);
  const [newPrecaution, setNewPrecaution] = useState('');
  const [validation, setValidation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPrescriptionDetails = async () => {
      try {
        const res = await API.get(`/prescriptions/${id}`);
        setPrescription(res.data);
        setMedicines(res.data.medicines || []);
        setPrecautions(res.data.precautions || []);
        
        if (res.data.transcripts && res.data.transcripts.length > 0) {
          const lastTranscript = res.data.transcripts[res.data.transcripts.length - 1];
          setTranscript(lastTranscript.transcriptText);
          if (lastTranscript.metadata) {
            // Re-run mock validate to render stats warnings on frontend
            const validationResults = {
              confidencePercentage: parseInt(lastTranscript.confidenceText) || 90,
              warnings: []
            };
            if (res.data.medicines.length === 0) {
              validationResults.warnings.push('No medicines could be identified in the prescription.');
            }
            res.data.medicines.forEach((m, i) => {
              if (!m.name) validationResults.warnings.push(`Medicine #${i+1} is missing name.`);
              if (!m.duration) validationResults.warnings.push(`Medicine "${m.name}" is missing duration.`);
              if (!m.dosage) validationResults.warnings.push(`Medicine "${m.name}" is missing dosage.`);
            });
            setValidation(validationResults);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptionDetails();
  }, [id]);

  const handleMedChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleTimingToggle = (medIndex, time) => {
    const updated = [...medicines];
    const timings = updated[medIndex].timing || [];
    if (timings.includes(time)) {
      updated[medIndex].timing = timings.filter(t => t !== time);
    } else {
      updated[medIndex].timing = [...timings, time];
    }
    setMedicines(updated);
  };

  const removeMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const addMedicine = () => {
    setMedicines([
      ...medicines,
      {
        name: '',
        strength: '',
        dosage: '1 tablet',
        timing: ['morning'],
        frequency: 'once daily',
        duration: '5 days',
        foodRelation: 'after food'
      }
    ]);
  };

  const addPrecaution = () => {
    if (newPrecaution.trim()) {
      setPrecautions([...precautions, newPrecaution.trim()]);
      setNewPrecaution('');
    }
  };

  const removePrecaution = (index) => {
    setPrecautions(precautions.filter((_, i) => i !== index));
  };

  const handleSaveDraft = async () => {
    setError('');
    try {
      await API.put(`/prescriptions/${id}`, { medicines, precautions });
      alert('Prescription draft saved successfully.');
    } catch (err) {
      setError('Failed to save prescription draft.');
    }
  };

  const handleApproveAndSend = async () => {
    setError('');
    setSubmitting(true);
    try {
      // 1. Save any pending edits
      await API.put(`/prescriptions/${id}`, { medicines, precautions });
      
      // 2. Approve and send
      await API.post(`/prescriptions/${id}/approve`);
      
      navigate(`/prescriptions/${id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to approve and send prescription.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-8 text-left">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Review Prescription</h2>
          <p className="text-slate-400 mt-1">Review, edit, and validate details before providing human approval to dispatch.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSaveDraft}
            className="px-5 py-3 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 text-sm font-semibold transition-all hover:bg-slate-850 cursor-pointer"
          >
            Save Draft
          </button>
          <button
            onClick={handleApproveAndSend}
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-850 text-white text-sm font-bold shadow-lg shadow-indigo-600/35 transition-all flex items-center gap-2 cursor-pointer"
          >
            {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Approve & Send Prescription
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex gap-2">
          <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Transcript and warnings */}
        <div className="lg:col-span-1 space-y-6">
          {/* Transcript box */}
          <div className="glass-panel border border-slate-800/80 rounded-3xl p-6">
            <h3 className="text-sm uppercase font-bold text-slate-400 tracking-wider mb-3">Raw Transcript</h3>
            <div className="bg-slate-950/60 border border-slate-900 rounded-2xl p-4 min-h-[120px] text-slate-300 text-sm italic leading-relaxed">
              "{transcript || 'No voice transcript text extracted yet'}"
            </div>
            {prescription && (
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-slate-500">AI Confidence:</span>
                <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                  (prescription.confidenceScore >= 0.9) ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {Math.round(prescription.confidenceScore * 100)}%
                </span>
              </div>
            )}
          </div>

          {/* Validation warnings box */}
          {validation && (
            <div className={`glass-panel border rounded-3xl p-6 ${
              validation.warnings.length > 0 ? 'border-amber-500/25 bg-amber-500/5' : 'border-emerald-500/25 bg-emerald-500/5'
            }`}>
              <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                {validation.warnings.length > 0 ? (
                  <>
                    <AlertTriangle className="h-5 w-5 text-amber-400" /> AI Validation Warnings
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-5 w-5 text-emerald-400" /> Logic Check Passed
                  </>
                )}
              </h3>
              
              {validation.warnings.length > 0 ? (
                <ul className="text-xs text-amber-300 space-y-2 list-disc pl-4">
                  {validation.warnings.map((w, idx) => <li key={idx}>{w}</li>)}
                </ul>
              ) : (
                <p className="text-xs text-emerald-400">All required prescription parameters (medications name, dosage, and duration) have been identified successfully.</p>
              )}
            </div>
          )}
        </div>

        {/* Right column: Editable Medicines List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel border border-slate-800/80 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sliders className="h-5 w-5 text-indigo-400" /> Medicines List
              </h3>
              <button
                onClick={addMedicine}
                className="px-3.5 py-1.5 text-xs font-bold bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 hover:border-transparent rounded-lg transition-all flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Medicine
              </button>
            </div>

            {medicines.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">No medicines added yet.</p>
            ) : (
              <div className="space-y-6 divide-y divide-slate-800/60">
                {medicines.map((med, idx) => (
                  <div key={idx} className={`pt-6 first:pt-0 space-y-4`}>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Medicine #{idx + 1}</span>
                      <button
                        onClick={() => removeMedicine(idx)}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Name</label>
                        <input
                          type="text"
                          value={med.name}
                          onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Strength</label>
                        <input
                          type="text"
                          value={med.strength}
                          placeholder="e.g. 650 mg"
                          onChange={(e) => handleMedChange(idx, 'strength', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Dosage</label>
                        <input
                          type="text"
                          value={med.dosage}
                          placeholder="e.g. 1 tablet"
                          onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Schedule (Timings)</label>
                        <div className="flex gap-2">
                          {['morning', 'afternoon', 'night'].map(time => {
                            const active = med.timing?.includes(time);
                            return (
                              <button
                                key={time}
                                type="button"
                                onClick={() => handleTimingToggle(idx, time)}
                                className={`flex-1 py-1.5 text-xs font-semibold border rounded-lg capitalize transition-all cursor-pointer ${
                                  active 
                                    ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' 
                                    : 'border-slate-800 text-slate-400 hover:border-slate-700'
                                }`}
                              >
                                {time}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Food Relation</label>
                          <input
                            type="text"
                            value={med.foodRelation}
                            placeholder="e.g. after food"
                            onChange={(e) => handleMedChange(idx, 'foodRelation', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Duration</label>
                          <input
                            type="text"
                            value={med.duration}
                            placeholder="e.g. 5 days"
                            onChange={(e) => handleMedChange(idx, 'duration', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-sm text-white outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Precautions Block */}
          <div className="glass-panel border border-slate-800/80 rounded-3xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white border-b border-slate-850 pb-3">Precautions & Special Instructions</h3>
            
            {precautions.length > 0 && (
              <ul className="space-y-2">
                {precautions.map((p, index) => (
                  <li key={index} className="flex justify-between items-center bg-slate-900/60 px-4 py-2 rounded-xl border border-slate-800 text-sm text-slate-300">
                    <span>{p}</span>
                    <button
                      onClick={() => removePrecaution(index)}
                      className="text-slate-500 hover:text-red-400 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Drink plenty of water"
                value={newPrecaution}
                onChange={(e) => setNewPrecaution(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
              />
              <button
                onClick={addPrecaution}
                className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-200 text-sm font-semibold rounded-xl border border-slate-800 cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- FINAL PRESCRIPTION DETAILS / SENT VIEW ---
function PrescriptionSummaryPage() {
  const { id } = useParams();
  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await API.get(`/prescriptions/${id}`);
        setPrescription(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!prescription) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <p className="text-slate-400">Prescription not found.</p>
        <button onClick={() => navigate('/doctor')} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded">Back</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 space-y-8">
      {/* Dispatch confirmation banner */}
      <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-center gap-4 text-left">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">Prescription Sent Successfully</h3>
            <p className="text-slate-450 text-xs mt-0.5">Approved by Dr. {prescription.doctor.name} & dispatched to available channels.</p>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="px-5 py-3 rounded-xl border border-slate-800 bg-slate-900 text-slate-350 text-xs font-semibold hover:bg-slate-850 cursor-pointer flex items-center gap-1.5"
        >
          <FileDown className="h-4 w-4" /> Print PDF Summary
        </button>
      </div>

      {/* Message logs dispatch list */}
      {prescription.messageLogs && prescription.messageLogs.length > 0 && (
        <div className="glass-panel border border-slate-800/80 rounded-3xl p-6 text-left space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Channel Delivery Status Logs</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {prescription.messageLogs.map((log, idx) => (
              <div key={idx} className="p-4 bg-slate-950/40 border border-slate-900 rounded-2xl flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500">{log.channel}</span>
                  <p className="text-xs text-slate-300 truncate max-w-[150px]">{log.recipient}</p>
                </div>
                {log.status === 'SENT' ? (
                  <span className="text-[10px] font-bold text-emerald-400 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded">
                    Sent
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-red-400 px-2 py-0.5 bg-red-500/10 border border-red-500/20 rounded" title={log.errorText}>
                    Failed
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Structured patient schedule visualization */}
      {prescription.schedule && (
        <div className="glass-panel border border-slate-800/80 rounded-3xl p-6 text-left space-y-6">
          <h3 className="text-lg font-bold text-white border-b border-slate-850 pb-3 flex items-center gap-2">
            <Clock className="h-5 w-5 text-indigo-400" /> Patient-Friendly Medication Schedule
          </h3>

          <div className="space-y-6">
            {['morning', 'afternoon', 'night'].map((time) => {
              const list = prescription.schedule[time] || [];
              if (list.length === 0) return null;
              const icon = time === 'morning' ? '☀️' : time === 'afternoon' ? '🌤️' : '🌙';
              return (
                <div key={time} className="p-5 rounded-2xl bg-slate-950/30 border border-slate-900/60 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-2xl">{icon}</span>
                    <strong className="text-base text-white capitalize">{time}</strong>
                  </div>
                  <div className="flex-1 w-full md:pl-6 space-y-2">
                    {list.map((med, idx) => (
                      <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-900 last:border-0">
                        <div>
                          <p className="text-sm font-bold text-white">{med.name} {med.strength}</p>
                          <span className="text-xs text-slate-500">{med.foodRelation} | {med.duration}</span>
                        </div>
                        <span className="text-xs font-semibold text-indigo-400 px-2.5 py-1 rounded bg-indigo-500/5 border border-indigo-500/10">
                          {med.dosage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main prescription slip */}
      <div className="glass-panel border border-slate-800/80 rounded-3xl p-8 text-left space-y-6 bg-slate-900/10 printable-slip">
        {/* Doctor letterhead */}
        <div className="border-b-2 border-indigo-500 pb-5 flex justify-between items-start">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-white">Dr. {prescription.doctor.name}</h2>
            <p className="text-slate-400 text-xs">{prescription.doctor.specialization || 'General Physician'}</p>
            <p className="text-slate-500 text-[10px]">Email: {prescription.doctor.email} | Phone: {prescription.doctor.phone || 'N/A'}</p>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p>Prescription: <strong className="text-white text-sm">{prescription.id.slice(0, 8)}...</strong></p>
            <p>Date: {new Date(prescription.approvedAt || prescription.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        {/* Patient header */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-400 pb-5 border-b border-slate-800/60">
          <div>
            <span>Patient Name:</span>
            <p className="font-bold text-white text-sm mt-0.5">{prescription.patient.name}</p>
          </div>
          <div>
            <span>Patient ID:</span>
            <p className="font-bold text-indigo-400 text-sm mt-0.5">{prescription.patient.id}</p>
          </div>
          <div>
            <span>SMS Phone:</span>
            <p className="font-bold text-white mt-0.5">{prescription.patient.phone}</p>
          </div>
          <div>
            <span>Age / Gender:</span>
            <p className="font-bold text-white mt-0.5">{prescription.patient.age || 'N/A'} / {prescription.patient.gender || 'N/A'}</p>
          </div>
        </div>

        {/* Medicines list */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Prescribed Medicines</h3>
          <div className="overflow-hidden border border-slate-850 rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-semibold">
                  <th className="px-4 py-3">Medicine</th>
                  <th className="px-4 py-3">Dosage</th>
                  <th className="px-4 py-3">Schedule</th>
                  <th className="px-4 py-3">Relation</th>
                  <th className="px-4 py-3">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {prescription.medicines.map((m, idx) => (
                  <tr key={idx} className="text-slate-300">
                    <td className="px-4 py-3.5 font-bold text-white">{m.name} {m.strength}</td>
                    <td className="px-4 py-3.5">{m.dosage}</td>
                    <td className="px-4 py-3.5 capitalize">{m.timing?.join(', ')} ({m.frequency})</td>
                    <td className="px-4 py-3.5">{m.foodRelation}</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-200">{m.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Precautions list */}
        {prescription.precautions && prescription.precautions.length > 0 && (
          <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-xs space-y-1.5">
            <strong className="text-amber-400 block font-bold">Precautions / Instructions:</strong>
            <ul className="text-slate-350 list-disc pl-4 space-y-1">
              {prescription.precautions.map((p, idx) => <li key={idx}>{p}</li>)}
            </ul>
          </div>
        )}
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => navigate('/doctor')}
          className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-sm font-semibold transition-all cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}

// --- MAIN FRONTEND ROUTER ---
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      setUser(JSON.parse(saved));
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0b0f19] flex flex-col font-sans text-slate-300">
        <Header user={user} onLogout={handleLogout} />
        
        <main className="flex-1">
          <Routes>
            <Route 
              path="/login" 
              element={user ? <Navigate to={user.role === 'DOCTOR' ? '/doctor' : `/patient/${user.id}`} /> : <AuthPage onLoginSuccess={setUser} />} 
            />
            
            {/* Doctor Protected Routes */}
            <Route 
              path="/doctor" 
              element={user && user.role === 'DOCTOR' ? <DoctorDashboard /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/patient/new" 
              element={user && user.role === 'DOCTOR' ? <NewPatientPage /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/prescriptions/new" 
              element={user && user.role === 'DOCTOR' ? <CreatePrescriptionPage /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/prescriptions/:id/workspace" 
              element={user && user.role === 'DOCTOR' ? <DictationWorkspace /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/prescriptions/:id/review" 
              element={user && user.role === 'DOCTOR' ? <ReviewPrescriptionPage /> : <Navigate to="/login" />} 
            />

            {/* General Protected Routes (Patient or Doctor can access) */}
            <Route 
              path="/patient/:id" 
              element={user ? <PatientProfilePage /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/prescriptions/:id" 
              element={user ? <PrescriptionSummaryPage /> : <Navigate to="/login" />} 
            />

            {/* Root Route Redirect */}
            <Route 
              path="/" 
              element={<Navigate to={user ? (user.role === 'DOCTOR' ? '/doctor' : `/patient/${user.id}`) : '/login'} />} 
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
