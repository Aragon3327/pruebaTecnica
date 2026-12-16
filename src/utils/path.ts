export function joinPath(parentPath: string, name: string): string {
    return parentPath ? parentPath + "/" + name : name;
}
