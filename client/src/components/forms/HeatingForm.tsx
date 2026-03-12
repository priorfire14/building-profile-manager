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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="equipmentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Equipment ID *</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., [320-0127]" {... field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="equipmentType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Equipment Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select equipment type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {equipmentTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="manufacturer"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Manufacturer</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Bell & Gossett" {... field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Model</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., DT-16486-1" {... field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="capacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 10000" {... field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="capacityUnit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacity Unit</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {capacityUnits.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="locationDetail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location Detail</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 5th Floor penthouse" {... field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="systemType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>System Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select system type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {systemTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="fuelType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fuel Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select fuel type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {fuelTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="flowRate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Flow Rate</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 45 GPM" {... field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="operatingTemp"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Operating Temperature</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 180°F" {... field} value={field.value ?? ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="condition"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Condition</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value ?? undefined}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {conditions.map((condition) => (
                      <SelectItem key={condition} value={condition}>
                        {condition}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="attributes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Attributes</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Fuel, Interior" {... field} value={field.value ?? ''} />
              </FormControl>
              <FormDescription>
                Additional system characteristics and features
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="maintenanceNotes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Maintenance Notes</FormLabel>
              <FormControl>
                <Input placeholder="Special maintenance requirements" {... field} value={field.value ?? ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : initialData ? "Update Heating System" : "Add Heating System"}
        </Button>
      </form>
    </Form>
  );
};

export default HeatingForm;