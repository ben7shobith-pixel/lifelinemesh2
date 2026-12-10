import { err, ok, type Result, type Role } from '../types/domain';

export type ProtectedAction =
  | 'GUARDIAN_APPROVE'
  | 'GUARDIAN_VETO'
  | 'TRIGGER_CHAOS'
  | 'MODIFY_SETTINGS'
  | 'SUBMIT_SOS'
  | 'CONTROL_SIM'
  | 'ACK_COMMS'
  | 'READ_TELEMETRY';

const ROLE_PERMISSIONS: Record<Role, ReadonlySet<ProtectedAction>> = {
  Commander: new Set([
    'GUARDIAN_APPROVE',
    'GUARDIAN_VETO',
    'TRIGGER_CHAOS',
    'MODIFY_SETTINGS',
    'SUBMIT_SOS',
    'CONTROL_SIM',
    'ACK_COMMS',
    'READ_TELEMETRY',
  ]),
  Operator: new Set([
    'SUBMIT_SOS',
    'CONTROL_SIM',
    'ACK_COMMS',
    'READ_TELEMETRY',
  ]),
  Viewer: new Set(['READ_TELEMETRY']),
};

export function checkRbacPermission(
  role: Role,
  action: ProtectedAction,
): Result<true, { status: 403; message: string }> {
  if (ROLE_PERMISSIONS[role].has(action)) {
    return ok(true);
  }
  return err({
    status: 403,
    message: `403 Forbidden: Role "${role}" is not permitted to perform "${action}"`,
  });
}
