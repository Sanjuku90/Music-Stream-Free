import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useSongs(search?: string) {
  return useQuery({
    queryKey: [api.songs.list.path, search],
    queryFn: async () => {
      // Construct URL with query params manually or using a helper if strictly typed params supported
      // The shared route definition uses optional input object.
      const url = search 
        ? `${api.songs.list.path}?search=${encodeURIComponent(search)}` 
        : api.songs.list.path;
        
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch songs");
      return api.songs.list.responses[200].parse(await res.json());
    },
  });
}

export function useSong(id: number) {
  return useQuery({
    queryKey: [api.songs.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.songs.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch song");
      return api.songs.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}
