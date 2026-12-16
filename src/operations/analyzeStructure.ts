import type { StructureReport } from "../domain/category";
import { ErrorCodes, anomaly } from "../domain/errors";
import { validateNode } from "../validation/validateNode";
import { joinPath } from "../utils/path";

interface Pending {
    raw: unknown;
    parentPath: string;
    depth: number;
    parentVisible: boolean;
}

export function analyzeStructure(input: unknown): StructureReport {
    const report: StructureReport = {
        activeLeafPaths: [],
        totalNodes: 0,
        activeNodes: 0,
        inactiveNodes: 0,
        maxDepth: 0,
        anomalies: [],
    };
    if (input === null || input === undefined) {
        report.anomalies.push(anomaly(ErrorCodes.INVALID_INPUT, null, "", "La estructura es null o undefined"));
        return report;
    }

    const visitedObjects = new Set<object>();
    const seenIds = new Set<number>();
    const stack: Pending[] = [{ raw: input, parentPath: "", depth: 0, parentVisible: true }];

    while (stack.length > 0) {
        const { raw, parentPath, depth, parentVisible } = stack.pop()!;

        if (raw === null || raw === undefined) {
            report.anomalies.push(anomaly(ErrorCodes.NULL_CHILD, null, parentPath, `Hijo ${String(raw)} en subcategories`));
            continue;
        }
        if (typeof raw === "object") {
            if (visitedObjects.has(raw)) {
                const id = (raw as { id?: unknown }).id;
                report.anomalies.push(anomaly(ErrorCodes.CYCLE_DETECTED, typeof id === "number" ? id : null, parentPath,
                    "El objeto ya se visitó (ciclo o reutilización)"));
                continue;
            }
            visitedObjects.add(raw);
        }

        const node = validateNode(raw, parentPath, report.anomalies);
        if (node === null) {
            continue;
        }
        const path = joinPath(parentPath, node.name);
        if (seenIds.has(node.id)) {
            report.anomalies.push(anomaly(ErrorCodes.DUPLICATE_ID, node.id, path, "Ya existe otro nodo con este ID; se descarta este"));
            continue;
        }
        seenIds.add(node.id);

        report.totalNodes++;
        if (node.active) {
            report.activeNodes++;
        } else {
            report.inactiveNodes++;
        }
        report.maxDepth = Math.max(report.maxDepth, depth);

        const visible = parentVisible && node.active;
        if (visible && node.children.length === 0) {
            report.activeLeafPaths.push(path);
        }

        for (let i = node.children.length - 1; i >= 0; i--) {
            stack.push({ raw: node.children[i], parentPath: path, depth: depth + 1, parentVisible: visible });
        }
    }

    report.activeLeafPaths.sort((a, b) => a.localeCompare(b));
    return report;
}
