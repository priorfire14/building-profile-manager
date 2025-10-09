import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Building, AirHandlingUnit, AhuFloorPlan } from "@shared/schema";
import { Upload, X as XIcon, ImageIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface FloorPlansTabProps {
  buildingId: number;
}

const FloorPlansTab = ({ buildingId }: FloorPlansTabProps) => {
  const queryClient = useQueryClient();

  const { data: building, isLoading: buildingLoading } = useQuery<Building>({
    queryKey: [`/api/buildings/${buildingId}`],
    enabled: buildingId > 0
  });

  const { data: ahus, isLoading: ahusLoading } = useQuery<AirHandlingUnit[]>({
    queryKey: [`/api/buildings/${buildingId}/ahus`],
    enabled: buildingId > 0
  });

  const floors = building?.floors && building.floors > 0 
    ? Array.from({ length: building.floors }, (_, i) => i + 1) 
    : [1]; // Default to at least 1 floor if not specified

  if (buildingLoading || ahusLoading) {
    return (
      <Card>
        <CardHeader className="border-b border-neutral-200 bg-neutral-50">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-24 mt-2" />
        </CardHeader>
        <CardContent className="p-6">
          <Skeleton className="h-32 w-full mb-4" />
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!ahus || ahus.length === 0) {
    return (
      <Card>
        <CardHeader className="border-b border-neutral-200 bg-neutral-50">
          <CardTitle>Floor Plans</CardTitle>
          <CardDescription>Upload floor plan images for each AHU by floor</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <p className="text-neutral-500">No Air Handling Units found. Add AHUs to upload floor plans.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="border-b border-neutral-200 bg-neutral-50">
        <CardTitle>Floor Plans</CardTitle>
        <CardDescription>
          Upload floor plan images for each AHU organized by floor. Building has {building?.floors || 0} floor{(building?.floors || 0) > 1 ? 's' : ''}.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-8">
          {floors.map((floorNumber) => (
            <div key={floorNumber} className="border-b border-neutral-200 pb-6 last:border-b-0">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">Floor {floorNumber}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ahus.map((ahu) => (
                  <AhuFloorPlanCard 
                    key={ahu.id}
                    ahu={ahu}
                    floorNumber={floorNumber}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

interface AhuFloorPlanCardProps {
  ahu: AirHandlingUnit;
  floorNumber: number;
}

const AhuFloorPlanCard = ({ ahu, floorNumber }: AhuFloorPlanCardProps) => {
  const queryClient = useQueryClient();

  const { data: floorPlans } = useQuery<AhuFloorPlan[]>({
    queryKey: [`/api/ahus/${ahu.id}/floor-plans`],
    enabled: ahu.id > 0
  });

  const existingPlan = floorPlans?.find(fp => fp.floorNumber === floorNumber);

  const createFloorPlanMutation = useMutation({
    mutationFn: (data: { floorNumber: number; imageUrl: string; description?: string }) => {
      return apiRequest("POST", `/api/ahus/${ahu.id}/floor-plans`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ahus/${ahu.id}/floor-plans`] });
    }
  });

  const deleteFloorPlanMutation = useMutation({
    mutationFn: (id: number) => {
      return apiRequest("DELETE", `/api/ahus/floor-plans/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ahus/${ahu.id}/floor-plans`] });
    }
  });

  const handleImageUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      await createFloorPlanMutation.mutateAsync({
        floorNumber,
        imageUrl: base64String,
        description: `Floor plan for ${ahu.ahuId} - Floor ${floorNumber}`
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="border border-neutral-200 rounded-lg p-4 bg-white">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-neutral-900">{ahu.ahuId}</h4>
      </div>
      
      {existingPlan ? (
        <div className="space-y-3">
          <div className="relative group">
            <img 
              src={existingPlan.imageUrl} 
              alt={`Floor plan for ${ahu.ahuId}`}
              className="w-full h-48 object-cover rounded-md border border-neutral-200"
            />
            <Button
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => deleteFloorPlanMutation.mutate(existingPlan.id)}
              disabled={deleteFloorPlanMutation.isPending}
              data-testid={`delete-floorplan-${ahu.id}-${floorNumber}`}
            >
              <XIcon className="h-4 w-4" />
            </Button>
          </div>
          {existingPlan.description && (
            <p className="text-xs text-neutral-600">{existingPlan.description}</p>
          )}
        </div>
      ) : (
        <div className="border-2 border-dashed border-neutral-300 rounded-md p-6 text-center">
          <ImageIcon className="h-12 w-12 text-neutral-400 mx-auto mb-2" />
          <label 
            htmlFor={`floor-plan-upload-${ahu.id}-${floorNumber}`}
            className="cursor-pointer"
          >
            <span className="text-sm text-neutral-600 hover:text-primary-600">
              Click to upload image
            </span>
            <input
              id={`floor-plan-upload-${ahu.id}-${floorNumber}`}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageUpload(file);
              }}
              disabled={createFloorPlanMutation.isPending}
              data-testid={`upload-floorplan-${ahu.id}-${floorNumber}`}
            />
          </label>
          {createFloorPlanMutation.isPending && (
            <p className="text-xs text-neutral-500 mt-2">Uploading...</p>
          )}
        </div>
      )}
    </div>
  );
};

export default FloorPlansTab;
