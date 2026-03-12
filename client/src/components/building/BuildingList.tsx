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
import { Eye, Edit, FileText, ChevronUp, ChevronDown } from "lucide-react";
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

type SortField = 'name' | 'code' | 'type' | 'squareFootage' | 'status';
type SortDirection = 'asc' | 'desc';

const BuildingList = ({ buildings }: BuildingListProps) => {
  const [, setLocation] = useLocation();
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const pageSize = 16;
  
  // Sorting logic
  const sortedBuildings = [...buildings].sort((a, b) => {
    let aVal: string | number = '';
    let bVal: string | number = '';

    switch (sortField) {
      case 'name':
        aVal = a.name.toLowerCase();
        bVal = b.name.toLowerCase();
        break;
      case 'code':
        aVal = (a.code || '').toLowerCase();
        bVal = (b.code || '').toLowerCase();
        break;
      case 'type':
        aVal = (a.type || '').toLowerCase();
        bVal = (b.type || '').toLowerCase();
        break;
      case 'squareFootage':
        aVal = a.squareFootage || 0;
        bVal = b.squareFootage || 0;
        break;
      case 'status':
        aVal = (a.status || '').toLowerCase();
        bVal = (b.status || '').toLowerCase();
        break;
    }

    if (sortDirection === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });

  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedBuildings = sortedBuildings.slice(startIndex, endIndex);
  const totalPages = Math.ceil(sortedBuildings.length / pageSize);
  
  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'complete':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'active':
        return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'in progress':
        return 'bg-yellow-50 text-yellow-700 border border-yellow-200';
      case 'incomplete':
        return 'bg-red-50 text-red-700 border border-red-200';
      default:
        return 'bg-gray-50 text-gray-600 border border-gray-200';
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

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setPage(1); // Reset to first page when sorting
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return null;
    }
    return sortDirection === 'asc' ? 
      <ChevronUp className="h-4 w-4" /> : 
      <ChevronDown className="h-4 w-4" />;
  };

  return (
    <Card className="shadow-sm rounded-xl border border-gray-200 overflow-hidden">
      <CardHeader className="border-b border-gray-100 bg-white px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="h-1 w-5 rounded-full" style={{ backgroundColor: "#C5E64D" }} />
          <CardTitle className="text-base font-semibold" style={{ color: "#1D2F53" }}>Building Profiles</CardTitle>
        </div>
        <CardDescription className="text-xs text-gray-400 mt-1">
          Select a building to view or edit details
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50 border-b border-gray-100">
              <TableRow>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    className="h-auto p-0 font-medium flex items-center gap-2 hover:bg-transparent"
                    onClick={() => handleSort('name')}
                  >
                    Building
                    {getSortIcon('name')}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    className="h-auto p-0 font-medium flex items-center gap-2 hover:bg-transparent"
                    onClick={() => handleSort('code')}
                  >
                    Code
                    {getSortIcon('code')}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    className="h-auto p-0 font-medium flex items-center gap-2 hover:bg-transparent"
                    onClick={() => handleSort('type')}
                  >
                    Type
                    {getSortIcon('type')}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    className="h-auto p-0 font-medium flex items-center gap-2 hover:bg-transparent"
                    onClick={() => handleSort('squareFootage')}
                  >
                    Size (sq.ft)
                    {getSortIcon('squareFootage')}
                  </Button>
                </TableHead>
                <TableHead>
                  <Button 
                    variant="ghost" 
                    className="h-auto p-0 font-medium flex items-center gap-2 hover:bg-transparent"
                    onClick={() => handleSort('status')}
                  >
                    Status
                    {getSortIcon('status')}
                  </Button>
                </TableHead>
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
                    className="hover:bg-blue-50/30 cursor-pointer border-b border-gray-50 transition-colors"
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
                      <div className="flex space-x-1" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs font-medium hover:bg-blue-50"
                          style={{ color: "#1D2F53" }}
                          onClick={() => handleView(building.id)}
                        >
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs font-medium text-gray-500 hover:bg-gray-100"
                          onClick={() => handleEdit(building.id)}
                        >
                          <Edit className="h-3.5 w-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs font-medium text-gray-400 hover:bg-gray-100"
                          onClick={() => handleExport(building.id)}
                        >
                          <FileText className="h-3.5 w-3.5 mr-1" />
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
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 flex items-center justify-between">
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
