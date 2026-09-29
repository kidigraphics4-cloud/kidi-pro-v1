import React, { useState, useEffect } from "react";
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Mail, 
  Phone, 
  ArrowRight, 
  Calendar, 
  AlertCircle,
  Shield,
  HelpCircle,
  Play,
  Pause,
  RotateCcw,
  Thermometer,
  Check
} from "lucide-react";
import { 
  APIProvider, 
  Map, 
  AdvancedMarker, 
  Pin, 
  useMap, 
  useMapsLibrary 
} from "@vis.gl/react-google-maps";
import { Invoice, OrderStatusSummary, ServerOrder } from "../types";
import { ORDER_STATUS_LABELS, toTimelineProgress, toTimelineStatus } from "../orderStatus";
import { RANCH_INFO } from "../data";

// 1. Google Maps Route Display Helper
function RouteDisplay({ 
  origin, 
  destination, 
  onRouteLoaded 
}: { 
  origin: string; 
  destination: string; 
  onRouteLoaded: (path: { lat: number; lng: number }[], duration: string, distance: string) => void; 
}) {
  const map = useMap();
  const routesLib = useMapsLibrary("routes");
  const polylinesRef = React.useRef<any[]>([]);

  useEffect(() => {
    if (!routesLib || !map || !destination) return;

    // Clean up existing polylines
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    routesLib.Route.computeRoutes({
      origin,
      destination,
      travelMode: "DRIVING",
      fields: ["path", "distanceMeters", "durationMillis", "viewport"]
    }).then(({ routes }: any) => {
      if (routes?.[0]) {
        const path = routes[0].path || [];
        const distanceMeters = routes[0].distanceMeters || 0;
        const durationMillis = routes[0].durationMillis || 0;

        const miles = (distanceMeters / 1609.34).toFixed(1);
        const hours = Math.ceil(durationMillis / 3600000);
        const distanceText = `${miles} miles`;
        const durationText = `${hours} hours`;

        // Render polylines with beautiful ranch style
        const newPolylines = routes[0].createPolylines({
          strokeColor: "#800020", // Beautiful Ranch Amber
          strokeWeight: 5,
          strokeOpacity: 0.8
        });
        
        newPolylines.forEach((p: any) => p.setMap(map));
        polylinesRef.current = newPolylines;

        if (routes[0].viewport) {
          map.fitBounds(routes[0].viewport);
        }

        const latLngPath = path.map((p: any) => ({ lat: p.lat(), lng: p.lng() }));
        onRouteLoaded(latLngPath, durationText, distanceText);
      }
    }).catch((err: any) => {
      console.error("Error computing real route via computeRoutes:", err);
    });

    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
    };
  }, [routesLib, map, origin, destination]);

  return null;
}

// 2. Interactive Transit Telemetry Simulator Component
interface TransitSimulatorProps {
  activeOrder: Invoice;
  darkMode: boolean;
}

function TransitSimulator({ activeOrder, darkMode }: TransitSimulatorProps) {
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [simSpeed, setSimSpeed] = useState(1);
  const [temperature, setTemperature] = useState(-10.2);
  const [realRoutePath, setRealRoutePath] = useState<{ lat: number; lng: number }[]>([]);
  const [distanceText, setDistanceText] = useState("Calculating...");
  const [durationText, setDurationText] = useState("Calculating...");

  // Retrieve environment variables
  const GOOGLE_MAPS_API_KEY = 
    (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY || 
    (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY || 
    "";
  const isGmpAvailable = Boolean(GOOGLE_MAPS_API_KEY) && GOOGLE_MAPS_API_KEY !== "YOUR_API_KEY" && GOOGLE_MAPS_API_KEY !== "";

  // Trigger animation loop
  useEffect(() => {
    let intervalId: any = null;
    if (isPlaying) {
      intervalId = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return Math.min(100, prev + 0.5 * simSpeed);
        });
        
        // Oscillate temperature around -10°F
        setTemperature((prev) => {
          const change = (Math.random() - 0.5) * 0.3;
          const next = prev + change;
          return next < -12 ? -12 : next > -8 ? -8 : next;
        });
      }, 100);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPlaying, simSpeed]);

  // Reset simulation when the active order changes
  useEffect(() => {
    setProgress(0);
    setIsPlaying(false);
    setRealRoutePath([]);
  }, [activeOrder.id]);

  // Interpolate coordinate along real path
  const getInterpolatedPoint = (path: { lat: number; lng: number }[], pct: number) => {
    if (!path || path.length === 0) return null;
    if (path.length === 1) return path[0];
    
    const indexFloat = (pct / 100) * (path.length - 1);
    const indexLow = Math.floor(indexFloat);
    const indexHigh = Math.ceil(indexFloat);
    
    if (indexLow === indexHigh) return path[indexLow];
    
    const ratio = indexFloat - indexLow;
    const p1 = path[indexLow];
    const p2 = path[indexHigh];
    
    return {
      lat: p1.lat + (p2.lat - p1.lat) * ratio,
      lng: p1.lng + (p2.lng - p1.lng) * ratio
    };
  };

  // Determine regional coordinate targets for visual SVG Map
  const getSvgCoordinates = () => {
    const address = (activeOrder.shippingAddress?.address || "").toUpperCase();
    
    // Origin: Sulphur Rock, AR (Arkansas) is middle-right
    const origin = { x: 310, y: 180 };
    let target = { x: 220, y: 90 }; // Default North Central

    if (address.includes("CA") || address.includes("CALIFORNIA") || address.includes("WA") || address.includes("WASHINGTON") || address.includes("OR") || address.includes("OREGON") || address.includes("NV") || address.includes("NEVADA") || address.includes("AZ") || address.includes("ARIZONA")) {
      target = { x: 80, y: 120 }; // West Coast
    } else if (address.includes("NY") || address.includes("NEW YORK") || address.includes("MA") || address.includes("MASSACHUSETTS") || address.includes("NJ") || address.includes("NEW JERSEY") || address.includes("PA") || address.includes("PENNSYLVANIA") || address.includes("CT") || address.includes("CONNECTICUT") || address.includes("ME") || address.includes("MAINE")) {
      target = { x: 440, y: 100 }; // East Coast
    } else if (address.includes("TX") || address.includes("TEXAS") || address.includes("NM") || address.includes("NEW MEXICO") || address.includes("CO") || address.includes("COLORADO") || address.includes("UT") || address.includes("UTAH")) {
      target = { x: 210, y: 210 }; // South West
    } else if (address.includes("FL") || address.includes("FLORIDA") || address.includes("GA") || address.includes("GEORGIA") || address.includes("NC") || address.includes("NORTH CAROLINA") || address.includes("SC") || address.includes("SOUTH CAROLINA") || address.includes("AL") || address.includes("ALABAMA")) {
      target = { x: 400, y: 240 }; // South East
    }
    
    return { origin, target };
  };

  const { origin: svgOrigin, target: svgTarget } = getSvgCoordinates();

  // Compute curved Bezier point for the SVG map progress
  const getSvgBezierPoint = (pct: number) => {
    const t = pct / 100;
    const p0 = svgOrigin;
    const p1 = { x: (svgOrigin.x + svgTarget.x) / 2, y: Math.min(svgOrigin.y, svgTarget.y) - 50 };
    const p2 = svgTarget;

    const x = Math.pow(1 - t, 2) * p0.x + 2 * (1 - t) * t * p1.x + Math.pow(t, 2) * p2.x;
    const y = Math.pow(1 - t, 2) * p0.y + 2 * (1 - t) * t * p1.y + Math.pow(t, 2) * p2.y;
    return { x, y };
  };

  const currentSvgPoint = getSvgBezierPoint(progress);

  // Generate dynamic telemetry logs
  const getTelemetryLog = () => {
    if (progress === 0) return "🚚 Standby: Cold crate loaded on sub-zero truck. Ready for dispatch.";
    if (progress < 15) return "🚛 Dispatch: Departed Sulphur Rock depot. Cold units maintaining standard -10°F.";
    if (progress < 45) return "🛣️ In Transit: Traveling regional freeways. Satellite telemetry check-in normal.";
    if (progress < 80) return "❄️ Cold Carrier: Solid-frozen state verified. Sub-zero compressors fully nominal.";
    if (progress < 99) return "📍 Local Depot: Arrived at local carrier hub. Home dispatch schedule established.";
    return "🏡 Delivered: Securely arrived. Deep-frozen beef package accepted at destination.";
  };

  return (
    <div className={`border p-6 rounded-none shadow-sm transition-colors ${
      darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
    }`}>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 mb-6 transition-colors border-[#1A1A1A]/10 dark:border-white/10">
        <div>
          <span className="font-mono text-[9px] uppercase tracking-wider text-[#800020] dark:text-[#FF6347] font-bold block">
            Real Route Transit System
          </span>
          <h3 className="font-sans text-lg font-normal">
            Cold-Freight Route Telemetry Simulator
          </h3>
        </div>
        <div className="flex items-center gap-4 font-mono text-[11px]">
          <div className="flex items-center gap-1">
            <Thermometer className="w-4 h-4 text-sky-500 animate-pulse" />
            <span className="font-bold text-sky-500">{temperature.toFixed(1)}°F</span>
          </div>
          <span className="opacity-40">|</span>
          <span className={`px-2 py-0.5 rounded-none font-bold text-[9px] uppercase tracking-wider ${
            progress === 100 
              ? "bg-emerald-500/10 text-emerald-500" 
              : "bg-sky-500/10 text-sky-500"
          }`}>
            {progress === 100 ? "DELIVERED" : `TRANSIT PROGRESS: ${Math.floor(progress)}%`}
          </span>
        </div>
      </div>

      {/* MAP VIEWPORT SECTION */}
      <div className={`w-full relative overflow-hidden mb-6 border ${
        darkMode ? "bg-[#0A0A0A] border-white/10" : "bg-[#F5F4F0] border-[#1A1A1A]/10"
      }`}>
        {isGmpAvailable ? (
          /* GOOGLE MAPS ROUTE TELEMETRY */
          <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
            <div className="w-full h-[320px] relative">
              <Map
                id="gmp-transit-map"
                defaultCenter={{ lat: 37.0902, lng: -95.7129 }}
                defaultZoom={4}
                gestureHandling="cooperative"
                disableDefaultUI={true}
                mapId="e8db4ee30353da93"
                internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
                className="w-full h-full"
              >
                <RouteDisplay 
                  origin="Sulphur Rock, AR 72579" 
                  destination={activeOrder.shippingAddress?.address || "United States"} 
                  onRouteLoaded={(path, duration, distance) => {
                    setRealRoutePath(path);
                    setDurationText(duration);
                    setDistanceText(distance);
                  }}
                />
                
                {/* Simulated Truck Marker */}
                {realRoutePath.length > 0 && (() => {
                  const pos = getInterpolatedPoint(realRoutePath, progress);
                  if (!pos) return null;
                  return (
                    <AdvancedMarker position={pos}>
                      <div className="bg-[#800020] text-white p-2 rounded-full shadow-lg border border-white animate-pulse">
                        <Truck className="w-4.5 h-4.5" />
                      </div>
                    </AdvancedMarker>
                  );
                })()}

                {/* Ranch Depot Marker */}
                <AdvancedMarker position={{ lat: 35.6371, lng: -91.5036 }}>
                  <Pin background="#10B981" borderColor="#ffffff" glyphColor="#ffffff" scale={0.9} />
                </AdvancedMarker>

                {/* Home Destination Marker */}
                {realRoutePath.length > 0 && (
                  <AdvancedMarker position={realRoutePath[realRoutePath.length - 1]}>
                    <Pin background="#EF4444" borderColor="#ffffff" glyphColor="#ffffff" scale={0.9} />
                  </AdvancedMarker>
                )}
              </Map>
            </div>
          </APIProvider>
        ) : (
          /* HIGHLY STYLISH SVG MAP FALLBACK */
          <div className="w-full h-[280px] relative flex items-center justify-center bg-zinc-950">
            {/* Ambient Background Grid */}
            <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]"></div>
            
            {/* Elegant United States Outlines Silhouette */}
            <svg viewBox="0 0 500 300" className="w-full h-full max-w-lg z-10 p-4">
              {/* Minimal map outline */}
              <rect x="50" y="50" width="400" height="200" rx="20" fill="none" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
              
              {/* State abbreviation dots for visual landmarks */}
              <g className="opacity-20 fill-white text-[9px] font-mono">
                <circle cx="80" cy="110" r="2" /> <text x="85" y="113">CA</text>
                <circle cx="210" cy="200" r="2" /> <text x="215" y="203">TX</text>
                <circle cx="430" cy="90" r="2" /> <text x="435" y="93">NY</text>
                <circle cx="390" cy="230" r="2" /> <text x="395" y="233">FL</text>
                <circle cx="260" cy="100" r="2" /> <text x="265" y="103">IL</text>
                <circle cx="310" cy="180" r="3" className="fill-emerald-400 opacity-70 animate-ping" />
              </g>

              {/* SULPHUR ROCK RANCH ORIGIN PIN */}
              <g>
                <circle cx="310" cy="180" r="5" fill="#10B981" />
                <text x="320" y="184" className="fill-emerald-400 font-mono text-[8px] tracking-wider uppercase font-bold">Ranch Depot</text>
              </g>

              {/* HOME DESTINATION PIN */}
              <g>
                <circle cx={svgTarget.x} cy={svgTarget.y} r="5" fill="#EF4444" />
                <text x={svgTarget.x + 8} y={svgTarget.y + 4} className="fill-red-400 font-mono text-[8px] tracking-wider uppercase font-bold">Your Home</text>
              </g>

              {/* REFRIGERATED CARRIER TRANSIT BEZIER PATH */}
              <path
                d={`M 310,180 Q ${(310 + svgTarget.x) / 2},${Math.min(180, svgTarget.y) - 50} ${svgTarget.x},${svgTarget.y}`}
                fill="none"
                stroke="rgba(212, 163, 115, 0.2)"
                strokeWidth="2"
                strokeDasharray="4 3"
              />

              {/* ACTIVE SOLID COMPLETED ROUTE */}
              <path
                d={`M 310,180 Q ${(310 + svgTarget.x) / 2},${Math.min(180, svgTarget.y) - 50} ${svgTarget.x},${svgTarget.y}`}
                fill="none"
                stroke="#FF6347"
                strokeWidth="2.5"
                strokeDasharray="500"
                strokeDashoffset={500 - (500 * progress) / 100}
                className="transition-all duration-300"
              />

              {/* MOVING TRUCK VECTOR GROUP */}
              {progress < 100 && (
                <g transform={`translate(${currentSvgPoint.x - 10}, ${currentSvgPoint.y - 10})`}>
                  <circle cx="10" cy="10" r="10" fill="#800020" stroke="#ffffff" strokeWidth="1" />
                  <g transform="translate(4,4) scale(0.6)">
                    <path d="M19 16c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-12 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm14-5v3H3V6h10v7h8zm-1.5-1.5L14 9v4h3.5v-2.5z" fill="#ffffff" />
                  </g>
                </g>
              )}
            </svg>

            {/* Simulated Live Overlay Panel */}
            <div className="absolute top-4 left-4 bg-black/80 p-3 border border-white/10 text-[10px] font-mono text-white space-y-1 z-20">
              <span className="text-[#FF6347] uppercase tracking-wider font-bold block text-[8px]">Carrier Network:</span>
              <p>Depot: Sulphur Rock, AR 72579</p>
              <p>Route: I-40 Cold Corridor</p>
              <p className="text-white/60">Using simulated US routes</p>
            </div>
          </div>
        )}
      </div>

      {/* CONTROL DESK & TELEMETRY */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        
        {/* Left side: Controls (5 cols) */}
        <div className="md:col-span-5 flex flex-col gap-4 font-sans text-xs">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-4 py-2 cursor-pointer uppercase tracking-widest text-[9px] font-bold flex items-center gap-1.5 transition-colors ${
                isPlaying 
                  ? "bg-[#800020] text-white hover:bg-[#6F350A]" 
                  : "bg-emerald-600 text-white hover:bg-emerald-700"
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? "Pause Transit" : "Dispatch Truck"}</span>
            </button>
            <button
              onClick={() => { setProgress(0); setIsPlaying(false); }}
              className={`px-3 py-2 cursor-pointer border uppercase tracking-widest text-[9px] font-bold flex items-center gap-1.5 transition-colors ${
                darkMode ? "border-white/10 hover:bg-white/5" : "border-[#1A1A1A]/10 hover:bg-black/5"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono opacity-80">
              <span>Warp Speed: {simSpeed}x</span>
              <span>100% = Destination Arrival</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              value={simSpeed}
              onChange={(e) => setSimSpeed(Number(e.target.value))}
              className="w-full accent-[#800020] dark:accent-[#FF6347] cursor-pointer"
            />
          </div>
        </div>

        {/* Right side: Live Feed logs (7 cols) */}
        <div className="md:col-span-7 font-mono text-[11px]">
          <div className={`p-4 border rounded-none space-y-1 ${
            darkMode ? "bg-white/5 border-white/10 text-white/90" : "bg-black/5 border-[#1A1A1A]/10 text-black/90"
          }`}>
            <span className="text-[#800020] dark:text-[#FF6347] font-bold block uppercase text-[8px] tracking-wider mb-1">
              Live Logistics Ledger:
            </span>
            <p className="font-bold leading-relaxed">{getTelemetryLog()}</p>
            <div className="flex gap-4 pt-1.5 border-t border-[#1A1A1A]/10 dark:border-white/10 mt-1.5 text-[10px] opacity-60">
              <span>Origin: Sulphur Rock, AR</span>
              <span>•</span>
              <span>Destination: {activeOrder.shippingAddress?.address || "US Residence"}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

interface ShippingTrackerProps {
  darkMode?: boolean;
}

export default function ShippingTracker({ darkMode = false }: ShippingTrackerProps) {
  const [orders, setOrders] = useState<Invoice[]>([]);
  const [serverStatuses, setServerStatuses] = useState<Record<string, OrderStatusSummary>>({});
  const lastSyncAt = React.useRef(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [lookupId, setLookupId] = useState<string>("");
  const [lookupError, setLookupError] = useState<string>("");
  
  // Support ticket form states
  const [supportMessage, setSupportMessage] = useState<string>("");
  const [supportSubmitted, setSupportSubmitted] = useState<boolean>(false);

  // Load actual orders from local storage
  const loadOrders = () => {
    const savedInvoicesRaw = localStorage.getItem("ranch_invoices");
    if (savedInvoicesRaw) {
      try {
        const invoices: Invoice[] = JSON.parse(savedInvoicesRaw);
        // Sort with newest orders first
        invoices.sort((a, b) => {
          const dateA = new Date(a.date).getTime();
          const dateB = new Date(b.date).getTime();
          return dateB - dateA;
        });
        setOrders(invoices);
        syncServerStatuses(invoices);
        
        // CHECK if there is a preset active tracking ID from checkout success!
        const activeTrackingId = localStorage.getItem("ranch_active_tracking_id");
        if (activeTrackingId && invoices.some(inv => inv.id === activeTrackingId)) {
          setSelectedOrderId(activeTrackingId);
          // Clean it up so it doesn't lock future selections unless intentionally loaded
          localStorage.removeItem("ranch_active_tracking_id");
        } else if (invoices.length > 0 && !selectedOrderId) {
          setSelectedOrderId(invoices[0].id);
        }
      } catch (err) {
        console.error("Error parsing ranch invoices:", err);
      }
    }
  };

  // Payment verification and dispatch are handled MANUALLY by ranch staff, so
  // the server record is the only authority for status. Receipts that have no
  // server record (e.g. demo data stored before the order API existed) keep
  // using the local day-based estimate below.
  const syncServerStatuses = async (invoices: Invoice[]) => {
    if (invoices.length === 0) return;

    // The local receipt list is polled every couple of seconds; only ask the
    // server for fresh statuses occasionally so the tracker stays cheap.
    const now = Date.now();
    if (now - lastSyncAt.current < 15_000) return;
    lastSyncAt.current = now;

    try {
      const response = await fetch("/api/orders/status-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: invoices.map((inv) => inv.id) })
      });
      if (!response.ok) return;

      const data = await response.json();
      const next: Record<string, OrderStatusSummary> = {};
      for (const summary of (data.statuses || []) as OrderStatusSummary[]) {
        next[summary.invoiceId.toUpperCase()] = summary;
      }
      setServerStatuses(next);
    } catch (err) {
      console.error("Could not refresh order status from the ranch server:", err);
    }
  };

  useEffect(() => {
    loadOrders();
    // Listen for custom checkout events or storage changes
    window.addEventListener("storage", loadOrders);
    return () => {
      window.removeEventListener("storage", loadOrders);
    };
  }, []);

  // Poll for live local updates in case of in-app navigation changes
  useEffect(() => {
    const interval = setInterval(loadOrders, 2000);
    return () => clearInterval(interval);
  }, [selectedOrderId]);

  // Find currently active tracked order, overlaying the server-authoritative
  // status on top of the locally stored receipt.
  const decoratedOrders = orders.map((order) => {
    const remote = serverStatuses[order.id.toUpperCase()];
    if (!remote) return order;
    return {
      ...order,
      serverStatus: remote.status,
      serverUpdatedAt: remote.updatedAt,
      carrier: remote.carrier,
      trackingNumber: remote.trackingNumber
    };
  });

  const activeOrder = decoratedOrders.find((o) => o.id === selectedOrderId);

  // Handle manual tracking lookup
  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupId.trim()) return;

    const formattedId = lookupId.trim().toUpperCase();
    const found = decoratedOrders.find((o) => o.id.toUpperCase() === formattedId);

    if (found) {
      setSelectedOrderId(found.id);
      setLookupError("");
      return;
    }

    // Not stored on this device - ask the server so a customer on a fresh
    // browser can still see their order's verified / dispatched status.
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(formattedId)}`);
      if (response.ok) {
        const data = await response.json();
        const order: ServerOrder = data.order;
        const synthesized: Invoice = {
          id: order.invoiceId,
          items: order.items.map((line) => ({
            packageId: line.packageId,
            packageName: line.packageName,
            quantity: line.quantity,
            price: line.unitPrice
          })),
          subtotal: order.subtotal,
          shipping: order.shipping,
          trackingFee: order.trackingFee,
          total: order.total,
          paymentMethod: order.paymentMethod,
          cryptoPaidAmount: order.crypto.amount,
          cryptoSymbol: order.crypto.symbol,
          cryptoAddress: order.crypto.address,
          status:
            order.status === "awaiting_payment" || order.status === "under_review" ? "pending" : "paid",
          date: new Date(order.createdAt).toLocaleDateString(),
          shippingAddress: order.shippingAddress,
          serverStatus: order.status,
          serverUpdatedAt: order.updatedAt,
          carrier: order.carrier,
          trackingNumber: order.trackingNumber,
          txHash: order.txHash
        };

        setServerStatuses((prev) => ({
          ...prev,
          [order.invoiceId.toUpperCase()]: {
            invoiceId: order.invoiceId,
            status: order.status,
            carrier: order.carrier,
            trackingNumber: order.trackingNumber,
            updatedAt: order.updatedAt
          }
        }));
        setOrders((prev) => (prev.some((o) => o.id === synthesized.id) ? prev : [...prev, synthesized]));
        setSelectedOrderId(synthesized.id);
        setLookupError("");
        return;
      }
    } catch (err) {
      console.error("Server order lookup failed:", err);
    }

    setLookupError(`No order found matching Reference ID "${lookupId}". Please check your invoice receipt and try again.`);
  };

  // Determine transit status and progress.
  // When the order exists on the server, the manual verification / manual
  // dispatch status is authoritative. The day-based estimate is only a fallback
  // for receipts with no server record.
  const getOrderTimelineStats = (order: Invoice) => {
    if (order.serverStatus) {
      const orderDate = new Date(order.date);
      const etaDays = order.serverStatus === "shipped" ? 2 : 7;
      const etaBase = Number.isNaN(orderDate.getTime()) ? Date.now() : orderDate.getTime();
      const currentStatus = toTimelineStatus(order.serverStatus);

      return {
        currentStatus,
        progressPercent: toTimelineProgress(order.serverStatus),
        diffDays: 0,
        estimatedDaysLeft: currentStatus === "Delivered" ? 0 : etaDays,
        statusLabel: ORDER_STATUS_LABELS[order.serverStatus],
        isCancelled: order.serverStatus === "cancelled",
        orderDateFormatted: Number.isNaN(orderDate.getTime())
          ? order.date
          : orderDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
        deliveryEtaDate: new Date(etaBase + etaDays * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric"
        })
      };
    }

    const orderDate = new Date(order.date);
    const currentDate = new Date();
    
    // Calculate difference in days
    const diffTime = Math.abs(currentDate.getTime() - orderDate.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    let currentStatus: "Processing" | "On transit" | "Delivered" = "Processing";
    let progressPercent = 15; // default for Processing
    let estimatedDaysLeft = 7;
    
    if (diffDays >= 1 && diffDays < 3) {
      currentStatus = "Processing";
      progressPercent = 35;
      estimatedDaysLeft = 7 - diffDays;
    } else if (diffDays >= 3 && diffDays < 7) {
      currentStatus = "On transit";
      progressPercent = 70;
      estimatedDaysLeft = 7 - diffDays;
    } else if (diffDays >= 7) {
      currentStatus = "Delivered";
      progressPercent = 100;
      estimatedDaysLeft = 0;
    }

    return {
      currentStatus,
      progressPercent,
      diffDays,
      estimatedDaysLeft,
      statusLabel: currentStatus,
      isCancelled: false,
      orderDateFormatted: orderDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      }),
      deliveryEtaDate: new Date(orderDate.getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      })
    };
  };

  // Handle support message submission
  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportSubmitted(true);
    setSupportMessage("");
    setTimeout(() => setSupportSubmitted(false), 5000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-16 animate-fade-in text-left">
      
      {/* HEADER SECTION */}
      <div className={`border-b pb-8 transition-colors ${darkMode ? "border-white/10" : "border-[#1A1A1A]/10"}`}>
        <span className={`font-mono text-[9px] uppercase tracking-[0.2em] mb-2 block font-bold transition-colors ${
          darkMode ? "text-[#FF6347]" : "text-[#800020]"
        }`}>
          Pasture-to-Plate Logistic Portal
        </span>
        <h1 className="font-sans text-3xl sm:text-4xl font-normal italic tracking-tight">
          Refrigerated Cold-Freight Tracker
        </h1>
        <p className={`font-sans text-xs max-w-2xl leading-relaxed mt-2 ${darkMode ? "text-white/60" : "text-[#1A1A1A]/60"}`}>
          Track your bulk grass-fed beef shares across the continental United States. We utilize a highly specialized, 
          temperature-controlled cold-freight carrier network keeping your beef deep-frozen at a constant -10°F from our ranch to your door.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: ORDER LOOKUP & RECENT LIST (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Direct Search / Lookup box */}
          <div className={`border p-6 rounded-none shadow-sm transition-colors ${
            darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
          }`}>
            <h3 className="font-sans text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span>Track Reference ID</span>
            </h3>
            <form onSubmit={handleLookupSubmit} className="space-y-3 font-sans text-xs">
              <div>
                <input
                  type="text"
                  placeholder="e.g. GFS-4K7M2QXP"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  className={`w-full bg-transparent border px-3 py-2.5 font-mono text-xs uppercase focus:outline-none focus:border-emerald-500 transition-colors ${
                    darkMode ? "border-white/10 text-white" : "border-[#1A1A1A]/10 text-[#1A1A1A]"
                  }`}
                />
              </div>
              <button
                type="submit"
                className={`w-full py-2.5 font-bold uppercase tracking-widest text-[10px] cursor-pointer transition-colors shadow-xs ${
                  darkMode ? "bg-white text-black hover:bg-[#FF6347]" : "bg-[#1A1A1A] text-white hover:bg-[#800020]"
                }`}
              >
                Track Order
              </button>
            </form>
            
            {lookupError && (
              <div className="mt-4 bg-red-50 border border-red-100 p-3 text-[11px] text-red-700 flex items-start gap-2 leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                <span>{lookupError}</span>
              </div>
            )}
          </div>

          {/* User's Order List */}
          <div className={`border p-6 rounded-none shadow-sm transition-colors ${
            darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
          }`}>
            <h3 className="font-sans text-sm font-bold uppercase tracking-wider mb-3">
              Your Orders ({decoratedOrders.length})
            </h3>
            <p className={`font-sans text-[11px] leading-relaxed mb-4 ${darkMode ? "text-white/40" : "text-[#1A1A1A]/40"}`}>
              Select an active order below to load its direct logistics stream.
            </p>

            {decoratedOrders.length === 0 ? (
              <div className={`p-6 border border-dashed text-center font-mono text-[10px] uppercase tracking-wider transition-colors ${
                darkMode ? "border-white/10 text-white/30" : "border-[#1A1A1A]/10 text-[#1A1A1A]/40"
              }`}>
                No active orders recorded.
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                {decoratedOrders.map((order) => {
                  const stats = getOrderTimelineStats(order);
                  const isSelected = selectedOrderId === order.id;
                  return (
                    <button
                      key={order.id}
                      onClick={() => {
                        setSelectedOrderId(order.id);
                        setLookupError("");
                      }}
                      className={`w-full text-left p-3.5 border transition-all duration-300 flex items-center justify-between cursor-pointer group ${
                        isSelected
                          ? darkMode
                            ? "bg-[#FF6347]/10 border-[#FF6347] text-[#FF6347]"
                            : "bg-[#800020]/10 border-[#800020] text-[#800020]"
                          : darkMode
                            ? "bg-transparent border-white/5 hover:border-white/20 text-white/80"
                            : "bg-transparent border-[#1A1A1A]/5 hover:border-[#1A1A1A]/20 text-[#1A1A1A]"
                      }`}
                    >
                      <div className="flex flex-col gap-1 font-sans">
                        <span className="font-mono text-[11px] font-bold tracking-tight">
                          {order.id}
                        </span>
                        <span className={`text-[10px] font-light ${darkMode ? "text-white/40" : "text-[#1A1A1A]/40"}`}>
                          Placed {order.date}
                        </span>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1 font-mono">
                        <span className="text-[11px] font-bold">${order.total.toFixed(2)}</span>
                        <span className={`text-[9px] uppercase font-semibold px-1.5 py-0.5 rounded-none ${
                          stats.currentStatus === "Delivered"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : stats.currentStatus === "On transit"
                              ? "bg-blue-500/10 text-blue-500"
                              : "bg-amber-500/10 text-amber-500"
                        }`}>
                          {stats.currentStatus}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* US delivery service logistics info block */}
          <div className={`border p-6 rounded-none transition-colors ${
            darkMode ? "bg-[#141414]/50 border-white/10" : "bg-[#F0EFEA] border-[#1A1A1A]/10"
          }`}>
            <h4 className="font-sans text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Shield className={`w-4 h-4 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
              <span>US Beef Delivery Standards</span>
            </h4>
            <div className={`font-sans text-[11px] leading-relaxed space-y-2.5 ${darkMode ? "text-white/60" : "text-[#1A1A1A]/60"}`}>
              <p>
                <strong>Refrigerated Cold Freight:</strong> Because of the substantial weight of full bulk shares (averaging 150 lbs to 600 lbs), shipping is managed by specialized LTL (Less-Than-Truckload) refrigerated cold carrier fleets.
              </p>
              <p>
                <strong>7-Day Maximum Guarantee:</strong> Under federal carrier guidelines, deep-frozen transit from our ranch depot in Arkansas to any location in the continental US takes a <strong>maximum of 7 days</strong>.
              </p>
              <p>
                <strong>Arrival Readiness:</strong> Your beef is packed in ultra-thick, food-grade polystyrene coolers loaded with dry ice. It will arrive fully solid-frozen. Ensure you have cleared your freezer prior to delivery day.
              </p>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: ACTIVE TRACKER TIMELINE & ORDER SUMMARY (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {activeOrder ? (
            (() => {
              const stats = getOrderTimelineStats(activeOrder);
              return (
                <div className="space-y-6">
                  
                  {/* MAIN VISUAL STATUS PANEL */}
                  <div className={`border p-6 sm:p-8 rounded-none shadow-sm transition-colors relative overflow-hidden ${
                    darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
                  }`}>
                    
                    {/* Background visual highlight */}
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                      <Truck className="w-48 h-48" />
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-6 mb-8 transition-colors border-[#1A1A1A]/10 dark:border-white/10">
                      <div>
                        <span className="font-mono text-[9px] uppercase tracking-wider opacity-45 block font-bold">Currently Tracking</span>
                        <h2 className="font-sans text-2xl font-bold tracking-tight mt-0.5">{activeOrder.id}</h2>
                        <span className={`font-mono text-[10px] uppercase tracking-wider mt-1 block font-bold ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`}>
                          {stats.statusLabel}
                        </span>
                      </div>
                      <div className="flex flex-col sm:items-end font-mono">
                        <span className="text-xs uppercase tracking-wider opacity-45">Estimated Delivery</span>
                        <span className={`text-sm font-bold mt-1 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`}>
                          {stats.isCancelled
                            ? "Order cancelled"
                            : stats.currentStatus === "Delivered"
                              ? "Completed & Delivered"
                              : `By ${stats.deliveryEtaDate}`}
                        </span>
                      </div>
                    </div>

                    {/* Authoritative server record: payment verification and dispatch are done by hand */}
                    {activeOrder.serverStatus && (
                      <div className={`mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border p-4 font-mono text-[10px] ${
                        darkMode ? "border-white/10 bg-white/5" : "border-[#1A1A1A]/10 bg-[#F8F7F4]"
                      }`}>
                        <div>
                          <span className="block uppercase tracking-wider opacity-45 mb-1">Ranch status</span>
                          <span className="font-bold">{stats.statusLabel}</span>
                        </div>
                        <div>
                          <span className="block uppercase tracking-wider opacity-45 mb-1">Cold-freight carrier</span>
                          <span className="font-bold">{activeOrder.carrier || "Not dispatched yet"}</span>
                        </div>
                        <div>
                          <span className="block uppercase tracking-wider opacity-45 mb-1">Carrier tracking no.</span>
                          <span className="font-bold break-all">{activeOrder.trackingNumber || "Not issued yet"}</span>
                        </div>
                        {activeOrder.serverUpdatedAt && (
                          <div className="sm:col-span-3 opacity-60">
                            Last updated by ranch staff: {new Date(activeOrder.serverUpdatedAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                    )}

                    {/* DYNAMIC PROGRESS TIMELINE BAR */}
                    <div className="relative mb-12 mt-8">
                      {/* Grey connector bar */}
                      <div className={`absolute top-4 left-4 right-4 h-1 rounded-full ${
                        darkMode ? "bg-white/10" : "bg-[#1A1A1A]/10"
                      }`} />
                      
                      {/* Active green progress bar */}
                      <div 
                        className={`absolute top-4 left-4 h-1 transition-all duration-1000 ${
                          darkMode ? "bg-[#FF6347]" : "bg-[#800020]"
                        }`}
                        style={{ width: `calc(${stats.progressPercent}% - 32px)` }}
                      />

                      {/* Timeline Nodes */}
                      <div className="relative flex justify-between">
                        
                        {/* Node 1: Processing */}
                        <div className="flex flex-col items-center text-center max-w-[100px] z-10">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                            stats.currentStatus === "Processing" || stats.currentStatus === "On transit" || stats.currentStatus === "Delivered"
                              ? darkMode
                                ? "bg-[#FF6347] border-[#FF6347] text-black"
                                : "bg-[#800020] border-[#800020] text-white"
                              : darkMode
                                ? "bg-black border-white/20 text-white/40"
                                : "bg-white border-[#1A1A1A]/20 text-[#1A1A1A]/40"
                          }`}>
                            <Clock className="w-4 h-4" />
                          </div>
                          <span className="font-sans text-xs font-bold mt-3 block">Processing</span>
                          <span className={`font-mono text-[8px] uppercase mt-0.5 opacity-40 block`}>Days 1-2</span>
                        </div>

                        {/* Node 2: On Transit */}
                        <div className="flex flex-col items-center text-center max-w-[100px] z-10">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                            stats.currentStatus === "On transit" || stats.currentStatus === "Delivered"
                              ? darkMode
                                ? "bg-[#FF6347] border-[#FF6347] text-black"
                                : "bg-[#800020] border-[#800020] text-white"
                              : darkMode
                                ? "bg-black border-white/20 text-white/40"
                                : "bg-white border-[#1A1A1A]/20 text-[#1A1A1A]/40"
                          }`}>
                            <Truck className="w-4 h-4" />
                          </div>
                          <span className="font-sans text-xs font-bold mt-3 block">On Transit</span>
                          <span className="font-mono text-[8px] uppercase mt-0.5 opacity-40 block">Days 3-6</span>
                        </div>

                        {/* Node 3: Delivered */}
                        <div className="flex flex-col items-center text-center max-w-[100px] z-10">
                          <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                            stats.currentStatus === "Delivered"
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : darkMode
                                ? "bg-black border-white/20 text-white/40"
                                : "bg-white border-[#1A1A1A]/20 text-[#1A1A1A]/40"
                          }`}>
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                          <span className="font-sans text-xs font-bold mt-3 block">Delivered</span>
                          <span className="font-mono text-[8px] uppercase mt-0.5 opacity-40 block">Day 7 Max</span>
                        </div>

                      </div>
                    </div>

                    {/* CURRENT STATUS LOG CARD */}
                    <div className={`border p-5 rounded-none font-sans text-xs ${
                      darkMode ? "bg-white/5 border-white/10" : "bg-black/5 border-[#1A1A1A]/10"
                    }`}>
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-none mt-0.5 ${
                          stats.currentStatus === "Delivered"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : stats.currentStatus === "On transit"
                              ? "bg-blue-500/10 text-blue-500"
                              : "bg-amber-500/10 text-amber-500"
                        }`}>
                          {stats.currentStatus === "Delivered" ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : stats.currentStatus === "On transit" ? (
                            <Truck className="w-5 h-5" />
                          ) : (
                            <Clock className="w-5 h-5" />
                          )}
                        </div>
                        <div className="flex-1 space-y-1">
                          <h4 className="font-sans text-sm font-bold">
                            Current Status: <span className="italic">{stats.currentStatus}</span>
                          </h4>
                          <p className={`text-xs leading-relaxed ${darkMode ? "text-white/70" : "text-[#1A1A1A]/70"}`}>
                            {stats.currentStatus === "Processing" && (
                              `Your order has been registered on our central ranch ledger. Our master butcher is currently processing, vacuum-sealing, and flash-freezing your selected cuts into double-walled insulated shipping containers.`
                            )}
                            {stats.currentStatus === "On transit" && (
                              `Your beef container is loaded on a sub-zero refrigerated carrier truck. It has departed the Arkansas shipping terminal and is currently in transit to your local distribution depot.`
                            )}
                            {stats.currentStatus === "Delivered" && (
                              `Your refrigerated cold crate was successfully delivered to your shipping address and accepted. Enjoy your premium pasture-raised beef shares!`
                            )}
                          </p>
                          <div className="pt-2 font-mono text-[9px] uppercase tracking-wider flex flex-wrap gap-4 opacity-60">
                            <span>Placed: {stats.orderDateFormatted}</span>
                            <span>•</span>
                            <span>Carrier: US Cold-Freight LTL</span>
                            <span>•</span>
                            {stats.currentStatus !== "Delivered" && (
                              <span>Estimated Arrival: {stats.estimatedDaysLeft} days remaining</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* ACTIVE COLD-FREIGHT REAL TRANSIT PATH & SIMULATOR */}
                  <TransitSimulator activeOrder={activeOrder} darkMode={darkMode} />

                  {/* ITEMIZED RECEIPT BREAKDOWN */}
                  <div className={`border p-6 rounded-none shadow-sm transition-colors ${
                    darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
                  }`}>
                    <h3 className="font-sans text-sm font-bold uppercase tracking-wider border-b pb-3 mb-4 transition-colors border-[#1A1A1A]/10 dark:border-white/10">
                      Order Contents & Shipping Address
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Products */}
                      <div className="space-y-3 font-sans">
                        <span className="font-mono text-[9px] uppercase tracking-wider opacity-40 block font-bold">Items Ordered</span>
                        <div className="divide-y divide-[#1A1A1A]/5 dark:divide-white/5 space-y-2">
                          {activeOrder.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs pt-2 first:pt-0">
                              <span className="font-light">
                                {item.packageName} <strong className="font-mono text-[10px] ml-1">x{item.quantity}</strong>
                              </span>
                              <span className="font-mono font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t pt-3 mt-3 flex justify-between font-mono text-xs font-bold transition-colors border-[#1A1A1A]/10 dark:border-white/10">
                          <span>TOTAL SECURED AMOUNT:</span>
                          <span>${activeOrder.total.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Delivery Address Details */}
                      <div className="space-y-4 font-sans text-xs">
                        <div>
                          <span className="font-mono text-[9px] uppercase tracking-wider opacity-40 block font-bold mb-1">Shipping Destination</span>
                          <p className="font-bold">{activeOrder.shippingAddress.name}</p>
                          <p className="font-light mt-1 text-[#1A1A1A]/80 dark:text-white/80">{activeOrder.shippingAddress.address}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono opacity-80 pt-2 border-t border-[#1A1A1A]/5 dark:border-white/5">
                          <div>
                            <span className="block font-bold">Phone</span>
                            <span>{activeOrder.shippingAddress.phone}</span>
                          </div>
                          <div>
                            <span className="block font-bold">Email</span>
                            <span>{activeOrder.shippingAddress.email}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              );
            })()
          ) : (
            /* EMPTY TRACKER SELECT STATE */
            <div className={`border p-12 text-center rounded-none shadow-sm transition-colors flex flex-col items-center justify-center min-h-[350px] ${
              darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
            }`}>
              <Truck className={`w-12 h-12 mb-4 opacity-25 animate-pulse ${darkMode ? "text-white" : "text-[#1A1A1A]"}`} />
              <h3 className="font-sans text-xl font-normal mb-2">No Active Track Stream Selected</h3>
              <p className={`font-sans text-xs max-w-md leading-relaxed mb-6 ${darkMode ? "text-white/50" : "text-[#1A1A1A]/50"}`}>
                Enter a Reference ID from your checkout receipt or select an item from your local order logs list to stream live temperature-controlled freight telemetry.
              </p>
              <div className={`text-xs font-mono p-4 rounded-none max-w-sm border ${
                darkMode ? "bg-white/5 border-white/10 text-white/70" : "bg-black/5 border-[#1A1A1A]/10 text-[#1A1A1A]/70"
              }`}>
                ℹ️ Standard continental US transit requires a maximum of 7 days to complete.
              </div>
            </div>
          )}

          {/* DEDICATED REAL-USER SUPPORT CONSOLE */}
          <div className={`border p-6 rounded-none shadow-sm transition-colors ${
            darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
          }`}>
            <h3 className="font-sans text-sm font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
              <HelpCircle className={`w-4.5 h-4.5 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
              <span>Real-User Support Desk</span>
            </h3>
            <p className={`font-sans text-xs leading-relaxed mb-6 ${darkMode ? "text-white/60" : "text-[#1A1A1A]/60"}`}>
              Need real-time logistics details, custom cut adjustments, or regional freight coordinates? 
              Contact our direct ranch support desk.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Direct Support Channels */}
              <div className="space-y-4 font-sans text-xs">
                <span className="font-mono text-[9px] uppercase tracking-wider opacity-40 block font-bold">Direct Channels</span>
                
                <div className="space-y-3 font-sans">
                  <div className="flex gap-3 items-center">
                    <Mail className={`w-4 h-4 shrink-0 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
                    <div>
                      <span className="block font-semibold">Support Desk Email</span>
                      <a 
                        href={`mailto:${RANCH_INFO.email}`} 
                        className={`underline hover:opacity-80 transition-opacity ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`}
                      >
                        {RANCH_INFO.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex gap-3 items-center">
                    <Phone className={`w-4 h-4 shrink-0 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
                    <div>
                      <span className="block font-semibold">Logistics Hotline</span>
                      <span className="opacity-85">{RANCH_INFO.phone}</span>
                    </div>
                  </div>

                  <div className="flex gap-3 items-center pt-2 border-t border-[#1A1A1A]/10 dark:border-white/10">
                    <div className="w-4 h-4 text-center font-bold text-xs shrink-0 flex items-center justify-center border rounded-full">F</div>
                    <div>
                      <span className="block font-semibold">Facebook Page</span>
                      <a 
                        href={RANCH_INFO.facebook} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className={`underline text-[11px] block mt-0.5 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`}
                      >
                        Visit our Facebook Page
                      </a>
                    </div>
                  </div>
                </div>

              </div>

              {/* Secure Message Ticket */}
              <div>
                <form onSubmit={handleSupportSubmit} className="space-y-3 font-sans text-xs">
                  <span className="font-mono text-[9px] uppercase tracking-wider opacity-40 block font-bold">Transmit Support Ticket</span>
                  
                  <div>
                    <textarea
                      required
                      rows={3}
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      placeholder="e.g. Requesting specific delivery window details or adding butcher instructions..."
                      className={`w-full bg-transparent border px-3 py-2 text-xs focus:outline-none focus:border-[#800020] dark:focus:border-[#FF6347] transition-colors ${
                        darkMode ? "border-white/10 text-white" : "border-[#1A1A1A]/10 text-[#1A1A1A]"
                      }`}
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className={`px-4 py-2 font-bold uppercase tracking-widest text-[9px] cursor-pointer transition-colors shadow-xs ${
                      darkMode ? "bg-[#FF6347] text-black hover:bg-white" : "bg-[#800020] text-white hover:bg-[#6F350A]"
                    }`}
                  >
                    Submit Ticket
                  </button>

                  {supportSubmitted && (
                    <div className="text-emerald-500 font-mono text-[10px] uppercase tracking-wider mt-2 animate-pulse">
                      ✓ Support ticket transmitted to logistics team!
                    </div>
                  )}
                </form>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
