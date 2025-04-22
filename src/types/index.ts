export interface IAuction {
  id: string;
  seller: string;
  nftMint: string;
  bidTokenMint: string;
  image: string;
  name: string;
  startTime: string;
  endTime: string;
  status: string;
  initialBid: number;
  highestBid: number;
  highestBidder: string;
  bidIncrementPercent: number;
  nftType: string;
  likes: string[];
  bids: ISumBid[];
  fee: number;
  collectionName: string;
  attributes: {
    traitType: string;
    value: string;
  }[];
  tokenName: string;
}

export interface ISumBid {
  bidder: string;
  totalAmount: number;
}

export interface IRaffleHistory {
  wallet: string;
  amount: number;
}
