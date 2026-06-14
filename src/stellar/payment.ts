import * as StellarSdk from '@stellar/stellar-sdk';

const { Keypair, TransactionBuilder, BASE_FEE, Networks } = StellarSdk as any;

export async function sendPathPayment(
  _serverUrl: string,
  _sourceSecret: string,
  _destination: string,
  _asset: string,
  _amount: string,
) {
  void Keypair, TransactionBuilder, BASE_FEE, Networks;
  // Placeholder: implement path payment using stellar-sdk
  return { success: false, reason: 'Not implemented in scaffold' };
}

export default { sendPathPayment };
