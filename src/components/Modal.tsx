import { IAuction } from "@/types";
import Link from "next/link";
import { MdVerified } from "react-icons/md";
import { BsArrowsFullscreen } from "react-icons/bs";
import CopyToClipboard from "react-copy-to-clipboard";
import toast, { Toaster } from "react-hot-toast";
import { formatWallet } from "@/utils/formatWallet";
import { useWallet } from "@solana/wallet-adapter-react";
import { useCallback, useEffect, useState } from "react";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { connection } from "@/services/web3";
import { api } from "@/services/api";
import { createTransferInstruction, getMint } from "@solana/spl-token";
import { getOrCreateAssociatedTokenAccount } from "@/utils/getOrCreateAssociatedTokenAccount";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";

interface IModal {
  selectedItem?: IAuction;
  modalRef: any;
  refetch: (
    options?: RefetchOptions
  ) => Promise<QueryObserverResult<IAuction[], Error>>;
}

const FOX_FEE_WALLET = "AU5EWPtYRoeKFAzb8PTwU6ynTYXqxCmnP137Qzx1ncvd";

export default function Modal({ selectedItem, modalRef, refetch }: IModal) {
  const { publicKey, signTransaction } = useWallet();
  const [amount, setAmount] = useState("1");
  const [min, setMin] = useState(1);

  useEffect(() => {
    if (!selectedItem) return;
    const { initialBid, highestBid, bidIncrementPercent } = selectedItem;
    if (highestBid == null) {
      setAmount(String(initialBid));
      setMin(initialBid);
    } else {
      setAmount(String(highestBid * (1 + bidIncrementPercent / 100)));
      setMin(highestBid * (1 + bidIncrementPercent / 100));
    }
  }, [selectedItem]);

  const handleBid = useCallback(async () => {
    try {
      if (!publicKey || !signTransaction) {
        return toast.error("Connect your wallet!");
      }

      if (!selectedItem) {
        return toast.error("Something went wrong!");
      }

      const {
        id,
        fee,
        highestBid,
        highestBidder,
        initialBid,
        bidIncrementPercent,
        tokenName,
      } = selectedItem;

      const requiredMin =
        highestBid == null
          ? initialBid
          : highestBid * (1 + bidIncrementPercent / 100);

      if (Number(amount) < requiredMin) {
        return toast.error(`Minimum bid is ${requiredMin} ${tokenName}`);
      }

      toast.loading("Sending...");

      const transaction = new Transaction();

      const creatorPercentage = 1 - fee / 1000;
      const foxPercentage = fee / 1000;

      console.log({
        creatorPercentage,
        foxPercentage,
      });

      // send to vault
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(
            process.env.NEXT_PUBLIC_SANSA_PUBLICKEY as string
          ),
          lamports: Math.floor(Number(amount) * LAMPORTS_PER_SOL),
        })
      );

      // send fee
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(FOX_FEE_WALLET as string),
          lamports: Math.floor(0.001 * LAMPORTS_PER_SOL),
        })
      );

      if (highestBid && highestBidder) {
        transaction.add(
          SystemProgram.transfer({
            fromPubkey: new PublicKey(
              process.env.NEXT_PUBLIC_SANSA_PUBLICKEY as string
            ),
            toPubkey: new PublicKey(highestBidder),
            lamports: Math.floor(highestBid * LAMPORTS_PER_SOL),
          })
        );
      }

      transaction.feePayer = publicKey;
      transaction.recentBlockhash = (
        await connection.getLatestBlockhash()
      ).blockhash;

      const tx = await signTransaction(transaction);

      const serialized = tx.serialize({ requireAllSignatures: false });

      const reqBody = {
        auctionId: id,
        bidder: String(publicKey),
        amount: Number(amount),
        tx: serialized,
      };

      await api.post("auction/place-bid", reqBody);

      toast.dismiss();
      await refetch();

      toast.success("Success!");
    } catch (error: any) {
      toast.dismiss();
      console.log(error);

      if (error.name === "AxiosError") {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong");
      }
    }
  }, [selectedItem, publicKey, signTransaction, amount]);

  const handleBidSpl = useCallback(async () => {
    try {
      if (!publicKey || !signTransaction) {
        return toast.error("Connect your wallet!");
      }

      if (!selectedItem) {
        return toast.error("Something went wrong!");
      }

      const {
        id,
        fee,
        highestBid,
        highestBidder,
        bidTokenMint,
        initialBid,
        bidIncrementPercent,
        tokenName,
      } = selectedItem;

      const requiredMin =
        highestBid == null
          ? initialBid
          : highestBid * (1 + bidIncrementPercent / 100);

      if (Number(amount) < requiredMin) {
        return toast.error(`Minimum bid is ${requiredMin} ${tokenName}`);
      }

      const transaction = new Transaction();
      const mint = new PublicKey(bidTokenMint);

      const mintInfo = await getMint(connection, mint);

      const fromTokenAccount = await getOrCreateAssociatedTokenAccount(
        publicKey,
        mint,
        publicKey
      );

      const toTokenAccount = await getOrCreateAssociatedTokenAccount(
        publicKey,
        mint,
        new PublicKey(process.env.NEXT_PUBLIC_SANSA_PUBLICKEY as string)
      );

      const highestBidderTokenAccount = await getOrCreateAssociatedTokenAccount(
        publicKey,
        mint,
        new PublicKey(highestBidder)
      );

      if (toTokenAccount.instruction) {
        transaction.add(toTokenAccount.instruction);
      }

      const creatorPercentage = 1 - fee / 1000;
      const foxPercentage = fee / 1000;

      transaction.add(
        createTransferInstruction(
          fromTokenAccount.address,
          toTokenAccount.address,
          publicKey,
          Number(amount) * Math.pow(10, mintInfo.decimals) * creatorPercentage
        )
      );

      const feeTokenAccount = await getOrCreateAssociatedTokenAccount(
        publicKey,
        mint,
        new PublicKey(FOX_FEE_WALLET)
      );

      transaction.add(
        createTransferInstruction(
          fromTokenAccount.address,
          feeTokenAccount.address,
          publicKey,
          Number(amount) * Math.pow(10, mintInfo.decimals) * foxPercentage
        )
      );

      transaction.add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(FOX_FEE_WALLET as string),
          lamports: Math.floor(0.001 * LAMPORTS_PER_SOL),
        })
      );

      if (highestBid && highestBidder) {
        createTransferInstruction(
          toTokenAccount.address,
          highestBidderTokenAccount.address,
          publicKey,
          Number(highestBid) * Math.pow(10, mintInfo.decimals)
        );
      }

      transaction.feePayer = publicKey;
      transaction.recentBlockhash = (
        await connection.getLatestBlockhash()
      ).blockhash;

      const tx = await signTransaction(transaction);

      const serialized = tx.serialize();

      const reqBody = {
        auctionId: id,
        bidder: String(publicKey),
        amount: Number(amount),
        tx: serialized,
      };

      await api.post("auction/place-bid", reqBody);

      toast.dismiss();

      await refetch();

      toast.success("Success!");
    } catch (error: any) {
      toast.dismiss();
      if (error.name === "AxiosError") {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong");
      }
    }
  }, [selectedItem, publicKey, signTransaction, amount]);

  return (
    <>
      <dialog
        id="my_modal_2"
        className="modal"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
      >
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              border: "2px solid #000",
              color: "#000",
              fontWeight: "bold",
              backgroundColor: "#fff",
              padding: "12px",
              fontSize: "18px",
            },
          }}
        />
          {selectedItem && (
            <div className="modal-box bg-white border-black border-2 shadow-lg w-11/12 max-w-4xl">
              <form method="dialog">
                <button className="btn btn-sm hover:bg-black bg-black text-white btn-square btn-ghost absolute right-2 top-2">
                  ✕
                </button>
                <Link
                  href={`/auctions/${selectedItem.id}`}
                  className="text-black text-2xl ml-3 absolute right-14 top-3"
                >
                  <BsArrowsFullscreen />
                </Link>
              </form>
              <div>
                <div className="flex items-center">
                  <h3 className="font-bold text-3xl text-black">
                    {selectedItem.name}
                  </h3>
                </div>
                <div className="flex items-center text-xl">
                  <span className="text-black font-medium">
                    {selectedItem.collectionName}
                  </span>
                  <span className="text-verified ml-2">
                    <MdVerified />
                  </span>
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-5">
                <div
                  className="flex flex-col min-w-7 bg-transparent pb-3 rounded-lg border-transparent relative"
                  style={{
                    backgroundImage: `url(${selectedItem.image})`,
                    backgroundSize: "cover",
                    minWidth: "18rem",
                    minHeight: "18rem",
                  }}
                />
                <div className="flex flex-col gap-y-2">
                  <span className="text-2xl text-black">Attributes</span>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-2">
                    {selectedItem.attributes.map((attr, index) => (
                      <div
                        key={index}
                        className="bg-white border-2 border-black flex flex-col px-5 py-1 rounded-lg"
                      >
                        <span className="text-sm text-black font-bold">
                          {attr.traitType}
                        </span>
                        <span className="text-base text-black">
                          {attr.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-col md:flex-row justify-between gap-5 mt-10">
                <div className="flex flex-col border-2 border-black w-full rounded-lg px-5 lg:px-10 py-4">
                  <span className="text-black text-lg font-bold">
                    Initial Bid
                  </span>
                  <span className="text-black text-xl">
                    {selectedItem.initialBid} {selectedItem.tokenName}
                  </span>

                  <span className="text-black text-lg font-bold">Creator</span>
                  <CopyToClipboard
                    text={selectedItem.seller}
                    onCopy={() =>
                      toast.success("Successfully copied to clipboard")
                    }
                  >
                    <span className="text-black text-xl">
                      {formatWallet(selectedItem.seller)}
                    </span>
                  </CopyToClipboard>

                  <span className="text-black text-xl mt-2 font-bold">
                    Make a Bid:
                  </span>
                  <div className="flex gap-2 mt-2">
                    <input
                      value={amount}
                      min={min}
                      onChange={(e) => setAmount(e.target.value)}
                      pattern="^[0-9]+([,.][0-9]+)?$"
                      type="text"
                      className="text-black bg-white border-2 border-black p-2 rounded-lg"
                    />
                    <button
                      onClick={
                        selectedItem.tokenName === "SOL"
                          ? handleBid
                          : handleBidSpl
                      }
                      className="text-white bg-black px-10 font-bold text-xl rounded-lg"
                    >
                      BID
                    </button>
                  </div>
                </div>

                <div className="flex flex-col border-2 border-black w-full rounded-lg px-5 lg:px-5 py-4">
                  <div className="flex flex-col items-center justify-between">
                    <span className="text-black text-lg font-bold">
                      Highest Bids
                    </span>
                    <div className="w-full space-y-2 overflow-scroll max-h-56">
                      {selectedItem.bids.map((bid, key) => (
                        <div
                          key={key}
                          className="bg-black p-2 rounded-lg flex justify-between w-full"
                        >
                          <span>{formatWallet(bid.bidder)}</span>
                          <span>
                            {bid.amount} {selectedItem.tokenName}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <form method="dialog" className="modal-backdrop">
            <button>close</button>
          </form>
      </dialog>
    </>
  );
}
