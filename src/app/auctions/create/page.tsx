"use client";
import Link from "next/link";
import React, { useState } from "react";
import { IoIosArrowRoundBack } from "react-icons/io";
import { Metaplex } from "@metaplex-foundation/js";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { useWallet } from "@solana/wallet-adapter-react";
import toast from "react-hot-toast";
import Spinner from "@/components/Spinner";
import { connection } from "@/services/web3";
import {
  AccountMeta,
  PublicKey,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { api } from "@/services/api";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import {
  PROGRAM_ID as BUBBLEGUM_PROGRAM_ID,
  createTransferInstruction,
} from "@metaplex-foundation/mpl-bubblegum";
import {
  SPL_ACCOUNT_COMPRESSION_PROGRAM_ID,
  SPL_NOOP_PROGRAM_ID,
  ConcurrentMerkleTreeAccount,
} from "@solana/spl-account-compression";
import { WrapperConnection } from "@/utils/WrapperConnection";
import { mplCore, transferV1 } from "@metaplex-foundation/mpl-core";
import { signerIdentity } from "@metaplex-foundation/umi";
import { toWeb3JsInstruction } from "@metaplex-foundation/umi-web3js-adapters";
import { createSignerFromWalletAdapter } from "@metaplex-foundation/umi-signer-wallet-adapters";

type TFormValues = {
  initialBid: number;
  endDate: Date;
  terms: boolean;
  bidIncrementPercent: number;
};

interface IToken {
  name: string;
  address: string;
  icon: string;
  decimals: number;
}

interface IAsset {
  tokenAddress: string;
  name: string;
  image: string;
  traits: any;
  compressed: boolean;
  type: string;
  candyId: string;
}

export default function Create() {
  const { connected, signTransaction, publicKey } = useWallet();
  const wallet = useWallet();

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<TFormValues>();

  const [showModal, setShowModal] = useState(false);
  const [nft, setNft] = useState<IAsset>();
  const [paymentType, setPaymentType] = useState("SOL");
  const [paymentAddress, setPaymentAddress] = useState(
    "So11111111111111111111111111111111111111112"
  );

  const percents = [5, 10, 20];

  const [bidIncrementPercent, setBidIncrementPercent] = useState(5);

  const {
    data: assets,
    isLoading: isLoadingAssets,
    isFetching: isFetchingAssets,
  } = useQuery({
    queryKey: ["assets"],
    enabled: connected && !!publicKey,
    queryFn: (): Promise<IAsset[]> =>
      api
        .get(`user/assets/${publicKey?.toString()}`)
        .then((response) => response.data),
    refetchOnWindowFocus: false,
  });

  const { data: tokens } = useQuery({
    queryKey: ["tokens"],
    queryFn: (): Promise<IToken[]> =>
      api.get("token").then((response) => response.data),
    refetchOnWindowFocus: false,
    initialData: [],
  });

  const onHandleFormSubmit = async (data: TFormValues) => {
    try {
      if (!publicKey || !connected || !signTransaction) {
        return toast.error("Connect your wallet!");
      }

      if (!nft) {
        return toast.error("Please, select a nft!");
      }

      if (paymentType === "SOL" && data.initialBid < 0.001) {
        return toast.error("Must be at least 0.001 $SOL");
      }

      if (paymentType === "SPL" && data.initialBid < 100) {
        return toast.error("Must be at least 100 $CLUB");
      }

      const now = new Date();
      const endDate = new Date(data.endDate);

      if (endDate < now) {
        toast.error("Auction end date cannot be in the past.");
        return;
      }
      toast.loading("Sending...");

      const mintAddress = nft?.tokenAddress;

      const attributes = nft.traits.map(
        (t: { trait_type: string; value: string }) => {
          return { traitType: t.trait_type, value: t.value.toString() };
        }
      );

      const validCandyIds = [
        "4DB4T6Q2HGG4iRq3CNcaZNou9cR4639yYVvc3M2ygbhi",
        "3vG7MkG4511Wm1gWsFtvgXerdEbkhmppDavwk45A1kA5",
        "BNQtp7QSWoxFyBeupZt7F8R9ru7TDaCRTqi63Dgrm3as",
      ];

      const fee =
        assets?.some((asset: { candyId: string }) =>
          validCandyIds.includes(asset.candyId)
        ) ?? false
          ? 25
          : 50;

      if (nft.type === "Programmable NFT" || nft.type === "NFT") {
        const METAPLEX = Metaplex.make(connection);
        const metaplex = new Metaplex(connection);

        const nftData = await metaplex
          .nfts()
          .findByMint({ mintAddress: new PublicKey(mintAddress) });

        const tokenStandard = nftData.tokenStandard;
        const ruleSet = nftData.programmableConfig?.ruleSet;

        const transferTransactionBuilder = await METAPLEX.nfts()
          .builders()
          .transfer({
            nftOrSft: {
              address: new PublicKey(mintAddress),
              tokenStandard: tokenStandard,
            },
            authorizationDetails: ruleSet ? { rules: ruleSet } : undefined,
            fromOwner: publicKey,
            toOwner: new PublicKey(
              process.env.NEXT_PUBLIC_SANSA_PUBLICKEY as string
            ),
          })
          .getInstructions()[0];
        transferTransactionBuilder.keys[9].pubkey = publicKey;
        transferTransactionBuilder.keys[10].pubkey = publicKey;
        const instructions = [transferTransactionBuilder];

        const transaction = new Transaction().add(...instructions);

        transaction.feePayer = publicKey;
        transaction.recentBlockhash = await (
          await connection.getLatestBlockhash("finalized")
        ).blockhash;

        const tx = await signTransaction(transaction);

        const serialized = tx.serialize({
          requireAllSignatures: false,
          verifySignatures: true,
        });

        const reqBody = {
          seller: publicKey.toString(),
          name: nft.name,
          image: nft.image,
          nftMint: mintAddress,
          nftType: nft.type,
          bidTokenMint: paymentAddress,
          startTime: new Date().toISOString(),
          endTime: new Date(data.endDate).toISOString(),
          initialBid: Number(data.initialBid),
          bidIncrementPercent: Number(bidIncrementPercent),
          tx: serialized,
          tokenName:
            paymentType === "SOL"
              ? "SOL"
              : tokens.find((token) => token.address === paymentAddress)?.name,
          collectionName: nft.name,
          attributes,
          fee,
        };

        await api.post("auction", reqBody);
      } else if (nft.type === "Compressed NFT") {
        const connectionWrapped = new WrapperConnection(
          "https://mainnet.helius-rpc.com/?api-key=90613f30-b108-43b6-a7df-7cfb47118557"
        );

        const asset = await connectionWrapped.getAsset(
          new PublicKey(nft.tokenAddress)
        );

        const assetProof = await connectionWrapped.getAssetProof(
          new PublicKey(nft.tokenAddress)
        );

        const treeAddress = new PublicKey(asset.compression.tree);
        const treeAccount =
          await ConcurrentMerkleTreeAccount.fromAccountAddress(
            connectionWrapped,
            treeAddress
          );

        const treeAuthority = treeAccount.getAuthority();

        const leafOwner = new PublicKey(asset.ownership.owner);
        const leafDelegate = !!asset.ownership?.delegate
          ? new PublicKey(asset.ownership.delegate)
          : leafOwner;

        const newLeafOwner = new PublicKey(
          process.env.NEXT_PUBLIC_SANSA_PUBLICKEY as string
        );

        const canopyDepth = treeAccount.getCanopyDepth();

        const proofPath: AccountMeta[] = assetProof.proof
          .map((node: string) => ({
            pubkey: new PublicKey(node),
            isSigner: false,
            isWritable: false,
          }))
          .slice(
            0,
            assetProof.proof.length - (!!canopyDepth ? canopyDepth : 0)
          );

        const transferIx = createTransferInstruction(
          {
            merkleTree: treeAddress,
            treeAuthority,
            leafOwner,
            leafDelegate,
            newLeafOwner,
            logWrapper: SPL_NOOP_PROGRAM_ID,
            compressionProgram: SPL_ACCOUNT_COMPRESSION_PROGRAM_ID,
            anchorRemainingAccounts: proofPath,
          },
          {
            root: [...(new PublicKey(assetProof.root.trim()).toBytes() as any)],
            dataHash: [
              ...(new PublicKey(
                asset.compression.data_hash.trim()
              ).toBytes() as any),
            ],
            creatorHash: [
              ...(new PublicKey(
                asset.compression.creator_hash.trim()
              ).toBytes() as any),
            ],
            nonce: asset.compression.leaf_id,
            index: asset.compression.leaf_id,
          },
          BUBBLEGUM_PROGRAM_ID
        );

        const transaction = new Transaction().add(transferIx);

        transaction.feePayer = publicKey;
        transaction.recentBlockhash = await (
          await connection.getLatestBlockhash("finalized")
        ).blockhash;

        const tx = await signTransaction(transaction);

        const serialized = tx.serialize({
          requireAllSignatures: false,
          verifySignatures: true,
        });

        const reqBody = {
          seller: publicKey.toString(),
          name: nft.name,
          image: nft.image,
          nftMint: mintAddress,
          nftType: nft.type,
          bidTokenMint: paymentAddress,
          startTime: new Date().toISOString(),
          endTime: new Date(data.endDate).toISOString(),
          initialBid: Number(data.initialBid),
          bidIncrementPercent: Number(bidIncrementPercent),
          tx: serialized,
          tokenName:
            paymentType === "SOL"
              ? "SOL"
              : tokens.find((token) => token.address === paymentAddress)?.name,
          collectionName: nft.name,
          attributes,
          fee,
        };

        await api.post("auction", reqBody);
      } else {
        const umi = createUmi(
          "https://mainnet.helius-rpc.com/?api-key=90613f30-b108-43b6-a7df-7cfb47118557"
        )
          .use(mplCore())
          .use(signerIdentity(createSignerFromWalletAdapter(wallet)));

        const asset: any = new PublicKey(mintAddress);
        const newOwner: any = new PublicKey(
          process.env.NEXT_PUBLIC_SANSA_PUBLICKEY as string
        );

        let transferInstruction = await transferV1(umi, {
          collection: new PublicKey(nft?.candyId) as any,
          asset: asset,
          newOwner: newOwner,
        });

        const transferNftIx = transferInstruction.getInstructions();
        const web3JsIx: TransactionInstruction[] = transferNftIx.map((ix) =>
          toWeb3JsInstruction(ix)
        );

        const transaction = new Transaction().add(...web3JsIx);

        transaction.feePayer = publicKey;
        transaction.recentBlockhash = await (
          await connection.getLatestBlockhash("finalized")
        ).blockhash;

        const tx = await signTransaction(transaction);

        const serialized = tx.serialize({
          requireAllSignatures: false,
          verifySignatures: true,
        });

        const reqBody = {
          seller: publicKey.toString(),
          name: nft.name,
          image: nft.image,
          nftMint: mintAddress,
          nftType: nft.type,
          bidTokenMint: paymentAddress,
          startTime: new Date().toISOString(),
          endTime: new Date(data.endDate).toISOString(),
          initialBid: Number(data.initialBid),
          bidIncrementPercent: Number(bidIncrementPercent),
          tx: serialized,
          tokenName:
            paymentType === "SOL"
              ? "SOL"
              : tokens.find((token) => token.address === paymentAddress)?.name,
          collectionName: nft.name,
          attributes,
          fee,
        };

        await api.post("auction", reqBody);
      }

      toast.dismiss();

      toast.success("Success!");
    } catch (error: any) {
      console.log(error);
      toast.dismiss();
      if (error.name === "AxiosError") {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong");
      }
    }
  };

  return (
    <>
      <main className="flex min-h-screen mt-2 flex-col px-5 md:px-24">
        <Link
          href={"/"}
          className="flex items-center gap-2 text-2xl text-white"
        >
          <span>
            <IoIosArrowRoundBack />
          </span>
          <span>CREATE AUCTION</span>
        </Link>
        <form
          onSubmit={handleSubmit(onHandleFormSubmit)}
          className="flex gap-5 flex-col md:flex-row mt-10"
        >
          {nft ? (
            <div
              className="flex flex-col items-center justify-center bg-white border-2 border-black rounded-lg w-full md:w-[70%] py-56 h-96"
              style={{
                backgroundImage: `url(${nft.image})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="flex flex-col p-4 gap-4 bg-transparent">
                <span className="text-white">Choose an NFT to auction</span>
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="p-2 text-white hover:bg-black hover:text-white"
                >
                  Choose NFT
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center bg-black border-2 border-white shadow-lg rounded-lg w-full  h-96">
              <div className="flex flex-col p-4 gap-4">
                <span className="text-white font-bold">
                  Choose an NFT to auction
                </span>
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="p-2 border-2 border-white rounded-lg text-white"
                >
                  Choose NFT
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col w-full gap-4">
            <div className="flex flex-col border-2 border-white bg-black rounded-lg shadow-lg p-5 gap-2 min-h-96">
              <div className="flex flex-col gap-2">
                <span className="text-white">
                  Auction ends<span className="text-red-600">*</span>
                </span>
                <input
                  type="datetime-local"
                  {...register("endDate", { required: "End date is required" })}
                  className="bg-white border-2 border-black text-black rounded-lg p-2"
                />
                {errors.endDate && (
                  <p className="text-red-500">{errors.endDate.message}</p>
                )}
              </div>
              <div className="flex justify-between gap-4 mt-2 flex-col md:flex-row">
                <div className="flex flex-col w-full gap-2">
                  <span className="text-white">
                    Initial Bid <span className="text-red-600">*</span>
                  </span>
                  <input
                    {...register("initialBid", {
                      required: "Price is required",
                    })}
                    pattern="^[0-9]+([,.][0-9]+)?$"
                    type="text"
                    className="bg-white border-2 border-black text-black rounded-lg p-2"
                  />
                  <span className="text-[#6E6E6E] text-sm">
                    Must be at least 0.001 $SOL or 100 $CLUB
                  </span>
                  {errors.initialBid && (
                    <p className="text-red-500">{errors.initialBid.message}</p>
                  )}
                </div>
              </div>
              <div className="flex justify-between gap-4 mt-2 flex-col md:flex-row">
                <div className="flex flex-col w-full gap-2">
                  <span className="text-white">
                    Payment Type <span className="text-red-600">*</span>
                  </span>
                  <div className="flex flex-wrap gap-5">
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentType("SOL");
                        setPaymentAddress(
                          "So11111111111111111111111111111111111111112"
                        );
                      }}
                      className={`border-2 w-44 rounded-lg h-11 ${
                        paymentType === "SOL"
                          ? "bg-white text-black"
                          : "text-white border-2 border-white"
                      }`}
                    >
                      SOL
                    </button>
                    {tokens.length > 0 &&
                      tokens.map((token, key) => (
                        <button
                          type="button"
                          key={key}
                          onClick={() => {
                            setPaymentType("SPL");
                            setPaymentAddress(token.address);
                          }}
                          className={`border-2 border-black w-44 rounded-lg h-11 ${
                            paymentType === "SPL" &&
                            paymentAddress === token.address
                              ? "bg-white text-black"
                              : "text-white border-2 border-white"
                          }`}
                        >
                          {token.name}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-between gap-4 mt-2 flex-col md:flex-row">
                <div className="flex flex-col w-full gap-2">
                  <span className="text-white">
                    Bid Increment <span className="text-red-600">*</span>
                  </span>
                  <div className="flex flex-wrap gap-5">
                    {percents.length > 0 &&
                      percents.map((item, key) => (
                        <button
                          type="button"
                          key={key}
                          onClick={() => setBidIncrementPercent(item)}
                          className={`border-2 border-black w-44 rounded-lg h-11 ${
                            bidIncrementPercent === item
                              ? "bg-white text-black"
                              : "text-white border-2 border-white"
                          }`}
                        >
                          {item}%
                        </button>
                      ))}
                  </div>
                </div>
              </div>
              <div className="divider h-1"></div>
            </div>
            <div className="flex flex-col border-2 border-white bg-black rounded-lg shadow-lg p-5 gap-2">
              <div className="collapse collapse-arrow p-0">
                <input type="checkbox" className="p-0" />
                <div className="collapse-title text-white text-xl font-medium px-0">
                  Terms & Conditions
                </div>
                <div className="collapse-content flex flex-col gap-1 text-white">
                  <p>
                    1. When you create the auction, the NFT prize will be
                    transferred from your wallet to our smart contract.
                  </p>
                  <p>
                    2. 5% fee for non-holders and 2,5% fees for holders from the
                    winning bid.
                  </p>
                  <p>
                    3. It is not possible to edit a auction once it has been
                    created.
                  </p>
                  <p>
                    4. It is not possible to cancel a auction once a ticket has
                    been sold.
                  </p>
                  <p>5. A fee of 0.001 is applied to each transaction.</p>
                </div>
                <label className="cursor-pointer label justify-start gap-3">
                  <input
                    type="checkbox"
                    {...register("terms", {
                      required: "You must accept the terms and conditions",
                    })}
                    className="checkbox checkbox-success"
                  />
                  <span className="label-text">
                    I accept the terms and conditions
                  </span>
                </label>
                {errors.terms && (
                  <p className="text-red-500">{errors.terms.message}</p>
                )}
              </div>
            </div>
            <div className="flex flex-col rounded-lg p-5">
              <button
                type="submit"
                className="bg-white text-black py-2 rounded-lg"
              >
                Create Auction
              </button>
            </div>
          </div>
        </form>
      </main>

      {showModal && (
        <div className="overflow-y-auto overflow-x-hidden fixed flex z-50 justify-center items-center w-full inset-0 h-[calc(100%-1rem)] max-h-full">
          <div className="relative p-4 w-full max-w-2xl max-h-full">
            <div className="relative bg-white border border-black rounded-lg shadow-lg">
              <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t border-black gap-2">
                <button
                  type="button"
                  className="text-black bg-white hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ml-auto inline-flex justify-center items-center"
                  onClick={() => setShowModal(false)}
                >
                  <svg
                    className="w-3 h-3"
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 14 14"
                  >
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                    />
                  </svg>
                  <span className="sr-only">Close modal</span>
                </button>
              </div>
              <div className="p-4 md:p-5 flex items-center gap-4 flex-wrap justify-center">
                {(isLoadingAssets || isFetchingAssets) && <Spinner />}
                {assets &&
                  assets.length > 0 &&
                  assets.map((nftItem, index) => (
                    <div
                      key={index}
                      onClick={() => {
                        setNft(nftItem);
                        setShowModal(false);
                      }}
                      className="flex flex-col items-center justify-center cursor-pointer hover:border hover:border-secondary hover:rounded-lg"
                    >
                      <div
                        className="flex flex-col bg-transparent rounded-t-lg rounded-b-lg"
                        style={{
                          backgroundImage: `url(${nftItem.image})`,
                          backgroundSize: "cover",
                          width: "9rem",
                          height: "9rem",
                          borderRadius: "8px",
                        }}
                      />
                      <span className="text-black font-semibold">
                        {nftItem.name}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
