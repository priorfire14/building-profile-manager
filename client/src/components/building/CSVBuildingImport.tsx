import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, FileText, CheckCircle, AlertCircle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface CSVRow {
  property: string;
  propertyDescription: string;
  googleStreetAddress: string;
  mapsHyperlink: string;
  description: string;
}

interface ParsedBuilding {
  name: string;
  code: string;
  type: string;
  location: string;
  description: string;
  status: string;
}

const CSVBuildingImport = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [file, setFile] = useState<File | null>(null);
  const [parsedBuildings, setParsedBuildings] = useState<ParsedBuilding[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [importProgress, setImportProgress] = useState(0);
  const [importing, setImporting] = useState(false);

  // Parse CSV file
  const parseCSV = (csvText: string): CSVRow[] => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const rows: CSVRow[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      if (values.length >= 5) {
        rows.push({
          property: values[0] || '',
          propertyDescription: values[1] || '',
          googleStreetAddress: values[2] || '',
          mapsHyperlink: values[3] || '',
          description: values[4] || ''
        });
      }
    }
    
    return rows;
  };

  // Determine building type from name/description
  const determineBuildingType = (name: string, description: string): string => {
    const combined = (name + ' ' + description).toLowerCase();
    
    if (combined.includes('parking') || combined.includes('garage')) return 'Parking';
    if (combined.includes('hospital') || combined.includes('clinic') || combined.includes('medical') || combined.includes('patient')) return 'Medical';
    if (combined.includes('research') || combined.includes('laboratory') || combined.includes('lab')) return 'Research';
    if (combined.includes('college') || combined.includes('school') || combined.includes('education') || combined.includes('library') || combined.includes('academic')) return 'Academic';
    if (combined.includes('administrative') || combined.includes('office')) return 'Administrative';
    
    return 'Academic'; // Default
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      toast({
        title: "Invalid file type",
        description: "Please select a CSV file.",
        variant: "destructive"
      });
      return;
    }

    setFile(selectedFile);
    setParseErrors([]);
    setParsedBuildings([]);

    // Read and parse CSV
    try {
      const text = await selectedFile.text();
      const csvData = parseCSV(text);
      const errors: string[] = [];
      const buildings: ParsedBuilding[] = [];

      csvData.forEach((row, index) => {
        if (!row.property || !row.propertyDescription) {
          errors.push(`Row ${index + 2}: Missing required property or property description`);
          return;
        }

        const building: ParsedBuilding = {
          name: row.propertyDescription,
          code: row.property,
          type: determineBuildingType(row.propertyDescription, row.description),
          location: row.googleStreetAddress,
          description: row.description,
          status: 'Active'
        };

        buildings.push(building);
      });

      setParsedBuildings(buildings);
      setParseErrors(errors);

      toast({
        title: "CSV parsed successfully",
        description: `Found ${buildings.length} buildings${errors.length > 0 ? ` with ${errors.length} errors` : ''}`
      });
    } catch (error) {
      toast({
        title: "Error parsing CSV",
        description: "Please check your CSV format and try again.",
        variant: "destructive"
      });
    }
  };

  const importMutation = useMutation({
    mutationFn: async (buildings: ParsedBuilding[]) => {
      setImporting(true);
      setImportProgress(0);
      
      const results = {
        added: 0,
        skipped: 0,
        errors: 0
      };

      for (let i = 0; i < buildings.length; i++) {
        const building = buildings[i];
        
        try {
          const payload = {
            name: building.name,
            code: building.code,
            type: building.type,
            yearBuilt: null,
            squareFootage: null,
            floors: null,
            operatingHoursStart: null,
            operatingHoursEnd: null,
            location: building.location || null,
            description: building.description || null,
            status: building.status
          };

          await apiRequest("POST", "/api/buildings", payload);
          results.added++;
        } catch (error) {
          // Check if it's a duplicate error
          if ((error as any)?.message?.includes('already exists') || (error as any)?.status === 409) {
            results.skipped++;
          } else {
            results.errors++;
          }
        }

        setImportProgress(Math.round(((i + 1) / buildings.length) * 100));
      }

      return results;
    },
    onSuccess: (results) => {
      queryClient.invalidateQueries({ queryKey: ["/api/buildings"] });
      setImporting(false);
      setImportProgress(0);
      
      toast({
        title: "Import completed",
        description: `Added: ${results.added}, Skipped: ${results.skipped}, Errors: ${results.errors}`
      });

      // Clear the form
      setFile(null);
      setParsedBuildings([]);
      setParseErrors([]);
    },
    onError: (error) => {
      setImporting(false);
      setImportProgress(0);
      toast({
        title: "Import failed",
        description: (error as Error).message,
        variant: "destructive"
      });
    }
  });

  const downloadTemplate = () => {
    const csvContent = `Property,Property Description,Google Street Address,Maps Hyperlink,Description
107,BARUCH AUDITORIUM,"284 Calhoun St, Charleston, SC 29425",https://maps.app.goo.gl/example,Administrative and academic offices for the university
108,WALTON RESEARCH BUILDING,"39 Sabin Street, Charleston, SC 29425",https://maps.app.goo.gl/example,Research in areas like cancer neuroscience and drug discovery`;
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'building_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          CSV Building Import
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Download Template */}
        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border">
          <div>
            <h3 className="font-medium">Download CSV Template</h3>
            <p className="text-sm text-muted-foreground">
              Get the correct format: Property, Property Description, Google Street Address, Maps Hyperlink, Description
            </p>
          </div>
          <Button variant="outline" onClick={downloadTemplate}>
            <Download className="h-4 w-4 mr-2" />
            Download Template
          </Button>
        </div>

        {/* File Upload */}
        <div className="space-y-2">
          <Label htmlFor="csv-file">Upload CSV File</Label>
          <Input
            id="csv-file"
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="cursor-pointer"
          />
          <p className="text-sm text-muted-foreground">
            Upload a CSV file with the columns: Property, Property Description, Google Street Address, Maps Hyperlink, Description
          </p>
        </div>

        {/* Parse Errors */}
        {parseErrors.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="font-medium">Parsing Errors:</div>
              <ul className="list-disc list-inside mt-2 text-sm">
                {parseErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* Parsed Buildings Preview */}
        {parsedBuildings.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">
                Parsed Buildings ({parsedBuildings.length})
              </h3>
              <Button 
                onClick={() => importMutation.mutate(parsedBuildings)}
                disabled={importing}
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                {importing ? "Importing..." : "Import All Buildings"}
              </Button>
            </div>

            {/* Import Progress */}
            {importing && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Importing buildings...</span>
                  <span>{importProgress}%</span>
                </div>
                <Progress value={importProgress} className="w-full" />
              </div>
            )}

            {/* Buildings Preview */}
            <div className="max-h-96 overflow-y-auto border rounded-lg">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="text-left p-2 border-b">Code</th>
                    <th className="text-left p-2 border-b">Name</th>
                    <th className="text-left p-2 border-b">Type</th>
                    <th className="text-left p-2 border-b">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedBuildings.map((building, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="p-2 font-mono text-xs">{building.code}</td>
                      <td className="p-2">{building.name}</td>
                      <td className="p-2">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          building.type === 'Medical' ? 'bg-red-100 text-red-800' :
                          building.type === 'Research' ? 'bg-purple-100 text-purple-800' :
                          building.type === 'Academic' ? 'bg-blue-100 text-blue-800' :
                          building.type === 'Parking' ? 'bg-gray-100 text-gray-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {building.type}
                        </span>
                      </td>
                      <td className="p-2 text-xs">{building.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Instructions */}
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-medium">CSV Format Requirements:</div>
            <ul className="list-disc list-inside mt-2 text-sm space-y-1">
              <li><strong>Property:</strong> Building code (e.g., "107", "108")</li>
              <li><strong>Property Description:</strong> Building name (e.g., "BARUCH AUDITORIUM")</li>
              <li><strong>Google Street Address:</strong> Full address with city and zip</li>
              <li><strong>Maps Hyperlink:</strong> Google Maps link (optional)</li>
              <li><strong>Description:</strong> Detailed building description</li>
            </ul>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
};

export default CSVBuildingImport;