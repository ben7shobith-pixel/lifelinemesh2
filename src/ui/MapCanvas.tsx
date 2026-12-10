import type React from 'react';
import { useState } from 'react';
import type {
  EngineSnapshot,
  GraphEdge,
  GraphNode,
  VehicleState,
} from '../types/domain';

interface MapCanvasProps {
  readonly snapshot: EngineSnapshot;
  readonly selectedId: string | null;
  readonly onSelectNode: (node: GraphNode) => void;
  readonly onSelectEdge: (edge: GraphEdge) => void;
  readonly onSelectVehicle: (vehicle: VehicleState) => void;
}

export const MapCanvas: React.FC<MapCanvasProps> = ({
  snapshot,
  selectedId,
  onSelectNode,
  onSelectEdge,
  onSelectVehicle,
}) => {
  const [zoom, setZoom] = useState(1);
  const nodeMap = new Map(snapshot.nodes.map((n) => [n.id, n]));

  const vbWidth = 820 / zoom;
  const vbHeight = 500 / zoom;
  const vbX = (820 - vbWidth) / 2;
  const vbY = (500 - vbHeight) / 2;

  return (
    <div className="relative overflow-hidden rounded-lg border border-mesh-border bg-[#07111e]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mesh-border bg-mesh-panel/90 px-3 py-1.5 text-[11px] text-mesh-muted">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-sky-300">GIS Map: Hyderabad</span>
          <span>■ Depot</span>
          <span>◆ Hub</span>
          <span>● Zone</span>
          <span>— Road</span>
          <span>- - Water</span>
          <span>··· Air</span>
          <span className="text-red-300">✕ Closed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => {
              setZoom((z) => Math.min(1.8, Number((z + 0.2).toFixed(1))));
            }}
            className="rounded border border-mesh-border bg-mesh-card px-1.5 py-0.5 text-slate-200 hover:bg-slate-800"
          >
            +
          </button>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => {
              setZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))));
            }}
            className="rounded border border-mesh-border bg-mesh-card px-1.5 py-0.5 text-slate-200 hover:bg-slate-800"
          >
            −
          </button>
          <button
            type="button"
            aria-label="Reset map zoom"
            onClick={() => {
              setZoom(1);
            }}
            className="rounded border border-mesh-border bg-mesh-card px-1.5 py-0.5 text-slate-200 hover:bg-slate-800"
          >
            1:1
          </button>
        </div>
      </div>

      <svg
        viewBox={`${vbX} ${vbY} ${vbWidth} ${vbHeight}`}
        width="100%"
        height="460"
        role="img"
        aria-label="Hyderabad Musi River emergency supply network map"
        className="block h-[460px] w-full select-none bg-[#07111e]"
      >
        <defs>
          <pattern
            id="gis-grid"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 80 0 L 0 0 0 80"
              fill="none"
              stroke="#1e293b"
              strokeWidth="0.8"
            />
          </pattern>
        </defs>

        {/* GIS Coordinate Grid */}
        <rect x="0" y="0" width="820" height="500" fill="url(#gis-grid)" />

        {/* Lat/Lon labels */}
        <text x="10" y="18" fill="#64748b" fontSize="9">
          17.52°N · 78.32°E
        </text>
        <text x="720" y="18" fill="#64748b" fontSize="9">
          17.52°N · 78.62°E
        </text>
        <text x="10" y="490" fill="#64748b" fontSize="9">
          17.20°N · 78.32°E
        </text>

        {/* Outer Ring Road (ORR) */}
        <ellipse
          cx="415"
          cy="255"
          rx="365"
          ry="215"
          fill="none"
          stroke="#1e3a5f"
          strokeWidth="4"
          strokeDasharray="10 6"
          opacity="0.7"
        />
        <text x="590" y="65" fill="#475569" fontSize="10" fontWeight="600">
          Outer Ring Road (ORR)
        </text>

        {/* Inner Ring Road */}
        <ellipse
          cx="425"
          cy="250"
          rx="185"
          ry="115"
          fill="none"
          stroke="#1e293b"
          strokeWidth="2.5"
          opacity="0.8"
        />

        {/* Hussain Sagar Lake */}
        <path
          d="M 325 145 Q 355 128, 380 150 Q 375 180, 340 182 Q 315 170, 325 145 Z"
          fill="#0c4a6e"
          fillOpacity="0.65"
          stroke="#0284c7"
          strokeWidth="1.2"
        />
        <text x="348" y="164" textAnchor="middle" fill="#7dd3fc" fontSize="9">
          Hussain Sagar
        </text>

        {/* Osmansagar Reservoir (West) */}
        <ellipse
          cx="115"
          cy="335"
          rx="42"
          ry="22"
          fill="#0c4a6e"
          fillOpacity="0.55"
          stroke="#0284c7"
          strokeWidth="1"
        />
        <text x="115" y="338" textAnchor="middle" fill="#7dd3fc" fontSize="8.5">
          Osmansagar
        </text>

        {/* Musi River Floodplain */}
        <path
          d="M 20 330 Q 175 295, 310 305 T 490 315 T 795 365"
          fill="none"
          stroke="#1d4ed8"
          strokeOpacity={0.22 + snapshot.floodSeverity * 0.28}
          strokeWidth={24 + snapshot.floodSeverity * 18}
          strokeLinecap="round"
        />
        <path
          d="M 20 330 Q 175 295, 310 305 T 490 315 T 795 365"
          fill="none"
          stroke="#38bdf8"
          strokeOpacity="0.55"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <text x="210" y="328" fill="#7dd3fc" fontSize="10" fontWeight="600">
          Musi River Floodplain (H={(snapshot.floodSeverity * 100).toFixed(0)}%)
        </text>

        {/* Network Edges */}
        {snapshot.edges.map((edge) => {
          const from = nodeMap.get(edge.from);
          const to = nodeMap.get(edge.to);
          if (!from || !to) return null;

          const hazard = snapshot.hazards[edge.id];
          const isClosed = edge.closed || (hazard ? !hazard.passable : false);
          const risk = hazard?.totalRisk ?? edge.baseRisk;
          const strokeColor = isClosed
            ? '#ef4444'
            : risk >= 0.5
              ? '#f59e0b'
              : edge.mode === 'water'
                ? '#38bdf8'
                : edge.mode === 'air'
                  ? '#a78bfa'
                  : '#64748b';

          const strokeDasharray =
            edge.mode === 'water'
              ? '8 5'
              : edge.mode === 'air'
                ? '2 5'
                : undefined;

          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2;
          const expiryLabel =
            hazard && Number.isFinite(hazard.closureExpiryMin)
              ? `T_close ${hazard.closureExpiryMin}m`
              : 'Safe';

          return (
            <g
              key={edge.id}
              tabIndex={0}
              role="button"
              aria-label={`${edge.label}, ${edge.mode} route, ${isClosed ? 'CLOSED' : `risk ${(risk * 100).toFixed(0)}%, ${expiryLabel}`}`}
              onClick={() => {
                onSelectEdge(edge);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectEdge(edge);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={strokeColor}
                strokeWidth={selectedId === edge.id ? 4.5 : 2.8}
                strokeDasharray={strokeDasharray}
                strokeOpacity={isClosed ? 0.9 : 0.92}
              />
              {isClosed && (
                <text
                  x={midX}
                  y={midY + 4}
                  textAnchor="middle"
                  fill="#fca5a5"
                  fontSize="14"
                  fontWeight="bold"
                >
                  ✕
                </text>
              )}
              {edge.isChokePoint && !isClosed && (
                <text
                  x={midX + 10}
                  y={midY - 6}
                  fill="#fcd34d"
                  fontSize="10"
                  fontWeight="600"
                >
                  Chaderghat ({expiryLabel})
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes (depots = squares, hub = diamond, zones = circles) */}
        {snapshot.nodes.map((node) => {
          const isSelected = selectedId === node.id;
          const zone = snapshot.zones[node.id];
          const depot = snapshot.depots[node.id];
          const fill =
            node.status === 'offline'
              ? '#7f1d1d'
              : node.type === 'depot'
                ? '#0284c7'
                : node.type === 'hub'
                  ? '#7c3aed'
                  : node.priority >= 4
                    ? '#dc2626'
                    : node.priority === 3
                      ? '#d97706'
                      : '#059669';

          const statusDesc = depot
            ? `Depot ${node.status}, Cold ${depot.available.coldChain}, Med ${depot.available.medical}, Food ${depot.available.food}`
            : zone
              ? `Zone priority ${zone.priority}, delivered ${zone.delivered.coldChain + zone.delivered.medical + zone.delivered.food} of ${zone.required.coldChain + zone.required.medical + zone.required.food}`
              : node.type;

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              tabIndex={0}
              role="button"
              aria-label={`${node.id} ${node.name}, ${statusDesc}`}
              onClick={() => {
                onSelectNode(node);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectNode(node);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              {node.type === 'depot' ? (
                <rect
                  x={-14}
                  y={-14}
                  width={28}
                  height={28}
                  rx={4}
                  fill={fill}
                  stroke={isSelected ? '#ffffff' : '#93c5fd'}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
              ) : node.type === 'hub' ? (
                <polygon
                  points="0,-17 17,0 0,17 -17,0"
                  fill={fill}
                  stroke={isSelected ? '#ffffff' : '#ddd6fe'}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
              ) : node.type === 'junction' ? (
                <rect
                  x={-8}
                  y={-8}
                  width={16}
                  height={16}
                  transform="rotate(45)"
                  fill="#334155"
                  stroke={isSelected ? '#ffffff' : '#94a3b8'}
                  strokeWidth={1.5}
                />
              ) : (
                <circle
                  r={15}
                  fill={fill}
                  stroke={isSelected ? '#ffffff' : '#e2e8f0'}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
              )}

              <text
                y={4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="bold"
              >
                {node.id}
              </text>
              <text
                y={27}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize="10"
                fontWeight="500"
              >
                {node.name.split(' ')[0]}
              </text>
            </g>
          );
        })}

        {/* Vehicles (incremental transform updates) */}
        {snapshot.vehicles.map((v) => {
          const isSelected = selectedId === v.id;
          const badgeColor =
            v.status === 'hold'
              ? '#ef4444'
              : v.deadReckoning
                ? '#f59e0b'
                : v.status === 'en_route'
                  ? '#22c55e'
                  : '#94a3b8';

          return (
            <g
              key={v.id}
              transform={`translate(${v.x.toFixed(1)}, ${(v.y - 18).toFixed(1)})`}
              tabIndex={0}
              role="button"
              aria-label={`Vehicle ${v.id} ${v.callsign}, ${v.mode}, status ${v.status}, fuel ${v.fuelPct.toFixed(0)}%${v.deadReckoning ? ', dead reckoning' : ''}`}
              onClick={() => {
                onSelectVehicle(v);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectVehicle(v);
                }
              }}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={-16}
                y={-9}
                width={32}
                height={18}
                rx={4}
                fill="#0f172a"
                stroke={isSelected ? '#38bdf8' : badgeColor}
                strokeWidth={isSelected ? 2.5 : 1.5}
              />
              <text
                y={3}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize="9"
                fontWeight="bold"
              >
                {v.id}
              </text>
            </g>
          );
        })}

        {/* Scale Bar & North Arrow */}
        <g transform="translate(690, 472)">
          <line x1="0" y1="0" x2="80" y2="0" stroke="#94a3b8" strokeWidth="2" />
          <line x1="0" y1="-4" x2="0" y2="4" stroke="#94a3b8" strokeWidth="2" />
          <line x1="80" y1="-4" x2="80" y2="4" stroke="#94a3b8" strokeWidth="2" />
          <text x="40" y="-6" textAnchor="middle" fill="#cbd5e1" fontSize="9">
            5 km
          </text>
        </g>
        <g transform="translate(792, 465)">
          <text x="0" y="0" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="bold">
            N ▲
          </text>
        </g>
      </svg>
    </div>
  );
};
