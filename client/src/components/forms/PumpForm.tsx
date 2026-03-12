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
import { insertPumpSchema, Pump } from "@shared/schema";

// Extend the schema with validation rules
const extendedPumpSchema = insertPumpSchema.extend({
  pumpId: z.string().min(1, {
    message: "Pump ID is required.",
  }),
});

type FormData = z.infer<typeof extendedPumpSchema>;

interface PumpFormProps {
  initialData?: Pump;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

const PumpForm = ({ initialData, onSubmit, isSubmitting }: PumpFormProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(extendedPumpSchema),
    defaultValues: {
      buildingId: initialData?.buildingId || 0,
      pumpId: initialData?.pumpId || "",
      type: initialData?.type || "",
      manufacturer: initialData?.manufacturer || "",
      model: initialData?.model || "",
      horsepower: initialData?.horsepower || "",
      flowRate: initialData?.flowRate || "",
      controlType: initialData?.controlType || "",
      operatingHours: initialData?.operatingHours || "",
      image: initialData?.image || "",
    },
  });

  const handleSubmit = (data: FormData) => {
    onSubmit(data);
  };

  const pumpTypes = [
    "Chilled Water",
    "Hot Water",
    "Condensate",
    "Condenser Water",
    "Cooling Tower",
    "Domestic Water",
    "Fire",
    "Irrigation",
    "Other"
  ];

  const controlTypes = [
    "VFD",
    "Constant Speed",
    "Two-Speed",
    "Three-Speed",
    "Primary/Secondary"
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pump ID */}
          <FormField
            control={form.control}
            name="pumpId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pump ID</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. P-1" {...field} />
                </FormControl>
                <FormDescription>
                  The identifier for this pump.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Pump Type */}
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pump Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a pump type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {pumpTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Manufacturer */}
          <FormField
            control={form.control}
            name="manufacturer"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Manufacturer</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Bell & Gossett" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Model */}
          <FormField
            control={form.control}
            name="model"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Model</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Series 80" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Horsepower */}
          <FormField
            control={form.control}
            name="horsepower"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Horsepower</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 10" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Flow Rate */}
          <FormField
            control={form.control}
            name="flowRate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Flow Rate (GPM)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 500" {...field} value={field.value || ''} />
                </FormControl>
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
        </div>

        {/* Pump Image URL */}
        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pump Image URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/pump-image.jpg" {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                URL to an image of the pump.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Pump"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default PumpForm;
