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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertHeatingSystemSchema, HeatingSystem } from "@shared/schema";

// Extend the schema with validation rules
const extendedHeatingSystemSchema = insertHeatingSystemSchema.extend({
  equipmentId: z.string().min(1, {
    message: "Equipment ID is required.",
  }),
});

type FormData = z.infer<typeof extendedHeatingSystemSchema>;

interface HeatingFormProps {
  initialData?: HeatingSystem;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

const HeatingForm = ({ initialData, onSubmit, isSubmitting }: HeatingFormProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(extendedHeatingSystemSchema),
    defaultValues: {
      buildingId: initialData?.buildingId || 0,
      equipmentId: initialData?.equipmentId || "",
      equipmentType: initialData?.equipmentType || "",
      manufacturer: initialData?.manufacturer || "",
      model: initialData?.model || "",
      capacity: initialData?.capacity || "",
      capacityUnit: initialData?.capacityUnit || "",
      locationDetail: initialData?.locationDetail || "",
      attributes: initialData?.attributes || "",
      fuelType: initialData?.fuelType || "",
      efficiency: initialData?.efficiency || "",
      controlType: initialData?.controlType || "",
      systemType: initialData?.systemType || "",
      flowRate: initialData?.flowRate || "",
      operatingTemp: initialData?.operatingTemp || "",
      pressureRating: initialData?.pressureRating || "",
      installationYear: initialData?.installationYear || new Date().getFullYear(),
      condition: initialData?.condition || "Good",
      maintenanceNotes: initialData?.maintenanceNotes || "",
      serialNumber: initialData?.serialNumber || "",
      serviceLife: initialData?.serviceLife || "",
      image: initialData?.image || "",
    },
  });

  const handleSubmit = (data: FormData) => {
    onSubmit(data);
  };

  const equipmentTypes = [
    "Storage Tank",
    "Heat Exchanger", 
    "Unit Heater",
    "Boiler Supplemental Components",
    "HVAC Steam Components",
    "Heating Systems"
  ];

  const systemTypes = [
    "Shell & Tube, HVAC",
    "Electric", 
    "Expansion Tank",
    "Condensate Return Station",
    "Humidifier & Control"
  ];

  const fuelTypes = [
    "Fuel, Interior",
    "Natural Gas",
    "Propane", 
    "Oil",
    "Electric",
    "Steam",
    "Hot Water",
    "Biomass",
    "Solar"
  ];

  const controlTypes = [
    "Pneumatic",
    "DDC",
    "Electric",
    "Manual",
    "BMS"
  ];

  const capacityUnits = [
    "GAL",
    "GPM", 
    "KW",
    "BTU/hr",
    "CFM",
    "Tons"
  ];

  const conditions = [
    "Excellent",
    "Good",
    "Fair", 
    "Poor",
    "Needs Replacement"
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Equipment ID */}
          <FormField
            control={form.control}
            name="equipmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Equipment ID</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. B-1" {...field} />
                </FormControl>
                <FormDescription>
                  The identifier for this heating system.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Fuel Type */}
          <FormField
            control={form.control}
            name="fuelType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fuel Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a fuel type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {fuelTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Capacity */}
          <FormField
            control={form.control}
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 500 MBH or 1.2 MMBTU" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Heating capacity in BTU/h, MBH, MMBTU, or kW.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Efficiency */}
          <FormField
            control={form.control}
            name="efficiency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Efficiency</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 85% or AFUE 92" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Efficiency rating (%, AFUE, thermal efficiency).
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Control Type */}
          <FormField
            control={form.control}
            name="controlType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Control Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a control type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {controlTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Heating System Image URL */}
        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Heating System Image URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/heating-system-image.jpg" {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                URL to an image of the heating system.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Heating System"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default HeatingForm;
