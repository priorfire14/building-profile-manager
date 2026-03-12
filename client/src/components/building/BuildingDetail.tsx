import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Building } from "@shared/schema";
import { ArrowLeft, Calendar, Clock, Grid2X2, Home, Users } from "lucide-react";

interface BuildingDetailProps {
  buildingId: number;
}

const BuildingDetail = ({ buildingId }: BuildingDetailProps) => {
  const [, setLocation] = useLocation();

  const { data: building, isLoading } = useQuery<Building>({
    queryKey: [`/api/buildings/${buildingId}`],
    enabled: buildingId > 0,
  });
  
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
        <Skeleton className="h-[300px] w-full rounded-xl" />
      </div>
    );
  }

  if (!building) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <p className="text-neutral-500 mb-4">Building information not found.</p>
            <Button 
              onClick={() => setLocation("/")}
              variant="outline"
            >
              Return to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Format dates for display
  const createdDate = building.createdAt ? new Date(building.createdAt).toLocaleDateString() : 'N/A';
  const updatedDate = building.updatedAt ? new Date(building.updatedAt).toLocaleDateString() : 'N/A';

  return (
    <Card className="mb-8">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-2xl">{building.name}</CardTitle>
            <CardDescription>
              Building Code: {building.code} • Type: {building.type}
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setLocation(`/buildings/${building.id}/edit`)}
          >
            Edit Building
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-primary-500 mt-0.5" />
            <div>
              <p className="font-medium text-sm text-neutral-700">Year Built</p>
              <p className="text-neutral-900">
                {building.yearBuilt || 'Not specified'}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Grid2X2 className="h-5 w-5 text-primary-500 mt-0.5" />
            <div>
              <p className="font-medium text-sm text-neutral-700">Square Footage</p>
              <p className="text-neutral-900">
                {building.squareFootage 
                  ? `${building.squareFootage.toLocaleString()} sq.ft` 
                  : 'Not specified'}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Home className="h-5 w-5 text-primary-500 mt-0.5" />
            <div>
              <p className="font-medium text-sm text-neutral-700">Floors</p>
              <p className="text-neutral-900">
                {building.floors || 'Not specified'}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-primary-500 mt-0.5" />
            <div>
              <p className="font-medium text-sm text-neutral-700">Operating Hours</p>
              <p className="text-neutral-900">
                {building.operatingHoursStart && building.operatingHoursEnd
                  ? `${building.operatingHoursStart} - ${building.operatingHoursEnd}`
                  : 'Not specified'}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <Users className="h-5 w-5 text-primary-500 mt-0.5" />
            <div>
              <p className="font-medium text-sm text-neutral-700">Occupant Density</p>
              <p className="text-neutral-900">
                {building.occupantDensity || 'Not specified'}
              </p>
            </div>
          </div>
        </div>
        
        {building.buildingPhoto && (
          <div className="mt-6">
            <p className="font-medium text-sm text-neutral-700 mb-2">Building Photo</p>
            <img 
              src={building.buildingPhoto} 
              alt={building.name} 
              className="max-h-60 rounded-md object-cover"
            />
          </div>
        )}
        
        <div className="mt-6 pt-6 border-t text-sm text-neutral-500 flex flex-wrap justify-between gap-2">
          <div>Created: {createdDate}</div>
          <div>Last Updated: {updatedDate}</div>
          <div>Status: <span className="capitalize">{building.status}</span></div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BuildingDetail;
