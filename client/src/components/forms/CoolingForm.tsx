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
import { insertCoolingSystemSchema, CoolingSystem } from "@shared/schema";

// Extend the schema with validation rules
const extendedCoolingSystemSchema = insertCoolingSystemSchema.extend({
  equipmentId: z.string().min(1, {
    message: "Equipment ID is required.",
  }),
});

type FormData = z.infer<typeof extendedCoolingSystemSchema>;

interface CoolingFormProps {
  initialData?: CoolingSystem;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

const CoolingForm = ({ initialData, onSubmit, isSubmitting }: CoolingFormProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(extendedCoolingSystemSchema),
    defaultValues: {
      buildingId: initialData?.buildingId || 0,
      equipmentId: initialData?.equipmentId || "",
      capacity: initialData?.capacity || "",
      type: initialData?.type || "",
      efficiencyRating: initialData?.efficiencyRating || "",
      operatingHours: initialData?.operatingHours || "",
      fanControl: initialData?.fanControl || "",
      image: initialData?.image || "",
    },
  });

  const handleSubmit = (data: FormData) => {
    onSubmit(data);
  };

  const coolingSystemTypes = [
    "Air-cooled Chiller",
    "Water-cooled Chiller",
    "Direct Expansion (DX)",
    "Split System",
    "Package Unit",
    "Cooling Tower",
    "VRF/VRV System",
    "Evaporative Cooler",
    "Other"
  ];

  const fanControlTypes = [
    "VFD",
    "Constant Speed",
    "Two-Speed",
    "Cycling",
    "None"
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
                  <Input placeholder="e.g. CH-1" {...field} />
                </FormControl>
                <FormDescription>
                  The identifier for this cooling system.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* System Type */}
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>System Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a system type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {coolingSystemTypes.map((type) => (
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
                  <Input placeholder="e.g. 250 Tons" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Cooling capacity in tons or BTU/h.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Efficiency Rating */}
          <FormField
            control={form.control}
            name="efficiencyRating"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Efficiency Rating</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. EER 12.5 or kW/ton 0.6" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  EER, SEER, COP, kW/ton, or other efficiency metric.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Operating Hours */}
          <FormField
            control={form.control}
            name="operatingHours"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Operating Hours</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 24/7 or 7:00 AM - 6:00 PM" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Fan Control */}
          <FormField
            control={form.control}
            name="fanControl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fan Control</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a fan control type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {fanControlTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Cooling System Image URL */}
        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cooling System Image URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/cooling-system-image.jpg" {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                URL to an image of the cooling system.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Cooling System"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default CoolingForm;
