import { useQuery } from "@tanstack/react-query";

import { getPosterUrl } from "../api/images";

export const usePosterUrl = (path: string | null) => {
    const { data } = useQuery({
        queryKey: ["posterUrl", path, "w342"],
        queryFn: () => getPosterUrl(path, "w342"),
        enabled: Boolean(path),
        staleTime: Infinity,
    });

    return path ? (data ?? null) : null;
};
