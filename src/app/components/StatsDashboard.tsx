import { motion } from "motion/react";
import { 
  Users, 
  Car, 
  Clock, 
  TrendingUp, 
  ShieldCheck, 
  Activity,
  ArrowUpRight
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from "recharts";

const MOCK_CHART_DATA = [
  { time: "08:00", usage: 30 },
  { time: "10:00", usage: 65 },
  { time: "12:00", usage: 85 },
  { time: "14:00", usage: 70 },
  { time: "16:00", usage: 92 },
  { time: "18:00", usage: 45 },
  { time: "20:00", usage: 20 },
];

const MOCK_ACTIVITY = [
  { id: 1, type: "entry", plate: "NYC-7842", time: "2 mins ago", area: "Sector 7G" },
  { id: 2, type: "exit", plate: "CA-9921", time: "5 mins ago", area: "Sector 2B" },
  { id: 3, type: "booking", plate: "TX-4401", time: "12 mins ago", area: "VIP Zone" },
  { id: 4, type: "alert", plate: "NJ-1102", time: "15 mins ago", area: "Sector 4A" },
];

export function StatsDashboard() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Key Metrics */}
      <div className="lg:col-span-2 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard 
            title="Spots Occupied" 
            value="84%" 
            trend="+12%" 
            icon={<Activity className="text-cyan-400" />} 
          />
          <StatCard 
            title="Total Earnings" 
            value="$4,280" 
            trend="+5.4%" 
            icon={<TrendingUp className="text-emerald-400" />} 
          />
          <StatCard 
            title="System Health" 
            value="Healthy" 
            sub="Running smoothly"
            icon={<ShieldCheck className="text-blue-400" />} 
          />
        </div>

        {/* Usage Analytics Chart */}
        <div className="glass rounded-2xl p-6 border-white/5">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-orbitron font-bold text-sm tracking-wider">PARKING ACTIVITY</h3>
              <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Tracking cars entering and exiting</p>
            </div>
            <div className="flex gap-2">
              <div className="px-3 py-1 rounded bg-white/5 text-[10px] font-bold">24H</div>
              <div className="px-3 py-1 rounded bg-cyan-500/10 text-cyan-400 text-[10px] font-bold">LIVE</div>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_CHART_DATA}>
                <defs>
                  <linearGradient id="usageGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--neon-cyan)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--neon-cyan)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#4b5563', fontSize: 10 }}
                />
                <YAxis 
                  hide 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0d1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#00f2ff' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="usage" 
                  stroke="var(--neon-cyan)" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#usageGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Right Column: Activity Feed & Summary */}
      <div className="space-y-6">
        <div className="glass rounded-2xl p-6 border-white/5 h-full flex flex-col">
          <h3 className="font-orbitron font-bold text-sm tracking-wider mb-6 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            RECENT ACTIVITY
          </h3>
          
          <div className="space-y-6 flex-1 overflow-auto pr-2">
            {MOCK_ACTIVITY.map((item) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-4"
              >
                <div className={`
                  w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                  ${item.type === 'entry' ? 'bg-emerald-500/10 text-emerald-400' : 
                    item.type === 'exit' ? 'bg-red-500/10 text-red-400' : 
                    item.type === 'booking' ? 'bg-cyan-500/10 text-cyan-400' : 
                    'bg-yellow-500/10 text-yellow-400'}
                `}>
                  <Car className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold font-mono tracking-wider">{item.plate}</span>
                    <span className="text-[10px] text-gray-600 font-mono">{item.time}</span>
                  </div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                    {item.type === 'entry' ? 'ENTERED' : item.type === 'exit' ? 'EXITED' : item.type.toUpperCase()} · {item.area}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/5">
             <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold">Space Usage</span>
                <span className="text-[10px] text-cyan-400 font-mono">59 Total</span>
             </div>
             <div className="h-1.5 w-full bg-white/5 rounded-full flex overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: '60%' }} />
                <div className="h-full bg-red-500" style={{ width: '25%' }} />
                <div className="h-full bg-yellow-500" style={{ width: '15%' }} />
             </div>
             <div className="flex justify-between mt-2 text-[8px] font-bold text-gray-600 uppercase tracking-widest">
                <span>Available</span>
                <span>Used</span>
                <span>Booked</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, trend, sub, icon }: { title: string, value: string, trend?: string, sub?: string, icon: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-6 border-white/5 group hover:border-cyan-500/30 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
          {icon}
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
            <ArrowUpRight className="w-3 h-3" />
            {trend}
          </div>
        )}
      </div>
      <div className="text-[10px] text-gray-500 uppercase tracking-[0.2em] font-bold mb-1">{title}</div>
      <div className="text-3xl font-black font-orbitron">{value}</div>
      {sub && <div className="text-[10px] text-gray-600 font-mono mt-1">{sub}</div>}
    </div>
  );
}
