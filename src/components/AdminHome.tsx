import React, { useEffect, useMemo, useState } from 'react';
import { TrendingUp, Users as UsersIcon, DollarSign, PieChart, Bell, Key, Award, ArrowUpRight } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { toast } from 'sonner';

// --- demo data ---
const demoGroupSavingsHistory = [
  { month: 'Jan', amount: 8000 },
  { month: 'Feb', amount: 12000 },
  { month: 'Mar', amount: 16500 },
  { month: 'Apr', amount: 21000 },
  { month: 'May', amount: 26500 },
  { month: 'Jun', amount: 32000 },
  { month: 'Jul', amount: 37000 },
  { month: 'Aug', amount: 41000 },
  { month: 'Sep', amount: 38500 },
  { month: 'Oct', amount: 43000 },
  { month: 'Nov', amount: 47000 },
  { month: 'Dec', amount: 51500 },
];

type AdminScreen = 'home' | 'savings' | 'loans' | 'investments' | 'members' | 'alerts';

interface AdminHomeProps {
  onNavigate?: (screen: AdminScreen) => void;
}

export function AdminHome({ onNavigate }: AdminHomeProps) {
  const [totalSavings, setTotalSavings] = useState(0);
  const [totalMembers, setTotalMembers] = useState(0);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [loanRequests, setLoanRequests] = useState(0);
  const [groupCode, setGroupCode] = useState('IKIMINA-2025-A7B3');
  const [adminName, setAdminName] = useState('Admin');
  const [savingsHistory, setSavingsHistory] = useState<any[]>(demoGroupSavingsHistory);

  // compute simple trend metrics
  const { growthPercent, lastMonthAmount, peakMonth, dipMonth } = useMemo(() => {
    if (!savingsHistory?.length) return { growthPercent: 0, lastMonthAmount: 0, peakMonth: null, dipMonth: null };
    const first = savingsHistory[0].amount;
    const last = savingsHistory[savingsHistory.length - 1].amount;
    const growth = ((last - first) / Math.max(1, first)) * 100;
    let peak = savingsHistory[0];
    let dip = savingsHistory[0];
    savingsHistory.forEach((m: any) => {
      if (m.amount > peak.amount) peak = m;
      if (m.amount < dip.amount) dip = m;
    });
    return { growthPercent: Math.round(growth), lastMonthAmount: last, peakMonth: peak, dipMonth: dip };
  }, [savingsHistory]);

  useEffect(() => {
    try {
      const members = JSON.parse(localStorage.getItem('safe_save_approved_members') || '[]');
      if (Array.isArray(members) && members.length > 0) {
        setTotalMembers(members.length);
        const sum = members.reduce((acc: number, m: any) => acc + (m.totalSavings || 0), 0);
        setTotalSavings(sum);
      }

      const pending = JSON.parse(localStorage.getItem('safe_save_pending_requests') || '[]');
      if (Array.isArray(pending)) setPendingApprovals(pending.length);

      const loans = JSON.parse(localStorage.getItem('safe_save_loan_requests') || '[]');
      if (Array.isArray(loans)) {
        const pendingLoans = loans.filter((r: any) => r.status === 'pending');
        setLoanRequests(pendingLoans.length);
      }

      const storedCode = localStorage.getItem('safe_save_group_code');
      if (storedCode) setGroupCode(storedCode);

      const storedUser = JSON.parse(localStorage.getItem('safe_save_current_user') || 'null');
      if (storedUser && storedUser.accountType === 'admin' && storedUser.fullName) setAdminName(storedUser.fullName);

      // (Optional) seed a more detailed savings history from members if available
      const members = JSON.parse(localStorage.getItem('safe_save_approved_members') || '[]');
      if (Array.isArray(members) && members.length) {
        // create a synthetic monthly trend based on totalSavings distribution
        const months = demoGroupSavingsHistory.map((m) => ({ ...m }));
        const groupTotal = members.reduce((acc: number, m: any) => acc + (m.totalSavings || 0), 0);
        // scale demo months to approximate current total
        const scale = groupTotal / months.reduce((s, m) => s + m.amount, 0) || 1;
        setSavingsHistory(months.map(m => ({ month: m.month, amount: Math.round(m.amount * scale) })));
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const firstName = adminName.split(' ')[0];
  const totalNotifications = pendingApprovals + loanRequests;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(groupCode);
      toast.success('Group code copied');
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="px-6 pb-8">
      {/* GREETING + HERO */}
      <div className="-mt-4 mb-6">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl shadow-lg p-5 flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90">Welcome back, {firstName} 👋</p>
            <h2 className="text-2xl font-semibold">Group performance</h2>
            <p className="text-sm opacity-80 mt-1">Overview of members, savings and recent activity.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs opacity-90">Total Savings</p>
              <p className="text-lg font-semibold">₳{(totalSavings || lastMonthAmount).toLocaleString()}</p>
              <div className={`inline-flex items-center gap-2 text-sm mt-1 ${growthPercent >= 0 ? 'text-emerald-100' : 'text-rose-100'}`}>
                <ArrowUpRight className="w-4 h-4" />
                <span>{growthPercent}% this period</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Award className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs text-slate-500">Members</div>
            <div className="text-xs text-slate-400">Active</div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">{totalMembers}</h3>
              <p className="text-xs text-slate-500">All approved</p>
            </div>
            <div className="bg-slate-50 p-2 rounded-lg">
              <UsersIcon className="w-5 h-5 text-slate-700" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs text-slate-500">Pending</div>
            <div className="text-xs text-slate-400">Approvals</div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">{pendingApprovals}</h3>
              <p className="text-xs text-slate-500">New members</p>
            </div>
            <div className="bg-amber-50 p-2 rounded-lg">
              <Bell className="w-5 h-5 text-amber-700" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs text-slate-500">Loans</div>
            <div className="text-xs text-slate-400">Requests</div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">{loanRequests}</h3>
              <p className="text-xs text-slate-500">Awaiting action</p>
            </div>
            <div className="bg-indigo-50 p-2 rounded-lg">
              <DollarSign className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs text-slate-500">Group Code</div>
            <div className="text-xs text-slate-400">Share</div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-mono font-semibold break-all">{groupCode}</h3>
              <p className="text-xs text-slate-500">Invite members</p>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={handleCopyCode} className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs">Copy</button>
              <button onClick={() => { navigator.clipboard.writeText(groupCode); toast.success('Copied'); }} className="px-3 py-1 rounded-lg bg-slate-50 text-slate-700 text-xs">New</button>
            </div>
          </div>
        </div>
      </div>

      {/* Trends & chart */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="col-span-2 bg-white rounded-2xl shadow p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-lg font-semibold">Group savings trend</h4>
            <div className="text-sm text-slate-500">Monthly</div>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={savingsHistory} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.06} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={(v) => `₳${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(value:any) => `₳${Number(value).toLocaleString()}`} />
                <Area type="monotone" dataKey="amount" stroke="#6366f1" fillOpacity={1} fill="url(#colorAmt)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <div>
                <div className="text-xs">Growth</div>
                <div className="font-semibold">{growthPercent}%</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500" />
              <div>
                <div className="text-xs">Peak month</div>
                <div className="font-semibold">{peakMonth?.month} — ₳{peakMonth?.amount?.toLocaleString()}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-400" />
              <div>
                <div className="text-xs">Lowest</div>
                <div className="font-semibold">{dipMonth?.month} — ₳{dipMonth?.amount?.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Small trends and sparklines */}
        <div className="bg-white rounded-2xl shadow p-4 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-slate-500">This month</p>
                <h4 className="text-lg font-semibold">₳{lastMonthAmount.toLocaleString()}</h4>
              </div>
              <div className="text-xs text-emerald-600">{growthPercent}%</div>
            </div>
            <div className="h-12">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={savingsHistory.slice(-6)}>
                  <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-slate-500">Loans this period</p>
                <h4 className="text-lg font-semibold">{loanRequests}</h4>
              </div>
              <div className="text-xs text-indigo-600">Review</div>
            </div>
            <div className="h-12">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={savingsHistory.slice(-6).map((d,i)=>({ month: d.month, amount: Math.max(0, Math.round(Math.sin(i+1)*1000 + 2000))}))}>
                  <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-slate-500">Pending approvals</p>
                <h4 className="text-lg font-semibold">{pendingApprovals}</h4>
              </div>
              <div className="text-xs text-amber-600">Action</div>
            </div>
            <div className="h-12">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={savingsHistory.slice(-6).map((d,i)=>({ month: d.month, amount: Math.max(0, Math.round(Math.cos(i+1)*100 + 30))}))}>
                  <Line type="monotone" dataKey="amount" stroke="#f59e0b" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="bg-white rounded-2xl shadow p-4 mb-6">
        <h4 className="text-lg font-semibold mb-3">Quick actions</h4>
        <div className="grid grid-cols-4 gap-3">
          <button onClick={() => onNavigate && onNavigate('members')} className="rounded-xl p-3 bg-emerald-50 hover:bg-emerald-100 transition"> 
            <div className="flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-emerald-600" />
              <div className="text-sm text-slate-700">Members</div>
            </div>
          </button>

          <button onClick={() => onNavigate && onNavigate('loans')} className="rounded-xl p-3 bg-indigo-50 hover:bg-indigo-100 transition"> 
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-indigo-600" />
              <div className="text-sm text-slate-700">Loans</div>
            </div>
          </button>

          <button onClick={() => onNavigate && onNavigate('investments')} className="rounded-xl p-3 bg-amber-50 hover:bg-amber-100 transition"> 
            <div className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-amber-600" />
              <div className="text-sm text-slate-700">Invest</div>
            </div>
          </button>

          <button onClick={() => onNavigate && onNavigate('alerts')} className="rounded-xl p-3 bg-slate-50 hover:bg-slate-100 transition"> 
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-slate-700" />
              <div className="text-sm text-slate-700">Alerts <span className="ml-2 text-xs text-slate-500">{totalNotifications}</span></div>
            </div>
          </button>
        </div>
      </div>

      {/* FOOTER NOTE */}
      <div className="text-xs text-slate-500">Tip: Use the members screen to review join requests and clear pending approvals quickly.</div>
    </div>
  );
}
