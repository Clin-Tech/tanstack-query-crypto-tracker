import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import type { CryptoData } from "../types/crypto";

const fetchCryptoPrices = async (): Promise<CryptoData[]> => {
  const { data } = await axios.get<CryptoData[]>(
    "https://api.coingecko.com/api/v3/coins/markets",
    {
      params: {
        vs_currency: "usd",
        order: "market_cap_desc",
        per_page: 10,
        page: 1,
        sparkline: false,
      },
      timeout: 12_000,
    },
  );
  return data;
};

export const useCryptoData = () => {
  return useQuery({
    queryKey: ["crypto-prices"],
    queryFn: fetchCryptoPrices,
  });
};
