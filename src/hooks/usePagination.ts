import { useInfiniteQuery } from '@tanstack/react-query';
import client from '@/api/client';

// Laravel default pagination structure
export interface PaginatedResponse<T> {
    current_page: number;
    data: T[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
}

export const usePagination = <T>(endpoint: string, queryKey: string[]) => {
    return useInfiniteQuery({
        queryKey,
        queryFn: async ({ pageParam = 1 }) => {
            const response = await client.get<PaginatedResponse<T>>(`${endpoint}?page=${pageParam}`);
            return response.data;
        },
        getNextPageParam: (lastPage) => {
            if (lastPage.current_page < lastPage.last_page) {
                return lastPage.current_page + 1;
            }
            return undefined;
        },
        initialPageParam: 1,
    });
};
