import {
    TokenAccountNotFoundError,
    createAssociatedTokenAccountInstruction,
    getAccount,
    getAssociatedTokenAddressSync,
  } from "@solana/spl-token";
  import { PublicKey, TransactionInstruction } from "@solana/web3.js";
  import { connection } from "../services/web3";
  
  const getOrCreateAssociatedTokenAccount = async (
    payer: PublicKey,
    mintAddress: PublicKey,
    owner: PublicKey
  ): Promise<{ address: PublicKey; instruction?: TransactionInstruction }> => {
    let instruction;
    const address = getAssociatedTokenAddressSync(mintAddress, owner, true);
  
    try {
      await getAccount(connection, address);
    } catch (err) {
      if (err instanceof TokenAccountNotFoundError) {
        instruction = createAssociatedTokenAccountInstruction(
          payer,
          address,
          owner,
          mintAddress
        );
      } else {
        throw err;
      }
    }
  
    return { address, instruction };
  };
  
  export { getOrCreateAssociatedTokenAccount };