# Uso de IA

## Herramienta

Claude (modelo Claude Opus 5.5), usado a través de Claude Code dentro del proyecto

## Para qué se usó

- **Mejora de funciones:** corregir y reestructurar funciones que escribí, y proponer alternativas más simples o más robustas
- **Implementación:** escribir el código de las funciones a partir de las que se realizaron
- **Pruebas:** configurar Vitest y escribir los tests de cada fase
- **Documentación:** redactar el `README.md`

## Detalle por fase

### Fase 1: `getActiveLeafPaths`

- La IA la corrigió para usar `flatMap`, agregó el ordenamiento alfabético que pide el enunciado y propuso cambiar `Category` de clase a interfaz, porque los datos llegan como objetos planos. Acepté el cambio
- Después la pasó a una versión iterativa con una pila propia, para soportar árboles muy profundos

### Fase 2: `findCategoryById`

- La IA escribió la implementación los tests. También la renombró a `findCategoryById` para que coincida con el enunciado, y la pasó a una versión iterativa

### Fase 3: `analyzeStructure`

- Como el resultado era complejo, le pedí que rehiciera la mi código con uno más simple y limpio. La versión entregada (un solo recorrido en `analyzeStructure.ts`, más `validateNode` en `validation/validateNode.ts`) la escribió la IA

### Tests y configuración

- La IA instaló y configuró Vitest y TypeScript, creó `tsconfig.json` y escribió los tests de las tres fases
- Fijó Vitest en la versión 2, porque la versión más reciente no funcionaba con mi versión de Node

### Documentación

- La IA redactó el `README.md` a partir de las instrucciones del enunciado y el código realizado



