import { ErrorCodes, anomaly, type Anomaly } from "../domain/errors";
import { joinPath } from "../utils/path";

export interface ValidNode {
    id: number;
    name: string;
    active: boolean;
    children: unknown[];
}

// Revisa un solo nodo. Agrega sus anomalías a la lista y devuelve el nodo
// normalizado, o null si no se puede usar (se descarta junto con su rama).
export function validateNode(raw: unknown, parentPath: string, anomalies: Anomaly[]): ValidNode | null {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
        anomalies.push(anomaly(ErrorCodes.INVALID_NODE, null, parentPath, `El nodo no es un objeto: ${String(raw)}`));
        return null;
    }

    const { id, name, active, subcategories } = raw as Record<string, unknown>;
    const validId = Number.isInteger(id) ? (id as number) : null;
    const cleanName = typeof name === "string" ? name.trim() : "";
    const path = cleanName ? joinPath(parentPath, cleanName) : parentPath;
    let usable = true;

    if (validId === null) {
        anomalies.push(anomaly(ErrorCodes.INVALID_ID, null, path, `ID inválido: ${String(id)}`));
        usable = false;
    }
    if (cleanName === "") {
        anomalies.push(anomaly(ErrorCodes.INVALID_NAME, validId, path, "El nombre está vacío o no es un string"));
        usable = false;
    } else if (cleanName !== name) {
        anomalies.push(anomaly(ErrorCodes.INVALID_NAME, validId, path, "El nombre tenía espacios extra; se normalizó"));
    }
    if (typeof active !== "boolean") {
        anomalies.push(anomaly(ErrorCodes.INVALID_NODE, validId, path, "active no es booleano"));
        usable = false;
    }
    if (!Array.isArray(subcategories)) {
        anomalies.push(anomaly(ErrorCodes.INVALID_SUBCATEGORIES, validId, path, "subcategories falta o no es un array; se trata como hoja"));
    }

    if (!usable) {
        return null;
    }
    return {
        id: validId as number,
        name: cleanName,
        active: active as boolean,
        children: Array.isArray(subcategories) ? subcategories : [],
    };
}
