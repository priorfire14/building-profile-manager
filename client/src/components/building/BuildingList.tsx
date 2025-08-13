import { useState } from "react";
import { useLocation } from "wouter";
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Edit, FileText } from "lucide-react";
import { Building } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";
import { generateExcelReport } from "@/lib/excel";

interface BuildingListProps {
  buildings: Building[];
}

const BuildingList = ({ buildings }: BuildingListProps) => {
  const [, setLocation] = useLocation();
  const [page, setPage] = useState(1);
  const pageSize = 16;
  
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedBuildings = buildings.slice(startIndex, endIndex);
  const totalPages = Math.ceil(buildings.length / pageSize);
  
  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'complete':
        return 'bg-green-100 text-green-800';
      case 'in progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'incomplete':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };
  
  const handleView = (id: number) => {
    setLocation(`/buildings/${id}`);
  };
  
  const handleEdit = (id: number) => {
    setLocation(`/buildings/${id}/edit`);
  };
  
  const handleExport = async (id: number) => {
    const building = buildings.find(b => b.id === id);
    if (building) {
      try {
        await generateExcelReport(id);
      } catch (error) {
        console.error("Error exporting building data:", error);
      }
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="border-b border-neutral-200 bg-neutral-50">
        <CardTitle>Building Profiles</CardTitle>
        <CardDescription>Select a building to view or edit details</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-neutral-50">
              <TableRow>
                <TableHead>Building</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Size (sq.ft)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedBuildings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-neutral-500">
                    No buildings found. Click 'New Building' to add one.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedBuildings.map((building) => (
                  <TableRow 
                    key={building.id} 
                    className="hover:bg-neutral-50 cursor-pointer"
                    onClick={() => handleView(building.id)}
                  >
                    <TableCell>
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <img 
                            className="h-10 w-10 rounded-md object-cover" 
                            src={building.buildingPhoto || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200'} 
                            alt={building.name}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-neutral-900">{building.name}</div>
                          <div className="text-sm text-neutral-500">
                            Updated {building.updatedAt ? new Date(building.updatedAt).toLocaleDateString() : 'N/A'}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-neutral-900">{building.code}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-neutral-900">{building.type}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-neutral-900">
                        {building.squareFootage?.toLocaleString() || 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeClass(building.status || '')}>
                        {building.status || 'Unknown'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-primary-500 hover:text-primary-700"
                          onClick={() => handleView(building.id)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-secondary-500 hover:text-secondary-700"
                          onClick={() => handleEdit(building.id)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-amber-500 hover:text-amber-700"
                          onClick={() => handleExport(building.id)}
                        >
                          <FileText className="h-4 w-4 mr-1" />
                          Export
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        
        {totalPages > 1 && (
          <div className="bg-neutral-50 px-4 py-3 border-t border-neutral-200 sm:px-6 flex items-center justify-between">
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-neutral-700">
                  Showing <span className="font-medium">{startIndex + 1}</span> to{" "}
                  <span className="font-medium">{Math.min(endIndex, buildings.length)}</span> of{" "}
                  <span className="font-medium">{buildings.length}</span> results
                </p>
              </div>
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setPage(Math.max(1, page - 1))} 
                      className={page === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <PaginationItem key={i}>
                      <PaginationLink 
                        onClick={() => setPage(i + 1)}
                        isActive={page === i + 1}
                      >
                        {i + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setPage(Math.min(totalPages, page + 1))} 
                      className={page === totalPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BuildingList;
