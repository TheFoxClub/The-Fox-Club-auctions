"use client";

import { api } from "@/services/api";
import { useQuery } from "@tanstack/react-query";
import {
  JSXElementConstructor,
  Key,
  ReactElement,
  ReactNode,
  ReactPortal,
} from "react";
import { MdVerified } from "react-icons/md";
import { formatDateDifferenceArray } from "@/utils/formatDateDifference";
import { IAuction, IRaffleHistory } from "@/types";
import { formatWallet } from "@/utils/formatWallet";
import CopyToClipboard from "react-copy-to-clipboard";
import toast from "react-hot-toast";

export default function AuctionPage({ params }: { params: { id: string } }) {
  const dateLabels = ["days", "hours", "min", "sec"];

  const { data: auction, isLoading } = useQuery({
    queryKey: ["auction-id"],
    queryFn: (): Promise<IAuction> =>
      api.get(`auction/${params.id}`).then((response) => response.data),
    refetchOnWindowFocus: false,
    initialData: {} as IAuction,
  });

  return (
    <div className="flex flex-col w-full min-h-screen items-center gap-5 overflow-scroll p-5">
      <div className="flex justify-start flex-col items-start lg:max-w-6xl w-full">
        <h3 className="font-bold text-white text-4xl">{auction.name}</h3>
        <div className="flex items-center text-2xl">
          <span className="text-white">{auction.collectionName}</span>
          <span className="text-verified ml-2">
            <MdVerified />
          </span>
        </div>
      </div>
      <div className="flex flex-col md:flex-col items-center gap-5">
        <div className="flex w-full gap-8 flex-col lg:flex-row">
          <div
            className="flex flex-col w-96 h-96 lg:min-w-[34rem] lg:min-h-[34rem] bg-black pb-3 rounded-lg border-black relative shadow-lg"
            style={{
              backgroundImage: `url(${auction.image})`,
              backgroundSize: "cover",
            }}
          />
          <div className="flex flex-col gap-5 h-[34rem] overflow-scroll">
            <div className="flex flex-col gap-y-2">
              <span className="text-2xl text-white">Attributes</span>
              <div className="grid grid-cols-1 lg:grid-cols-3  gap-x-3 gap-y-2">
                {auction.attributes?.map(
                  (
                    item: {
                      traitType:
                        | string
                        | number
                        | boolean
                        | ReactElement<any, string | JSXElementConstructor<any>>
                        | Iterable<ReactNode>
                        | ReactPortal
                        | null
                        | undefined;
                      value:
                        | string
                        | number
                        | boolean
                        | ReactElement<any, string | JSXElementConstructor<any>>
                        | Iterable<ReactNode>
                        | ReactPortal
                        | null
                        | undefined;
                    },
                    index: Key | null | undefined
                  ) => (
                    <div
                      key={index}
                      className="bg-black flex flex-col px-5 py-1 rounded-lg justify-around"
                    >
                      <span className="text-sm text-white">
                        {item.traitType}
                      </span>
                      <span className="text-base text-white">{item.value}</span>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="flex flex-col bg-white border-2 border-black shadow-lg w-full rounded-lg px-5 lg:px-10 py-4">
              <div className="flex items-center justify-between">
                <span className="text-black text-lg">Highest Bid:</span>
                <span className="text-xl text-black">
                  {auction.highestBid} {auction.tokenName}
                </span>
              </div>
              <div className="flex items-center justify-between mt-5">
                <span className="text-black text-lg">Highest Bidder:</span>
                {auction.highestBidder && (
                  <span className="text-xl text-black">
                    {formatWallet(auction.highestBidder)}
                  </span>
                )}
              </div>
              <div className="flex w-full justify-between mt-5">
                <span className="text-black text-lg">
                  Tickets sales end in:
                </span>
                <div className="flex gap-2  w-full justify-end">
                  {formatDateDifferenceArray(
                    auction.startTime,
                    auction.endTime
                  ).map((item, index) => (
                    <div className="flex flex-col" key={index}>
                      <div className="size-11 bg-black flex justify-center items-center">
                        <span className="text-white">{item}</span>
                      </div>
                      <span className="text-[#8E8E8D]">
                        {dateLabels[index]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              {/* <Buy
                id={raffle.id}
                creator={raffle.creator}
                address={raffle.address}
                price={raffle.price}
                type={raffle.type}
                fee={raffle.fee}
              /> */}
            </div>
          </div>
        </div>
        <div className="flex flex-col w-full border-2 bg-white border-black rounded-lg shadow-lg h-56 overflow-y-scroll">
          {auction.bids && auction.bids.map((item, key) => (
            <div key={key} className="flex justify-around w-full p-2 text-lg">
              <CopyToClipboard
                text={item.bidder}
                onCopy={() => toast.success("Successfully copied to clipboard")}
              >
                <span className="text-black cursor-pointer">
                  {formatWallet(item.bidder)}
                </span>
              </CopyToClipboard>
              <span className="text-black">{item.totalAmount} {auction.tokenName}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
