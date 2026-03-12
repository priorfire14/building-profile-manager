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
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertZoneControlSchema, ZoneControl } from "@shared/schema";

// Extend the schema with validation rules
const extendedZoneControlSchema = insertZoneControlSchema.extend({
  vavId: z.string().min(1, {
    message: "VAV ID is required.",
  }),
});

type FormData = z.infer<typeof extendedZoneControlSchema>;

interface ZoneControlFormProps {
  initialData?: ZoneControl;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

const ZoneControlForm = ({ initialData, onSubmit, isSubmitting }: ZoneControlFormProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(extendedZoneControlSchema),
    defaultValues: {
      buildingId: initialData?.buildingId || 0,
      vavId: initialData?.vavId || "",
      maxCfm: initialData?.maxCfm || "",
      minCfm: initialData?.minCfm || "",
      reheatCoil: initialData?.reheatCoil || false,
      coilType: initialData?.coilType || "",
      controlType: initialData?.controlType || "",
      occupancySensor: initialData?.occupancySensor || false,
    },
  });

  const handleSubmit = (data: FormData) => {
    onSubmit(data);
  };

  const coilTypes = [
    "Electric",
    "Hot Water",
    "Steam",
    "None"
  ];

  const controlTypes = [
    "DDC",
    "Pneumatic",
    "Thermostat",
    "CO2 Sensor",
    "Pressure Dependent",
    "Pressure Independent"
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* VAV ID */}
          <FormField
            control={form.control}
            name="vavId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>VAV ID</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. VAV-101" {...field} />
                </FormControl>
                <FormDescription>
                  The identifier for this VAV box or zone control.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Max CFM */}
          <FormField
            control={form.control}
            name="maxCfm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Maximum CFM</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 1,200" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Maximum airflow in cubic feet per minute.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Min CFM */}
          <FormField
            control={form.control}
            name="minCfm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Minimum CFM</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 300" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Minimum airflow in cubic feet per minute.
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
                <FormDescription>
                  Type of control system for this zone.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Reheat Coil */}
          <FormField
            control={form.control}
            name="reheatCoil"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value ?? false}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Reheat Coil</FormLabel>
                  <FormDescription>
                    Zone has a reheat coil for temperature control.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          {/* Occupancy Sensor */}
          <FormField
            control={form.control}
            name="occupancySensor"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value ?? false}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Occupancy Sensor</FormLabel>
                  <FormDescription>
                    Zone has occupancy sensors for demand-based control.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />
        </div>

        {/* Coil Type - only displayed if reheat coil is selected */}
        {form.watch("reheatCoil") && (
          <FormField
            control={form.control}
            name="coilType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Reheat Coil Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a coil type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {coilTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Type of reheat coil for this zone control.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Zone Control"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ZoneControlForm;
