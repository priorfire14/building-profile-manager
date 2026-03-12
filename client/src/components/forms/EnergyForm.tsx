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
import { Checkbox } from "@/components/ui/checkbox";
import { insertEnergyUsageSchema, EnergyUsage } from "@shared/schema";

// Extend the schema with validation rules
const extendedEnergyUsageSchema = insertEnergyUsageSchema;

type FormData = z.infer<typeof extendedEnergyUsageSchema>;

interface EnergyFormProps {
  initialData?: EnergyUsage;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

const EnergyForm = ({ initialData, onSubmit, isSubmitting }: EnergyFormProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(extendedEnergyUsageSchema),
    defaultValues: {
      buildingId: initialData?.buildingId || 0,
      meteringPoints: initialData?.meteringPoints || "",
      monthlyKwh: initialData?.monthlyKwh || "",
      monthlyMmbtu: initialData?.monthlyMmbtu || "",
      energyBaseline: initialData?.energyBaseline || "",
      temperatureDataPoints: initialData?.temperatureDataPoints || false,
      humidityDataPoints: initialData?.humidityDataPoints || false,
      pressureDataPoints: initialData?.pressureDataPoints || false,
    },
  });

  const handleSubmit = (data: FormData) => {
    onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Metering Points */}
          <FormField
            control={form.control}
            name="meteringPoints"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Metering Points</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="e.g. Main electrical meter in basement, Gas meter on north side of building" 
                    {...field} 
                    value={field.value || ''} 
                    className="resize-none min-h-[100px]"
                  />
                </FormControl>
                <FormDescription>
                  Description of energy metering points in the building.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Energy Baseline */}
          <FormField
            control={form.control}
            name="energyBaseline"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Energy Baseline</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="e.g. 2020 annual usage: 1.2M kWh electricity, 45,000 therms natural gas" 
                    {...field} 
                    value={field.value || ''} 
                    className="resize-none min-h-[100px]"
                  />
                </FormControl>
                <FormDescription>
                  Baseline energy consumption for comparison.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Monthly kWh */}
          <FormField
            control={form.control}
            name="monthlyKwh"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monthly Electricity Usage (kWh)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 120,000" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Average or most recent monthly electricity usage.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Monthly MMBtu */}
          <FormField
            control={form.control}
            name="monthlyMmbtu"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monthly Thermal Energy (MMBtu)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 450" {...field} value={field.value || ''} />
                </FormControl>
                <FormDescription>
                  Average or most recent monthly thermal energy usage.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Building Automation System (BAS) Data Points</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Temperature Data Points */}
            <FormField
              control={form.control}
              name="temperatureDataPoints"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value ?? false}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Temperature Data Points</FormLabel>
                    <FormDescription>
                      BAS monitors temperature points
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            {/* Humidity Data Points */}
            <FormField
              control={form.control}
              name="humidityDataPoints"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value ?? false}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Humidity Data Points</FormLabel>
                    <FormDescription>
                      BAS monitors humidity points
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            {/* Pressure Data Points */}
            <FormField
              control={form.control}
              name="pressureDataPoints"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value ?? false}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Pressure Data Points</FormLabel>
                    <FormDescription>
                      BAS monitors pressure points
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Energy Data"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default EnergyForm;
