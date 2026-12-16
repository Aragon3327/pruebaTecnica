import { describe, it, expect } from "vitest";
import { findCategoryById, type Category } from "../src/index";
import { structure } from "./fixtures/structure";

describe("findCategoryById", () => {
    it("encuentra un nodo profundo con su path, profundidad, padre y si es hoja", () => {
        expect(findCategoryById(structure, 5)).toEqual({
            node: { id: 5, name: "Laptops", active: true, subcategories: [] },
            path: "Electrónica/Computadoras/Laptops",
            depth: 2,
            parentId: 2,
            isLeaf: true,
        });
    });

    it("devuelve null si el ID no existe", () => {
        expect(findCategoryById(structure, 999)).toBeNull();
    });

    it("encuentra la raíz con profundidad 0 y parentId null", () => {
        const result = findCategoryById(structure, 1);
        expect(result).toMatchObject({
            path: "Electrónica",
            depth: 0,
            parentId: null,
            isLeaf: false,
        });
        expect(result?.node).toBe(structure);
    });

    it("también encuentra nodos inactivos", () => {
        expect(findCategoryById(structure, 6)).toMatchObject({
            path: "Electrónica/Computadoras/Desktops",
            parentId: 2,
        });
    });

    it("encuentra un nodo en un árbol muy profundo sin stack overflow", () => {
        const root: Category = { id: 0, name: "n0", active: true, subcategories: [] };
        let current = root;
        for (let i = 1; i <= 50_000; i++) {
            const next: Category = { id: i, name: "n" + i, active: true, subcategories: [] };
            current.subcategories.push(next);
            current = next;
        }

        expect(findCategoryById(root, 50_000)).toMatchObject({
            depth: 50_000,
            parentId: 49_999,
            isLeaf: true,
        });
    });

    it("con IDs repetidos devuelve el primero en recorrido en profundidad", () => {
        const tree: Category = {
            id: 1, name: "Raíz", active: true, subcategories: [
                { id: 2, name: "A", active: true, subcategories: [
                    { id: 9, name: "Primero", active: true, subcategories: [] },
                ] },
                { id: 9, name: "Segundo", active: true, subcategories: [] },
            ],
        };

        expect(findCategoryById(tree, 9)?.path).toBe("Raíz/A/Primero");
    });
});
