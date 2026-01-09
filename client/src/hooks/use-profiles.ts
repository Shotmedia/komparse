import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertTalentProfile, type InsertClientProfile } from "@shared/routes"; // Assumes exported from routes or schema
import { useToast } from "@/hooks/use-toast";
import { useUser } from "./use-auth";

export function useUpdateTalentProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.profiles.updateTalent.path, {
        method: api.profiles.updateTalent.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return api.profiles.updateTalent.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
      toast({ title: "Updated", description: "Your talent profile is updated." });
    },
  });
}

export function useUpdateClientProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.profiles.updateClient.path, {
        method: api.profiles.updateClient.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return api.profiles.updateClient.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
      toast({ title: "Updated", description: "Company profile updated." });
    },
  });
}
