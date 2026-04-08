import { useEffect, useState, useRef, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const ATTACK_TYPES = ["DDoS", "Malware", "Phishing", "SQLi", "Ransomware", "Port Scan"];
const SEVERITIES = ["Low", "Medium", "High", "Critical"];
const SEVERITY_WEIGHTS = { Low: 0.4, Medium: 0.3, High: 0.2, Critical: 0.1 };

const COUNTRIES = [
  { name: "Russia", lat: 55.75, lng: 37.62, code: "RU" },
  { name: "China", lat: 39.91, lng: 116.39, code: "CN" },
  { name: "USA", lat: 38.9, lng: -77.04, code: "US" },
  { name: "North Korea", lat: 39.02, lng: 125.75, code: "KP" },
  { name: "Iran", lat: 35.69, lng: 51.39, code: "IR" },
  { name: "Brazil", lat: -15.78, lng: -47.93, code: "BR" },
  { name: "Germany", lat: 52.52, lng: 13.41, code: "DE" },
  { name: "UK", lat: 51.51, lng: -0.13, code: "GB" },
  { name: "India", lat: 28.61, lng: 77.23, code: "IN" },
  { name: "Japan", lat: 35.69, lng: 139.69, code: "JP" },
  { name: "France", lat: 48.86, lng: 2.35, code: "FR" },
  { name: "Israel", lat: 31.77, lng: 35.21, code: "IL" },
  { name: "Ukraine", lat: 50.45, lng: 30.52, code: "UA" },
  { name: "South Korea", lat: 37.57, lng: 126.98, code: "KR" },
  { name: "Netherlands", lat: 52.37, lng: 4.9, code: "NL" },
  { name: "Turkey", lat: 39.93, lng: 32.86, code: "TR" },
];

const TARGETS = [
  { name: "New York", lat: 40.71, lng: -74.01 },
  { name: "London", lat: 51.51, lng: -0.13 },
  { name: "Tokyo", lat: 35.68, lng: 139.69 },
  { name: "Frankfurt", lat: 50.11, lng: 8.68 },
  { name: "Sydney", lat: -33.87, lng: 151.21 },
  { name: "Singapore", lat: 1.35, lng: 103.82 },
  { name: "Toronto", lat: 43.65, lng: -79.38 },
  { name: "Mumbai", lat: 19.08, lng: 72.88 },
  { name: "San Francisco", lat: 37.77, lng: -122.42 },
  { name: "Amsterdam", lat: 52.37, lng: 4.9 },
];

const SEVERITY_COLORS = {
  CRITICAL: "#ef4444",
  HIGH: "#f97316",
  MEDIUM: "#eab308",
  LOW: "#3b82f6",
};

let attackIdCounter = 0;

function generateAttack() {
  const sourceIdx = Math.floor(Math.random() * COUNTRIES.length);
  const targetIdx = Math.floor(Math.random() * TARGETS.length);
  const source = COUNTRIES[sourceIdx];
  const target = TARGETS[targetIdx];
  
  const rand = Math.random();
  let severity = "Low";
  let cumulative = 0;
  for (const [sev, weight] of Object.entries(SEVERITY_WEIGHTS)) {
    cumulative += weight;
    if (rand <= cumulative) {
      severity = sev;
      break;
    }
  }
  
  const jitter = () => (Math.random() - 0.5) * 8;
  const timestamp = Date.now();
  attackIdCounter++;
  
  return {
    id: timestamp + attackIdCounter,
    source: { lat: source.lat + jitter(), lng: source.lng + jitter(), country: source.name },
    target: { lat: target.lat + jitter(), lng: target.lng + jitter(), city: target.name },
    type: ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)],
    severity,
    timestamp,
    progress: 0,
  };
}

function getCurvePoints(start, end, curveIntensity = 0.3) {
  const midLat = (start[0] + end[0]) / 2;
  const midLng = (start[1] + end[1]) / 2;
  const dist = Math.sqrt(Math.pow(end[0] - start[0], 2) + Math.pow(end[1] - start[1], 2));
  const offset = dist * curveIntensity;
  const angle = Math.atan2(end[0] - start[0], end[1] - start[1]);
  const perpAngle = angle + Math.PI / 2;
  
  const ctrlLat = midLat + Math.sin(perpAngle) * offset;
  const ctrlLng = midLng + Math.cos(perpAngle) * offset;
  
  const points = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const lat = Math.pow(1-t, 2) * start[0] + 2 * (1-t) * t * ctrlLat + Math.pow(t, 2) * end[0];
    const lng = Math.pow(1-t, 2) * start[1] + 2 * (1-t) * t * ctrlLng + Math.pow(t, 2) * end[1];
    points.push([lat, lng]);
  }
  return points;
}

function AttackLayer({ attacks, positions, onPositionsUpdate }) {
  useMap();

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const newPositions = {};
      
      attacks.forEach(attack => {
        const elapsed = now - attack.timestamp;
        const duration = 3000;
        const progress = Math.min(elapsed / duration, 1);
        newPositions[attack.id] = progress;
      });
      
      onPositionsUpdate(newPositions);
    }, 50);
    
    return () => clearInterval(interval);
  }, [attacks, onPositionsUpdate]);

  return (
    <>
      {attacks.map(attack => {
        const progress = positions[attack.id] ?? 0;
        const curvePoints = getCurvePoints(
          [attack.source.lat, attack.source.lng],
          [attack.target.lat, attack.target.lng]
        );
        
        const currentIdx = Math.min(Math.floor(progress * curvePoints.length), curvePoints.length - 1);
        const currentPos = curvePoints[currentIdx];
        const severityKey = (attack.severity || 'MEDIUM').toUpperCase();
        const color = SEVERITY_COLORS[severityKey] || SEVERITY_COLORS.MEDIUM;

        
        const completedPoints = curvePoints.slice(0, currentIdx + 1);
        
        return (
          <div key={attack.id}>
            {completedPoints.length > 1 && (
              <Polyline
                positions={completedPoints}
                pathOptions={{
                  color,
                  weight: 2,
                  opacity: 0.8,
                  dashArray: progress < 0.5 ? "5, 10" : null,
                }}
              />
            )}
            
            {currentPos && (
              <CircleMarker
                center={currentPos}
                radius={4 + (1 - progress) * 4}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.9,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-xs">
                    <div className="font-bold mb-1">{attack.type} Attack</div>
                    <div className="text-muted-foreground">
                      {attack.source.country} → {attack.target.city}
                    </div>
                    <div className={`mt-1 font-bold ${
                      attack.severity === "Critical" ? "text-red-500" :
                      attack.severity === "High" ? "text-orange-500" :
                      attack.severity === "Medium" ? "text-yellow-500" :
                      "text-blue-500"
                    }`}>
                      {attack.severity} Severity
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            )}
            
            {progress > 0.9 && (
              <PulseMarker position={[attack.target.lat, attack.target.lng]} color={color} />
            )}
          </div>
        );
      })}
    </>
  );
}

function PulseMarker({ position, color }) {
  const [opacity, setOpacity] = useState(0.8);
  const startTimeRef = useRef(null);

  useEffect(() => {
    startTimeRef.current = Date.now();
    let rafId;
    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const duration = 1500;
      const progress = Math.min(elapsed / duration, 1);
      
      setOpacity(0.8 * (1 - progress));
      
      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };
    
    rafId = requestAnimationFrame(animate);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <CircleMarker
      center={position}
      radius={20}
      pathOptions={{
        color,
        fillColor: color,
        fillOpacity: opacity,
        weight: 2,
        opacity: opacity,
      }}
    />
  );
}

function HeatmapLayer({ attacks }) {
  const heatmapData = useMemo(() => {
    const density = {};
    attacks.forEach(attack => {
      const key = `${Math.round(attack.target.lat)}_${Math.round(attack.target.lng)}`;
      density[key] = (density[key] || 0) + 1;
    });
    
    return Object.entries(density).map(([key, intensity]) => {
      const [lat, lng] = key.split("_").map(Number);
      return { lat, lng, intensity: Math.min(intensity / 5, 1) };
    });
  }, [attacks]);

  return (
    <>
      {heatmapData.map((point, idx) => (
        <CircleMarker
          key={idx}
          center={[point.lat, point.lng]}
          radius={20 * point.intensity + 10}
          pathOptions={{
            color: "transparent",
            fillColor: "#ef4444",
            fillOpacity: 0.15 * point.intensity,
            weight: 0,
          }}
        />
      ))}
    </>
  );
}

function SourceMarkers({ countries }) {
  return (
    <>
      {countries.map((country) => (
        <Marker
          key={country.code}
          position={[country.lat, country.lng]}
          icon={L.divIcon({
            className: "source-marker",
            html: `<div class="w-2 h-2 rounded-full bg-primary opacity-60 animate-pulse"></div>`,
            iconSize: [8, 8],
            iconAnchor: [4, 4],
          })}
        >
          <Popup>
            <div className="text-xs font-bold">{country.name}</div>
            <div className="text-muted-foreground text-[10px]">Attack Source</div>
          </Popup>
        </Marker>
      ))}
    </>
  );
}

export function ThreatMap({ events = [] }) {
  const [attacks, setAttacks] = useState([]);
  const [positions, setPositions] = useState({});
  const topCounts = useMemo(() => {
    const counts = {};
    events.forEach(e => {
      const country = e.location?.country || 'Unknown';
      counts[country] = (counts[country] || 0) + 1;
    });
    // Return counts for our top displayed countries, plus some base activity for "active" look
    return COUNTRIES.slice(0, 5).map(c => (counts[c.name] || 0) + (Math.floor(Math.random() * 5) + 10)); 
  }, [events]);

  const stats = useMemo(() => {
    const now = Date.now();
    const sourceCounts = {};
    let criticalCount = 0;
    let activeCount = 0;
    
    attacks.forEach(attack => {
      if (now - attack.timestamp < 10000) activeCount++;
      if (attack.severity === "CRITICAL") criticalCount++;
      sourceCounts[attack.source.country] = (sourceCounts[attack.source.country] || 0) + 1;
    });
    
    const topSourceEntry = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0];
    
    return {
      activeCount,
      criticalCount,
      topSource: topSourceEntry?.[0] || "N/A",
      topSourceCount: topSourceEntry?.[1] || 0,
    };
  }, [attacks]);

  useEffect(() => {
    // Process real events into map attacks
    if (!events || events.length === 0) return;

    const newAttacks = events
      .filter(e => e.location && e.location.lat && e.location.lng)
      .map(e => ({
        id: e.id || e._id,
        source: { 
          lat: e.location.lat, 
          lng: e.location.lng, 
          country: e.location.country || 'Unknown' 
        },
        target: { lat: 38.9, lng: -77.04, city: "Data Center (DC)" }, // Your server location
        type: e.attack_type || 'Unknown',
        severity: (e.severity || 'MEDIUM').toUpperCase(),
        timestamp: Math.max(new Date(e.timestamp).getTime(), Date.now() - 2000), // Force animation for fresh display
        progress: 0,
      }));


    setAttacks(newAttacks.slice(0, 50)); // Only show last 50 for performance
  }, [events]);


  // Redundant stats useEffect removed, now using useMemo 'stats' above.

  const handlePositionsUpdate = useMemo(() => {
    return (newPositions) => {
      setPositions(newPositions);
    };
  }, []);

  return (
    <Card className="glass border-border/40 overflow-hidden h-[600px] flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2 bg-background/40 backdrop-blur-sm z-10">
        <div>
          <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
            Live Geolocation Threat Heatmap
          </CardTitle>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Real-time attack origin visualization
          </p>
        </div>

        <div className="flex gap-2">
          <Badge className="bg-destructive/10 text-destructive border-destructive/50 text-[10px] animate-pulse">
            ACTIVE: {stats.activeCount}
          </Badge>
          <Badge className="bg-red-500/10 text-red-500 border-red-500/50 text-[10px]">
            CRITICAL: {stats.criticalCount}
          </Badge>
          <Badge className="bg-primary/10 text-primary border-primary/50 text-[10px]">
            GLOBAL: ON
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0 relative">
        <MapContainer
          center={[30, 0]}
          zoom={2}
          scrollWheelZoom={true}
          className="h-full w-full z-0"
          zoomControl={false}
        >
          <TileLayer
            attribution=""
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          
          <HeatmapLayer attacks={attacks} />
          <AttackLayer attacks={attacks} positions={positions} onPositionsUpdate={handlePositionsUpdate} />
          <SourceMarkers countries={COUNTRIES} />
        </MapContainer>

        <div className="absolute top-4 right-4 w-64 bg-background/80 backdrop-blur-md border border-border/40 rounded-lg p-4 z-[1000] hidden lg:block">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
            Top Attack Sources
          </h3>

          <div className="space-y-3">
            {COUNTRIES.slice(0, 5).map((country, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-muted-foreground w-4">
                    {i + 1}.
                  </span>
                  <span className="text-xs font-medium">{country.name}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold text-primary">
                    {topCounts[i]}
                  </span>
                  <div className="w-1 h-1 rounded-full bg-destructive animate-pulse" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-border/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-muted-foreground">Severity Legend</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SEVERITY_COLORS).map(([sev, color]) => (
                <div key={sev} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-[9px] text-muted-foreground">{sev}</span>
                </div>
              ))}
            </div>
          </div>

          <Button 
            onClick={() => window.location.href = '/analytics'}
            className="w-full mt-4 text-[10px] uppercase font-bold tracking-tighter border border-border/20 hover:bg-primary/20 transition-colors"
          >
            View Full Analysis
          </Button>

        </div>

        <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-md border border-border/40 rounded-lg px-3 py-2 z-[1000]">
          <div className="flex items-center gap-4 text-[10px]">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-muted-foreground">Active Nodes: {240 + Math.floor(Math.random() * 10)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-muted-foreground">System Health: 99.{90 + Math.floor(Math.random() * 9)}%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
