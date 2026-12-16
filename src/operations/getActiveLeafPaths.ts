import type { Category } from "../domain/category";

export function getActiveLeafPaths(root: Category): string[] {
    const paths: string[] = [];
    const stack: Array<{ node: Category; path: string }> = [{ node: root, path: root.name }];

    while (stack.length > 0) {
        const { node, path } = stack.pop()!;
        if (!node.active) {
            continue;
        }
        if (node.subcategories.length === 0) {
            paths.push(path);
            continue;
        }
        for (const child of node.subcategories) {
            stack.push({ node: child, path: path + "/" + child.name });
        }
    }

    return paths.sort((a, b) => a.localeCompare(b));
}
