import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertContent } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useContents(filters?: { type?: 'listing' | 'talent_post', category?: string, isPaid?: string }) {
  const queryString = new URLSearchParams(filters as any).toString();
  const url = `${api.contents.list.path}?${queryString}`;

  return useQuery({
    queryKey: [api.contents.list.path, filters],
    queryFn: async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch content");
      return api.contents.list.responses[200].parse(await res.json());
    },
  });
}

export function useContent(id: number) {
  return useQuery({
    queryKey: [api.contents.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.contents.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch content details");
      return api.contents.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateContent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertContent) => {
      const res = await fetch(api.contents.create.path, {
        method: api.contents.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create content");
      return api.contents.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.contents.list.path] });
      toast({ title: "Success", description: "Content created successfully!" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useModerateContent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status, reviewNote }: { id: number, status: string, reviewNote?: string }) => {
      const url = buildUrl(api.contents.moderate.path, { id });
      const res = await fetch(url, {
        method: api.contents.moderate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reviewNote }),
      });
      if (!res.ok) throw new Error("Moderation failed");
      return api.contents.moderate.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.contents.list.path] });
      toast({ title: "Moderated", description: "Content status updated." });
    },
  });
}
