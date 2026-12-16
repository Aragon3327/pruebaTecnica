import type { Anomaly } from "./errors";

export interface Category {
    id: number;
    name: string;
    active: boolean;
    subcategories: Category[];
}

export interface CategorySearchResult {
    node: Category;
    path: string;
    depth: number;
    parentId: number | null; // null cuando el nodo es la raíz
    isLeaf: boolean;
}

export interface StructureReport {
    activeLeafPaths: string[];
    totalNodes: number;
    activeNodes: number;
    inactiveNodes: number;
    maxDepth: number;
    anomalies: Anomaly[];
}
