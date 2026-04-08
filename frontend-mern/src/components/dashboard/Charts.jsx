import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { metricsApi } from "../../services/api";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const defaultAreaData = [
  { time: "18:00", auth: 400, network: 240, endpoint: 240, malware: 120, intrusion: 100 },
  { time: "18:10", auth: 300, network: 139, endpoint: 221, malware: 150, intrusion: 120 },
  { time: "18:20", auth: 200, network: 980, endpoint: 229, malware: 200, intrusion: 150 },
  { time: "18:30", auth: 278, network: 390, endpoint: 200, malware: 180, intrusion: 130 },
  { time: "18:40", auth: 189, network: 480, endpoint: 218, malware: 250, intrusion: 160 },
  { time: "18:50", auth: 239, network: 380, endpoint: 250, malware: 220, intrusion: 140 },
  { time: "19:00", auth: 349, network: 430, endpoint: 210, malware: 200, intrusion: 120 },
];

const defaultSeverityData = [
  { name: "Critical", value: 400, color: "#FF3B30" },
  { name: "High", value: 300, color: "#FF9500" },
  { name: "Medium", value: 300, color: "#FFCC00" },
  { name: "Low", value: 200, color: "#00D4FF" },
  { name: "Info", value: 100, color: "#00FF41" },
];

const defaultCategoryData = [
  { name: "Phishing", count: 45 },
  { name: "Ransomware", count: 12 },
  { name: "DDoS", count: 28 },
  { name: "SQL Injection", count: 15 },
  { name: "XSS", count: 22 },
  { name: "Privilege Escalation", count: 8 },
  { name: "Lateral Movement", count: 18 },
  { name: "Zero-Day Exploits", count: 5 },
];

export function Charts({ metrics }) {
  const [chartData, setChartData] = useState({
    areaData: defaultAreaData,
    severityData: defaultSeverityData,
    categoryData: defaultCategoryData
  });

  useEffect(() => {
    if (metrics) {
      const severityData = metrics.severityCounts?.map(item => ({
        name: item._id || 'Unknown',
        value: item.count || 0,
        color: item._id === 'CRITICAL' ? '#FF3B30' : 
               item._id === 'HIGH' ? '#FF9500' : 
               item._id === 'MEDIUM' ? '#FFCC00' : 
               item._id === 'LOW' ? '#00D4FF' : '#00FF41'
      })) || defaultSeverityData;

      const categoryData = metrics.topAttackTypes?.map(item => ({
        name: item._id || 'Unknown',
        count: item.count || 0
      })) || defaultCategoryData;

      // Use real velocity data from metrics if available
      const areaData = metrics.velocity && metrics.velocity.length > 0 
        ? metrics.velocity 
        : defaultAreaData;

      setChartData({
        areaData,
        severityData,
        categoryData
      });
    }
  }, [metrics]);

  const { areaData, severityData, categoryData } = chartData;

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="bg-card/30 backdrop-blur-sm border-none shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70">
              Security Event Velocity (Last 60m)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px] min-h-[300px] px-2 pb-6">

            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAuth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#00D4FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "rgba(10, 15, 30, 0.9)", border: "none", borderRadius: "8px", boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.5)" }}
                  itemStyle={{ fontSize: "11px" }}
                />
                <Area type="monotone" dataKey="auth" stroke="#00D4FF" fillOpacity={1} fill="url(#colorAuth)" strokeWidth={2} />
                <Area type="monotone" dataKey="network" stroke="#FF3B30" fillOpacity={0} strokeWidth={2} />
                <Area type="monotone" dataKey="endpoint" stroke="#FFB800" fillOpacity={0} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/30 backdrop-blur-sm border-none shadow-sm h-[320px]">
          <CardHeader>
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70">
              Threat Severity Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[240px] min-h-[240px] p-0 flex flex-col items-center justify-center">

            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "rgba(10, 15, 30, 0.9)", border: "none", borderRadius: "8px" }}
                />
                <Legend iconType="circle" verticalAlign="bottom" align="center" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card/30 backdrop-blur-sm border-none shadow-sm h-[320px]">
          <CardHeader>
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70">
              Critical Attack Vectors
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[240px] min-h-[240px] pb-4">

            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={categoryData} margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.4)" fontSize={10} width={80} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "rgba(10, 15, 30, 0.9)", border: "none", borderRadius: "8px" }}
                />
                <Bar dataKey="count" fill="#00D4FF" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
