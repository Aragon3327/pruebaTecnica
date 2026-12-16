# Prueba Técnica – Backend Developer

Capa de dominio en TypeScript para analizar y consultar estructuras jerárquicas de categorías.

## Instrucciones de ejecución

Requisitos: Node.js 20 o superior.

```bash
npm install        # instala las dependencias (Vitest y TypeScript)
npm test           # ejecuta los tests
npm run typecheck  # revisa los tipos con el compilador de TypeScript
```

## Fases completadas

Se completaron las fases 1, 2 y 3 con sus respectivos tests. La fase 4 no se implementó.

| Fase | Operación | Tests |
|---|---|---|
| 1 | `getActiveLeafPaths(root)` | `test/getActiveLeafPaths.test.ts` |
| 2 | `findCategoryById(root, id)` | `test/findCategoryById.test.ts` |
| 3 | `analyzeStructure(input)` | `test/analyzeStructure.test.ts` |

## Estructura del proyecto

```
src/
  index.ts                  punto de entrada: exporta la API pública
  domain/
    category.ts             tipos de dominio: Category, CategorySearchResult y StructureReport
    errors.ts               códigos de error, tipo Anomaly y función anomaly()
  validation/
    validateNode.ts         validación de un solo nodo
  operations/
    getActiveLeafPaths.ts   fase 1
    findCategoryById.ts     fase 2
    analyzeStructure.ts     fase 3: recorrido y reporte
  utils/
    path.ts                 armado de rutas (joinPath)
test/
  fixtures/structure.ts     estructura de ejemplo del enunciado, compartida por los tests
  *.test.ts                 un archivo de tests por fase
```

- **`domain/`**: los tipos y errores, sin lógica de negocio.
- **`validation/`**: revisa un nodo a la vez, sin mirar el resto del árbol.
- **`operations/`**: una operación por archivo. `analyzeStructure` aplica las reglas que dependen del árbol completo: IDs duplicados y ciclos.
- **`index.ts`**: lo único que deberían importar otros módulos o un futuro endpoint HTTP.

## Supuestos

### Fases 1 y 2

- Como permite el enunciado, se asume una estructura válida. Estas funciones no validan los datos ni detectan ciclos. Para datos no confiables está `analyzeStructure`.
- Las rutas se ordenan para mejor visibilidad .
- `findCategoryById`:
  - **ID inexistente:** devuelve `null`. Que una búsqueda no encuentre nada es un resultado normal, no un error, y el tipo de retorno obliga a contemplar ese caso.
  - **Nodos inactivos:** también se encuentran, porque el enunciado no pide filtrar por `active`.
  - **Profundidad:** la raíz tiene profundidad `0` y `parentId: null`.
  - **IDs repetidos:** devuelve el primero que encuentra en un recorrido en profundidad.

### Fase 3: tratamiento de cada anomalía

| Caso | Código | Tratamiento |
|---|---|---|
| Estructura `null` o `undefined` | `INVALID_INPUT` | Se devuelve un reporte vacío |
| Hijo `null` o `undefined` | `NULL_CHILD` | Se ignora |
| El nodo no es un objeto | `INVALID_NODE` | Se descarta |
| `active` no es booleano | `INVALID_NODE` | Se descarta con su rama |
| `id` no es un número entero | `INVALID_ID` | Se descarta con su rama |
| Nombre vacío o que no es string | `INVALID_NAME` | Se descarta con su rama |
| Nombre con espacios extra | `INVALID_NAME` | Se recortan los espacios y el nodo se conserva |
| `subcategories` falta o no es un array | `INVALID_SUBCATEGORIES` | Se trata como hoja |
| Dos nodos distintos con el mismo ID | `DUPLICATE_ID` | Se conserva el primero y se descarta el segundo con su rama |
| Un objeto que ya se visitó (ciclo o reutilizado en otra rama) | `CYCLE_DETECTED` | No se vuelve a entrar en él |

Otros supuestos de la fase 3:

- **"Nodos válidos procesados"** son los que no se descartaron. Un nodo con anomalías que se pudieron corregir, como espacios extra en el nombre o `subcategories` faltante, cuenta como válido.
- **Ramas inactivas:** los nodos debajo de un nodo inactivo se cuentan igual en `totalNodes`, `activeNodes` e `inactiveNodes`, pero sus hojas no aparecen en `activeLeafPaths`.
- **Conteo de activos:** `activeNodes` cuenta los nodos con `active: true`, aunque algún ancestro esté inactivo.
- **Hojas:** un nodo cuyo `subcategories` contiene solo elementos inválidos (por ejemplo `[null]` o una referencia circular) no se considera hoja.
- **Profundidad:** `maxDepth` cuenta igual que en la fase 2, con la raíz en profundidad `0`.
- **El original no se modifica:** `analyzeStructure` no altera la estructura que recibe.

## Decisiones principales

- **`Category` es una interfaz, no una clase.** Los datos llegan como objetos planos (JSON), y una clase obligaría a convertirlos antes de usarlos.
- **`analyzeStructure` recibe `unknown`.** Los datos todavía no están validados. Con `unknown`, TypeScript obliga a revisarlos antes de usarlos.

- **Solo los objetos entran en el `Set` de visitados.** Si entraran también los textos, dos hijos iguales como `"texto"` se confundirían con un ciclo.
- **Errores tipados.** Los códigos están en `ErrorCodes` (con `Object.freeze` y `as const`) y el tipo `ErrorCode` impide usar un código que no existe.

## Árboles muy profundos

Las tres operaciones recorren el árbol con **una pila propia y un `while`**, sin recursión. La pila de llamadas de Node tiene un límite de unos miles de niveles, y una función recursiva fallaría con *stack overflow* en un árbol muy profundo. La pila propia vive en la memoria del programa (el *heap*) y solo está limitada por la memoria disponible.

Hay tests con árboles de 50.000 niveles para `findCategoryById` y `analyzeStructure`.

En `analyzeStructure`, el `Set` de objetos visitados además evita entrar en loop infinito si hay ciclos.
