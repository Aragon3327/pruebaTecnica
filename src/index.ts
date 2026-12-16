// Punto de entrada: API pública de la capa de dominio.
export type { Category, CategorySearchResult, StructureReport } from "./domain/category";
export { ErrorCodes, type ErrorCode, type Anomaly } from "./domain/errors";

export { getActiveLeafPaths } from "./operations/getActiveLeafPaths";
export { findCategoryById } from "./operations/findCategoryById";
export { analyzeStructure } from "./operations/analyzeStructure";
