"use client";
import React, { useCallback, useRef, useState } from "react";
import Card from "@/components/Card";
import { useQuery } from "@tanstack/react-query";
import { IAuction } from "@/types";
import Spinner from "@/components/Spinner";
import { api } from "@/services/api";
import Modal from "@/components/Modal";

export default function Auctions() {
  const [tab, setTab] = useState("live");
  const modal = useRef<HTMLDialogElement>(null);
  const [selectedItem, setSelectedItem] = useState<IAuction | undefined>(
    undefined
  );

  const active =
    "inline-block px-8 py-3 bg-white text-black rounded-lg text-2xl active cursor-pointer";
  const inactive =
    "inline-block px-8 py-3 rounded-lg border border-white text-white text-2xl cursor-pointer";

  const openModal = useCallback((item: IAuction) => {
    setSelectedItem(item);
    if (modal.current) {
      modal.current.showModal();
    }
  }, []);

  const {
    data: auctions = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["auctions-list"],
    queryFn: (): Promise<IAuction[]> =>
      api.get(`auction`).then((response) => response.data),
    refetchOnWindowFocus: false,
  });

  if (isLoading) {
    return (
      <main className="bg-transparent flex min-h-screen items-center justify-center">
        <Spinner />
      </main>
    );
  }

  if (isError) {
    return (
      <main className="bg-black flex min-h-screen items-center justify-center">
        <p className="text-white text-xl">
          Error loading auctions. Please try again later.
        </p>
      </main>
    );
  }

  return (
    <>
      <main className="flex min-h-screen flex-col px-5 md:px-24 py-10 ">
        <ul className="flex flex-wrap text-sm font-medium text-center items-center text-gray-500 dark:text-gray-400">
          <li className="me-2">
            <a
              onClick={() => setTab("live")}
              className={`${tab === "live" ? active : inactive}`}
            >
              Live now
            </a>
          </li>
          <li className="me-2">
            <a
              onClick={() => setTab("past")}
              className={`${tab === "past" ? active : inactive}`}
            >
              Past Auctions
            </a>
          </li>
        </ul>
        <div className="lg:gap-x-10 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-4 mt-10 gap-4 items-start justify-center pb-5">
          {auctions.length > 0 &&
            tab === "live" &&
            auctions
              .filter((auction) => new Date() < new Date(auction.endTime))
              .reverse()
              .map((item) => (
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
                  callback={() => openModal(item)}
                />
              ))}
        </div>
        <div className="lg:gap-x-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 mt-10 gap-4 items-start justify-center pb-5">
          {auctions.length > 0 &&
            tab === "past" &&
            [...auctions]
              .filter((auction) => new Date() > new Date(auction.endTime))
              .reverse()
              .map((item) => (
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
                  callback={() => openModal(item)}
                />
              ))}
        </div>
      </main>
      <Modal selectedItem={selectedItem} modalRef={modal} refetch={refetch} />
    </>
  );
}
