import { describe, it, expect } from "vitest";
import { analyzeStructure } from "../src/index";
import { structure } from "./fixtures/structure";

const codes = (input: unknown) => analyzeStructure(input).anomalies.map(a => a.code);

describe("analyzeStructure", () => {
    it("reporta una estructura válida sin anomalías", () => {
        expect(analyzeStructure(structure)).toEqual({
            activeLeafPaths: [
                "Electrónica/Accesorios",
                "Electrónica/Celulares",
                "Electrónica/Computadoras/Laptops",
            ],
            totalNodes: 6,
            activeNodes: 5,
            inactiveNodes: 1,
            maxDepth: 2,
            anomalies: [],
        });
    });

    it("reporta datos inválidos sin cortar el procesamiento", () => {
        const input = {
            id: 1,
            name: "Raíz",
            active: true,
            subcategories: [
                null,
                { id: 2, name: "  Ropa  ", active: true },               // sin subcategories, con espacios
                { id: 3, name: "", active: true, subcategories: [] },    // nombre vacío
                { id: "x", name: "Mal", active: true, subcategories: [] }, // ID inválido
                "texto",                                                  // no es un objeto
            ],
        };

        const report = analyzeStructure(input);

        expect(report.activeLeafPaths).toEqual(["Raíz/Ropa"]);
        expect(report.totalNodes).toBe(2);
        expect(report.anomalies.map(a => a.code)).toEqual([
            "NULL_CHILD",
            "INVALID_NAME",
            "INVALID_SUBCATEGORIES",
            "INVALID_NAME",
            "INVALID_ID",
            "INVALID_NODE",
        ]);
        expect(report.anomalies[0]).toEqual({
            code: "NULL_CHILD",
            id: null,
            path: "Raíz",
            detail: "Hijo null en subcategories",
        });
        expect(report.anomalies[4]).toMatchObject({ code: "INVALID_ID", path: "Raíz/Mal" });
    });

    it("descarta el segundo nodo con un ID repetido", () => {
        const input = {
            id: 1, name: "Raíz", active: true, subcategories: [
                { id: 2, name: "A", active: true, subcategories: [] },
                { id: 2, name: "B", active: true, subcategories: [] },
            ],
        };

        const report = analyzeStructure(input);

        expect(report.activeLeafPaths).toEqual(["Raíz/A"]);
        expect(report.anomalies).toEqual([
            { code: "DUPLICATE_ID", id: 2, path: "Raíz/B", detail: "Ya existe otro nodo con este ID; se descarta este" },
        ]);
    });

    it("detecta un ciclo sin entrar en loop infinito", () => {
        const root: any = { id: 1, name: "Raíz", active: true, subcategories: [] };
        const child: any = { id: 2, name: "Hijo", active: true, subcategories: [root] };
        root.subcategories.push(child);

        const report = analyzeStructure(root);

        // Hijo no es hoja: su subcategories no está vacío (solo contiene la referencia circular)
        expect(report.activeLeafPaths).toEqual([]);
        expect(report.totalNodes).toBe(2);
        expect(report.anomalies).toEqual([
            { code: "CYCLE_DETECTED", id: 1, path: "Raíz/Hijo", detail: "El objeto ya se visitó (ciclo o reutilización)" },
        ]);
    });

    it("reporta como ciclo un objeto reutilizado en otra rama", () => {
        const shared = { id: 3, name: "Compartido", active: true, subcategories: [] };
        const input = {
            id: 1, name: "Raíz", active: true, subcategories: [
                { id: 2, name: "A", active: true, subcategories: [shared] },
                shared,
            ],
        };

        expect(codes(input)).toEqual(["CYCLE_DETECTED"]);
        expect(analyzeStructure(input).activeLeafPaths).toEqual(["Raíz/A/Compartido"]);
    });

    it("cuenta los nodos debajo de una rama inactiva, pero no sus hojas", () => {
        const input = {
            id: 1, name: "Raíz", active: true, subcategories: [
                { id: 2, name: "Inactiva", active: false, subcategories: [
                    { id: 3, name: "HojaActiva", active: true, subcategories: [] },
                ] },
                { id: 4, name: "Visible", active: true, subcategories: [] },
            ],
        };

        expect(analyzeStructure(input)).toMatchObject({
            activeLeafPaths: ["Raíz/Visible"],
            totalNodes: 4,
            activeNodes: 3,
            inactiveNodes: 1,
        });
    });

    it("no confunde dos hijos de texto iguales con un ciclo", () => {
        const input = { id: 1, name: "Raíz", active: true, subcategories: ["texto", "texto"] };

        expect(codes(input)).toEqual(["INVALID_NODE", "INVALID_NODE"]);
    });

    it("devuelve INVALID_INPUT si la estructura es null", () => {
        expect(codes(null)).toEqual(["INVALID_INPUT"]);
    });

    it("procesa árboles muy profundos sin stack overflow", () => {
        let deep: any = { id: 0, name: "n0", active: true, subcategories: [] };
        const root = deep;
        for (let i = 1; i <= 50_000; i++) {
            const next = { id: i, name: "n" + i, active: true, subcategories: [] };
            deep.subcategories.push(next);
            deep = next;
        }

        const report = analyzeStructure(root);
        expect(report.anomalies).toEqual([]);
        expect(report.totalNodes).toBe(50_001);
        expect(report.maxDepth).toBe(50_000);
        expect(report.activeLeafPaths).toHaveLength(1);
        expect(report.activeLeafPaths[0].endsWith("/n49999/n50000")).toBe(true);
    });

    it("no modifica la estructura original", () => {
        const input = { id: 1, name: "  Raíz ", active: true, subcategories: [null] };
        const copy = JSON.parse(JSON.stringify(input));

        analyzeStructure(input);

        expect(input).toEqual(copy);
    });
});
