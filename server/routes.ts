import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import { join } from "path";
import { DatabaseStorage } from "./storage";

// Initialize storage instance
const storage = new DatabaseStorage();

// Initialize equipment integration service
const equipmentIntegrationService = new EquipmentIntegrationService(storage);
import { PDFEquipmentParser } from "./pdfParser";
import { AIEquipmentClassifier } from "./services/aiEquipmentClassifier";
import OpenAI from "openai";
import ExcelJS from 'exceljs';
import { z } from "zod";
import {
  insertBuildingSchema,
  insertAhuSchema,
  insertPumpSchema,
  insertCoolingSystemSchema,
  insertHeatingSystemSchema,
  insertZoneControlSchema,
  insertEnergyUsageSchema,
  insertMaintenanceSchema,
  insertUserSchema,
  insertDocumentAttachmentSchema,
  insertBmsAnalysisSchema,
  insertAhuFloorPlanSchema,
  equipmentTypes
} from "@shared/schema";
import { generateEmbedding, chatWithGrok, extractCitations } from "./llm/grok";
import { getBuildingContextData, formatBuildingContextForAI } from "./llm/buildingContext";
import { processLocalChat } from "./chat/localChat";
import { parseFile, getMimeTypeFromExtension, getFileExtension } from "./rag/parsers";
import { chunkDocument } from "./rag/chunker";
import { clearNamespace, upsertEmbedding, queryByKeywords, getNamespaceStats } from "./db/vector";
import { bmsAnalysisService } from "./services/bmsAnalysisService";
import EquipmentIntegrationService from "./services/equipmentIntegrationService";

// Helper function to validate request body
function validateRequest<T>(schema: z.ZodSchema<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new Error(`Validation failed: ${result.error.message}`);
  }
  return result.data;
}

// Configure multer for file uploads - use memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Building routes
  app.get("/api/buildings", async (_req: Request, res: Response) => {
    const buildings = await storage.getBuildings();
    res.json(buildings);
  });

  app.get("/api/buildings/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const building = await storage.getBuilding(id);
    if (!building) {
      return res.status(404).json({ message: "Building not found" });
    }
    
    res.json(building);
  });

  app.post("/api/buildings", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertBuildingSchema, req.body);
      const building = await storage.createBuilding(data);
      res.status(201).json(building);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/buildings/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    try {
      const building = await storage.updateBuilding(id, req.body);
      if (!building) {
        return res.status(404).json({ message: "Building not found" });
      }
      
      res.json(building);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/buildings/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const success = await storage.deleteBuilding(id);
    if (!success) {
      return res.status(404).json({ message: "Building not found" });
    }
    
    res.status(204).end();
  });

  // AHU routes
  app.get("/api/buildings/:buildingId/ahus", async (req: Request, res: Response) => {
    const buildingId = parseInt(req.params.buildingId);
    if (isNaN(buildingId)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    try {
      const ahus = await storage.getAhusByBuildingId(buildingId);
      res.json(ahus);
    } catch (error) {
      console.error('Error fetching AHUs:', error);
      res.status(500).json({ message: "Failed to fetch AHUs" });
    }
  });

  app.get("/api/ahus/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid AHU ID" });
    }
    
    const ahu = await storage.getAhu(id);
    if (!ahu) {
      return res.status(404).json({ message: "AHU not found" });
    }
    
    res.json(ahu);
  });

  app.post("/api/ahus", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertAhuSchema, req.body);
      const ahu = await storage.createAhu(data);
      res.status(201).json(ahu);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/ahus/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid AHU ID" });
    }
    
    try {
      const ahu = await storage.updateAhu(id, req.body);
      if (!ahu) {
        return res.status(404).json({ message: "AHU not found" });
      }
      
      res.json(ahu);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/ahus/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid AHU ID" });
    }
    
    const success = await storage.deleteAhu(id);
    if (!success) {
      return res.status(404).json({ message: "AHU not found" });
    }
    
    res.status(204).end();
  });

  // AHU Floor Plan routes
  app.get("/api/ahus/:ahuId/floor-plans", async (req: Request, res: Response) => {
    const ahuId = parseInt(req.params.ahuId);
    if (isNaN(ahuId)) {
      return res.status(400).json({ message: "Invalid AHU ID" });
    }
    
    const floorPlans = await storage.getFloorPlansByAhuId(ahuId);
    res.json(floorPlans);
  });

  app.post("/api/ahus/:ahuId/floor-plans", async (req: Request, res: Response) => {
    const ahuId = parseInt(req.params.ahuId);
    if (isNaN(ahuId)) {
      return res.status(400).json({ message: "Invalid AHU ID" });
    }

    try {
      const data = validateRequest(insertAhuFloorPlanSchema, {
        ...req.body,
        ahuId
      });
      const floorPlan = await storage.createFloorPlan(data);
      res.status(201).json(floorPlan);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/ahus/floor-plans/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid floor plan ID" });
    }
    
    try {
      const floorPlan = await storage.updateFloorPlan(id, req.body);
      if (!floorPlan) {
        return res.status(404).json({ message: "Floor plan not found" });
      }
      
      res.json(floorPlan);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/ahus/floor-plans/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid floor plan ID" });
    }
    
    const success = await storage.deleteFloorPlan(id);
    if (!success) {
      return res.status(404).json({ message: "Floor plan not found" });
    }
    
    res.status(204).end();
  });

  // Pump routes
  app.get("/api/buildings/:buildingId/pumps", async (req: Request, res: Response) => {
    const buildingId = parseInt(req.params.buildingId);
    if (isNaN(buildingId)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const pumps = await storage.getPumpsByBuildingId(buildingId);
    res.json(pumps);
  });

  app.get("/api/pumps/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid pump ID" });
    }
    
    const pump = await storage.getPump(id);
    if (!pump) {
      return res.status(404).json({ message: "Pump not found" });
    }
    
    res.json(pump);
  });

  app.post("/api/pumps", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertPumpSchema, req.body);
      const pump = await storage.createPump(data);
      res.status(201).json(pump);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/pumps/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid pump ID" });
    }
    
    try {
      const pump = await storage.updatePump(id, req.body);
      if (!pump) {
        return res.status(404).json({ message: "Pump not found" });
      }
      
      res.json(pump);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/pumps/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid pump ID" });
    }
    
    const success = await storage.deletePump(id);
    if (!success) {
      return res.status(404).json({ message: "Pump not found" });
    }
    
    res.status(204).end();
  });

  // Cooling system routes
  app.get("/api/buildings/:buildingId/cooling-systems", async (req: Request, res: Response) => {
    const buildingId = parseInt(req.params.buildingId);
    if (isNaN(buildingId)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const systems = await storage.getCoolingSystemsByBuildingId(buildingId);
    res.json(systems);
  });

  app.get("/api/cooling-systems/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid cooling system ID" });
    }
    
    const system = await storage.getCoolingSystem(id);
    if (!system) {
      return res.status(404).json({ message: "Cooling system not found" });
    }
    
    res.json(system);
  });

  app.post("/api/cooling-systems", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertCoolingSystemSchema, req.body);
      const system = await storage.createCoolingSystem(data);
      res.status(201).json(system);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/cooling-systems/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid cooling system ID" });
    }
    
    try {
      const system = await storage.updateCoolingSystem(id, req.body);
      if (!system) {
        return res.status(404).json({ message: "Cooling system not found" });
      }
      
      res.json(system);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/cooling-systems/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid cooling system ID" });
    }
    
    const success = await storage.deleteCoolingSystem(id);
    if (!success) {
      return res.status(404).json({ message: "Cooling system not found" });
    }
    
    res.status(204).end();
  });

  // Heating system routes
  app.get("/api/buildings/:buildingId/heating-systems", async (req: Request, res: Response) => {
    const buildingId = parseInt(req.params.buildingId);
    if (isNaN(buildingId)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const systems = await storage.getHeatingSystemsByBuildingId(buildingId);
    res.json(systems);
  });

  app.get("/api/heating-systems/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid heating system ID" });
    }
    
    const system = await storage.getHeatingSystem(id);
    if (!system) {
      return res.status(404).json({ message: "Heating system not found" });
    }
    
    res.json(system);
  });

  app.post("/api/heating-systems", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertHeatingSystemSchema, req.body);
      const system = await storage.createHeatingSystem(data);
      res.status(201).json(system);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/heating-systems/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid heating system ID" });
    }
    
    try {
      const system = await storage.updateHeatingSystem(id, req.body);
      if (!system) {
        return res.status(404).json({ message: "Heating system not found" });
      }
      
      res.json(system);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/heating-systems/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid heating system ID" });
    }
    
    const success = await storage.deleteHeatingSystem(id);
    if (!success) {
      return res.status(404).json({ message: "Heating system not found" });
    }
    
    res.status(204).end();
  });

  // Zone control routes
  app.get("/api/buildings/:buildingId/zone-controls", async (req: Request, res: Response) => {
    const buildingId = parseInt(req.params.buildingId);
    if (isNaN(buildingId)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const zones = await storage.getZoneControlsByBuildingId(buildingId);
    res.json(zones);
  });

  app.get("/api/zone-controls/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid zone control ID" });
    }
    
    const zone = await storage.getZoneControl(id);
    if (!zone) {
      return res.status(404).json({ message: "Zone control not found" });
    }
    
    res.json(zone);
  });

  app.post("/api/zone-controls", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertZoneControlSchema, req.body);
      const zone = await storage.createZoneControl(data);
      res.status(201).json(zone);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/zone-controls/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid zone control ID" });
    }
    
    try {
      const zone = await storage.updateZoneControl(id, req.body);
      if (!zone) {
        return res.status(404).json({ message: "Zone control not found" });
      }
      
      res.json(zone);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.delete("/api/zone-controls/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid zone control ID" });
    }
    
    const success = await storage.deleteZoneControl(id);
    if (!success) {
      return res.status(404).json({ message: "Zone control not found" });
    }
    
    res.status(204).end();
  });

  // Energy usage routes
  app.get("/api/buildings/:buildingId/energy-usage", async (req: Request, res: Response) => {
    const buildingId = parseInt(req.params.buildingId);
    if (isNaN(buildingId)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const usage = await storage.getEnergyUsageByBuildingId(buildingId);
    if (!usage) {
      return res.status(404).json({ message: "Energy usage not found" });
    }
    
    res.json(usage);
  });

  app.post("/api/energy-usage", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertEnergyUsageSchema, req.body);
      const usage = await storage.createEnergyUsage(data);
      res.status(201).json(usage);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/energy-usage/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid energy usage ID" });
    }
    
    try {
      const usage = await storage.updateEnergyUsage(id, req.body);
      if (!usage) {
        return res.status(404).json({ message: "Energy usage not found" });
      }
      
      res.json(usage);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  // Maintenance routes
  app.get("/api/buildings/:buildingId/maintenance", async (req: Request, res: Response) => {
    const buildingId = parseInt(req.params.buildingId);
    if (isNaN(buildingId)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const maintenance = await storage.getMaintenanceByBuildingId(buildingId);
    if (!maintenance) {
      return res.status(404).json({ message: "Maintenance data not found" });
    }
    
    res.json(maintenance);
  });

  app.post("/api/maintenance", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertMaintenanceSchema, req.body);
      const maintenance = await storage.createMaintenance(data);
      res.status(201).json(maintenance);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.patch("/api/maintenance/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid maintenance ID" });
    }
    
    try {
      const maintenance = await storage.updateMaintenance(id, req.body);
      if (!maintenance) {
        return res.status(404).json({ message: "Maintenance data not found" });
      }
      
      res.json(maintenance);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  // Authentication routes
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }
    
    const user = await storage.getUserByUsername(username);
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    
    // For a real app, you would use JWT or session-based auth
    // Here we just return the user without the password
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  app.post("/api/users", async (req: Request, res: Response) => {
    try {
      const data = validateRequest(insertUserSchema, req.body);
      const user = await storage.createUser(data);
      const { password: _, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  // Export route for building data
  // Print building report as HTML
  app.get("/api/buildings/:id/print", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.id);
      
      // Fetch all building data
      const building = await storage.getBuilding(buildingId);
      if (!building) {
        return res.status(404).json({ message: "Building not found" });
      }

      const [ahus, pumps, coolingSystems, heatingSystems, zoneControls] = await Promise.all([
        storage.getAhusByBuildingId(buildingId),
        storage.getPumpsByBuildingId(buildingId),
        storage.getCoolingSystemsByBuildingId(buildingId),
        storage.getHeatingSystemsByBuildingId(buildingId),
        storage.getZoneControlsByBuildingId(buildingId)
      ]);

      let energyUsage, maintenance;
      try {
        energyUsage = await storage.getEnergyUsageByBuildingId(buildingId);
        maintenance = await storage.getMaintenanceByBuildingId(buildingId);
      } catch (error) {
        energyUsage = null;
        maintenance = null;
      }

      // Generate HTML report
      const reportDate = new Date().toLocaleDateString();
      const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Building Report - ${building.name}</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            line-height: 1.4;
            color: #333;
        }
        .header { 
            text-align: center; 
            border-bottom: 2px solid #0066cc; 
            padding-bottom: 15px; 
            margin-bottom: 30px; 
        }
        .building-info { 
            background: #f8f9fa; 
            padding: 15px; 
            border-radius: 5px; 
            margin-bottom: 25px; 
        }
        .section { 
            margin-bottom: 30px; 
            page-break-inside: avoid; 
        }
        .section-title { 
            background: #0066cc; 
            color: white; 
            padding: 8px 15px; 
            margin: 0 0 15px 0; 
            font-size: 16px; 
            font-weight: bold; 
        }
        table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-bottom: 15px; 
        }
        th, td { 
            border: 1px solid #ddd; 
            padding: 8px; 
            text-align: left; 
        }
        th { 
            background-color: #f2f2f2; 
            font-weight: bold; 
        }
        .info-grid { 
            display: grid; 
            grid-template-columns: repeat(2, 1fr); 
            gap: 15px; 
            margin-bottom: 15px; 
        }
        .info-item { 
            padding: 8px; 
            border-left: 3px solid #0066cc; 
            background: #f8f9fa; 
        }
        .info-label { 
            font-weight: bold; 
            color: #666; 
            font-size: 12px; 
            text-transform: uppercase; 
        }
        .info-value { 
            font-size: 14px; 
            margin-top: 2px; 
        }
        @media print {
            body { margin: 0; }
            .section { page-break-inside: avoid; }
            .section-title { background: #000 !important; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Building Systems Report</h1>
        <h2>${building.name}</h2>
        <p>Generated on ${reportDate}</p>
    </div>

    <div class="building-info">
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Building Code</div>
                <div class="info-value">${building.code || 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Type</div>
                <div class="info-value">${building.type || 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Year Built</div>
                <div class="info-value">${building.yearBuilt || 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Square Footage</div>
                <div class="info-value">${building.squareFootage ? building.squareFootage.toLocaleString() + ' sq ft' : 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Floors</div>
                <div class="info-value">${building.floors || 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Operating Hours</div>
                <div class="info-value">${(building.operatingHoursStart && building.operatingHoursEnd) ? `${building.operatingHoursStart} - ${building.operatingHoursEnd}` : 'N/A'}</div>
            </div>
        </div>
    </div>

    ${ahus.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Air Handling Units (${ahus.length})</h2>
        <table>
            <tr>
                <th>Unit ID</th>
                <th>Manufacturer</th>
                <th>Model</th>
                <th>System Type</th>
                <th>Design CFM</th>
                <th>Areas Served</th>
            </tr>
            ${ahus.map(ahu => `
            <tr>
                <td>${ahu.ahuId}</td>
                <td>${ahu.manufacturer || 'N/A'}</td>
                <td>${ahu.model || 'N/A'}</td>
                <td>${ahu.systemType || 'N/A'}</td>
                <td>${ahu.designCfm || 'N/A'}</td>
                <td>${ahu.areasServed || 'N/A'}</td>
            </tr>
            `).join('')}
        </table>
    </div>
    ` : ''}

    ${pumps.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Pump Systems (${pumps.length})</h2>
        <table>
            <tr>
                <th>Pump ID</th>
                <th>Type</th>
                <th>Manufacturer</th>
                <th>Horsepower</th>
                <th>Flow Rate</th>
                <th>Control Type</th>
            </tr>
            ${pumps.map(pump => `
            <tr>
                <td>${pump.pumpId}</td>
                <td>${pump.type || 'N/A'}</td>
                <td>${pump.manufacturer || 'N/A'}</td>
                <td>${pump.horsepower || 'N/A'}</td>
                <td>${pump.flowRate || 'N/A'}</td>
                <td>${pump.controlType || 'N/A'}</td>
            </tr>
            `).join('')}
        </table>
    </div>
    ` : ''}

    ${coolingSystems.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Cooling Systems (${coolingSystems.length})</h2>
        <table>
            <tr>
                <th>Equipment ID</th>
                <th>Type</th>
                <th>Capacity</th>
                <th>Efficiency Rating</th>
            </tr>
            ${coolingSystems.map(system => `
            <tr>
                <td>${system.equipmentId}</td>
                <td>${system.type || 'N/A'}</td>
                <td>${system.capacity || 'N/A'}</td>
                <td>${system.efficiencyRating || 'N/A'}</td>
            </tr>
            `).join('')}
        </table>
    </div>
    ` : ''}

    ${heatingSystems.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Heating Systems (${heatingSystems.length})</h2>
        <table>
            <tr>
                <th>Equipment ID</th>
                <th>Fuel Type</th>
                <th>Capacity</th>
                <th>Efficiency</th>
            </tr>
            ${heatingSystems.map(system => `
            <tr>
                <td>${system.equipmentId}</td>
                <td>${system.fuelType || 'N/A'}</td>
                <td>${system.capacity || 'N/A'}</td>
                <td>${system.efficiency || 'N/A'}</td>
            </tr>
            `).join('')}
        </table>
    </div>
    ` : ''}

    ${zoneControls.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Zone Controls (${zoneControls.length})</h2>
        <table>
            <tr>
                <th>VAV ID</th>
                <th>Control Type</th>
                <th>Max CFM</th>
                <th>Min CFM</th>
                <th>Reheat Coil</th>
            </tr>
            ${zoneControls.map(zone => `
            <tr>
                <td>${zone.vavId}</td>
                <td>${zone.controlType || 'N/A'}</td>
                <td>${zone.maxCfm || 'N/A'}</td>
                <td>${zone.minCfm || 'N/A'}</td>
                <td>${zone.reheatCoil ? 'Yes' : 'No'}</td>
            </tr>
            `).join('')}
        </table>
    </div>
    ` : ''}

    ${energyUsage ? `
    <div class="section">
        <h2 class="section-title">Energy Usage</h2>
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Annual Consumption</div>
                <div class="info-value">${energyUsage.annualConsumption || 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Peak Demand</div>
                <div class="info-value">${energyUsage.peakDemand || 'N/A'}</div>
            </div>
        </div>
    </div>
    ` : ''}

    ${maintenance ? `
    <div class="section">
        <h2 class="section-title">Maintenance Information</h2>
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Maintenance Schedule</div>
                <div class="info-value">${maintenance.maintenanceSchedule || 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Last Service Date</div>
                <div class="info-value">${maintenance.lastServiceDate || 'N/A'}</div>
            </div>
        </div>
    </div>
    ` : ''}

    <div style="margin-top: 50px; text-align: center; color: #666; font-size: 12px;">
        Report generated by Building Profile Manager on ${reportDate}
    </div>
</body>
</html>`;

      res.setHeader('Content-Type', 'text/html');
      res.send(html);

    } catch (error) {
      console.error("Error generating print report:", error);
      res.status(500).json({ 
        message: "Failed to generate print report", 
        error: (error as Error).message 
      });
    }
  });

  app.get("/api/buildings/:id/export", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: "Invalid building ID" });
    }
    
    const building = await storage.getBuilding(id);
    if (!building) {
      return res.status(404).json({ message: "Building not found" });
    }
    
    // Get all related data for export
    const ahus = await storage.getAhusByBuildingId(id);
    const pumps = await storage.getPumpsByBuildingId(id);
    const coolingSystems = await storage.getCoolingSystemsByBuildingId(id);
    const heatingSystems = await storage.getHeatingSystemsByBuildingId(id);
    const zoneControls = await storage.getZoneControlsByBuildingId(id);
    const energyUsage = await storage.getEnergyUsageByBuildingId(id);
    const maintenanceData = await storage.getMaintenanceByBuildingId(id);
    
    // Compile all data into a single object for export
    const exportData = {
      building,
      equipmentSystems: {
        airHandlingUnits: ahus,
        pumps,
        coolingSystems,
        heatingSystems,
        zoneControls
      },
      energyUsage,
      maintenance: maintenanceData
    };
    
    res.json(exportData);
  });

  // Document attachment routes
  const uploadsDir = join(process.cwd(), 'uploads');
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }

  const upload = multer({
    dest: uploadsDir,
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB limit
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 
                           'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                           'application/dwg', 'application/dxf'];
      cb(null, allowedTypes.includes(file.mimetype));
    }
  });

  // Get documents for a building
  app.get("/api/buildings/:buildingId/documents", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      const documents = await storage.getDocumentsByBuildingId(buildingId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Upload document
  app.post("/api/buildings/:buildingId/documents/upload", upload.single('file'), async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { category, description } = req.body;
      if (!category) {
        return res.status(400).json({ message: "Category is required" });
      }

      const documentData = {
        buildingId,
        fileName: req.file.filename,
        originalName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        filePath: req.file.path,
        category,
        description: description || null,
        uploadedAt: new Date()
      };

      const newDocument = await storage.createDocument(documentData);
      res.status(201).json(newDocument);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ message: "Failed to upload document" });
    }
  });

  // Download document
  app.get("/api/documents/:id/download", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid document ID" });
      }

      const document = await storage.getDocument(id);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      res.download(document.filePath, document.originalName);
    } catch (error) {
      console.error("Error downloading document:", error);
      res.status(500).json({ message: "Failed to download document" });
    }
  });

  // Delete document
  app.delete("/api/documents/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid document ID" });
      }

      const deleted = await storage.deleteDocument(id);
      if (!deleted) {
        return res.status(404).json({ message: "Document not found" });
      }

      res.json({ message: "Document deleted successfully" });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // BMS Analysis routes
  // Create multer upload specifically for images  
  const bmsUpload = multer({
    dest: uploadsDir,
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit for screenshots
    },
    fileFilter: (req, file, cb) => {
      const allowedImageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
      cb(null, allowedImageTypes.includes(file.mimetype));
    }
  });

  // Get BMS analyses for a building
  app.get("/api/buildings/:buildingId/bms-analyses", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      const analyses = await storage.getBmsAnalysesByBuildingId(buildingId);
      res.json(analyses);
    } catch (error) {
      console.error("Error fetching BMS analyses:", error);
      res.status(500).json({ message: "Failed to fetch BMS analyses" });
    }
  });

  // Upload BMS screenshot and analyze
  app.post("/api/buildings/:buildingId/bms-screenshots/analyze", bmsUpload.single('screenshot'), async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No screenshot uploaded" });
      }

      const { description, assignedEquipmentId, assignedEquipmentType } = req.body;

      // Helper function to cleanup uploaded file on validation errors
      const cleanupAndReturn = (message: string, status: number = 400) => {
        try {
          unlinkSync(req.file!.path);
        } catch (err) {
          console.error("Failed to cleanup uploaded file:", err);
        }
        return res.status(status).json({ message });
      };

      // Validate file type (server-side check after multer)
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/webp', 'image/heic', 'image/avif'];
      if (!req.file.mimetype || !allowedMimeTypes.includes(req.file.mimetype)) {
        return cleanupAndReturn("Invalid file type. Only image files are allowed.");
      }

      // Validate assigned equipment fields
      if ((assignedEquipmentId && !assignedEquipmentType) || (!assignedEquipmentId && assignedEquipmentType)) {
        return cleanupAndReturn("Both assignedEquipmentId and assignedEquipmentType must be provided together, or both omitted");
      }

      // Validate equipment type if provided
      if (assignedEquipmentType && !equipmentTypes.includes(assignedEquipmentType as any)) {
        return cleanupAndReturn(`Invalid assignedEquipmentType. Must be one of: ${equipmentTypes.join(', ')}`);
      }

      // Validate equipment ID if provided
      let validatedEquipmentId: number | undefined;
      if (assignedEquipmentId) {
        validatedEquipmentId = parseInt(assignedEquipmentId);
        if (isNaN(validatedEquipmentId) || validatedEquipmentId <= 0) {
          return cleanupAndReturn("assignedEquipmentId must be a positive integer");
        }

        // Verify assigned equipment exists in the building
        try {
          let equipmentExists = false;
          const equipmentType = assignedEquipmentType as typeof equipmentTypes[number];

          switch (equipmentType) {
            case 'ahu':
              const ahu = await storage.getAhusByBuildingId(buildingId);
              equipmentExists = ahu.some(item => item.id === validatedEquipmentId);
              break;
            case 'pump':
              const pumps = await storage.getPumpsByBuildingId(buildingId);
              equipmentExists = pumps.some(item => item.id === validatedEquipmentId);
              break;
            case 'cooling':
              const cooling = await storage.getCoolingSystemsByBuildingId(buildingId);
              equipmentExists = cooling.some(item => item.id === validatedEquipmentId);
              break;
            case 'heating':
              const heating = await storage.getHeatingSystemsByBuildingId(buildingId);
              equipmentExists = heating.some(item => item.id === validatedEquipmentId);
              break;
            case 'zone':
              const zones = await storage.getZoneControlsByBuildingId(buildingId);
              equipmentExists = zones.some(item => item.id === validatedEquipmentId);
              break;
          }

          if (!equipmentExists) {
            return cleanupAndReturn(`Equipment with ID ${validatedEquipmentId} of type ${equipmentType} not found in building ${buildingId}`);
          }
        } catch (err) {
          console.error("Error verifying equipment existence:", err);
          return cleanupAndReturn("Failed to verify equipment assignment", 500);
        }
      }

      // First, save the uploaded screenshot as a document
      const documentData = {
        buildingId,
        fileName: req.file.filename,
        originalName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        filePath: req.file.path,
        category: "bms_screenshots",
        description: description || "BMS Screenshot for AI Analysis",
        uploadedAt: new Date()
      };

      const newDocument = await storage.createDocument(documentData);

      // Read the image file and convert to base64
      const imageBuffer = readFileSync(req.file.path);
      const base64Image = imageBuffer.toString('base64');

      // Get all building equipment for context
      const [ahus, pumps, coolingSystems, heatingSystems, zoneControls] = await Promise.all([
        storage.getAhusByBuildingId(buildingId),
        storage.getPumpsByBuildingId(buildingId),
        storage.getCoolingSystemsByBuildingId(buildingId),
        storage.getHeatingSystemsByBuildingId(buildingId),
        storage.getZoneControlsByBuildingId(buildingId)
      ]);

      const buildingEquipment = {
        ahus,
        pumps,
        coolingSystems,
        heatingSystems,
        zoneControls
      };

      // Analyze the screenshot using AI
      const analysisResult = await bmsAnalysisService.analyzeBMSScreenshot(base64Image, buildingEquipment);

      // Save the analysis results to database
      const bmsAnalysisData = bmsAnalysisService.createBmsAnalysisRecord(
        buildingId,
        newDocument.id,
        analysisResult,
        validatedEquipmentId,
        assignedEquipmentType || undefined
      );

      const newAnalysis = await storage.createBmsAnalysis(bmsAnalysisData);

      // Integrate analysis findings with equipment records
      try {
        await equipmentIntegrationService.integrateAnalysisFindings(newAnalysis);
      } catch (integrationError) {
        console.error("Error integrating analysis findings with equipment:", integrationError);
        // Don't fail the main request if integration fails
      }

      // Return the complete result including document and analysis
      res.status(201).json({
        document: newDocument,
        analysis: newAnalysis,
        ...analysisResult
      });

    } catch (error) {
      console.error("Error analyzing BMS screenshot:", error);
      res.status(500).json({ 
        message: "Failed to analyze BMS screenshot", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Get specific BMS analysis
  app.get("/api/bms-analyses/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid analysis ID" });
      }

      const analysis = await storage.getBmsAnalysis(id);
      if (!analysis) {
        return res.status(404).json({ message: "BMS analysis not found" });
      }

      res.json(analysis);
    } catch (error) {
      console.error("Error fetching BMS analysis:", error);
      res.status(500).json({ message: "Failed to fetch BMS analysis" });
    }
  });

  // Update BMS analysis (for review status, notes, etc.)
  app.patch("/api/bms-analyses/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid analysis ID" });
      }

      const analysis = await storage.updateBmsAnalysis(id, req.body);
      if (!analysis) {
        return res.status(404).json({ message: "BMS analysis not found" });
      }

      res.json(analysis);
    } catch (error) {
      console.error("Error updating BMS analysis:", error);
      res.status(500).json({ message: "Failed to update BMS analysis" });
    }
  });

  // Delete BMS analysis
  app.delete("/api/bms-analyses/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid analysis ID" });
      }

      const deleted = await storage.deleteBmsAnalysis(id);
      if (!deleted) {
        return res.status(404).json({ message: "BMS analysis not found" });
      }

      res.json({ message: "BMS analysis deleted successfully" });
    } catch (error) {
      console.error("Error deleting BMS analysis:", error);
      res.status(500).json({ message: "Failed to delete BMS analysis" });
    }
  });

  // Get BMS analyses by equipment ID and type
  app.get("/api/equipment/:equipmentType/:equipmentId/bms-analyses", async (req: Request, res: Response) => {
    try {
      const equipmentId = parseInt(req.params.equipmentId);
      const { equipmentType } = req.params;

      if (isNaN(equipmentId)) {
        return res.status(400).json({ message: "Invalid equipment ID" });
      }

      if (!equipmentTypes.includes(equipmentType as any)) {
        return res.status(400).json({ message: "Invalid equipment type. Must be one of: " + equipmentTypes.join(', ') });
      }

      const analyses = await storage.getBmsAnalysesByEquipment(equipmentId, equipmentType);
      res.json(analyses);
    } catch (error) {
      console.error("Error fetching BMS analyses for equipment:", error);
      res.status(500).json({ message: "Failed to fetch BMS analyses for equipment" });
    }
  });

  // Get equipment insights for a building
  app.get("/api/buildings/:buildingId/equipment-insights", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      const insights = await equipmentIntegrationService.getEquipmentInsights(buildingId);
      res.json(insights);
    } catch (error) {
      console.error("Error fetching equipment insights:", error);
      res.status(500).json({ message: "Failed to fetch equipment insights" });
    }
  });

  // Test route for equipment parsing
  app.post("/api/equipment/test-parse", async (req: Request, res: Response) => {
    try {
      const sampleText = `
AHU-1    2010    Mechanical Room    TRANE Model AH123 25 Ton Air Handling Unit    Active
P-1      2015    Basement          GRUNDFOS Pump 150 GPM Water System            Good
CH-1     2008    Roof              CARRIER Chiller 100 Ton Cooling               Fair
HW-1     2012    Boiler Room       WEIL-MCLAIN Boiler 500,000 BTU Heating        Good
AHU-2    2018    Second Floor      YORK Unit 5000 CFM Air Handler                Active
RTU-01   2019    Roof              Carrier 15 Ton Rooftop Unit Air Conditioning  Good
Chiller-1 2016   Basement          Trane 200 Ton Centrifugal Chiller             Excellent
      `;
      
      const parser = new PDFEquipmentParser();
      const result = parser.testParseEquipment(sampleText);
      res.json(result);
    } catch (error) {
      console.error("Test parsing error:", error);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Equipment PDF parsing route
  // Helper functions for Excel parsing
  function extractCapacity(text: string): number | null {
    const match = text.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:ton|tons|cfm|gpm|hp|btu|btuh|kw|kva|mw)/i);
    return match ? parseFloat(match[1].replace(/,/g, '')) : null;
  }

  function extractCapacityUnit(text: string): string | null {
    const match = text.match(/\d+(?:,\d+)*(?:\.\d+)?\s*(ton|tons|cfm|gpm|hp|btu|btuh|kw|kva|mw)\b/i);
    return match ? match[1].toLowerCase() : null;
  }

  // Equipment Excel parsing endpoint
  const excelUpload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 }
  });
  
  app.post("/api/equipment/parse-excel", excelUpload.single('file'), async (req: Request, res: Response) => {
    console.log("Excel parse request received:", {
      hasFile: !!req.file,
      fileInfo: req.file ? {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        hasBuffer: !!req.file.buffer
      } : null,
      bodyKeys: Object.keys(req.body || {}),
      headers: req.headers['content-type']
    });
    
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No Excel file uploaded" });
      }

        const fileName = req.file.originalname.toLowerCase();
        console.log(`Processing file: ${req.file.originalname}`);
        
        const equipment = {
          ahus: [] as any[],
          pumps: [] as any[],
          coolingSystems: [] as any[],
          heatingSystems: [] as any[],
          errors: [] as string[]
        };
        
        // Array to collect equipment for AI classification
        const equipmentForClassification: { text: string, equipmentData: any }[] = [];
        
        try {
          // Handle CSV files differently
          if (fileName.endsWith('.csv')) {
            console.log('Processing CSV file');
            const csvContent = req.file.buffer.toString('utf-8');
            const lines = csvContent.split('\n').filter(line => line.trim());
            
            if (lines.length < 2) {
              equipment.errors.push('CSV file must have at least a header row and one data row');
              return res.json(equipment);
            }
            
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
            console.log('CSV headers:', headers);
            
            // Process CSV rows
            for (let i = 1; i < lines.length; i++) {
              const values = lines[i].split(',').map(v => v.trim());
              if (values.length !== headers.length) continue;
              
              const rowData: any = {};
              headers.forEach((header, index) => {
                rowData[header] = values[index];
              });
              
              // Create equipment object
              const commonFields = {
                ahuId: rowData['equipment id'] || rowData['id'] || `EQUIP-${i}`,
                equipmentId: rowData['equipment id'] || rowData['id'] || `EQUIP-${i}`,
                location: rowData['location'] || 'Unknown',
                manufacturer: rowData['manufacturer'] || 'Unknown',
                model: rowData['model'] || 'Unknown',
                yearInstalled: parseInt(rowData['year']) || new Date().getFullYear(),
                condition: rowData['condition'] || 'Unknown',
                description: rowData['description'] || rowData['type'] || '',
                capacity: extractCapacity(rowData['description'] || ''),
                capacityUnit: extractCapacityUnit(rowData['description'] || '')
              };
              
              // Store equipment for AI classification
              const fullText = `${rowData['type'] || ''} ${rowData['description'] || ''} ${rowData['component description'] || ''}`.trim();
              if (fullText) {
                equipmentForClassification.push({ 
                  text: fullText, 
                  equipmentData: commonFields 
                });
              }
            }
            
            console.log(`CSV parsing complete - collected ${equipmentForClassification.length} items for AI classification`);
            
          } else {
            // Handle Excel files
            console.log('Processing Excel file');
            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.load(req.file.buffer);
          


          // Process each worksheet
          workbook.eachSheet((worksheet, sheetId) => {
            console.log(`Processing sheet: ${worksheet.name}`);
            
            let headers: string[] = [];
            let headerRow = 1;
            
            // Find header row (look for common equipment terms)
            for (let rowNum = 1; rowNum <= Math.min(10, worksheet.rowCount); rowNum++) {
              const row = worksheet.getRow(rowNum);
              const cellValues = row.values as any[];
              const rowText = cellValues.join(' ').toLowerCase();
              
              if (rowText.includes('equipment') || rowText.includes('description') || 
                  rowText.includes('type') || rowText.includes('model') ||
                  rowText.includes('manufacturer') || rowText.includes('location')) {
                headerRow = rowNum;
                headers = cellValues.slice(1).map(cell => 
                  cell ? String(cell).trim().toLowerCase() : ''
                );
                break;
              }
            }
            
            if (headers.length === 0) {
              equipment.errors.push(`No header row found in sheet: ${worksheet.name}`);
              return;
            }
            
            console.log(`Found headers in sheet ${worksheet.name}:`, headers);
            
            // Process data rows
            for (let rowNum = headerRow + 1; rowNum <= worksheet.rowCount; rowNum++) {
              const row = worksheet.getRow(rowNum);
              const cellValues = row.values as any[];
              
              if (!cellValues || cellValues.length < 2) continue;
              
              const rowData: any = {};
              headers.forEach((header, index) => {
                const cellValue = cellValues[index + 1];
                if (cellValue !== null && cellValue !== undefined) {
                  rowData[header] = String(cellValue).trim();
                }
              });
              
              // Skip empty rows
              const hasData = Object.values(rowData).some(value => 
                value && String(value).trim().length > 0
              );
              if (!hasData) continue;
              
              // Handle your specific Excel format with 'component description'
              const componentDesc = (rowData['component description'] || rowData.description || rowData.type || rowData.equipment || '').toLowerCase();
              const attributes = (rowData.attributes || rowData['equipment type'] || rowData.type || '').toLowerCase();
              const capacity = (rowData.capacity || '').toLowerCase();
              const fullText = `${componentDesc} ${attributes} ${capacity}`.toLowerCase();
              
              console.log(`Row ${rowNum}: Processing "${componentDesc}" with attributes "${attributes}"`);
              
              // Extract common fields
              const commonFields = {
                ahuId: rowData.id || `EQ-${Date.now()}-${rowNum}`,
                equipmentId: rowData.id || `EQ-${Date.now()}-${rowNum}`,
                description: rowData['component description'] || rowData.description || 'Unknown',
                manufacturer: rowData.manufacturer || 'Unknown',
                model: rowData.model || 'Unknown',
                location: rowData['location detail'] || rowData.location || 'Unknown',
                condition: 'Good', // Default since not in your Excel
                yearInstalled: rowData['dataplate yr'] ? parseInt(String(rowData['dataplate yr'])) : new Date().getFullYear(),
                capacity: extractCapacity(fullText),
                capacityUnit: extractCapacityUnit(fullText)
              };
              
              // Store equipment for AI classification
              if (fullText.trim() && fullText.length > 5) {
                equipmentForClassification.push({
                  text: fullText,
                  equipmentData: commonFields
                });
                console.log(`  -> Added to AI classification queue: ${componentDesc}`);
              }
            }
          });
          
          console.log(`Excel parsing complete - collected ${equipmentForClassification.length} items for AI classification`);
          }
          
          // AI-powered equipment classification
          if (equipmentForClassification.length > 0) {
            console.log(`Starting AI classification for ${equipmentForClassification.length} equipment items`);
            
            try {
              const aiClassifier = new AIEquipmentClassifier();
              const equipmentTexts = equipmentForClassification.map(item => item.text);
              
              const classifications = await aiClassifier.classifyBulkEquipment(equipmentTexts);
              
              // Process each classification result
              for (let i = 0; i < classifications.length && i < equipmentForClassification.length; i++) {
                const classification = classifications[i];
                const equipmentData = equipmentForClassification[i].equipmentData;
                
                console.log(`AI classified "${equipmentForClassification[i].text.substring(0, 50)}..." as ${classification.type} (confidence: ${classification.confidence})`);
                
                // Enhance equipment data with AI insights
                const enhancedData = {
                  ...equipmentData,
                  // Add AI-enhanced fields if they improve existing data
                  ...(classification.suggestedFields?.ahuId && (!equipmentData.ahuId || equipmentData.ahuId.includes('EQUIP-')) ? { ahuId: classification.suggestedFields.ahuId } : {}),
                  ...(classification.suggestedFields?.manufacturer && equipmentData.manufacturer === 'Unknown' ? { manufacturer: classification.suggestedFields.manufacturer } : {}),
                  ...(classification.suggestedFields?.model && equipmentData.model === 'Unknown' ? { model: classification.suggestedFields.model } : {}),
                  ...(classification.suggestedFields?.location && equipmentData.location === 'Unknown' ? { location: classification.suggestedFields.location } : {}),
                  ...(classification.suggestedFields?.capacity && !equipmentData.capacity ? { capacity: classification.suggestedFields.capacity } : {}),
                  ...(classification.suggestedFields?.capacityUnit && !equipmentData.capacityUnit ? { capacityUnit: classification.suggestedFields.capacityUnit } : {}),
                  
                  // Add classification metadata for debugging
                  aiClassification: {
                    type: classification.type,
                    confidence: classification.confidence,
                    reasoning: classification.reasoning
                  }
                };
                
                // Enforce business rules: exhaust fans and AC units MUST be AHUs
                const originalText = equipmentForClassification[i].text.toLowerCase();
                let finalType = classification.type;
                
                if (originalText.includes('exhaust fan') || originalText.includes('exh fan') || 
                    originalText.includes('ef-') || originalText.includes(' ef ') || 
                    originalText.includes('exhaust') ||
                    originalText.includes('ac unit') || originalText.includes('air conditioner') || 
                    originalText.includes('split unit') || originalText.includes('package unit') ||
                    originalText.includes('window unit') || originalText.includes('rtu') ||
                    originalText.includes('rooftop unit')) {
                  finalType = 'ahu';
                  console.log(`Business rule override: "${originalText.substring(0, 50)}..." forced to AHU (was ${classification.type})`);
                }
                
                // Add to appropriate category based on final classification
                switch (finalType) {
                  case 'ahu':
                    equipment.ahus.push(enhancedData);
                    break;
                  case 'pump':
                    equipment.pumps.push(enhancedData);
                    break;
                  case 'cooling':
                    equipment.coolingSystems.push(enhancedData);
                    break;
                  case 'heating':
                    equipment.heatingSystems.push(enhancedData);
                    break;
                  default:
                    // Default to AHU per user requirements
                    console.log(`Unknown classification type ${finalType}, defaulting to AHU`);
                    equipment.ahus.push(enhancedData);
                    break;
                }
              }
              
              console.log(`AI classification completed: ${equipment.ahus.length} AHUs, ${equipment.pumps.length} pumps, ${equipment.coolingSystems.length} cooling, ${equipment.heatingSystems.length} heating`);
              
            } catch (aiError) {
              console.error('AI classification failed, using fallback classification:', aiError);
              equipment.errors.push(`AI classification failed: ${aiError instanceof Error ? aiError.message : 'Unknown AI error'}`);
              
              // Fallback to rule-based classification with business rule enforcement
              equipmentForClassification.forEach(item => {
                const text = item.text.toLowerCase();
                
                // Enforce business rules: exhaust fans and AC units MUST be AHUs
                if (text.includes('exhaust fan') || text.includes('exh fan') || 
                    text.includes('ef-') || text.includes(' ef ') || 
                    text.includes('exhaust') ||
                    text.includes('ac unit') || text.includes('air conditioner') || 
                    text.includes('split unit') || text.includes('package unit') ||
                    text.includes('window unit') || text.includes('rtu') ||
                    text.includes('rooftop unit') ||
                    text.includes('fan') || text.includes('air') || text.includes('ahu') || 
                    text.includes('hvac') || text.includes('ac ')) {
                  equipment.ahus.push(item.equipmentData);
                  console.log(`Fallback classified as AHU: ${text.substring(0, 50)}...`);
                } else if (text.includes('pump')) {
                  equipment.pumps.push(item.equipmentData);
                  console.log(`Fallback classified as Pump: ${text.substring(0, 50)}...`);
                } else if (text.includes('cool') || text.includes('chiller')) {
                  equipment.coolingSystems.push(item.equipmentData);
                  console.log(`Fallback classified as Cooling: ${text.substring(0, 50)}...`);
                } else if (text.includes('heat') || text.includes('boiler')) {
                  equipment.heatingSystems.push(item.equipmentData);
                  console.log(`Fallback classified as Heating: ${text.substring(0, 50)}...`);
                } else {
                  // Default to AHU per user requirements
                  equipment.ahus.push(item.equipmentData);
                  console.log(`Fallback default to AHU: ${text.substring(0, 50)}...`);
                }
              });
            }
          }
          
          // Clean up temporary file
          try {
            unlinkSync(req.file.path);
          } catch (cleanupError) {
            console.error('Error cleaning up temp file:', cleanupError);
          }
          
          res.json(equipment);
          
        } catch (parseError) {
          console.error('Error parsing Excel file:', parseError);
          const equipment = {
            ahus: [],
            pumps: [],
            coolingSystems: [],
            heatingSystems: [],
            errors: [`Excel parsing error: ${(parseError as Error).message}`]
          };
          // No cleanup needed for memory storage
          res.status(500).json(equipment);
        }
        
    } catch (error) {
      console.error('Error in Excel parsing endpoint:', error);
      res.status(500).json({
        message: 'Internal server error',
        error: (error as Error).message
      });
    }
  });

  app.post("/api/equipment/parse-pdf", (req: Request, res: Response) => {
    upload.single('file')(req, res, async (err) => {
      if (err) {
        console.error("Multer error:", err);
        return res.status(400).json({ error: err.message });
      }
    try {
      console.log("PDF upload request received");
      console.log("File info:", req.file ? { 
        originalname: req.file.originalname, 
        size: req.file.size, 
        mimetype: req.file.mimetype,
        bufferLength: req.file.buffer?.length,
        hasBuffer: !!req.file.buffer
      } : "No file");
      
      if (!req.file) {
        return res.status(400).json({ message: "No PDF file provided" });
      }

      if (!req.file.path) {
        return res.status(400).json({ 
          message: "Invalid file path",
          fileInfo: {
            name: req.file.originalname,
            size: req.file.size,
            hasPath: !!req.file.path
          }
        });
      }

      // Read file from disk into buffer
      const fileBuffer = readFileSync(req.file.path);
      
      // Clean up temporary file
      unlinkSync(req.file.path);

      const parser = new PDFEquipmentParser();
      const parsedEquipment = await parser.parsePDF(fileBuffer);
      
      res.json(parsedEquipment);
      } catch (error) {
        console.error("Error parsing PDF:", error);
        res.status(500).json({ 
          message: "Failed to parse PDF", 
          error: (error as Error).message 
        });
      }
    });
  });

  // RAG Chat API endpoints
  
  // Ingest a specific document for a building
  app.post("/api/buildings/:buildingId/ingest/:fileId", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      const fileId = parseInt(req.params.fileId);
      
      if (isNaN(buildingId) || isNaN(fileId)) {
        return res.status(400).json({ message: "Invalid building ID or file ID" });
      }

      // Get document info from database
      const document = await storage.getDocument(fileId);
      if (!document || document.buildingId !== buildingId) {
        return res.status(404).json({ message: "Document not found for this building" });
      }

      // Parse the file
      const extension = getFileExtension(document.originalName);
      const mimeType = getMimeTypeFromExtension(extension);
      
      console.log(`Ingesting document: ${document.originalName} (${mimeType})`);
      
      const parsedContent = await parseFile(document.filePath, mimeType);
      
      // Chunk the document
      const chunks = chunkDocument(parsedContent, document.originalName);
      
      // Generate embeddings and store in vector DB
      const namespace = `building:${buildingId}`;
      
      for (const chunk of chunks) {
        try {
          const embedding = await generateEmbedding(chunk.content);
          upsertEmbedding(namespace, chunk, embedding);
        } catch (embeddingError) {
          console.warn(`Failed to generate embedding for chunk ${chunk.id}:`, embeddingError);
          // Store without embedding for keyword-based retrieval
          upsertEmbedding(namespace, chunk, null);
        }
      }
      
      res.json({ 
        message: "Document ingested successfully",
        chunks: chunks.length,
        filename: document.originalName
      });
      
    } catch (error) {
      console.error("Error ingesting document:", error);
      res.status(500).json({ 
        message: "Failed to ingest document",
        error: (error as Error).message 
      });
    }
  });

  // Reindex all documents for a building (with memory optimization)
  app.post("/api/buildings/:buildingId/reindex", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      const namespace = `building:${buildingId}`;
      
      // Clear existing embeddings
      clearNamespace(namespace);
      
      // Get all documents for this building
      const documents = await storage.getDocumentsByBuildingId(buildingId);
      
      let totalChunks = 0;
      const processedFiles: string[] = [];
      const failedFiles: string[] = [];
      
      // Process documents one at a time with memory management
      for (const document of documents) {
        try {
          const extension = getFileExtension(document.originalName);
          const mimeType = getMimeTypeFromExtension(extension);
          
          console.log(`Processing: ${document.originalName} (${mimeType})`);
          
          // Skip large PDF files temporarily to prevent memory issues
          if (mimeType === 'application/pdf') {
            console.log(`Skipping PDF ${document.originalName} - use individual file processing instead`);
            failedFiles.push(document.originalName + ' (PDF processing disabled for bulk operations)');
            continue;
          }
          
          const parsedContent = await parseFile(document.filePath, mimeType);
          const chunks = chunkDocument(parsedContent, document.originalName);
          
          for (const chunk of chunks) {
            try {
              const embedding = await generateEmbedding(chunk.content);
              upsertEmbedding(namespace, chunk, embedding);
            } catch (embeddingError) {
              console.warn(`Failed to generate embedding for chunk ${chunk.id}:`, embeddingError);
              upsertEmbedding(namespace, chunk, null);
            }
          }
          
          totalChunks += chunks.length;
          processedFiles.push(document.originalName);
          
          // Force garbage collection between large files
          if (global.gc) {
            global.gc();
          }
          
        } catch (fileError) {
          console.error(`Error processing file ${document.originalName}:`, fileError);
          failedFiles.push(document.originalName);
        }
      }
      
      res.json({ 
        message: "Reindexing completed",
        processedFiles,
        failedFiles,
        totalChunks,
        filesCount: processedFiles.length,
        note: failedFiles.length > 0 ? "Some files were skipped. Use individual file processing for PDFs." : undefined
      });
      
    } catch (error) {
      console.error("Error reindexing documents:", error);
      res.status(500).json({ 
        message: "Failed to reindex documents",
        error: (error as Error).message 
      });
    }
  });

  // Smart chat with fallback: AI-powered or local processing
  app.post("/api/buildings/:buildingId/chat", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      const { message, conversationHistory = [], useLocalChat = false } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }

      // Get comprehensive building context data
      const buildingContext = await getBuildingContextData(buildingId);
      if (!buildingContext) {
        return res.status(404).json({ message: "Building not found" });
      }

      // If local chat is requested or AI fails, use local processing
      if (useLocalChat) {
        const localResponse = processLocalChat(message, buildingContext);
        return res.json({
          answer: localResponse.answer,
          suggestions: localResponse.suggestions,
          citations: [],
          hasContext: true,
          chunksFound: 0,
          dataSource: localResponse.dataSource
        });
      }

      // Try AI-powered chat first
      try {
        const namespace = `building:${buildingId}`;
        
        // Extract keywords from the user message for document retrieval
        const keywords = message.toLowerCase().split(/\s+/).filter(word => 
          word.length > 3 && !['what', 'when', 'where', 'how', 'why', 'this', 'that', 'with', 'from'].includes(word)
        );
        
        // Retrieve relevant document chunks if available
        const relevantChunks = queryByKeywords(namespace, keywords, 5);
        
        // Prepare comprehensive context - building data + documents
        const buildingDataContext = formatBuildingContextForAI(buildingContext);
        const documentContext = relevantChunks.map(chunk => 
          `[Document: ${chunk.filename} - ${chunk.pageRange}]\n${chunk.content}`
        );
        
        const allContext = [buildingDataContext, ...documentContext];
        
        // Build conversation messages
        const messages = [
          ...conversationHistory.map((msg: any) => ({
            role: msg.role as "user" | "assistant",
            content: msg.content
          })),
          {
            role: "user" as const,
            content: message
          }
        ];
        
        // Generate response using Grok with comprehensive context
        const answer = await chatWithGrok(messages, buildingContext.building.name, allContext);
        
        // Extract citations from documents if relevant
        const citations = await extractCitations(answer, relevantChunks);
        
        return res.json({
          answer,
          citations,
          hasContext: true,
          chunksFound: relevantChunks.length,
          dataSource: relevantChunks.length > 0 ? 'ai_with_documents' : 'ai_with_building_data'
        });

      } catch (aiError) {
        console.log("AI chat failed, falling back to local chat:", (aiError as Error).message);
        
        // Fallback to local chat if AI fails
        const localResponse = processLocalChat(message, buildingContext);
        return res.json({
          answer: localResponse.answer + "\n\n*Note: Using local chat due to AI service unavailability.*",
          suggestions: localResponse.suggestions,
          citations: [],
          hasContext: true,
          chunksFound: 0,
          dataSource: 'local_fallback'
        });
      }
      
    } catch (error) {
      console.error("Error in chat endpoint:", error);
      res.status(500).json({ 
        message: "Failed to process chat request",
        error: (error as Error).message 
      });
    }
  });

  // Chat endpoint with file attachment support for equipment parsing
  app.post("/api/buildings/:buildingId/chat/upload", upload.single('file'), async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      const { message } = req.body;
      
      console.log('Upload request received:', {
        hasFile: !!req.file,
        message,
        fileInfo: req.file ? {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          hasBuffer: !!req.file.buffer
        } : null
      });

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Process the file based on type
      let equipmentData = null;
      let analysisText = "";

      try {
        if (req.file.mimetype === 'application/pdf') {
          // Use PDF parser with AI classification
          const parser = new PDFEquipmentParser();
          equipmentData = await parser.parsePDF(req.file.buffer);
        } else if (req.file.mimetype.includes('excel') || req.file.mimetype.includes('csv') || 
                   req.file.originalname.toLowerCase().endsWith('.xlsx') ||
                   req.file.originalname.toLowerCase().endsWith('.csv')) {
          // Handle Excel/CSV files - write buffer to temp file for parsing
          const tempPath = join(process.cwd(), 'uploads', `temp-${Date.now()}-${req.file.originalname}`);
          writeFileSync(tempPath, req.file.buffer);
          equipmentData = await parseExcelFile(tempPath, req.file.originalname);
          // Clean up temp file
          try {
            unlinkSync(tempPath);
          } catch (e) {
            console.error('Error cleaning up temp file:', e);
          }
        } else {
          // For other file types, use Grok to analyze the content
          const fileContent = req.file.buffer.toString('utf8');
          analysisText = await analyzeEquipmentFile(fileContent, req.file.originalname);
        }

        // If we have equipment data, add it to the building
        if (equipmentData && (equipmentData.ahus.length > 0 || equipmentData.pumps.length > 0 || 
                               equipmentData.coolingSystems.length > 0 || equipmentData.heatingSystems.length > 0)) {
          
          await addEquipmentToBuilding(buildingId, equipmentData);
          
          const summary = `I've analyzed your equipment file "${req.file.originalname}" and successfully added:
- ${equipmentData.ahus.length} Air Handling Units to the AHU tab
- ${equipmentData.pumps.length} Pumps to the Pumps tab  
- ${equipmentData.coolingSystems.length} Cooling Systems to the Cooling tab
- ${equipmentData.heatingSystems.length} Heating Systems to the Heating tab

${equipmentData.errors && equipmentData.errors.length > 0 ? `\n⚠️ Warnings:\n${equipmentData.errors.join('\n')}` : ''}

You can now view and manage this equipment in the respective tabs. ${message ? `\n\nRegarding your message: "${message}"` : ''}`;

          res.json({
            answer: summary,
            citations: [],
            hasContext: true,
            equipmentAdded: {
              ahus: equipmentData.ahus.length,
              pumps: equipmentData.pumps.length,
              coolingSystems: equipmentData.coolingSystems.length,
              heatingSystems: equipmentData.heatingSystems.length,
              total: equipmentData.ahus.length + equipmentData.pumps.length + equipmentData.coolingSystems.length + equipmentData.heatingSystems.length
            },
            dataSource: 'ai_equipment_analysis'
          });

        } else if (analysisText) {
          // For text analysis without structured equipment data
          res.json({
            answer: `I've analyzed your file "${req.file.originalname}":\n\n${analysisText}\n\n${message ? `\nRegarding your message: "${message}"` : ''}`,
            citations: [],
            hasContext: true,
            dataSource: 'ai_file_analysis'
          });
        } else {
          res.json({
            answer: `I received your file "${req.file.originalname}" but couldn't extract equipment information from it. ${equipmentData?.errors ? `\n\nErrors encountered:\n${equipmentData.errors.join('\n')}` : 'The file format may not be supported for equipment extraction.'}\n\n${message ? `Regarding your message: "${message}"` : ''}`,
            citations: [],
            hasContext: false,
            dataSource: 'file_upload_error'
          });
        }

      } catch (parseError) {
        console.error('Error processing uploaded file:', parseError);
        // No cleanup needed for memory storage
        res.json({
          answer: `I received your file "${req.file.originalname}" but encountered an error while processing it: ${(parseError as Error).message}\n\n${message ? `Regarding your message: "${message}"` : ''}`,
          citations: [],
          hasContext: false,
          dataSource: 'file_processing_error'
        });
      }
      
    } catch (error) {
      console.error("Error in chat upload endpoint:", error);
      // No cleanup needed for memory storage
      res.status(500).json({ 
        message: "Failed to process file upload",
        error: (error as Error).message 
      });
    }
  });

  // Get chat context stats for a building
  app.get("/api/buildings/:buildingId/chat/stats", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.buildingId);
      
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      const namespace = `building:${buildingId}`;
      const stats = getNamespaceStats(namespace);
      
      res.json(stats);
      
    } catch (error) {
      console.error("Error getting chat stats:", error);
      res.status(500).json({ 
        message: "Failed to get chat stats",
        error: (error as Error).message 
      });
    }
  });

  // Bulk delete all equipment for a building
  app.delete("/api/buildings/:id/equipment/all", async (req: Request, res: Response) => {
    try {
      const buildingId = parseInt(req.params.id);
      if (isNaN(buildingId)) {
        return res.status(400).json({ message: "Invalid building ID" });
      }

      // Get all equipment for this building
      const [ahus, pumps, coolingSystems, heatingSystems, zoneControls] = await Promise.all([
        storage.getAhusByBuildingId(buildingId),
        storage.getPumpsByBuildingId(buildingId),
        storage.getCoolingSystemsByBuildingId(buildingId),
        storage.getHeatingSystemsByBuildingId(buildingId),
        storage.getZoneControlsByBuildingId(buildingId)
      ]);

      // Delete all equipment
      const deletePromises = [];
      
      // Delete AHUs
      for (const ahu of ahus) {
        deletePromises.push(storage.deleteAhu(ahu.id));
      }
      
      // Delete Pumps
      for (const pump of pumps) {
        deletePromises.push(storage.deletePump(pump.id));
      }
      
      // Delete Cooling Systems
      for (const system of coolingSystems) {
        deletePromises.push(storage.deleteCoolingSystem(system.id));
      }
      
      // Delete Heating Systems
      for (const system of heatingSystems) {
        deletePromises.push(storage.deleteHeatingSystem(system.id));
      }
      
      // Delete Zone Controls
      for (const zone of zoneControls) {
        deletePromises.push(storage.deleteZoneControl(zone.id));
      }

      await Promise.all(deletePromises);

      const totalDeleted = ahus.length + pumps.length + coolingSystems.length + heatingSystems.length + zoneControls.length;
      
      res.json({ 
        message: `Successfully deleted all equipment from building`,
        deleted: {
          ahus: ahus.length,
          pumps: pumps.length,
          coolingSystems: coolingSystems.length,
          heatingSystems: heatingSystems.length,
          zoneControls: zoneControls.length,
          total: totalDeleted
        }
      });
    } catch (error) {
      console.error("Error deleting all building equipment:", error);
      res.status(500).json({ message: "Failed to delete building equipment" });
    }
  });

  // Delete equipment endpoints
  app.delete("/api/ahus/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteAhu(parseInt(id));
      res.json({ message: "AHU deleted successfully" });
    } catch (error) {
      console.error("Error deleting AHU:", error);
      res.status(500).json({ message: "Failed to delete AHU" });
    }
  });

  app.delete("/api/pumps/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deletePump(parseInt(id));
      res.json({ message: "Pump deleted successfully" });
    } catch (error) {
      console.error("Error deleting pump:", error);
      res.status(500).json({ message: "Failed to delete pump" });
    }
  });

  app.delete("/api/cooling-systems/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteCoolingSystem(parseInt(id));
      res.json({ message: "Cooling system deleted successfully" });
    } catch (error) {
      console.error("Error deleting cooling system:", error);
      res.status(500).json({ message: "Failed to delete cooling system" });
    }
  });

  app.delete("/api/heating-systems/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteHeatingSystem(parseInt(id));
      res.json({ message: "Heating system deleted successfully" });
    } catch (error) {
      console.error("Error deleting heating system:", error);
      res.status(500).json({ message: "Failed to delete heating system" });
    }
  });

  app.delete("/api/zone-controls/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteZoneControl(parseInt(id));
      res.json({ message: "Zone control deleted successfully" });
    } catch (error) {
      console.error("Error deleting zone control:", error);
      res.status(500).json({ message: "Failed to delete zone control" });
    }
  });

  // Move equipment between categories
  app.post("/api/equipment/move", async (req: Request, res: Response) => {
    try {
      const { 
        equipmentId, 
        equipmentType, // current type: 'ahu', 'pump', 'cooling', 'heating', 'zone'
        targetType,    // target type
        buildingId 
      } = req.body;

      if (!equipmentId || !equipmentType || !targetType || !buildingId) {
        return res.status(400).json({ 
          message: "Equipment ID, current type, target type, and building ID are required" 
        });
      }

      // Get the equipment data from current table
      let equipmentData: any = null;
      let equipmentName = '';

      switch (equipmentType) {
        case 'ahu':
          const ahu = await storage.getAhusByBuildingId(buildingId);
          equipmentData = ahu.find((a: any) => a.id === equipmentId);
          equipmentName = equipmentData?.ahuId || 'Unknown AHU';
          break;
        case 'pump':
          const pumps = await storage.getPumpsByBuildingId(buildingId);
          equipmentData = pumps.find((p: any) => p.id === equipmentId);
          equipmentName = equipmentData?.pumpId || 'Unknown Pump';
          break;
        case 'cooling':
          const coolingSystems = await storage.getCoolingSystemsByBuildingId(buildingId);
          equipmentData = coolingSystems.find((c: any) => c.id === equipmentId);
          equipmentName = equipmentData?.equipmentId || 'Unknown Cooling System';
          break;
        case 'heating':
          const heatingSystems = await storage.getHeatingSystemsByBuildingId(buildingId);
          equipmentData = heatingSystems.find((h: any) => h.id === equipmentId);
          equipmentName = equipmentData?.equipmentId || 'Unknown Heating System';
          break;
        case 'zone':
          const zoneControls = await storage.getZoneControlsByBuildingId(buildingId);
          equipmentData = zoneControls.find((z: any) => z.id === equipmentId);
          equipmentName = equipmentData?.vavId || 'Unknown Zone Control';
          break;
        default:
          return res.status(400).json({ message: "Invalid equipment type" });
      }

      if (!equipmentData) {
        return res.status(404).json({ message: "Equipment not found" });
      }

      // Create new equipment in target category
      let newEquipmentId: any = null;

      switch (targetType) {
        case 'ahu':
          const newAhu = {
            buildingId,
            ahuId: equipmentName,
            manufacturer: equipmentData.manufacturer || null,
            model: equipmentData.model || null,
            location: equipmentData.location || null
          };
          newEquipmentId = await storage.createAhu(newAhu);
          break;

        case 'pump':
          const newPump = {
            buildingId,
            pumpId: equipmentName,
            type: equipmentData.type || null,
            manufacturer: equipmentData.manufacturer || null,
            model: equipmentData.model || null,
            horsepower: equipmentData.horsepower || null
          };
          newEquipmentId = await storage.createPump(newPump);
          break;

        case 'cooling':
          const newCooling = {
            buildingId,
            equipmentId: equipmentName,
            type: equipmentData.type || 'Cooling System',
            capacity: equipmentData.capacity || null,
            efficiencyRating: equipmentData.efficiencyRating || null
          };
          newEquipmentId = await storage.createCoolingSystem(newCooling);
          break;

        case 'heating':
          const newHeating = {
            buildingId,
            equipmentId: equipmentName,
            capacity: equipmentData.capacity || null,
            fuelType: equipmentData.fuelType || 'Unknown',
            efficiency: equipmentData.efficiency || null
          };
          newEquipmentId = await storage.createHeatingSystem(newHeating);
          break;

        case 'zone':
          const newZone = {
            buildingId,
            vavId: equipmentName,
            maxCfm: equipmentData.maxCfm || null,
            minCfm: equipmentData.minCfm || null,
            controlType: equipmentData.controlType || null
          };
          newEquipmentId = await storage.createZoneControl(newZone);
          break;

        default:
          return res.status(400).json({ message: "Invalid target type" });
      }

      // Delete from original category
      switch (equipmentType) {
        case 'ahu':
          await storage.deleteAhu(equipmentId);
          break;
        case 'pump':
          await storage.deletePump(equipmentId);
          break;
        case 'cooling':
          await storage.deleteCoolingSystem(equipmentId);
          break;
        case 'heating':
          await storage.deleteHeatingSystem(equipmentId);
          break;
        case 'zone':
          await storage.deleteZoneControl(equipmentId);
          break;
      }

      res.json({ 
        message: `Successfully moved ${equipmentName} from ${equipmentType} to ${targetType}`,
        newEquipmentId: newEquipmentId.id || newEquipmentId,
        equipmentName,
        fromType: equipmentType,
        toType: targetType
      });

    } catch (error) {
      console.error("Error moving equipment:", error);
      res.status(500).json({ 
        message: "Failed to move equipment",
        error: (error as Error).message 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to parse Excel/CSV files for equipment data
async function parseExcelFile(filePath: string, filename: string) {
  const equipment = {
    ahus: [] as any[],
    pumps: [] as any[],
    coolingSystems: [] as any[],
    heatingSystems: [] as any[],
    errors: [] as string[]
  };

  const equipmentForClassification: { text: string, equipmentData: any }[] = [];

  try {
    if (filename.toLowerCase().endsWith('.csv')) {
      // Handle CSV files
      const fs = require('fs');
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const lines = fileContent.trim().split('\n');
      
      if (lines.length < 2) {
        equipment.errors.push('CSV file must have at least a header row and one data row');
        return equipment;
      }

      const headers = lines[0].split(',').map((h: string) => h.trim().toLowerCase().replace(/"/g, ''));
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map((v: string) => v.trim().replace(/"/g, ''));
        if (values.length !== headers.length) continue;
        
        const rowData: any = {};
        headers.forEach((header: string, index: number) => {
          rowData[header] = values[index];
        });
        
        const commonFields = {
          ahuId: rowData['equipment id'] || rowData['id'] || `EQUIP-${i}`,
          equipmentId: rowData['equipment id'] || rowData['id'] || `EQUIP-${i}`,
          location: rowData['location'] || 'Unknown',
          manufacturer: rowData['manufacturer'] || 'Unknown',
          model: rowData['model'] || 'Unknown',
          yearInstalled: parseInt(rowData['year']) || new Date().getFullYear(),
          condition: rowData['condition'] || 'Unknown',
          description: rowData['description'] || rowData['type'] || '',
          capacity: null,
          capacityUnit: null
        };
        
        const fullText = `${rowData['type'] || ''} ${rowData['description'] || ''} ${rowData['component description'] || ''}`.trim();
        if (fullText) {
          equipmentForClassification.push({ 
            text: fullText, 
            equipmentData: commonFields 
          });
        }
      }
    } else {
      // Handle Excel files
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(filePath);
      
      workbook.eachSheet((worksheet, sheetId) => {
        let headers: string[] = [];
        let headerRow = 1;
        
        // Find header row
        for (let rowNum = 1; rowNum <= Math.min(10, worksheet.rowCount); rowNum++) {
          const row = worksheet.getRow(rowNum);
          const cellValues = row.values as any[];
          const rowText = cellValues.join(' ').toLowerCase();
          
          if (rowText.includes('equipment') || rowText.includes('description') || 
              rowText.includes('type') || rowText.includes('model') ||
              rowText.includes('manufacturer') || rowText.includes('location')) {
            headerRow = rowNum;
            headers = cellValues.slice(1).map(cell => 
              cell ? String(cell).trim().toLowerCase() : ''
            );
            break;
          }
        }
        
        if (headers.length === 0) {
          equipment.errors.push(`No header row found in sheet: ${worksheet.name}`);
          return;
        }
        
        // Process data rows
        for (let rowNum = headerRow + 1; rowNum <= worksheet.rowCount; rowNum++) {
          const row = worksheet.getRow(rowNum);
          const cellValues = row.values as any[];
          
          if (!cellValues || cellValues.length < 2) continue;
          
          const rowData: any = {};
          headers.forEach((header, index) => {
            const cellValue = cellValues[index + 1];
            if (cellValue !== null && cellValue !== undefined) {
              rowData[header] = String(cellValue).trim();
            }
          });
          
          const hasData = Object.values(rowData).some(value => 
            value && String(value).trim().length > 0
          );
          if (!hasData) continue;
          
          const componentDesc = (rowData['component description'] || rowData.description || rowData.type || rowData.equipment || '');
          const attributes = (rowData.attributes || rowData['equipment type'] || rowData.type || '');
          const capacity = (rowData.capacity || '');
          const fullText = `${componentDesc} ${attributes} ${capacity}`.trim();
          
          const commonFields = {
            ahuId: rowData.id || `EQ-${Date.now()}-${rowNum}`,
            equipmentId: rowData.id || `EQ-${Date.now()}-${rowNum}`,
            description: rowData['component description'] || rowData.description || 'Unknown',
            manufacturer: rowData.manufacturer || 'Unknown',
            model: rowData.model || 'Unknown',
            location: rowData['location detail'] || rowData.location || 'Unknown',
            condition: 'Good',
            yearInstalled: rowData['dataplate yr'] ? parseInt(String(rowData['dataplate yr'])) : new Date().getFullYear(),
            capacity: null,
            capacityUnit: null
          };
          
          if (fullText.trim() && fullText.length > 5) {
            equipmentForClassification.push({
              text: fullText,
              equipmentData: commonFields
            });
          }
        }
      });
    }

    // AI-powered equipment classification
    if (equipmentForClassification.length > 0) {
      try {
        const aiClassifier = new AIEquipmentClassifier();
        const equipmentTexts = equipmentForClassification.map(item => item.text);
        
        const classifications = await aiClassifier.classifyBulkEquipment(equipmentTexts);
        
        for (let i = 0; i < classifications.length && i < equipmentForClassification.length; i++) {
          const classification = classifications[i];
          const equipmentData = equipmentForClassification[i].equipmentData;
          
          // Enforce business rules
          const originalText = equipmentForClassification[i].text.toLowerCase();
          let finalType = classification.type;
          
          if (originalText.includes('exhaust fan') || originalText.includes('ac unit') || 
              originalText.includes('air conditioner') || originalText.includes('rooftop unit')) {
            finalType = 'ahu';
          }
          
          const enhancedData = { ...equipmentData };
          
          switch (finalType) {
            case 'ahu':
              equipment.ahus.push(enhancedData);
              break;
            case 'pump':
              equipment.pumps.push(enhancedData);
              break;
            case 'cooling':
              equipment.coolingSystems.push(enhancedData);
              break;
            case 'heating':
              equipment.heatingSystems.push(enhancedData);
              break;
            default:
              equipment.ahus.push(enhancedData);
              break;
          }
        }
      } catch (aiError) {
        console.error('AI classification failed:', aiError);
        equipment.errors.push(`AI classification failed: ${aiError instanceof Error ? aiError.message : 'Unknown AI error'}`);
        
        // Fallback classification
        equipmentForClassification.forEach(item => {
          const text = item.text.toLowerCase();
          if (text.includes('fan') || text.includes('air') || text.includes('ac')) {
            equipment.ahus.push(item.equipmentData);
          } else if (text.includes('pump')) {
            equipment.pumps.push(item.equipmentData);
          } else if (text.includes('cool') || text.includes('chiller')) {
            equipment.coolingSystems.push(item.equipmentData);
          } else if (text.includes('heat') || text.includes('boiler')) {
            equipment.heatingSystems.push(item.equipmentData);
          } else {
            equipment.ahus.push(item.equipmentData);
          }
        });
      }
    }

  } catch (error) {
    equipment.errors.push(`File parsing error: ${(error as Error).message}`);
  }

  return equipment;
}

// Helper function to analyze equipment files with Grok AI
async function analyzeEquipmentFile(fileContent: string, filename: string): Promise<string> {
  try {
    const grok = new OpenAI({
      baseURL: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY,
    });

    const prompt = `Analyze this equipment file content and extract any HVAC equipment information:

File: ${filename}
Content:
${fileContent.substring(0, 8000)} ${fileContent.length > 8000 ? '...(truncated)' : ''}

Please identify:
1. Any HVAC equipment mentioned (AHUs, fans, pumps, chillers, boilers, etc.)
2. Equipment specifications (capacity, manufacturer, model, location)
3. Operating conditions or maintenance requirements
4. Energy consumption or performance data

Provide a detailed summary of the equipment found and any important information that would be useful for building management.`;

    const response = await grok.chat.completions.create({
      model: "grok-2-1212",
      messages: [
        {
          role: "system",
          content: "You are an expert HVAC equipment analyst. Analyze file contents and extract relevant building equipment information."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3
    });

    return response.choices[0].message.content || "No equipment information could be extracted from this file.";

  } catch (error) {
    console.error('Error analyzing equipment file with Grok:', error);
    return `Error analyzing file: ${(error as Error).message}`;
  }
}

// Helper function to add equipment data to building
async function addEquipmentToBuilding(buildingId: number, equipmentData: any) {
  // Add AHUs
  for (const ahu of equipmentData.ahus) {
    try {
      await storage.createAhu({
        buildingId,
        ...ahu
      });
    } catch (error) {
      console.error('Error adding AHU:', error);
    }
  }

  // Add Pumps
  for (const pump of equipmentData.pumps) {
    try {
      await storage.createPump({
        buildingId,
        ...pump,
        pumpId: pump.equipmentId || pump.ahuId
      });
    } catch (error) {
      console.error('Error adding pump:', error);
    }
  }

  // Add Cooling Systems
  for (const cooling of equipmentData.coolingSystems) {
    try {
      await storage.createCoolingSystem({
        buildingId,
        ...cooling,
        coolingSystemId: cooling.equipmentId || cooling.ahuId
      });
    } catch (error) {
      console.error('Error adding cooling system:', error);
    }
  }

  // Add Heating Systems
  for (const heating of equipmentData.heatingSystems) {
    try {
      await storage.createHeatingSystem({
        buildingId,
        ...heating,
        heatingSystemId: heating.equipmentId || heating.ahuId
      });
    } catch (error) {
      console.error('Error adding heating system:', error);
    }
  }
}
