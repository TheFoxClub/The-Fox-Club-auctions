"use client";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { CgProfile } from "react-icons/cg";
import { IoTicketOutline } from "react-icons/io5";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { connected } = useWallet();

  return (
    <nav className="w-full">
      <div className="flex flex-wrap items-center justify-between mx-auto py-4 px-6 md:px-16">
        <div className="flex gap-10">
          <a
            href="/"
            className="flex items-center space-x-3 rtl:space-x-reverse"
          >
            <Image src="/logo.png" width={80} height={80} alt="Logo" />
          </a>
        </div>

        <button
          onClick={() => setIsOpen((prev) => !prev)}
          data-collapse-toggle="navbar-default"
          type="button"
          className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm rounded-lg md:hidden focus:outline-none focus:ring-2 text-gray-400 hover:bg-gray-700 focus:ring-gray-600"
          aria-controls="navbar-default"
          aria-expanded="false"
        >
          <span className="sr-only">Open main menu</span>
          <svg
            className="w-5 h-5"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 17 14"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M1 1h15M1 7h15M1 13h15"
            />
          </svg>
        </button>

        <div
          className={`${!isOpen && "hidden"} w-full`}
          id="navbar-default"
        ></div>

        <div
          className={`${
            !isOpen && "hidden"
          } w-full md:block md:w-auto border-b lg:border-none`}
          id="navbar-default"
        >
          <ul className="font-medium flex flex-col p-4 md:p-0 gap-2 rounded-lg md:flex-row md:space-x-4 rtl:space-x-reverse md:mt-0">
            <li>
              <Link
                href="https://raffles.thefoxclub.wtf/"
                className="flex items-center h-[46px] gap-2 text-sm py-1 px-3 rounded-xl md:p-3 md:px-8 text-white border-2 border-white hover:bg-white hover:text-black"
                aria-current="page"
              >
                <IoTicketOutline size={26} />
                Raffles
              </Link>
            </li>
            {connected && (
              <li>
                <Link
                  href="/profile"
                  className="flex items-center h-[46px] gap-2 text-sm py-1 px-3 rounded-xl md:p-3 md:px-8 text-white border-2 border-white hover:bg-white hover:text-black"
                  aria-current="page"
                >
                  <CgProfile size={26} />
                  Profile
                </Link>
              </li>
            )}

            <li>
              <Link
                href="/auctions/create"
                className="group flex items-center h-[46px] gap-2 text-sm py-1 px-3 rounded-xl md:p-3 md:px-8 text-white border-2 border-white hover:bg-white hover:text-black"
                aria-current="page"
              >
                <div className="w-6 h-6 bg-white rounded-full text-black flex items-center justify-center group-hover:bg-black group-hover:text-white">
                  <span className="text-lg">+</span>
                </div>
                Create Auction
              </Link>
            </li>

            <li>
              <WalletMultiButton />
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
