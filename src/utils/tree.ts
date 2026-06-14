export interface TreeNode {
  name: string;
  version?: string;
  children: TreeNode[];
}

export function buildTree(manifest: any, maxDepth = 5, _depth = 0): TreeNode {
  const root: TreeNode = { name: manifest.name || 'root', children: [] };
  if (_depth >= maxDepth) return root;
  const deps = manifest.deps || {};
  for (const [k, v] of Object.entries(deps)) {
    root.children.push({ name: k, version: v as string, children: [] });
  }
  return root;
}

/** Render a TreeNode as an ASCII tree string */
export function renderTree(node: TreeNode, prefix = '', isLast = true): string {
  const connector = prefix === '' ? '' : isLast ? '└─ ' : '├─ ';
  const label = node.version ? `${node.name}@${node.version}` : node.name;
  let out = `${prefix}${connector}${label}\n`;
  const childPrefix = prefix + (prefix === '' ? '' : isLast ? '   ' : '│  ');
  node.children.forEach((child, i) => {
    out += renderTree(child, childPrefix, i === node.children.length - 1);
  });
  return out;
}
