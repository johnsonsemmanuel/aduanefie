import { useMutation, useQuery, useQueryClient } from "react-query";
import MainApi from "api-manage/MainApi";

export const TRADE_ACCESS_QUERY_KEY = ["trade-buyer-access"];

export const useGetTradeBuyerAccess = () =>
  useQuery(
    TRADE_ACCESS_QUERY_KEY,
    async () => {
      const { data } = await MainApi.get("/api/v1/trade/access/status");
      return data;
    },
    { retry: 0, refetchOnWindowFocus: false }
  );

export const useApplyForTradeBuyerAccess = () => {
  const queryClient = useQueryClient();
  return useMutation(
    async (payload) => {
      const { data } = await MainApi.post("/api/v1/trade/access/apply", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(TRADE_ACCESS_QUERY_KEY);
      },
    }
  );
};
