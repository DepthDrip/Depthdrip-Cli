import axios from 'axios';

export async function batchLookup(packages: string[], ecosystem = 'npm') {
  // Placeholder: call depthdrip soroban contract batch lookup via RPC
  // Return map: package -> { address?: string }
  const result: Record<string, { address?: string }> = {};
  for (const p of packages) result[p] = { address: undefined };
  return result;
}

export default { batchLookup };
