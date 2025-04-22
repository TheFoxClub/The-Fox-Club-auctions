"use client";

import Card from "@/components/Card";
import { api } from "@/services/api";
import { formatWallet } from "@/utils/formatWallet";
import { useWallet } from "@solana/wallet-adapter-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { IAuction } from "@/types";
import toast from "react-hot-toast";
import { sign } from "tweetnacl";
import bs58 from "bs58";

interface IProfile {
  user?: {
    balance: number;
  };
  auctionsCreated?: IAuction[];
  auctionsToWithdraw?: IAuction[];
  favouriteAuctions?: IAuction[];
}

export default function Profile() {
  const { publicKey, connected, signMessage } = useWallet();

  const [tab, setTab] = useState<"Created" | "Favourite" | "Funds">("Created");
  const [isLoading, setIsLoading] = useState(false);

  const { data: profile, refetch } = useQuery<IProfile>({
    queryKey: ["profile", publicKey?.toString()],
    queryFn: (): Promise<IProfile> =>
      api
        .get(`user/profile-auction/${publicKey?.toString()}`)
        .then((response) => response.data),
    refetchOnWindowFocus: false,
    initialData: {} as IProfile,
    enabled: connected && !!publicKey,
  });

  const renderNotFound = (message: string) => (
    <div className="flex items-center justify-center w-full py-10">
      <p className="text-white text-lg">{message}</p>
    </div>
  );

  const withdrawFunds = async (auctionId: string) => {
    try {
      if (!connected || !publicKey) {
        return toast.error("Connect your wallet.");
      }

      if (!signMessage) {
        return toast.error("Wallet does not support message signing!");
      }

      setIsLoading(true);

      const message = new TextEncoder().encode(
        `Withdraw bid from ${auctionId}`
      );

      const signature = await signMessage(message);

      if (!sign.detached.verify(message, signature, publicKey.toBytes())) {
        throw new Error("Invalid signature!");
      }

      const reqBody = {
        auctionId: auctionId,
        bidder: publicKey.toString(),
        signature: bs58.encode(signature),
      };

      toast.loading("Loading...");

      const { data } = await api.post("/auction/withdraw-bid", reqBody);

      setIsLoading(false);
      await refetch();
      toast.dismiss();
      toast.success("Successfully withdrawn!");
    } catch (error: any) {
      toast.dismiss();
      if (error.name === "AxiosError") {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong");
      }
    }
  };

  const withdrawFundsCreator = async (auctionId: string) => {
    try {
      if (!connected || !publicKey) {
        return toast.error("Connect your wallet.");
      }

      if (!signMessage) {
        return toast.error("Wallet does not support message signing!");
      }

      setIsLoading(true);

      const message = new TextEncoder().encode(
        `Withdraw from ${auctionId}`
      );

      const signature = await signMessage(message);

      if (!sign.detached.verify(message, signature, publicKey.toBytes())) {
        throw new Error("Invalid signature!");
      }

      const reqBody = {
        auctionId: auctionId,
        bidder: publicKey.toString(),
        signature: bs58.encode(signature),
      };

      toast.loading("Loading...");

      const { data } = await api.post("/auction/withdraw-bid", reqBody);

      setIsLoading(false);
      await refetch();
      toast.dismiss();
      toast.success("Successfully withdrawn!");
    } catch (error: any) {
      toast.dismiss();
      if (error.name === "AxiosError") {
        toast.error(error.response.data.message);
      } else {
        toast.error("Something went wrong");
      }
    }
  };

  return (
    <main className=" flex flex-col gap-5 min-h-screen px-5 md:px-24 py-10 lg:flex-row">
      <div className="flex flex-col gap-5 w-full lg:w-1/3">
        <div className="bg-white h-fit flex flex-col p-3 gap-5 rounded-lg">
          {connected && publicKey && (
            <span className="text-black rounded-lg text-lg font-bold py-1">
              {formatWallet(publicKey.toString())}
            </span>
          )}
        </div>
        <div className="bg-white h-fit flex flex-col p-3 gap-5 rounded-lg">
          <button
            onClick={() => setTab("Created")}
            className={`text-black rounded-lg text-lg font-bold py-1 ${
              tab === "Created" ? "bg-black text-white" : ""
            }`}
          >
            Auctions Created
          </button>
          <button
            onClick={() => setTab("Favourite")}
            className={`text-black rounded-lg text-lg font-bold py-1 ${
              tab === "Favourite" ? "bg-black text-white" : ""
            }`}
          >
            Favorite Auctions
          </button>

          <button
            onClick={() => setTab("Funds")}
            className={`text-black rounded-lg text-lg font-bold py-1 ${
              tab === "Funds" ? "bg-black text-white" : ""
            }`}
          >
            Withdraw Funds
          </button>
        </div>
      </div>
      <div className="w-full">
        {tab === "Created" && (
          <>
            {profile?.auctionsCreated && profile.auctionsCreated.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 place-items-center">
                {profile.auctionsCreated.map((item: IAuction) => (
                  <Card
                    key={item.id}
                    id={item.id}
                    collectionName={item.collectionName}
                    name={item.name}
                    imageUrl={item.image}
                    startTime={item.startTime}
                    endTime={item.endTime}
                    tokenName={item.tokenName}
                    likes={item.likes}
                    highestBid={item.highestBid}
                    highestBidder={item.highestBidder}
                    isWithdraw={item.status === "ENDED" ? true : false}
                    callback={
                      item.status === "ENDED"
                        ? () => withdrawFundsCreator(item.id)
                        : () => {}
                    }
                  />
                ))}
              </div>
            ) : (
              renderNotFound("No auctions auctions found.")
            )}
          </>
        )}
        {tab === "Favourite" && (
          <>
            {profile?.favouriteAuctions &&
            profile.favouriteAuctions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 place-items-center">
                {profile.favouriteAuctions.map((item: IAuction) => (
                  <Card
                    key={item.id}
                    id={item.id}
                    collectionName={item.collectionName}
                    name={item.name}
                    imageUrl={item.image}
                    startTime={item.startTime}
                    endTime={item.endTime}
                    tokenName={item.tokenName}
                    likes={item.likes}
                    highestBid={item.highestBid}
                    highestBidder={item.highestBidder}
                    callback={() => {}}
                  />
                ))}
              </div>
            ) : (
              renderNotFound("No favorite auctions found.")
            )}
          </>
        )}
        {tab === "Funds" && (
          <>
            {profile?.auctionsToWithdraw &&
            profile.auctionsToWithdraw.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 place-items-center">
                {profile.auctionsToWithdraw.map((item: IAuction) => (
                  <Card
                    key={item.id}
                    id={item.id}
                    collectionName={item.collectionName}
                    name={item.name}
                    imageUrl={item.image}
                    startTime={item.startTime}
                    endTime={item.endTime}
                    tokenName={item.tokenName}
                    likes={item.likes}
                    highestBid={item.highestBid}
                    highestBidder={item.highestBidder}
                    isWithdraw
                    callback={() => withdrawFunds(item.id)}
                  />
                ))}
              </div>
            ) : (
              renderNotFound("No auctions auctions found.")
            )}
          </>
        )}
      </div>
    </main>
  );
}
