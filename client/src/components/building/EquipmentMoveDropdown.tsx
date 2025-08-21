import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Move, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface EquipmentMoveDropdownProps {
  equipmentId: number;
  equipmentName: string;
  currentType: "ahu" | "pump" | "cooling" | "heating" | "zone";
  buildingId: number;
}

const equipmentTypeLabels = {
  ahu: "Air Handling Units",
  pump: "Pump Systems", 
  cooling: "Cooling Systems",
  heating: "Heating Systems",
  zone: "Zone Controls"
};

export function EquipmentMoveDropdown({
  equipmentId,
  equipmentName,
  currentType,
  buildingId,
}: EquipmentMoveDropdownProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const moveMutation = useMutation({
    mutationFn: async (targetType: string) => {
      const response = await fetch("/api/equipment/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipmentId,
          equipmentType: currentType,
          targetType,
          buildingId,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to move equipment");
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Equipment Moved",
        description: `${data.equipmentName} moved from ${equipmentTypeLabels[data.fromType as keyof typeof equipmentTypeLabels]} to ${equipmentTypeLabels[data.toType as keyof typeof equipmentTypeLabels]}`,
      });

      // Invalidate all equipment queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/ahus`] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/pumps`] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/cooling-systems`] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/heating-systems`] });
      queryClient.invalidateQueries({ queryKey: [`/api/buildings/${buildingId}/zone-controls`] });
    },
    onError: (error) => {
      toast({
        title: "Move Failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const availableTargets = Object.keys(equipmentTypeLabels).filter(
    (type) => type !== currentType
  ) as Array<keyof typeof equipmentTypeLabels>;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-neutral-500 hover:text-neutral-700"
          disabled={moveMutation.isPending}
        >
          <Move className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-2 py-1.5 text-sm font-semibold text-neutral-900">
          Move to Category
        </div>
        <DropdownMenuSeparator />
        {availableTargets.map((targetType) => (
          <DropdownMenuItem
            key={targetType}
            className="cursor-pointer"
            onClick={() => moveMutation.mutate(targetType)}
            disabled={moveMutation.isPending}
          >
            <div className="flex items-center justify-between w-full">
              <span>{equipmentTypeLabels[targetType]}</span>
              <ArrowRight className="h-3 w-3" />
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}