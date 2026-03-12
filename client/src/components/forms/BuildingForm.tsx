import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertBuildingSchema, Building } from "@shared/schema";

// Extend the schema with flexible validation rules for incomplete buildings
const extendedBuildingSchema = insertBuildingSchema.extend({
  name: z.string().min(1, {
    message: "Building name is required.",
  }),
  code: z.string().optional(),
  type: z.string().optional(),
  yearBuilt: z.number().int().positive().optional().nullable(),
  squareFootage: z.number().int().positive().optional().nullable(),
  floors: z.number().int().positive().optional().nullable(),
  buildingPhoto: z.string().optional().nullable(),
});

type FormData = z.infer<typeof extendedBuildingSchema>;

interface BuildingFormProps {
  initialData?: Building;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

const BuildingForm = ({ initialData, onSubmit, isSubmitting }: BuildingFormProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(extendedBuildingSchema),
    defaultValues: {
      name: initialData?.name || "",
      code: initialData?.code || "",
      type: initialData?.type || "Academic", // Default type to avoid validation issues
      yearBuilt: initialData?.yearBuilt || null,
      squareFootage: initialData?.squareFootage || null,
      floors: initialData?.floors || null,
      operatingHoursStart: initialData?.operatingHoursStart || "",
      operatingHoursEnd: initialData?.operatingHoursEnd || "",
      occupantDensity: initialData?.occupantDensity || "",
      buildingPhoto: initialData?.buildingPhoto || "",
      controlSequence: initialData?.controlSequence || "",
      energyOpportunities: initialData?.energyOpportunities || "",
      status: initialData?.status || "Incomplete",
    },
  });

  const handleSubmit = (data: FormData) => {
    onSubmit(data);
  };

  const buildingTypes = [
    "Healthcare",
    "Laboratory",
    "Office",
    "Education",
    "Mixed Use",
    "Medical Office",
    "Research",
    "Residential",
    "Dining",
    "Recreation",
    "Warehouse",
    "Other"
  ];

  const statusTypes = [
    "incomplete",
    "in progress",
    "complete"
  ];

  const occupancyDensityOptions = [
    "Low",
    "Medium-Low",
    "Medium",
    "Medium-High",
    "High"
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Building Name */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Building Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Main Hospital" {...field} />
                </FormControl>
                <FormDescription>
                  The official name of the building.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Building Code */}
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Building Code (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. MH-001" {...field} />
                </FormControl>
                <FormDescription>
                  The identifying code for the building.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Building Type */}
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Building Type (Optional)</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a building type (optional)" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {buildingTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  The primary function of the building.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Year Built */}
          <FormField
            control={form.control}
            name="yearBuilt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Year Built</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="e.g. 1998" 
                    {...field} 
                    onChange={(e) => {
                      const value = e.target.value === "" ? null : parseInt(e.target.value);
                      field.onChange(value);
                    }}
                    value={field.value === null ? "" : field.value}
                  />
                </FormControl>
                <FormDescription>
                  The year the building was constructed.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Square Footage */}
          <FormField
            control={form.control}
            name="squareFootage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Square Footage</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="e.g. 75000" 
                    {...field} 
                    onChange={(e) => {
                      const value = e.target.value === "" ? null : parseInt(e.target.value);
                      field.onChange(value);
                    }}
                    value={field.value === null ? "" : field.value}
                  />
                </FormControl>
                <FormDescription>
                  Total square footage of the building.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Number of Floors */}
          <FormField
            control={form.control}
            name="floors"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Number of Floors</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="e.g. 8" 
                    {...field} 
                    onChange={(e) => {
                      const value = e.target.value === "" ? null : parseInt(e.target.value);
                      field.onChange(value);
                    }}
                    value={field.value === null ? "" : field.value}
                  />
                </FormControl>
                <FormDescription>
                  Total number of floors in the building.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Operating Hours Start */}
          <FormField
            control={form.control}
            name="operatingHoursStart"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Operating Hours - Start</FormLabel>
                <FormControl>
                  <Input type="time" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormDescription>
                  Start time of typical operating hours.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Operating Hours End */}
          <FormField
            control={form.control}
            name="operatingHoursEnd"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Operating Hours - End</FormLabel>
                <FormControl>
                  <Input type="time" {...field} value={field.value ?? ''} />
                </FormControl>
                <FormDescription>
                  End time of typical operating hours.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Occupant Density */}
          <FormField
            control={form.control}
            name="occupantDensity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Occupant Density</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select occupant density" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {occupancyDensityOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Typical occupant density of the building.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Building Status */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Building Status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {statusTypes.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Current documentation status of the building.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Building Photo URL */}
        <FormField
          control={form.control}
          name="buildingPhoto"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Building Photo URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/building-image.jpg" {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                URL to an external image of the building.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Control Sequence */}
        <FormField
          control={form.control}
          name="controlSequence"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Control Sequence</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the building control sequence..." {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                Brief description of the overall building control sequence and automation systems.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Energy Opportunities */}
        <FormField
          control={form.control}
          name="energyOpportunities"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Biggest Energy Opportunity/Issues</FormLabel>
              <FormControl>
                <Textarea placeholder="Describe the biggest energy opportunities or issues..." {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                Identify the most significant energy-saving opportunities or current energy-related issues.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Building"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default BuildingForm;
