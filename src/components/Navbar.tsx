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
          <ul className="font-medium items-center flex flex-col p-4 md:p-0 gap-2 rounded-lg md:flex-row md:space-x-4 rtl:space-x-reverse md:mt-0">
            <table>
              <tbody>
                <tr className="flex gap-2">
                  <td>
                    <a href="https://discord.gg/p9Yk7Emejn" target="_blank">
                      <img
                        className="invert brightness-0"
                        src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh2i_l6_zTVgvUyEHTNXb_g7IcxrZncnBcJXD2gE6ay4PnIWbhnO5ssLq6IqsqIEdlehKug4ifsUTtx-q7RpZgCH6Faxnv_eQhGdnRvS3dNSOBrm_G5CA9xPzEAQpGeKM7wxg0opfPVEn1MovxyAcqprjhT9FgAqQmZKINN7yhhs4GpuRjJyoqygAE4Nw/s1600/discord%20logo%203.png"
                      />
                    </a>
                  </td>
                  <td>
                    <a href="https://x.com/the_foxclub" target="_blank">
                      <img
                        className="invert brightness-0"
                        src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi6Et-Zq-VcN0Qb5sUtHa24BE8jbcBs6OI2RHJBFPVvTdOV4aEVW4ievfJi5khgd1BmpvC4ylD3ZEof9_Rxa0CA2sUkV7JVIgro7KsvUU6hHHDAbzIubMn-Yq59zaih9v_LzAmL4I4zcjsLcoaIcE2RxBrbwNNCvp26S5wKlAAurpV-UeDyovFRe_671A/s1600/x%20logo%203.png "
                      />
                    </a>
                  </td>
                  <td>
                    <a
                      href="https://www.tensor.trade/creator/thefoxclub"
                      target="_blank"
                    >
                      <img
                        className="invert brightness-0"
                        src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhD6l3_CyTCuB_7n_H9T7BRCtuhXAZOtPKNNSiN8QimyK2gwz9KmeUJpFRhwCEPgvd_igURK6B0L5hl-eMgKxgh9xdHrEkftqNpqKsj6sxhbH785NMIFpgDQCIx2pB051x7sINex7JVzvfRnjVJFCXy661P_xZ4OzE33XcrrRClwDxf9xTZ93jgl-3tgA/s1600/tensor%20logo%203.png"
                      />
                    </a>
                  </td>
                  <td>
                    <a
                      href="https://magiceden.io/creators/thefoxclub"
                      target="_blank"
                    >
                      <img
                        className="invert brightness-0"
                        src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEikPJ3yKcnD_1HuFj-D_As9dew-NPVfFiq0qVMQc5hoK-J0D8k82bv5rrvyAJVQfABsJwxGZMdbnQV9UqdBRXJ_oY_FLtRG3mheu0h-3il8Rl2jhCAgyruHz_CiNprjabApaKjllkOJF0U-EsiJ2gphubKsX1UeqUZB9lrLmq_LyKvSXNLYesGRrdkA_g/s1600/me%20logo%203.png"
                      />
                    </a>
                  </td>
                  <td>
                    <a
                      href="https://birdeye.so/token/DNBcqTU47f7BkgsSZMHY1cKr17eNDK6BckhZnE1vej2Q?chain=solana"
                      target="_blank"
                    >
                      <img
                        className="invert brightness-0"
                        src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjynI9-o9fy_FI7wnqG9GgFTPvD6syVAQQYuS8glA76L8L-XsyhH52I47ihb77IB_bngXqLCjbomWW71D3neL99S-OOGJ9_SbnSDPDq3w61iTh-ZyYgIyg1jxxtGpweQ7vO0CFJ06iOuzQZvk-ljdw4-AEygkHfb-D6U62L_vanQjtqiDiTYosgcba-TA/s1600/birdeye%20logo%203.png"
                      />
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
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
