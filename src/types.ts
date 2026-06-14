export type Ecosystem = 'npm' | 'cargo';

export interface PackageNode {
  name: string;
  version?: string;
  deps?: Record<string, string>;
}
