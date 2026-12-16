import { describe, it, expect } from "vitest";
import { getActiveLeafPaths, type Category } from "../src/index";
import { structure } from "./fixtures/structure";

describe("getActiveLeafPaths", () => {
    it("devuelve las rutas de las hojas activas ordenadas alfabéticamente", () => {
        expect(getActiveLeafPaths(structure)).toEqual([
            "Electrónica/Accesorios",
            "Electrónica/Celulares",
            "Electrónica/Computadoras/Laptops",
        ]);
    });

    it("excluye toda la rama cuando un ancestro está inactivo", () => {
        const tree: Category = {
            id: 1,
            name: "Raíz",
            active: true,
            subcategories: [
                {
                    id: 2,
                    name: "Inactiva",
                    active: false,
                    subcategories: [
                        { id: 3, name: "HojaActiva", active: true, subcategories: [] },
                    ],
                },
                { id: 4, name: "Visible", active: true, subcategories: [] },
            ],
        };

        expect(getActiveLeafPaths(tree)).toEqual(["Raíz/Visible"]);
    });

    it("devuelve un array vacío si la raíz está inactiva", () => {
        expect(getActiveLeafPaths({ ...structure, active: false })).toEqual([]);
    });

    it("devuelve solo el nombre de la raíz si es una hoja activa", () => {
        expect(
            getActiveLeafPaths({ id: 1, name: "Sola", active: true, subcategories: [] })
        ).toEqual(["Sola"]);
    });
});
