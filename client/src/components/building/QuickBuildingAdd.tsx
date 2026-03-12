import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Building2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Building } from "@shared/schema";

interface QuickBuildingData {
  name: string;
  code: string;
  type: string;
  yearBuilt?: number;
  squareFootage?: number;
  floors?: number;
  location?: string;
  description?: string;
  status: string;
  image?: File;
}

interface QuickBuildingAddProps {
  onClose: () => void;
  initialData?: Partial<QuickBuildingData>;
}

const QuickBuildingAdd = ({ onClose, initialData }: QuickBuildingAddProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [buildingData, setBuildingData] = useState<QuickBuildingData>({
    name: initialData?.name || "",
    code: initialData?.code || "",
    type: initialData?.type || "Medical",
    yearBuilt: initialData?.yearBuilt,
    squareFootage: initialData?.squareFootage,
    floors: initialData?.floors,
    location: initialData?.location || "",
    description: initialData?.description || "",
    status: initialData?.status || "Active",
    image: initialData?.image
  });

  const addBuildingMutation = useMutation({
    mutationFn: async (data: QuickBuildingData) => {
      // Create the building
      const buildingPayload = {
        name: data.name,
        code: data.code,
        type: data.type,
        yearBuilt: data.yearBuilt || null,
        squareFootage: data.squareFootage || null,
        floors: data.floors || null,
        operatingHoursStart: null,
        operatingHoursEnd: null,
        location: data.location || null,
        description: data.description || null,
        status: data.status || "Active"
      };

      const building = await apiRequest("POST", "/api/buildings", buildingPayload).then(r => r.json()) as Building;
      
      // If there's an image, upload it as a document
      if (data.image && building.id) {
        const formData = new FormData();
        formData.append("file", data.image);
        formData.append("category", "Photos");
        formData.append("description", `Building photo for ${data.name}`);

        await fetch(`/api/buildings/${building.id}/documents`, {
          method: "POST",
          body: formData
        });
      }

      return building;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/buildings"] });
      toast({
        title: "Building added successfully",
        description: `${buildingData.name} has been added to the system.`
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Error adding building",
        description: (error as Error).message,
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buildingData.name.trim()) {
      toast({
        title: "Missing required fields",
        description: "Please fill in building name.",
        variant: "destructive"
      });
      return;
    }
    addBuildingMutation.mutate(buildingData);
  };

  const updateField = (field: keyof QuickBuildingData, value: any) => {
    setBuildingData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (file: File | null) => {
    updateField("image", file);
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Building2 className="h-5 w-5" />
          Add Building
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Building Name *</Label>
              <Input
                id="name"
                value={buildingData.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g., Ashley River Tower"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="code">Building Code (Optional)</Label>
              <Input
                id="code"
                value={buildingData.code}
                onChange={(e) => updateField("code", e.target.value)}
                placeholder="e.g., ART"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Building Type</Label>
              <Select 
                value={buildingData.type} 
                onValueChange={(value) => updateField("type", value)}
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
              <Label htmlFor="yearBuilt">Year Built</Label>
              <Input
                id="yearBuilt"
                type="number"
                value={buildingData.yearBuilt || ""}
                onChange={(e) => updateField("yearBuilt", e.target.value ? parseInt(e.target.value) : undefined)}
                placeholder="e.g., 2008"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="squareFootage">Square Footage</Label>
              <Input
                id="squareFootage"
                type="number"
                value={buildingData.squareFootage || ""}
                onChange={(e) => updateField("squareFootage", e.target.value ? parseInt(e.target.value) : undefined)}
                placeholder="e.g., 800000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="floors">Number of Floors</Label>
              <Input
                id="floors"
                type="number"
                value={buildingData.floors || ""}
                onChange={(e) => updateField("floors", e.target.value ? parseInt(e.target.value) : undefined)}
                placeholder="e.g., 12"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={buildingData.location || ""}
              onChange={(e) => updateField("location", e.target.value)}
              placeholder="e.g., 125 Doughty Street"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={buildingData.description || ""}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Brief description of the building and its specialties..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Building Photo</Label>
            <Input
              id="image"
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e.target.files?.[0] || null)}
            />
            {buildingData.image && (
              <p className="text-sm text-muted-foreground">
                Selected: {buildingData.image.name}
              </p>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={addBuildingMutation.isPending}
              className="flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              {addBuildingMutation.isPending ? "Adding..." : "Add Building"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default QuickBuildingAdd;