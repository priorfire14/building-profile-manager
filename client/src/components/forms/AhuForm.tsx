import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calendar } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { insertAhuSchema, AirHandlingUnit } from "@shared/schema";

// Extend the schema with validation rules
const extendedAhuSchema = insertAhuSchema.extend({
  ahuId: z.string().min(1, {
    message: "AHU ID is required.",
  }),
});

type FormData = z.infer<typeof extendedAhuSchema>;

interface AhuFormProps {
  initialData?: AirHandlingUnit;
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

const AhuForm = ({ initialData, onSubmit, isSubmitting }: AhuFormProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(extendedAhuSchema),
    defaultValues: {
      buildingId: initialData?.buildingId || 0,
      ahuId: initialData?.ahuId || "",
      manufacturer: initialData?.manufacturer || "",
      model: initialData?.model || "",
      location: initialData?.location || "",
      supplyFanHp: initialData?.supplyFanHp || "",
      returnFanHp: initialData?.returnFanHp || "",
      designCfm: initialData?.designCfm || "",
      actualCfm: initialData?.actualCfm || "",
      heatingCoilType: initialData?.heatingCoilType || "",
      coolingCoilType: initialData?.coolingCoilType || "",
      coilCapacity: initialData?.coilCapacity || "",
      filterType: initialData?.filterType || "",
      fanType: initialData?.fanType || "",
      fanControl: initialData?.fanControl || "",
      systemType: initialData?.systemType || "",
      economizer: initialData?.economizer || false,
      mixedAirDampers: initialData?.mixedAirDampers || false,
      controlSequence: initialData?.controlSequence || "",
      temperatureSetpoint: initialData?.temperatureSetpoint || "",
      humiditySetpoint: initialData?.humiditySetpoint || "",
      areasServed: initialData?.areasServed || "",
      image: initialData?.image || "",
      // Schedule fields
      operatingSchedule: initialData?.operatingSchedule || null,
      maintenanceSchedule: initialData?.maintenanceSchedule || null,
      equipmentSchedule: initialData?.equipmentSchedule || null,
    },
  });

  const handleSubmit = (data: FormData) => {
    onSubmit(data);
  };

  const heatingCoilTypes = [
    "Hot Water",
    "Steam",
    "Electric",
    "None"
  ];

  const coolingCoilTypes = [
    "Chilled Water",
    "DX",
    "None"
  ];

  const fanControlTypes = [
    "VFD",
    "Constant Speed",
    "Two-Speed",
    "ECM"
  ];

  const systemTypes = [
    "VAV System",
    "Constant Volume",
    "Multizone",
    "Single Zone",
    "Dual Duct"
  ];

  const fanTypes = [
    "Centrifugal",
    "Axial",
    "Vane Axial",
    "Plenum",
    "Plug"
  ];

  const filterTypes = [
    "MERV 8",
    "MERV 11",
    "MERV 13",
    "MERV 14",
    "MERV 16",
    "HEPA"
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* AHU ID */}
          <FormField
            control={form.control}
            name="ahuId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>AHU ID</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. AHU-1" {...field} />
                </FormControl>
                <FormDescription>
                  The identifier for this air handling unit.
                </FormDescription>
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
                  <Input placeholder="e.g. Trane" {...field} value={field.value || ''} />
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
                  <Input placeholder="e.g. IntelliPak 40 Ton" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Location */}
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Mechanical Room, 12th Floor" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Supply Fan HP */}
          <FormField
            control={form.control}
            name="supplyFanHp"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Supply Fan HP</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 25" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Return Fan HP */}
          <FormField
            control={form.control}
            name="returnFanHp"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Return Fan HP</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 15" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Design CFM */}
          <FormField
            control={form.control}
            name="designCfm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Design CFM</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 18,000" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Actual CFM */}
          <FormField
            control={form.control}
            name="actualCfm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Actual CFM</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 16,500" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Heating Coil Type */}
          <FormField
            control={form.control}
            name="heatingCoilType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Heating Coil Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a heating coil type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {heatingCoilTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Cooling Coil Type */}
          <FormField
            control={form.control}
            name="coolingCoilType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cooling Coil Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a cooling coil type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {coolingCoilTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Coil Capacity */}
          <FormField
            control={form.control}
            name="coilCapacity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Coil Capacity</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 30 Tons" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Filter Type */}
          <FormField
            control={form.control}
            name="filterType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Filter Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a filter type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {filterTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Fan Type */}
          <FormField
            control={form.control}
            name="fanType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fan Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value ?? undefined}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a fan type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {fanTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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

          {/* System Type */}
          <FormField
            control={form.control}
            name="systemType"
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
                    {systemTypes.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Temperature Setpoint */}
          <FormField
            control={form.control}
            name="temperatureSetpoint"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Temperature Setpoint</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 72°F" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Humidity Setpoint */}
          <FormField
            control={form.control}
            name="humiditySetpoint"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Humidity Setpoint</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 45%" {...field} value={field.value || ''} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Areas Served */}
        <FormField
          control={form.control}
          name="areasServed"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Areas Served</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g. Main building zones (Floors 1-4)" {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                Description of the areas or zones served by this AHU.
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
                <Input placeholder="e.g. DDC" {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                Brief description of the control sequence.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex space-x-4">
          {/* Economizer */}
          <FormField
            control={form.control}
            name="economizer"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value ?? false}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Economizer</FormLabel>
                  <FormDescription>
                    Unit has an economizer for free cooling.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          {/* Mixed Air Dampers */}
          <FormField
            control={form.control}
            name="mixedAirDampers"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value ?? false}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Mixed Air Dampers</FormLabel>
                  <FormDescription>
                    Unit has mixed air dampers.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />
        </div>

        {/* AHU Image URL */}
        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>AHU Image URL</FormLabel>
              <FormControl>
                <Input placeholder="https://example.com/ahu-image.jpg" {...field} value={field.value || ''} />
              </FormControl>
              <FormDescription>
                URL to an image of the air handling unit.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Schedule Management Section */}
        <div className="border-t pt-6 mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Schedule Management
          </h3>
          
          <div className="space-y-4">
            {/* Operating Schedule */}
            <FormField
              control={form.control}
              name="operatingSchedule"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Operating Schedule</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="e.g. Monday-Friday: 6:00 AM - 10:00 PM, Saturday-Sunday: 8:00 AM - 6:00 PM"
                      {...field} 
                      value={field.value ? (typeof field.value === 'string' ? field.value : JSON.stringify(field.value, null, 2)) : ''}
                      onChange={(e) => {
                        // Try to parse as JSON, fallback to string
                        const value = e.target.value;
                        try {
                          field.onChange(JSON.parse(value));
                        } catch {
                          field.onChange(value);
                        }
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    Define when this AHU operates. Can be text or structured schedule data.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Maintenance Schedule */}
            <FormField
              control={form.control}
              name="maintenanceSchedule"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maintenance Schedule</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="e.g. Filter change: Every 3 months, Coil cleaning: Bi-annually, Belt inspection: Monthly"
                      {...field}
                      value={field.value ? (typeof field.value === 'string' ? field.value : JSON.stringify(field.value, null, 2)) : ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        try {
                          field.onChange(JSON.parse(value));
                        } catch {
                          field.onChange(value);
                        }
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    Preventive maintenance schedule and tasks for this AHU.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Equipment Schedule */}
            <FormField
              control={form.control}
              name="equipmentSchedule"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Equipment Schedule</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="e.g. Summer mode: May-September, Winter mode: October-April, Setpoint adjustments, Seasonal configurations"
                      {...field}
                      value={field.value ? (typeof field.value === 'string' ? field.value : JSON.stringify(field.value, null, 2)) : ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        try {
                          field.onChange(JSON.parse(value));
                        } catch {
                          field.onChange(value);
                        }
                      }}
                    />
                  </FormControl>
                  <FormDescription>
                    General equipment scheduling including seasonal changes and special configurations.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save AHU"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default AhuForm;
