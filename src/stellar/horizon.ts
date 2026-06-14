import * as StellarSdk from '@stellar/stellar-sdk';

export function getServer(url: string) {
  // Support both legacy Server and Horizon.Server depending on SDK version
  const Srv = (StellarSdk as any).Horizon?.Server ?? (StellarSdk as any).Server;
  return new Srv(url);
}

export default { getServer };
