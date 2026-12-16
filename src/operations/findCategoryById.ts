import type { Category, CategorySearchResult } from "../domain/category";

interface SearchFrame {
    node: Category;
    path: string;
    depth: number;
    parentId: number | null;
}

export function findCategoryById(root: Category, id: number): CategorySearchResult | null {
    const stack: SearchFrame[] = [{ node: root, path: root.name, depth: 0, parentId: null }];

    while (stack.length > 0) {
        const { node, path, depth, parentId } = stack.pop()!;
        if (node.id === id) {
            return {
                node,
                path,
                depth,
                parentId,
                isLeaf: node.subcategories.length === 0,
            };
        }
        for (let i = node.subcategories.length - 1; i >= 0; i--) {
            const child = node.subcategories[i];
            stack.push({ node: child, path: path + "/" + child.name, depth: depth + 1, parentId: node.id });
        }
    }

    return null;
}
