import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Upload, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Building } from "@shared/schema";
import { muscBuildingsData, type MUSCBuildingData } from "@/data/muscBuildings";

interface BuildingImportData {
  name: string;
  code: string;
  type: string;
  yearBuilt?: number;
  squareFootage?: number;
  floors?: number;
  operatingHoursStart?: string;
  operatingHoursEnd?: string;
  location?: string;
  description?: string;
  status?: string;
  image?: File;
}

const BulkBuildingImport = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [buildings, setBuildings] = useState<BuildingImportData[]>([
    {
      name: "",
      code: "",
      type: "Academic",
      status: "Active"
    }
  ]);

  const loadMUSCBuildings = () => {
    const muscBuildings = muscBuildingsData.map(building => ({
      ...building,
      image: undefined as File | undefined
    }));
    setBuildings(muscBuildings);
    toast({
      title: "MUSC Buildings Loaded",
      description: `Loaded ${muscBuildings.length} MUSC buildings. Review and modify as needed before importing.`
    });
  };

  const addBuildingMutation = useMutation({
    mutationFn: async (buildingData: BuildingImportData) => {
      // First create the building
      const buildingPayload = {
        name: buildingData.name,
        code: buildingData.code,
        type: buildingData.type,
        yearBuilt: buildingData.yearBuilt || null,
        squareFootage: buildingData.squareFootage || null,
        floors: buildingData.floors || null,
        operatingHoursStart: buildingData.operatingHoursStart || null,
        operatingHoursEnd: buildingData.operatingHoursEnd || null,
        location: buildingData.location || null,
        description: buildingData.description || null,
        status: buildingData.status || "Active"
      };

      const building = await apiRequest("POST", "/api/buildings", buildingPayload).then(r => r.json()) as Building;
      
      // If there's an image, upload it as a document
      if (buildingData.image && building.id) {
        const formData = new FormData();
        formData.append("file", buildingData.image);
        formData.append("category", "Photos");
        formData.append("description", `Building photo for ${buildingData.name}`);

        await fetch(`/api/buildings/${building.id}/documents`, {
          method: "POST",
          body: formData
        });
      }

      return building;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/buildings"] });
    }
  });

  const handleBulkImport = async () => {
    const validBuildings = buildings.filter(b => b.name && b.code);
    
    if (validBuildings.length === 0) {
      toast({
        title: "No valid buildings to import",
        description: "Please fill in at least the name and code for each building.",
        variant: "destructive"
      });
      return;
    }

    try {
      for (const building of validBuildings) {
        await addBuildingMutation.mutateAsync(building);
      }
      
      toast({
        title: "Buildings imported successfully",
        description: `Added ${validBuildings.length} building(s) to the system.`
      });

      // Reset form
      setBuildings([{
        name: "",
        code: "",
        type: "Academic",
        status: "Active"
      }]);
    } catch (error) {
      toast({
        title: "Error importing buildings",
        description: (error as Error).message,
        variant: "destructive"
      });
    }
  };

  const addBuildingRow = () => {
    setBuildings([...buildings, {
      name: "",
      code: "",
      type: "Academic", 
      status: "Active"
    }]);
  };

  const removeBuildingRow = (index: number) => {
    if (buildings.length > 1) {
      setBuildings(buildings.filter((_, i) => i !== index));
    }
  };

  const updateBuilding = (index: number, field: keyof BuildingImportData, value: any) => {
    const updated = [...buildings];
    updated[index] = { ...updated[index], [field]: value };
    setBuildings(updated);
  };

  const handleImageUpload = (index: number, file: File | null) => {
    updateBuilding(index, "image", file);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Bulk Building Import
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Add multiple buildings at once with their details and photos.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {buildings.map((building, index) => (
          <div key={index} className="border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Building {index + 1}</h4>
              {buildings.length > 1 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeBuildingRow(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`name-${index}`}>Building Name *</Label>
                <Input
                  id={`name-${index}`}
                  value={building.name}
                  onChange={(e) => updateBuilding(index, "name", e.target.value)}
                  placeholder="e.g., Basic Biomedical Sciences Research Building"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`code-${index}`}>Building Code *</Label>
                <Input
                  id={`code-${index}`}
                  value={building.code}
                  onChange={(e) => updateBuilding(index, "code", e.target.value)}
                  placeholder="e.g., BBSRB"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`type-${index}`}>Building Type</Label>
                <Select 
                  value={building.type} 
                  onValueChange={(value) => updateBuilding(index, "type", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Academic">Academic</SelectItem>
                    <SelectItem value="Research">Research</SelectItem>
                    <SelectItem value="Medical">Medical</SelectItem>
                    <SelectItem value="Administrative">Administrative</SelectItem>
                    <SelectItem value="Residential">Residential</SelectItem>
                    <SelectItem value="Parking">Parking</SelectItem>
                    <SelectItem value="Utility">Utility</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`yearBuilt-${index}`}>Year Built</Label>
                <Input
                  id={`yearBuilt-${index}`}
                  type="number"
                  value={building.yearBuilt || ""}
                  onChange={(e) => updateBuilding(index, "yearBuilt", e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="e.g., 2010"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`squareFootage-${index}`}>Square Footage</Label>
                <Input
                  id={`squareFootage-${index}`}
                  type="number"
                  value={building.squareFootage || ""}
                  onChange={(e) => updateBuilding(index, "squareFootage", e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="e.g., 125000"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`floors-${index}`}>Number of Floors</Label>
                <Input
                  id={`floors-${index}`}
                  type="number"
                  value={building.floors || ""}
                  onChange={(e) => updateBuilding(index, "floors", e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="e.g., 8"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`location-${index}`}>Location</Label>
                <Input
                  id={`location-${index}`}
                  value={building.location || ""}
                  onChange={(e) => updateBuilding(index, "location", e.target.value)}
                  placeholder="e.g., 173 Ashley Avenue"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`operatingHoursStart-${index}`}>Operating Hours Start</Label>
                <Input
                  id={`operatingHoursStart-${index}`}
                  type="time"
                  value={building.operatingHoursStart || ""}
                  onChange={(e) => updateBuilding(index, "operatingHoursStart", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`operatingHoursEnd-${index}`}>Operating Hours End</Label>
                <Input
                  id={`operatingHoursEnd-${index}`}
                  type="time"
                  value={building.operatingHoursEnd || ""}
                  onChange={(e) => updateBuilding(index, "operatingHoursEnd", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`description-${index}`}>Description</Label>
              <Textarea
                id={`description-${index}`}
                value={building.description || ""}
                onChange={(e) => updateBuilding(index, "description", e.target.value)}
                placeholder="Brief description of the building..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`image-${index}`}>Building Photo</Label>
              <Input
                id={`image-${index}`}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(index, e.target.files?.[0] || null)}
              />
              {building.image && (
                <p className="text-sm text-muted-foreground">
                  Selected: {building.image.name}
                </p>
              )}
            </div>
          </div>
        ))}

        <div className="flex gap-2 flex-wrap">
          <Button
            type="button"
            variant="secondary"
            onClick={loadMUSCBuildings}
            className="flex items-center gap-2"
          >
            <Building2 className="h-4 w-4" />
            Load MUSC Buildings
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={addBuildingRow}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Another Building
          </Button>

          <Button
            onClick={handleBulkImport}
            disabled={addBuildingMutation.isPending}
            className="flex items-center gap-2"
          >
            <Upload className="h-4 w-4" />
            {addBuildingMutation.isPending ? "Importing..." : "Import All Buildings"}
          </Button>
        </div>

        <div className="text-sm text-muted-foreground space-y-1">
          <p>* Required fields</p>
          <p>Buildings with photos will have them automatically attached as documents.</p>
          <p>Click "Load MUSC Buildings" to pre-populate with common MUSC facilities, then modify as needed.</p>
          <p>Review the square footage and other details from your PDF before importing.</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default BulkBuildingImport;