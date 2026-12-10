export type Result<T, E = string> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

export type SupplyCategory = 'coldChain' | 'medical' | 'food';

export interface CargoBundle {
  readonly coldChain: number;
  readonly medical: number;
  readonly food: number;
}

export type TransportMode = 'road' | 'water' | 'air';
export type NodeType = 'depot' | 'hub' | 'zone' | 'junction';
export type NodeStatus = 'online' | 'offline' | 'degraded';

export interface GraphNode {
  readonly id: string;
  readonly name: string;
  readonly type: NodeType;
  readonly x: number;
  readonly y: number;
  readonly priority: number;
  readonly vulnerableCount: number;
  readonly offlineComms: boolean;
  readonly status: NodeStatus;
}

export interface GraphEdge {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly mode: TransportMode;
  readonly lengthKm: number;
  readonly baseRisk: number;
  readonly floodSensitivity: number;
  readonly label: string;
  readonly isChokePoint?: boolean;
  readonly closed: boolean;
}

export interface EdgeHazardSnapshot {
  readonly edgeId: string;
  readonly risk: number;
  readonly uncertainty: number;
  readonly totalRisk: number;
  readonly closureExpiryMin: number;
  readonly cost: number;
  readonly passable: boolean;
}

export type VehicleType =
  | 'refrigerated_truck'
  | 'heavy_truck'
  | 'rescue_boat'
  | 'medical_drone';

export type VehicleStatus =
  | 'idle'
  | 'en_route'
  | 'hold'
  | 'returning'
  | 'stale_gps';

export interface VehicleState {
  readonly id: string;
  readonly callsign: string;
  readonly type: VehicleType;
  readonly mode: TransportMode;
  readonly capacity: number;
  readonly coldChainCapable: boolean;
  readonly fuelPct: number;
  readonly speedKmh: number;
  readonly homeNodeId: string;
  readonly currentNodeId: string;
  readonly targetNodeId: string | null;
  readonly sourceDepotId: string | null;
  readonly routeNodeIds: readonly string[];
  readonly routeEdgeIds: readonly string[];
  readonly edgeIndex: number;
  readonly edgeProgress: number;
  readonly cargo: CargoBundle;
  readonly status: VehicleStatus;
  readonly activeOrderId: string | null;
  readonly lastGpsSimMinute: number;
  readonly deadReckoning: boolean;
  readonly etaMin: number;
  readonly x: number;
  readonly y: number;
}

export interface DepotInventory {
  readonly nodeId: string;
  readonly available: CargoBundle;
  readonly reserved: CargoBundle;
  readonly delivered: CargoBundle;
  readonly conflictDetected: boolean;
  readonly online: boolean;
}

export interface ZoneDemand {
  readonly nodeId: string;
  readonly priority: number;
  readonly vulnerableCount: number;
  readonly required: CargoBundle;
  readonly delivered: CargoBundle;
  readonly inTransit: CargoBundle;
  readonly firstAidSimMinute: number | null;
  readonly fulfilledSimMinute: number | null;
}

export type AgentRole =
  | 'Sentinel'
  | 'SupplyScout'
  | 'NeedsTriage'
  | 'RoutePlanner'
  | 'Dispatcher'
  | 'Procurement'
  | 'Comms'
  | 'Guardian';

export interface AgentEvent {
  readonly id: string;
  readonly simMinute: number;
  readonly agent: AgentRole;
  readonly level: 'info' | 'warn' | 'alert' | 'security';
  readonly message: string;
  readonly detail?: string;
}

export interface CallForProposals {
  readonly orderId: string;
  readonly zoneId: string;
  readonly priority: number;
  readonly vulnerableCount: number;
  readonly requested: CargoBundle;
  readonly issuedAtSimMin: number;
  readonly isPrePosition?: boolean;
}

export interface Bid {
  readonly bidId: string;
  readonly orderId: string;
  readonly depotId: string;
  readonly vehicleId: string;
  readonly zoneId: string;
  readonly cargo: CargoBundle;
  readonly etaMin: number;
  readonly maxRisk: number;
  readonly minExpiryMargin: number;
  readonly projectedArrivalFuel: number;
  readonly coldChainThermalRisk: boolean;
  readonly compositeScore: number;
  readonly routeNodeIds: readonly string[];
  readonly routeEdgeIds: readonly string[];
  readonly rejectedReason?: string;
}

export interface AwardRecord {
  readonly orderId: string;
  readonly winningBid: Bid;
  readonly rejectedBids: readonly Bid[];
  readonly simMinute: number;
  readonly guardianHoldId: string | null;
}

export interface GuardianHold {
  readonly holdId: string;
  readonly orderId: string;
  readonly bid: Bid;
  readonly reasons: readonly string[];
  readonly createdAtSimMin: number;
  readonly status: 'pending' | 'approved' | 'vetoed';
  readonly rationale: string;
}

export interface CommsMessage {
  readonly id: string;
  readonly simMinute: number;
  readonly zoneId: string;
  readonly vehicleId: string;
  readonly textEn: string;
  readonly textTe: string;
  readonly textHi: string;
  readonly offlineQueued: boolean;
  readonly syncedAtSimMin: number | null;
  readonly acknowledged: boolean;
}

export type Role = 'Commander' | 'Operator' | 'Viewer';
export type Language = 'en' | 'te' | 'hi';

export interface AuditEntry {
  readonly seq: number;
  readonly simMinute: number;
  readonly actorRole: Role;
  readonly action: string;
  readonly payloadHash: string;
  readonly prevHash: string;
  readonly entryHash: string;
  readonly detail: string;
}

export interface EngineMetrics {
  readonly demandServedPct: number;
  readonly avgTimeToFirstAidMin: number;
  readonly vulnerableWaitMin: number;
  readonly lastReplanComputeMs: number;
  readonly lastReplanSimMin: number;
  readonly coldChainSpoilagePrevented: number;
  readonly threatsBlocked: number;
}

export interface TelemetryPoint {
  readonly simMinute: number;
  readonly floodSeverity: number;
  readonly meshServedPct: number;
  readonly naiveServedPct: number;
}

export interface SanitizedSosReport {
  readonly idempotencyKey: string;
  readonly reporterHash: string;
  readonly zoneId: string;
  readonly item: SupplyCategory;
  readonly quantity: number;
  readonly summary: string;
  readonly fencedText: string;
}

export interface CooldownBan {
  readonly vehicleId: string;
  readonly zoneId: string;
  readonly expiresAtSimMin: number;
}

export interface EngineSnapshot {
  readonly simMinute: number;
  readonly floodSeverity: number;
  readonly weatherDegraded: boolean;
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
  readonly hazards: Readonly<Record<string, EdgeHazardSnapshot>>;
  readonly depots: Readonly<Record<string, DepotInventory>>;
  readonly zones: Readonly<Record<string, ZoneDemand>>;
  readonly vehicles: readonly VehicleState[];
  readonly holds: readonly GuardianHold[];
  readonly awards: readonly AwardRecord[];
  readonly comms: readonly CommsMessage[];
  readonly metrics: EngineMetrics;
  readonly prePositioned: boolean;
  readonly procurementTriggered: boolean;
}
