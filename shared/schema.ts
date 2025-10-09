import { pgTable, text, serial, integer, json, boolean, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Shared equipment type union for consistency
export const equipmentTypes = ['ahu', 'pump', 'cooling', 'heating', 'zone'] as const;
export type EquipmentType = typeof equipmentTypes[number];

// Building schema
export const buildings = pgTable("buildings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code"),
  type: text("type"),
  yearBuilt: integer("year_built"),
  squareFootage: integer("square_footage"),
  floors: integer("floors"),
  operatingHoursStart: text("operating_hours_start"),
  operatingHoursEnd: text("operating_hours_end"),
  occupantDensity: text("occupant_density"),
  buildingPhoto: text("building_photo"),
  controlSequence: text("control_sequence"),
  energyOpportunities: text("energy_opportunities"),
  status: text("status").default("incomplete"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AHU schema
export const airHandlingUnits = pgTable("air_handling_units", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  ahuId: text("ahu_id").notNull(),
  manufacturer: text("manufacturer"),
  model: text("model"),
  location: text("location"),
  supplyFanHp: text("supply_fan_hp"),
  returnFanHp: text("return_fan_hp"),
  designCfm: text("design_cfm"),
  actualCfm: text("actual_cfm"),
  heatingCoilType: text("heating_coil_type"),
  coolingCoilType: text("cooling_coil_type"),
  coilCapacity: text("coil_capacity"),
  filterType: text("filter_type"),
  fanType: text("fan_type"),
  fanControl: text("fan_control"),
  systemType: text("system_type"),
  economizer: boolean("economizer"),
  mixedAirDampers: boolean("mixed_air_dampers"),
  controlSequence: text("control_sequence"),
  temperatureSetpoint: text("temperature_setpoint"),
  humiditySetpoint: text("humidity_setpoint"),
  areasServed: text("areas_served"),
  maintenanceNotes: text("maintenance_notes"),
  image: text("image"),
  // Schedule fields - nullable for backward compatibility
  operatingSchedule: json("operating_schedule"), // Daily/weekly operating hours
  maintenanceSchedule: json("maintenance_schedule"), // Preventive maintenance schedule  
  equipmentSchedule: json("equipment_schedule"), // General equipment scheduling
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Pump schema
export const pumps = pgTable("pumps", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  pumpId: text("pump_id").notNull(),
  type: text("type"),
  manufacturer: text("manufacturer"),
  model: text("model"),
  horsepower: text("horsepower"),
  flowRate: text("flow_rate"),
  controlType: text("control_type"),
  operatingHours: text("operating_hours"),
  maintenanceNotes: text("maintenance_notes"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Cooling system schema
export const coolingSystems = pgTable("cooling_systems", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  equipmentId: text("equipment_id").notNull(),
  capacity: text("capacity"),
  type: text("type"),
  efficiencyRating: text("efficiency_rating"),
  operatingHours: text("operating_hours"),
  fanControl: text("fan_control"),
  maintenanceNotes: text("maintenance_notes"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Heating system schema
export const heatingSystems = pgTable("heating_systems", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  equipmentId: text("equipment_id").notNull(),
  equipmentType: text("equipment_type"),
  manufacturer: text("manufacturer"),
  model: text("model"),
  capacity: text("capacity"),
  capacityUnit: text("capacity_unit"), // GAL, GPM, KW, BTU, etc.
  locationDetail: text("location_detail"),
  attributes: text("attributes"),
  fuelType: text("fuel_type"),
  efficiency: text("efficiency"),
  controlType: text("control_type"),
  systemType: text("system_type"), // Shell & Tube, HVAC, Electric, etc.
  flowRate: text("flow_rate"),
  operatingTemp: text("operating_temp"),
  pressureRating: text("pressure_rating"),
  installationYear: integer("installation_year"),
  condition: text("condition"),
  maintenanceNotes: text("maintenance_notes"),
  serialNumber: text("serial_number"),
  serviceLife: text("service_life"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Zone control schema
export const zoneControls = pgTable("zone_controls", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  vavId: text("vav_id").notNull(),
  maxCfm: text("max_cfm"),
  minCfm: text("min_cfm"),
  reheatCoil: boolean("reheat_coil"),
  coilType: text("coil_type"),
  controlType: text("control_type"),
  occupancySensor: boolean("occupancy_sensor"),
  maintenanceNotes: text("maintenance_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Energy usage schema
export const energyUsage = pgTable("energy_usage", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  meteringPoints: text("metering_points"),
  monthlyKwh: text("monthly_kwh"),
  monthlyMmbtu: text("monthly_mmbtu"),
  energyBaseline: text("energy_baseline"),
  temperatureDataPoints: boolean("temperature_data_points"),
  humidityDataPoints: boolean("humidity_data_points"),
  pressureDataPoints: boolean("pressure_data_points"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Maintenance schema
export const maintenance = pgTable("maintenance", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  maintenanceSchedule: json("maintenance_schedule"),
  logs: json("logs"),
  knownIssues: text("known_issues"),
  retrofits: text("retrofits"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Users schema (for authentication)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name"),
  email: text("email"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document attachments schema
export const documentAttachments = pgTable("document_attachments", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  fileName: text("file_name").notNull(),
  originalName: text("original_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  filePath: text("file_path").notNull(),
  category: text("category").notNull(), // 'control_drawings', 'specifications', 'manuals', 'photos', 'bms_screenshots', 'other'
  description: text("description"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertBuildingSchema = createInsertSchema(buildings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAhuSchema = createInsertSchema(airHandlingUnits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPumpSchema = createInsertSchema(pumps).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCoolingSystemSchema = createInsertSchema(coolingSystems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertHeatingSystemSchema = createInsertSchema(heatingSystems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertZoneControlSchema = createInsertSchema(zoneControls).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEnergyUsageSchema = createInsertSchema(energyUsage).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMaintenanceSchema = createInsertSchema(maintenance).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentAttachmentSchema = createInsertSchema(documentAttachments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type Building = typeof buildings.$inferSelect;
export type InsertBuilding = z.infer<typeof insertBuildingSchema>;

export type AirHandlingUnit = typeof airHandlingUnits.$inferSelect;
export type InsertAirHandlingUnit = z.infer<typeof insertAhuSchema>;

export type Pump = typeof pumps.$inferSelect;
export type InsertPump = z.infer<typeof insertPumpSchema>;

export type CoolingSystem = typeof coolingSystems.$inferSelect;
export type InsertCoolingSystem = z.infer<typeof insertCoolingSystemSchema>;

export type HeatingSystem = typeof heatingSystems.$inferSelect;
export type InsertHeatingSystem = z.infer<typeof insertHeatingSystemSchema>;

export type ZoneControl = typeof zoneControls.$inferSelect;
export type InsertZoneControl = z.infer<typeof insertZoneControlSchema>;

export type EnergyUsage = typeof energyUsage.$inferSelect;
export type InsertEnergyUsage = z.infer<typeof insertEnergyUsageSchema>;

export type Maintenance = typeof maintenance.$inferSelect;
export type InsertMaintenance = z.infer<typeof insertMaintenanceSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type DocumentAttachment = typeof documentAttachments.$inferSelect;
export type InsertDocumentAttachment = z.infer<typeof insertDocumentAttachmentSchema>;

// BMS Analysis schema for AI analysis results
export const bmsAnalysis = pgTable("bms_analysis", {
  id: serial("id").primaryKey(),
  buildingId: integer("building_id").notNull(),
  documentId: integer("document_id").notNull(), // Reference to the uploaded screenshot
  equipmentMatches: json("equipment_matches"), // Array of matched equipment with confidence scores
  detectedIssues: json("detected_issues"), // Array of issues found by AI
  operationalData: json("operational_data"), // Temperatures, pressures, valve positions etc
  alarmData: json("alarm_data"), // Active alarms detected
  analysisText: text("analysis_text"), // Full AI analysis text
  confidence: integer("confidence"), // Overall confidence score 0-100
  assignedEquipmentId: integer("assigned_equipment_id"), // Manually assigned equipment ID
  assignedEquipmentType: text("assigned_equipment_type"), // 'ahu', 'pump', 'cooling', 'heating', 'zone'
  reviewStatus: text("review_status").default("pending"), // 'pending', 'approved', 'rejected'
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBmsAnalysisSchema = createInsertSchema(bmsAnalysis).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  assignedEquipmentType: z.enum(equipmentTypes).optional().nullable(),
});

export type BmsAnalysis = typeof bmsAnalysis.$inferSelect;
export type InsertBmsAnalysis = z.infer<typeof insertBmsAnalysisSchema>;

// AHU Floor Plan Images schema
export const ahuFloorPlans = pgTable("ahu_floor_plans", {
  id: serial("id").primaryKey(),
  ahuId: integer("ahu_id").notNull(), // Reference to air handling unit
  floorNumber: integer("floor_number").notNull(), // Which floor this plan is for
  imageUrl: text("image_url").notNull(), // URL or path to the floor plan image
  description: text("description"), // Optional description of the floor plan
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAhuFloorPlanSchema = createInsertSchema(ahuFloorPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type AhuFloorPlan = typeof ahuFloorPlans.$inferSelect;
export type InsertAhuFloorPlan = z.infer<typeof insertAhuFloorPlanSchema>;
