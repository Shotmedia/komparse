import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertApplication } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// Explicitly define the InsertApplication type if imports fail, or rely on shared routes
// import { type InsertApplication } from "@shared/schema"; // Alternative if route export fails

export function useApplications() {
  return useQuery({
    queryKey: [api.applications.list.path],
    queryFn: async () => {
      const res = await fetch(api.applications.list.path);
      if (!res.ok) throw new Error("Failed to fetch applications");
      return api.applications.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => { // Type as any for flexibility, validated by Zod inside
       // We need to match insertApplicationSchema
       const validated = api.applications.create.input.parse(data);
       
      const res = await fetch(api.applications.create.path, {
        method: api.applications.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to apply");
      return api.applications.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.applications.list.path] });
      toast({ title: "Application Sent", description: "Good luck!" });
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  });
}
