import { formatDateDifference } from "@/utils/formatDateDifference";
import { formatWallet } from "@/utils/formatWallet";
import React, { useCallback, useEffect, useState } from "react";
import { MdVerified } from "react-icons/md";
import { FaHeart } from "react-icons/fa";
import { api } from "@/services/api";
import bs58 from "bs58";
import { sign } from "tweetnacl";
import { useWallet } from "@solana/wallet-adapter-react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { IAuction } from "@/types";

interface ICard {
  id: string;
  collectionName: string;
  name: string;
  imageUrl: string;
  tokenName: string;
  startTime: string;
  endTime: string;
  likes: string[];
  winner?: string;
  highestBid: number;
  highestBidder: string;
  isWithdraw?: boolean;
  isLoading?: boolean;
  callback: (data: any) => void;
}

export default function Card({
  id,
  collectionName,
  name,
  imageUrl,
  startTime,
  endTime,
  winner,
  tokenName,
  likes,
  highestBid,
  highestBidder,
  isWithdraw,
  isLoading,
  callback,
}: ICard) {
  const { connected, publicKey, signMessage } = useWallet();
  const queryClient = useQueryClient();
  const [timeDifference, setTimeDifference] = useState(
    formatDateDifference(startTime, endTime)
  );

  useEffect(() => {
    if (!winner) {
      const interval = setInterval(() => {
        setTimeDifference(formatDateDifference(startTime, endTime));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [startTime, endTime, winner]);

  const handleReaction = useCallback(
    async (action: "like" | "unlike") => {
      try {
        if (!connected || !publicKey) {
          return toast.error("Connect your wallet.");
        }
        if (!signMessage) {
          return toast.error("Wallet does not support message signing!");
        }

        const actionText = action === "like" ? "Like" : "Unlike";
        const message = new TextEncoder().encode(`${actionText} ${name}`);
        const signature = await signMessage(message);

        if (!sign.detached.verify(message, signature, publicKey.toBytes())) {
          throw new Error("Invalid signature!");
        }

        await api.post(`auction/${action}`, {
          auctionId: id,
          wallet: publicKey.toString(),
          signature: bs58.encode(signature),
        });

        queryClient.setQueryData<IAuction[]>(["auctions-list"], (oldData) => {
          if (!oldData) return oldData;
          return oldData.map((auction) => {
            if (auction.id === id) {
              if (action === "like") {
                const alreadyLiked = auction.likes.includes(
                  publicKey.toString()
                );
                return {
                  ...auction,
                  likes: alreadyLiked
                    ? auction.likes
                    : [...auction.likes, publicKey.toString()],
                };
              } else {
                return {
                  ...auction,
                  likes: auction.likes.filter(
                    (wallet) => wallet !== publicKey.toString()
                  ),
                };
              }
            }
            return auction;
          });
        });

        queryClient.setQueryData<any>(
          ["profile", publicKey.toString()],
          (oldData: any) => {
            if (!oldData) return oldData;
            const favouriteAuctions = oldData.favouriteAuctions || [];
            if (action === "like") {
              if (!favouriteAuctions.some((r: any) => r.id === id)) {
                const newAuction = {
                  id,
                  collectionName,
                  name,
                  image: imageUrl,
                  startTime,
                  endTime,
                  tokenName,
                  likes: [...likes, publicKey.toString()],
                  winner,
                };
                return {
                  ...oldData,
                  favouriteAuctions: [...favouriteAuctions, newAuction],
                };
              }
            } else {
              return {
                ...oldData,
                favouriteAuctions: favouriteAuctions.filter(
                  (r: any) => r.id !== id
                ),
              };
            }
            return oldData;
          }
        );

        toast.success(
          `You ${action === "like" ? "liked" : "unliked"} the auction!`
        );
      } catch (error) {
        toast.error("Something went wrong!");
      }
    },
    [
      connected,
      publicKey,
      signMessage,
      name,
      id,
      queryClient,
      collectionName,
      imageUrl,
      startTime,
      endTime,
      tokenName,
      likes,
      winner,
    ]
  );

  return (
    <div className="flex flex-col max-h-[560px] w-[290px] bg-gray-700 pb-3 border-black border-2 rounded-lg p-2 shadow-xl">
      <div
        className="flex w-[300px] h-64 self-center  rounded-t-lg relative"
        style={{
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: "contain",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
        role="img"
        aria-label={name}
      ></div>
      <div className="flex flex-col px-2">
        <div className="bg-black flex items-center justify-center py-2">
          <span className="text-white">{collectionName}</span>
          <span className="text-verified ml-2">
            <MdVerified />
          </span>
        </div>
        <div className="flex w-full justify-between items-center mt-5">
          <span className="text-xl text-gray-200 font-bold">{name}</span>
          {connected && publicKey && (
            <FaHeart
              onClick={() =>
                handleReaction(
                  likes.includes(publicKey.toString()) ? "unlike" : "like"
                )
              }
              className={`${
                likes.includes(publicKey.toString())
                  ? "text-red-500"
                  : "text-black"
              } text-xl cursor-pointer`}
            />
          )}
        </div>

        <div className="flex text-left justify-between mt-5">
          <div className="flex flex-col">
            <span className="text-base text-gray-200">Bidder</span>
            {highestBidder && highestBidder.length > 0 ? (
              <span className="text-xl text-gray-200">
                {formatWallet(highestBidder)}
              </span>
            ) : (
              <span className="text-xl text-gray-200">None</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-base text-gray-200">Highest Bid</span>
            {highestBid ? (
              <span className="text-xl text-gray-200">
                {highestBid.toFixed(3)} {tokenName}
              </span>
            ) : (
              <span className="text-xl text-gray-200">0</span>
            )}
          </div>
        </div>
        {isWithdraw ? (
          <button
            disabled={isLoading}
            onClick={callback}
            className="mt-5 flex items-center justify-center bg-gray-400 w-full h-12 rounded-lg text-black font-semibold border-2 border-black transform transition-transform hover:scale-105"
          >
            Withdraw Funds
          </button>
        ) : (
          <button
            onClick={callback}
            className="mt-5 flex items-center justify-center bg-gray-400 w-full h-12 rounded-lg text-black font-semibold border-2 border-black transform transition-transform hover:scale-105"
          >
            View Auction
          </button>
        )}
        {new Date() < new Date(endTime) && (
          <span className="text-gray-200 self-center mt-2">
            Ends in: {timeDifference}
          </span>
        )}
      </div>
    </div>
  );
}
