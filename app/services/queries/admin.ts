
import { API_ENDPOINTS, QUERY_KEYS } from "@/lib/constants";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useGetAdminStats = <T>(days: 7 | 30 | 90 = 30) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.adminStats, days],
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      // The default range uses the bare endpoint so it stays cache-friendly.
      const url = days === 30 ? API_ENDPOINTS.adminOverview : `${API_ENDPOINTS.adminOverview}?days=${days}`;
      const res = await fetch(url, { signal });
      if (!res.ok) {
        throw new Error('Failed to fetch admin stats');
      }
      const data = await res.json();
      return data.data as T;
    },
  });
};
export function useAdminRecords<T>(query: import('@/app/lib/types').AdminRecordsQuery) {
  return useQuery({
    queryKey: [API_ENDPOINTS.adminRecords, query],
    // Keep the current page on screen while the next loads, so the table doesn't collapse and jump.
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams(Object.entries(query).map(([key, value]) => [key, String(value)]));
      const response = await fetch(`${API_ENDPOINTS.adminRecords}?${params}`, { signal });
      if (!response.ok) throw new Error('Unable to load records.');
      const result = await response.json();
      return result.data as import('@/app/lib/types').AdminRecordsPage<T>;
    },
  });
}
