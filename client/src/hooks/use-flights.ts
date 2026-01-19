import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateFlightRequest, type UpdateFlightStatusRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useFlights() {
  return useQuery({
    queryKey: [api.flights.list.path],
    queryFn: async () => {
      const res = await fetch(api.flights.list.path);
      if (!res.ok) throw new Error("Failed to fetch flights");
      return api.flights.list.responses[200].parse(await res.json());
    },
    refetchInterval: 30000, // Refresh every 30 seconds for Ops Dashboard
  });
}

export function useCreateFlight() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateFlightRequest) => {
      // Ensure dates are strings for JSON serialization if they are Date objects
      // Note: zod schema expects strings for dates in the raw JSON payload usually, 
      // but Drizzle/pg returns Date objects. The API client needs to handle serialization.
      const res = await fetch(api.flights.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create flight plan");
      }
      return api.flights.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.flights.list.path] });
      toast({
        title: "Flight Plan Filed",
        description: "Ops team has been notified.",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateFlightStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number } & UpdateFlightStatusRequest) => {
      const url = buildUrl(api.flights.updateStatus.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update status");
      return api.flights.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.flights.list.path] });
      toast({
        title: "Status Updated",
        description: `Flight ${data.aircraftReg} is now ${data.status}`,
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Could not change flight status.",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteFlight() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.flights.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete flight");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.flights.list.path] });
      toast({
        title: "Flight Deleted",
        description: "Record removed from ops board.",
      });
    },
  });
}
