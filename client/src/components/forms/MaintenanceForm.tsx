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
import { Textarea } from "@/components/ui/textarea";
import { insertMaintenanceSchema, Maintenance } from "@shared/schema";

// Create a type-safe schema for the form
const extendedMaintenanceSchema = insertMaintenanceSchema.extend({
  maintenanceSchedule: z.any().optional(), // The DB expects JSON for these fields
  logs: z.any().optional(),
  knownIssues: z.string().optional(),
  retrofits: z.string().optional(),
});

type FormData = z.infer<typeof extendedMaintenanceSchema>;

interface MaintenanceFormProps {
  initialData?: Maintenance;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

const MaintenanceForm = ({ initialData, onSubmit, isSubmitting }: MaintenanceFormProps) => {
  // Parse JSON strings from the database to objects for editing
  const getInitialJson = (value: any) => {
    if (!value) return "";
    if (typeof value === "object") return JSON.stringify(value, null, 2);
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  };

  const form = useForm<FormData>({
    resolver: zodResolver(extendedMaintenanceSchema),
    defaultValues: {
      buildingId: initialData?.buildingId || 0,
      maintenanceSchedule: getInitialJson(initialData?.maintenanceSchedule) || "",
      logs: getInitialJson(initialData?.logs) || "",
      knownIssues: initialData?.knownIssues || "",
      retrofits: initialData?.retrofits || "",
    },
  });

  const handleSubmit = (data: FormData) => {
    // Parse text JSON back to objects before sending to API
    const processedData = {
      ...data,
      // Only try to parse if it's not empty and seems like JSON
      maintenanceSchedule: data.maintenanceSchedule && data.maintenanceSchedule.trim().startsWith("{") 
        ? JSON.parse(data.maintenanceSchedule as string)
        : data.maintenanceSchedule,
      logs: data.logs && data.logs.trim().startsWith("{") 
        ? JSON.parse(data.logs as string)
        : data.logs,
    };
    
    onSubmit(processedData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Known Issues */}
          <FormField
            control={form.control}
            name="knownIssues"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Known Issues</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="List any known issues with building systems" 
                    className="min-h-[150px]" 
                    {...field} 
                    value={field.value || ''}
                  />
                </FormControl>
                <FormDescription>
                  Document known operational or maintenance issues.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Retrofits */}
          <FormField
            control={form.control}
            name="retrofits"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Retrofits</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="List completed or planned retrofits" 
                    className="min-h-[150px]"
                    {...field} 
                    value={field.value || ''}
                  />
                </FormControl>
                <FormDescription>
                  Document completed or planned retrofit projects.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Maintenance Schedule (JSON) */}
        <FormField
          control={form.control}
          name="maintenanceSchedule"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Maintenance Schedule (JSON format)</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder='{"quarterly": ["Filter replacement", "Belt inspection"], "annual": ["Cooling tower cleaning", "Heat exchanger inspection"]}'
                  className="font-mono text-sm min-h-[200px]"
                  {...field} 
                  value={field.value || ''}
                />
              </FormControl>
              <FormDescription>
                Enter maintenance schedule in JSON format, or leave blank.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Maintenance Logs (JSON) */}
        <FormField
          control={form.control}
          name="logs"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Maintenance Logs (JSON format)</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder='{"2023-06-15": "Replaced AHU-1 filters", "2023-08-02": "Repaired chiller leak"}'
                  className="font-mono text-sm min-h-[200px]"
                  {...field} 
                  value={field.value || ''}
                />
              </FormControl>
              <FormDescription>
                Enter maintenance logs in JSON format, or leave blank.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Maintenance Data"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default MaintenanceForm;
