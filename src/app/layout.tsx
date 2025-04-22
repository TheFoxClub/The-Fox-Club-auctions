require("@solana/wallet-adapter-react-ui/styles.css");

import "./globals.css";
import { Bebas_Neue } from "next/font/google";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { Metadata } from "next";

const inter = Bebas_Neue({ subsets: ["latin"], weight: "400" });

const WalletConnectionProvider = dynamic(
  () => import("../providers/wallet-connection-provider"),
  {
    ssr: false,
  }
);

export const metadata: Metadata = {
  title: "Fox Club Auctions",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={inter.className + " bg-bg bg-fixed bg-center bg-no-repeat"}
      >
        <WalletConnectionProvider>
          <Navbar />
          {children}
          <Footer />
        </WalletConnectionProvider>
      </body>
    </html>
  );
}
