
export const ErrorCodes = Object.freeze({
  // Entrada general
  INVALID_INPUT: 'INVALID_INPUT',

  INVALID_NODE: 'INVALID_NODE',
  INVALID_ID: 'INVALID_ID',
  DUPLICATE_ID: 'DUPLICATE_ID',
  INVALID_NAME: 'INVALID_NAME',
  INVALID_SUBCATEGORIES: 'INVALID_SUBCATEGORIES',
  NULL_CHILD: 'NULL_CHILD',
  CYCLE_DETECTED: 'CYCLE_DETECTED',

} as const);

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];

export interface Anomaly {
  code: ErrorCode;
  id: number | null;
  path: string;
  detail: string;
}

export function anomaly(code: ErrorCode, id: number | null, path: string, detail: string): Anomaly {
  return { code, id, path, detail };
}
