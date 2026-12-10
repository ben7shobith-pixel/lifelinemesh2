import type {
  DepotInventory,
  GraphEdge,
  GraphNode,
  VehicleState,
  ZoneDemand,
} from '../types/domain';

export const DEFAULT_SCENARIO_SEED = 20260915;

export const INITIAL_NODES: readonly GraphNode[] = [
  {
    id: 'D1',
    name: 'Secunderabad Depot',
    type: 'depot',
    x: 420,
    y: 95,
    priority: 0,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'D2',
    name: 'Shamshabad Cold-Chain Hub',
    type: 'depot',
    x: 245,
    y: 430,
    priority: 0,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'D3',
    name: 'Medchal Mutual-Aid Depot',
    type: 'depot',
    x: 150,
    y: 55,
    priority: 0,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'H',
    name: 'Moosi Boat & Drone Hub',
    type: 'hub',
    x: 410,
    y: 295,
    priority: 0,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'BN',
    name: 'Chaderghat North Bank',
    type: 'junction',
    x: 525,
    y: 230,
    priority: 0,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'BS',
    name: 'Chaderghat South Bank',
    type: 'junction',
    x: 545,
    y: 345,
    priority: 0,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'Z1',
    name: 'Osmania Hospital',
    type: 'zone',
    x: 340,
    y: 215,
    priority: 3,
    vulnerableCount: 18,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'Z2',
    name: 'Gandhi Hospital',
    type: 'zone',
    x: 485,
    y: 150,
    priority: 3,
    vulnerableCount: 14,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'Z3',
    name: 'Dilsukhnagar Relief Camp',
    type: 'zone',
    x: 685,
    y: 315,
    priority: 1,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'Z4',
    name: 'LB Nagar Relief Camp',
    type: 'zone',
    x: 720,
    y: 415,
    priority: 1,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'Z5',
    name: 'Kukatpally Relief Camp',
    type: 'zone',
    x: 115,
    y: 185,
    priority: 1,
    vulnerableCount: 0,
    offlineComms: false,
    status: 'online',
  },
  {
    id: 'Z6',
    name: 'Nandigama Isolated Village',
    type: 'zone',
    x: 555,
    y: 445,
    priority: 4,
    vulnerableCount: 40,
    offlineComms: true,
    status: 'degraded',
  },
];

export const INITIAL_EDGES: readonly GraphEdge[] = [
  // Road network
  { id: 'E_D3_D1', from: 'D3', to: 'D1', mode: 'road', lengthKm: 14, baseRisk: 0.04, floodSensitivity: 0.25, label: 'NH-44 Medchal Corridor', closed: false },
  { id: 'E_D3_Z5', from: 'D3', to: 'Z5', mode: 'road', lengthKm: 13, baseRisk: 0.05, floodSensitivity: 0.30, label: 'Kukatpally Outer Link', closed: false },
  { id: 'E_D1_Z2', from: 'D1', to: 'Z2', mode: 'road', lengthKm: 5, baseRisk: 0.05, floodSensitivity: 0.32, label: 'Secunderabad-Gandhi Ave', closed: false },
  { id: 'E_D1_Z1', from: 'D1', to: 'Z1', mode: 'road', lengthKm: 9, baseRisk: 0.08, floodSensitivity: 0.42, label: 'Tank Bund Road', closed: false },
  { id: 'E_Z2_BN', from: 'Z2', to: 'BN', mode: 'road', lengthKm: 6, baseRisk: 0.12, floodSensitivity: 0.50, label: 'Musheerabad Link', closed: false },
  { id: 'E_Z1_H', from: 'Z1', to: 'H', mode: 'road', lengthKm: 6, baseRisk: 0.14, floodSensitivity: 0.65, label: 'Afzalgunj-Moosi Approach', closed: false },
  { id: 'E_Z1_BN', from: 'Z1', to: 'BN', mode: 'road', lengthKm: 7, baseRisk: 0.12, floodSensitivity: 0.52, label: 'Koti-Chaderghat Rd', closed: false },
  { id: 'E_BN_BS', from: 'BN', to: 'BS', mode: 'road', lengthKm: 3, baseRisk: 0.24, floodSensitivity: 0.92, label: 'Chaderghat Bridge', isChokePoint: true, closed: false },
  { id: 'E_H_BS', from: 'H', to: 'BS', mode: 'road', lengthKm: 6, baseRisk: 0.16, floodSensitivity: 0.55, label: 'Purana Pul Bypass', closed: false },
  { id: 'E_BS_Z3', from: 'BS', to: 'Z3', mode: 'road', lengthKm: 7, baseRisk: 0.10, floodSensitivity: 0.45, label: 'Malakpet-Dilsukhnagar Rd', closed: false },
  { id: 'E_Z3_Z4', from: 'Z3', to: 'Z4', mode: 'road', lengthKm: 7, baseRisk: 0.08, floodSensitivity: 0.35, label: 'LB Nagar Highway', closed: false },
  { id: 'E_D2_Z5', from: 'D2', to: 'Z5', mode: 'road', lengthKm: 20, baseRisk: 0.06, floodSensitivity: 0.28, label: 'ORR West Expressway', closed: false },
  { id: 'E_D2_H', from: 'D2', to: 'H', mode: 'road', lengthKm: 15, baseRisk: 0.11, floodSensitivity: 0.48, label: 'PVNR Elevated Approach', closed: false },
  { id: 'E_D2_Z4', from: 'D2', to: 'Z4', mode: 'road', lengthKm: 18, baseRisk: 0.09, floodSensitivity: 0.36, label: 'ORR South Bypass', closed: false },
  { id: 'E_Z5_Z1', from: 'Z5', to: 'Z1', mode: 'road', lengthKm: 12, baseRisk: 0.09, floodSensitivity: 0.40, label: 'Panjagutta-Nampally Rd', closed: false },
  // Water channel (Musi River)
  { id: 'E_W_H_Z6', from: 'H', to: 'Z6', mode: 'water', lengthKm: 9, baseRisk: 0.15, floodSensitivity: 0.42, label: 'Musi Water Channel (H -> Z6)', closed: false },
  { id: 'E_W_H_BS', from: 'H', to: 'BS', mode: 'water', lengthKm: 5, baseRisk: 0.12, floodSensitivity: 0.35, label: 'Musi River Ferry (H -> BS)', closed: false },
  // Air corridors (Medical Drones)
  { id: 'E_A_H_Z6', from: 'H', to: 'Z6', mode: 'air', lengthKm: 8, baseRisk: 0.05, floodSensitivity: 0.18, label: 'Drone Corridor (H -> Z6)', closed: false },
  { id: 'E_A_D2_Z6', from: 'D2', to: 'Z6', mode: 'air', lengthKm: 11, baseRisk: 0.05, floodSensitivity: 0.18, label: 'Drone Corridor (D2 -> Z6)', closed: false },
  { id: 'E_A_H_Z1', from: 'H', to: 'Z1', mode: 'air', lengthKm: 5, baseRisk: 0.04, floodSensitivity: 0.15, label: 'Drone Corridor (H -> Z1)', closed: false },
];

export function createInitialDepots(): Record<string, DepotInventory> {
  return {
    D1: {
      nodeId: 'D1',
      available: { coldChain: 20, medical: 40, food: 60 },
      reserved: { coldChain: 0, medical: 0, food: 0 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      conflictDetected: false,
      online: true,
    },
    D2: {
      nodeId: 'D2',
      available: { coldChain: 15, medical: 30, food: 70 },
      reserved: { coldChain: 0, medical: 0, food: 0 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      conflictDetected: false,
      online: true,
    },
    D3: {
      nodeId: 'D3',
      available: { coldChain: 0, medical: 20, food: 80 },
      reserved: { coldChain: 0, medical: 0, food: 0 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      conflictDetected: false,
      online: true,
    },
    H: {
      nodeId: 'H',
      available: { coldChain: 0, medical: 0, food: 0 },
      reserved: { coldChain: 0, medical: 0, food: 0 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      conflictDetected: false,
      online: true,
    },
  };
}

export function createInitialZones(): Record<string, ZoneDemand> {
  return {
    Z1: {
      nodeId: 'Z1',
      priority: 3,
      vulnerableCount: 18,
      required: { coldChain: 12, medical: 20, food: 10 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      inTransit: { coldChain: 0, medical: 0, food: 0 },
      firstAidSimMinute: null,
      fulfilledSimMinute: null,
    },
    Z2: {
      nodeId: 'Z2',
      priority: 3,
      vulnerableCount: 14,
      required: { coldChain: 10, medical: 18, food: 10 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      inTransit: { coldChain: 0, medical: 0, food: 0 },
      firstAidSimMinute: null,
      fulfilledSimMinute: null,
    },
    Z3: {
      nodeId: 'Z3',
      priority: 1,
      vulnerableCount: 0,
      required: { coldChain: 0, medical: 10, food: 40 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      inTransit: { coldChain: 0, medical: 0, food: 0 },
      firstAidSimMinute: null,
      fulfilledSimMinute: null,
    },
    Z4: {
      nodeId: 'Z4',
      priority: 1,
      vulnerableCount: 0,
      required: { coldChain: 0, medical: 8, food: 35 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      inTransit: { coldChain: 0, medical: 0, food: 0 },
      firstAidSimMinute: null,
      fulfilledSimMinute: null,
    },
    Z5: {
      nodeId: 'Z5',
      priority: 1,
      vulnerableCount: 0,
      required: { coldChain: 0, medical: 6, food: 30 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      inTransit: { coldChain: 0, medical: 0, food: 0 },
      firstAidSimMinute: null,
      fulfilledSimMinute: null,
    },
    Z6: {
      nodeId: 'Z6',
      priority: 4,
      vulnerableCount: 40,
      required: { coldChain: 4, medical: 14, food: 20 },
      delivered: { coldChain: 0, medical: 0, food: 0 },
      inTransit: { coldChain: 0, medical: 0, food: 0 },
      firstAidSimMinute: null,
      fulfilledSimMinute: null,
    },
  };
}

function getNodeCoords(nodeId: string): { x: number; y: number } {
  const node = INITIAL_NODES.find((n) => n.id === nodeId);
  return node ? { x: node.x, y: node.y } : { x: 0, y: 0 };
}

export function createInitialVehicles(): VehicleState[] {
  const specs: Array<{
    id: string;
    callsign: string;
    type: VehicleState['type'];
    mode: VehicleState['mode'];
    capacity: number;
    coldChainCapable: boolean;
    fuelPct: number;
    speedKmh: number;
    homeNodeId: string;
  }> = [
    { id: 'T1', callsign: 'Reefer-1', type: 'refrigerated_truck', mode: 'road', capacity: 30, coldChainCapable: true, fuelPct: 100, speedKmh: 38, homeNodeId: 'D1' },
    { id: 'T2', callsign: 'Reefer-2', type: 'refrigerated_truck', mode: 'road', capacity: 30, coldChainCapable: true, fuelPct: 100, speedKmh: 38, homeNodeId: 'D2' },
    { id: 'T3', callsign: 'Heavy-3', type: 'heavy_truck', mode: 'road', capacity: 40, coldChainCapable: false, fuelPct: 32, speedKmh: 34, homeNodeId: 'D1' },
    { id: 'T4', callsign: 'Heavy-4', type: 'heavy_truck', mode: 'road', capacity: 40, coldChainCapable: false, fuelPct: 100, speedKmh: 34, homeNodeId: 'D3' },
    { id: 'B1', callsign: 'Boat-1', type: 'rescue_boat', mode: 'water', capacity: 20, coldChainCapable: false, fuelPct: 100, speedKmh: 24, homeNodeId: 'H' },
    { id: 'B2', callsign: 'Boat-2', type: 'rescue_boat', mode: 'water', capacity: 20, coldChainCapable: false, fuelPct: 100, speedKmh: 24, homeNodeId: 'H' },
    { id: 'R1', callsign: 'Drone-1', type: 'medical_drone', mode: 'air', capacity: 6, coldChainCapable: true, fuelPct: 100, speedKmh: 58, homeNodeId: 'H' },
    { id: 'R2', callsign: 'Drone-2', type: 'medical_drone', mode: 'air', capacity: 6, coldChainCapable: true, fuelPct: 100, speedKmh: 58, homeNodeId: 'D2' },
  ];

  return specs.map((spec) => {
    const coords = getNodeCoords(spec.homeNodeId);
    return {
      ...spec,
      currentNodeId: spec.homeNodeId,
      targetNodeId: null,
      sourceDepotId: null,
      routeNodeIds: [],
      routeEdgeIds: [],
      edgeIndex: 0,
      edgeProgress: 0,
      cargo: { coldChain: 0, medical: 0, food: 0 },
      status: 'idle',
      activeOrderId: null,
      lastGpsSimMinute: 0,
      deadReckoning: false,
      etaMin: 0,
      x: coords.x,
      y: coords.y,
    };
  });
}
