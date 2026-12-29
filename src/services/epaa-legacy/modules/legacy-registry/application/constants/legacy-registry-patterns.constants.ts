export const LEGACY_CITIZEN_PATTERNS = {
  FIND_ALL: 'epaa-legacy.citizens.find-all',
  FIND_BY_ID: 'epaa-legacy.citizens.find-by-id',
  CREATE: 'epaa-legacy.citizens.create',
  UPDATE: 'epaa-legacy.citizens.update',
  DELETE: 'epaa-legacy.citizens.delete',
} as const;

export const LEGACY_CONNECTION_PATTERNS = {
  FIND_ALL: 'epaa-legacy.connections.find-all',
  FIND_BY_KEY: 'epaa-legacy.connections.find-by-cadastral-key',
  FIND_BY_CITIZEN: 'epaa-legacy.connections.find-by-citizen',
  CREATE: 'epaa-legacy.connections.create',
  UPDATE: 'epaa-legacy.connections.update',
  DELETE: 'epaa-legacy.connections.delete',
} as const;
