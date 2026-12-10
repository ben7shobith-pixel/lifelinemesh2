import {
  err,
  ok,
  type CargoBundle,
  type DepotInventory,
  type Result,
  type SupplyCategory,
} from '../types/domain';

export function emptyCargo(): CargoBundle {
  return { coldChain: 0, medical: 0, food: 0 };
}

export function totalCargoUnits(cargo: CargoBundle): number {
  return cargo.coldChain + cargo.medical + cargo.food;
}

export function addCargo(a: CargoBundle, b: CargoBundle): CargoBundle {
  return {
    coldChain: a.coldChain + b.coldChain,
    medical: a.medical + b.medical,
    food: a.food + b.food,
  };
}

export function subCargo(a: CargoBundle, b: CargoBundle): CargoBundle {
  return {
    coldChain: Math.max(0, a.coldChain - b.coldChain),
    medical: Math.max(0, a.medical - b.medical),
    food: Math.max(0, a.food - b.food),
  };
}

export function canFulfillCargo(
  available: CargoBundle,
  requested: CargoBundle,
): boolean {
  return (
    available.coldChain >= requested.coldChain &&
    available.medical >= requested.medical &&
    available.food >= requested.food
  );
}

/**
 * Atomic double-entry reservation: moves stock from `available` to `reserved`.
 */
export function reserveDepotStock(
  depots: Record<string, DepotInventory>,
  depotId: string,
  cargo: CargoBundle,
): Result<Record<string, DepotInventory>> {
  const depot = depots[depotId];
  if (!depot) {
    return err(`Unknown depot ${depotId}`);
  }
  if (!depot.online) {
    return err(`Depot ${depotId} is offline`);
  }
  if (totalCargoUnits(cargo) <= 0) {
    return err('Cannot reserve empty cargo bundle');
  }
  if (!canFulfillCargo(depot.available, cargo)) {
    return err(`Insufficient stock at ${depotId}`);
  }

  const updated: DepotInventory = {
    ...depot,
    available: subCargo(depot.available, cargo),
    reserved: addCargo(depot.reserved, cargo),
  };

  return ok({
    ...depots,
    [depotId]: updated,
  });
}

/**
 * Atomic rollback: returns stock from `reserved` back to `available`.
 */
export function releaseDepotStock(
  depots: Record<string, DepotInventory>,
  depotId: string,
  cargo: CargoBundle,
): Result<Record<string, DepotInventory>> {
  const depot = depots[depotId];
  if (!depot) {
    return err(`Unknown depot ${depotId}`);
  }
  const actualRelease: CargoBundle = {
    coldChain: Math.min(depot.reserved.coldChain, cargo.coldChain),
    medical: Math.min(depot.reserved.medical, cargo.medical),
    food: Math.min(depot.reserved.food, cargo.food),
  };
  const updated: DepotInventory = {
    ...depot,
    available: addCargo(depot.available, actualRelease),
    reserved: subCargo(depot.reserved, actualRelease),
  };
  return ok({
    ...depots,
    [depotId]: updated,
  });
}

/**
 * Commits delivery from `reserved` to `delivered` (or into hub `available` for handoff).
 */
export function commitDepotDelivery(
  depots: Record<string, DepotInventory>,
  sourceDepotId: string,
  cargo: CargoBundle,
  targetHubId?: string,
): Result<Record<string, DepotInventory>> {
  const source = depots[sourceDepotId];
  if (!source) {
    return err(`Unknown depot ${sourceDepotId}`);
  }
  const actualCommit: CargoBundle = {
    coldChain: Math.min(source.reserved.coldChain, cargo.coldChain),
    medical: Math.min(source.reserved.medical, cargo.medical),
    food: Math.min(source.reserved.food, cargo.food),
  };
  const nextDepots: Record<string, DepotInventory> = {
    ...depots,
    [sourceDepotId]: {
      ...source,
      reserved: subCargo(source.reserved, actualCommit),
      delivered: addCargo(source.delivered, actualCommit),
    },
  };

  if (targetHubId) {
    const hub = nextDepots[targetHubId];
    if (hub) {
      nextDepots[targetHubId] = {
        ...hub,
        available: addCargo(hub.available, actualCommit),
      };
    }
  }

  return ok(nextDepots);
}

/**
 * Conservative reconciliation when a depot reports conflicting counts.
 * Takes min(local, reported) per category and flags conflictDetected = true.
 */
export function reconcileConflictingStock(
  depots: Record<string, DepotInventory>,
  depotId: string,
  reportedAvailable: CargoBundle,
): Result<Record<string, DepotInventory>> {
  const depot = depots[depotId];
  if (!depot) {
    return err(`Unknown depot ${depotId}`);
  }
  const reconciled: CargoBundle = {
    coldChain: Math.min(depot.available.coldChain, Math.max(0, reportedAvailable.coldChain)),
    medical: Math.min(depot.available.medical, Math.max(0, reportedAvailable.medical)),
    food: Math.min(depot.available.food, Math.max(0, reportedAvailable.food)),
  };
  return ok({
    ...depots,
    [depotId]: {
      ...depot,
      available: reconciled,
      conflictDetected: true,
    },
  });
}

/**
 * Mutual-aid procurement injection into D3 when system-wide cold-chain or medical reserves run low.
 */
export function applyMutualAidRestock(
  depots: Record<string, DepotInventory>,
  targetDepotId: string,
  category: SupplyCategory,
  amount: number,
): Record<string, DepotInventory> {
  const depot = depots[targetDepotId];
  if (!depot || amount <= 0) return depots;
  return {
    ...depots,
    [targetDepotId]: {
      ...depot,
      available: {
        ...depot.available,
        [category]: depot.available[category] + amount,
      },
    },
  };
}
