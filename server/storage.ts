import {
  Building, InsertBuilding,
  AirHandlingUnit, InsertAirHandlingUnit,
  Pump, InsertPump,
  CoolingSystem, InsertCoolingSystem,
  HeatingSystem, InsertHeatingSystem,
  ZoneControl, InsertZoneControl,
  EnergyUsage, InsertEnergyUsage,
  Maintenance, InsertMaintenance,
  User, InsertUser,
  DocumentAttachment, InsertDocumentAttachment,
  BmsAnalysis, InsertBmsAnalysis,
  AhuFloorPlan, InsertAhuFloorPlan,
  buildings, airHandlingUnits, pumps, coolingSystems, 
  heatingSystems, zoneControls, energyUsage, maintenance, users, documentAttachments, bmsAnalysis, ahuFloorPlans
} from '@shared/schema';
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // Building operations
  getBuildings(): Promise<Building[]>;
  getBuilding(id: number): Promise<Building | undefined>;
  createBuilding(building: InsertBuilding): Promise<Building>;
  updateBuilding(id: number, building: Partial<Building>): Promise<Building | undefined>;
  deleteBuilding(id: number): Promise<boolean>;
  
  // AHU operations
  getAhusByBuildingId(buildingId: number): Promise<AirHandlingUnit[]>;
  getAhu(id: number): Promise<AirHandlingUnit | undefined>;
  createAhu(ahu: InsertAirHandlingUnit): Promise<AirHandlingUnit>;
  updateAhu(id: number, ahu: Partial<AirHandlingUnit>): Promise<AirHandlingUnit | undefined>;
  deleteAhu(id: number): Promise<boolean>;
  
  // Pump operations
  getPumpsByBuildingId(buildingId: number): Promise<Pump[]>;
  getPump(id: number): Promise<Pump | undefined>;
  createPump(pump: InsertPump): Promise<Pump>;
  updatePump(id: number, pump: Partial<Pump>): Promise<Pump | undefined>;
  deletePump(id: number): Promise<boolean>;
  
  // Cooling system operations
  getCoolingSystemsByBuildingId(buildingId: number): Promise<CoolingSystem[]>;
  getCoolingSystem(id: number): Promise<CoolingSystem | undefined>;
  createCoolingSystem(coolingSystem: InsertCoolingSystem): Promise<CoolingSystem>;
  updateCoolingSystem(id: number, coolingSystem: Partial<CoolingSystem>): Promise<CoolingSystem | undefined>;
  deleteCoolingSystem(id: number): Promise<boolean>;
  
  // Heating system operations
  getHeatingSystemsByBuildingId(buildingId: number): Promise<HeatingSystem[]>;
  getHeatingSystem(id: number): Promise<HeatingSystem | undefined>;
  createHeatingSystem(heatingSystem: InsertHeatingSystem): Promise<HeatingSystem>;
  updateHeatingSystem(id: number, heatingSystem: Partial<HeatingSystem>): Promise<HeatingSystem | undefined>;
  deleteHeatingSystem(id: number): Promise<boolean>;
  
  // Zone control operations
  getZoneControlsByBuildingId(buildingId: number): Promise<ZoneControl[]>;
  getZoneControl(id: number): Promise<ZoneControl | undefined>;
  createZoneControl(zoneControl: InsertZoneControl): Promise<ZoneControl>;
  updateZoneControl(id: number, zoneControl: Partial<ZoneControl>): Promise<ZoneControl | undefined>;
  deleteZoneControl(id: number): Promise<boolean>;
  
  // Energy usage operations
  getEnergyUsageByBuildingId(buildingId: number): Promise<EnergyUsage | undefined>;
  createEnergyUsage(energyUsage: InsertEnergyUsage): Promise<EnergyUsage>;
  updateEnergyUsage(id: number, energyUsage: Partial<EnergyUsage>): Promise<EnergyUsage | undefined>;
  
  // Maintenance operations
  getMaintenanceByBuildingId(buildingId: number): Promise<Maintenance | undefined>;
  createMaintenance(maintenance: InsertMaintenance): Promise<Maintenance>;
  updateMaintenance(id: number, maintenance: Partial<Maintenance>): Promise<Maintenance | undefined>;
  
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Document attachment operations
  getDocumentsByBuildingId(buildingId: number): Promise<DocumentAttachment[]>;
  getDocument(id: number): Promise<DocumentAttachment | undefined>;
  createDocument(document: InsertDocumentAttachment): Promise<DocumentAttachment>;
  updateDocument(id: number, document: Partial<DocumentAttachment>): Promise<DocumentAttachment | undefined>;
  deleteDocument(id: number): Promise<boolean>;
  
  // BMS analysis operations
  getBmsAnalysesByBuildingId(buildingId: number): Promise<BmsAnalysis[]>;
  getBmsAnalysesByEquipment(equipmentId: number, equipmentType: string): Promise<BmsAnalysis[]>;
  getBmsAnalysis(id: number): Promise<BmsAnalysis | undefined>;
  createBmsAnalysis(analysis: InsertBmsAnalysis): Promise<BmsAnalysis>;
  updateBmsAnalysis(id: number, analysis: Partial<BmsAnalysis>): Promise<BmsAnalysis | undefined>;
  deleteBmsAnalysis(id: number): Promise<boolean>;
  
  // AHU floor plan operations
  getFloorPlansByAhuId(ahuId: number): Promise<AhuFloorPlan[]>;
  getFloorPlan(id: number): Promise<AhuFloorPlan | undefined>;
  createFloorPlan(floorPlan: InsertAhuFloorPlan): Promise<AhuFloorPlan>;
  updateFloorPlan(id: number, floorPlan: Partial<AhuFloorPlan>): Promise<AhuFloorPlan | undefined>;
  deleteFloorPlan(id: number): Promise<boolean>;
}

// MemStorage is deprecated - DatabaseStorage is the active implementation
export class MemStorage { // implements IStorage {
  private buildings: Map<number, Building>;
  private ahus: Map<number, AirHandlingUnit>;
  private pumps: Map<number, Pump>;
  private coolingSystems: Map<number, CoolingSystem>;
  private heatingSystems: Map<number, HeatingSystem>;
  private zoneControls: Map<number, ZoneControl>;
  private energyUsages: Map<number, EnergyUsage>;
  private maintenances: Map<number, Maintenance>;
  private users: Map<number, User>;
  private documents: Map<number, DocumentAttachment>;
  
  private buildingId: number;
  private ahuId: number;
  private pumpId: number;
  private coolingSystemId: number;
  private heatingSystemId: number;
  private zoneControlId: number;
  private energyUsageId: number;
  private maintenanceId: number;
  private userId: number;
  private documentId: number;

  constructor() {
    this.buildings = new Map();
    this.ahus = new Map();
    this.pumps = new Map();
    this.coolingSystems = new Map();
    this.heatingSystems = new Map();
    this.zoneControls = new Map();
    this.energyUsages = new Map();
    this.maintenances = new Map();
    this.users = new Map();
    this.documents = new Map();
    
    this.buildingId = 1;
    this.ahuId = 1;
    this.pumpId = 1;
    this.coolingSystemId = 1;
    this.heatingSystemId = 1;
    this.zoneControlId = 1;
    this.energyUsageId = 1;
    this.maintenanceId = 1;
    this.userId = 1;
    this.documentId = 1;
    
    // Note: MemStorage is not currently used - DatabaseStorage is the active implementation
    // this.initializeAsync();
  }
  
  private async initializeAsync() {
    try {
      // Add a default user
      await this.createUser({
        username: 'admin',
        password: 'password123',
        name: 'Admin User',
        email: 'admin@example.com'
      });
      
      // Add some sample buildings
      await this.initializeSampleData();
    } catch (error) {
      console.error('Error initializing sample data:', error);
    }
  }
  
  private async initializeSampleData() {
    // Create sample buildings
    const rutledgeTower = await this.createBuilding({
      name: 'Rutledge Tower',
      code: 'RT-101',
      type: 'Medical Office',
      yearBuilt: 1992,
      squareFootage: 127500,
      floors: 12,
      operatingHoursStart: '07:00',
      operatingHoursEnd: '18:00',
      occupantDensity: 'Medium',
      buildingPhoto: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300',
      status: 'Complete'
    });
    
    const mainHospital = await this.createBuilding({
      name: 'Main Hospital',
      code: 'MH-001',
      type: 'Healthcare',
      yearBuilt: 1985,
      squareFootage: 560000,
      floors: 8,
      operatingHoursStart: '00:00',
      operatingHoursEnd: '23:59',
      occupantDensity: 'High',
      buildingPhoto: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
      status: 'Complete'
    });
    
    const researchBuilding = await this.createBuilding({
      name: 'Research Building',
      code: 'RB-201',
      type: 'Laboratory',
      yearBuilt: 2005,
      squareFootage: 78300,
      floors: 5,
      operatingHoursStart: '06:00',
      operatingHoursEnd: '20:00',
      occupantDensity: 'Medium-Low',
      buildingPhoto: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
      status: 'In Progress'
    });
    
    const academicCenter = await this.createBuilding({
      name: 'Academic Center',
      code: 'AC-104',
      type: 'Education',
      yearBuilt: 1998,
      squareFootage: 92450,
      floors: 4,
      operatingHoursStart: '07:30',
      operatingHoursEnd: '22:00',
      occupantDensity: 'High',
      buildingPhoto: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200',
      status: 'Incomplete'
    });
    
    // Create sample AHUs for Rutledge Tower
    await this.createAhu({
      buildingId: rutledgeTower.id,
      ahuId: 'AHU-1',
      manufacturer: 'Trane',
      model: 'IntelliPak™ 40 Ton',
      location: 'Mechanical Room, 12th Floor',
      supplyFanHp: '25',
      returnFanHp: '15',
      designCfm: '18,000',
      actualCfm: '16,500',
      heatingCoilType: 'Hot Water',
      coolingCoilType: 'Chilled Water',
      coilCapacity: '30 Tons',
      filterType: 'MERV 13',
      fanType: 'Centrifugal',
      fanControl: 'VFD',
      systemType: 'VAV System',
      economizer: true,
      mixedAirDampers: true,
      controlSequence: 'DDC',
      temperatureSetpoint: '72°F',
      humiditySetpoint: '45%',
      areasServed: 'Main building zones (Floors 1-4)',
      image: 'https://pixabay.com/get/gcf4edfb048e58d553d4a70a2685d5cc397b4548633063795bfeaebc5c18ac9f2cf9a66107129ca505d20aaaf285f40bc97fb4a96b987c25ba173cc209cc241a2_1280.jpg'
    });
    
    await this.createAhu({
      buildingId: rutledgeTower.id,
      ahuId: 'AHU-2',
      manufacturer: 'York',
      model: 'YST Centrifugal',
      location: 'Mechanical Room, 12th Floor',
      supplyFanHp: '20',
      returnFanHp: '10',
      designCfm: '15,000',
      actualCfm: '14,200',
      heatingCoilType: 'Hot Water',
      coolingCoilType: 'Chilled Water',
      coilCapacity: '25 Tons',
      filterType: 'MERV 13',
      fanType: 'Centrifugal',
      fanControl: 'VFD',
      systemType: 'VAV System',
      economizer: true,
      mixedAirDampers: true,
      controlSequence: 'DDC',
      temperatureSetpoint: '72°F',
      humiditySetpoint: '45%',
      areasServed: 'Office spaces (Floors 5-8)',
      image: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200'
    });
    
    await this.createAhu({
      buildingId: rutledgeTower.id,
      ahuId: 'AHU-3',
      manufacturer: 'Carrier',
      model: '39L Aero',
      location: 'Penthouse Mechanical Room',
      supplyFanHp: '30',
      returnFanHp: '20',
      designCfm: '22,000',
      actualCfm: '21,500',
      heatingCoilType: 'Hot Water',
      coolingCoilType: 'Chilled Water',
      coilCapacity: '40 Tons',
      filterType: 'MERV 14',
      fanType: 'Axial',
      fanControl: 'Constant Speed',
      systemType: 'Constant Volume',
      economizer: false,
      mixedAirDampers: false,
      controlSequence: 'DDC',
      temperatureSetpoint: '70°F',
      humiditySetpoint: '50%',
      areasServed: 'Laboratory spaces (Floors 9-12)',
      image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200'
    });
  }

  // Building operations
  async getBuildings(): Promise<Building[]> {
    return Array.from(this.buildings.values());
  }

  async getBuilding(id: number): Promise<Building | undefined> {
    return this.buildings.get(id);
  }

  async createBuilding(building: InsertBuilding): Promise<Building> {
    const id = this.buildingId++;
    const timestamp = new Date();
    const newBuilding = {
      ...building,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure all optional fields are null instead of undefined
      code: building.code ?? null,
      type: building.type ?? null,
      yearBuilt: building.yearBuilt ?? null,
      squareFootage: building.squareFootage ?? null,
      floors: building.floors ?? null,
      operatingHoursStart: building.operatingHoursStart ?? null,
      operatingHoursEnd: building.operatingHoursEnd ?? null,
      occupantDensity: building.occupantDensity ?? null,
      buildingPhoto: building.buildingPhoto ?? null,
      controlSequence: building.controlSequence ?? null,
      energyOpportunities: building.energyOpportunities ?? null,
      status: building.status ?? null
    };
    this.buildings.set(id, newBuilding);
    return newBuilding;
  }

  async updateBuilding(id: number, building: Partial<Building>): Promise<Building | undefined> {
    const existingBuilding = this.buildings.get(id);
    if (!existingBuilding) return undefined;
    
    const updatedBuilding = {
      ...existingBuilding,
      ...building,
      id,
      updatedAt: new Date()
    };
    this.buildings.set(id, updatedBuilding);
    return updatedBuilding;
  }

  async deleteBuilding(id: number): Promise<boolean> {
    // Delete associated records
    const ahuList = await this.getAhusByBuildingId(id);
    for (const ahu of ahuList) {
      await this.deleteAhu(ahu.id);
    }
    
    const pumpList = await this.getPumpsByBuildingId(id);
    for (const pump of pumpList) {
      await this.deletePump(pump.id);
    }
    
    const coolingList = await this.getCoolingSystemsByBuildingId(id);
    for (const system of coolingList) {
      await this.deleteCoolingSystem(system.id);
    }
    
    const heatingList = await this.getHeatingSystemsByBuildingId(id);
    for (const system of heatingList) {
      await this.deleteHeatingSystem(system.id);
    }
    
    const zoneList = await this.getZoneControlsByBuildingId(id);
    for (const zone of zoneList) {
      await this.deleteZoneControl(zone.id);
    }
    
    const energyUsage = await this.getEnergyUsageByBuildingId(id);
    if (energyUsage) {
      this.energyUsages.delete(energyUsage.id);
    }
    
    const maintenance = await this.getMaintenanceByBuildingId(id);
    if (maintenance) {
      this.maintenances.delete(maintenance.id);
    }
    
    return this.buildings.delete(id);
  }

  // AHU operations
  async getAhusByBuildingId(buildingId: number): Promise<AirHandlingUnit[]> {
    return Array.from(this.ahus.values()).filter(ahu => ahu.buildingId === buildingId);
  }

  async getAhu(id: number): Promise<AirHandlingUnit | undefined> {
    return this.ahus.get(id);
  }

  async createAhu(ahu: InsertAirHandlingUnit): Promise<AirHandlingUnit> {
    const id = this.ahuId++;
    const timestamp = new Date();
    const newAhu = {
      ...ahu,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure undefined fields become null
      controlSequence: ahu.controlSequence ?? null,
      manufacturer: ahu.manufacturer ?? null,
      model: ahu.model ?? null,
      location: ahu.location ?? null,
      supplyFanHp: ahu.supplyFanHp ?? null,
      returnFanHp: ahu.returnFanHp ?? null,
      designCfm: ahu.designCfm ?? null,
      actualCfm: ahu.actualCfm ?? null,
      heatingCoilType: ahu.heatingCoilType ?? null,
      coolingCoilType: ahu.coolingCoilType ?? null,
      coilCapacity: ahu.coilCapacity ?? null,
      filterType: ahu.filterType ?? null,
      fanType: ahu.fanType ?? null,
      fanControl: ahu.fanControl ?? null,
      systemType: ahu.systemType ?? null,
      economizer: ahu.economizer ?? null,
      mixedAirDampers: ahu.mixedAirDampers ?? null,
      temperatureSetpoint: ahu.temperatureSetpoint ?? null,
      humiditySetpoint: ahu.humiditySetpoint ?? null,
      areasServed: ahu.areasServed ?? null,
      image: ahu.image ?? null,
      maintenanceNotes: ahu.maintenanceNotes ?? null,
      operatingSchedule: ahu.operatingSchedule ?? null,
      maintenanceSchedule: ahu.maintenanceSchedule ?? null,
      equipmentSchedule: ahu.equipmentSchedule ?? null,
    };
    this.ahus.set(id, newAhu);
    return newAhu;
  }

  async updateAhu(id: number, ahu: Partial<AirHandlingUnit>): Promise<AirHandlingUnit | undefined> {
    const existingAhu = this.ahus.get(id);
    if (!existingAhu) return undefined;
    
    const updatedAhu = {
      ...existingAhu,
      ...ahu,
      id,
      updatedAt: new Date()
    };
    this.ahus.set(id, updatedAhu);
    return updatedAhu;
  }

  async deleteAhu(id: number): Promise<boolean> {
    return this.ahus.delete(id);
  }

  // Pump operations
  async getPumpsByBuildingId(buildingId: number): Promise<Pump[]> {
    return Array.from(this.pumps.values()).filter(pump => pump.buildingId === buildingId);
  }

  async getPump(id: number): Promise<Pump | undefined> {
    return this.pumps.get(id);
  }

  async createPump(pump: InsertPump): Promise<Pump> {
    const id = this.pumpId++;
    const timestamp = new Date();
    const newPump = {
      ...pump,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure undefined fields become null
      type: pump.type ?? null,
      manufacturer: pump.manufacturer ?? null,
      model: pump.model ?? null,
      horsepower: pump.horsepower ?? null,
      flowRate: pump.flowRate ?? null,
      controlType: pump.controlType ?? null,
      operatingHours: pump.operatingHours ?? null,
      image: pump.image ?? null,
      maintenanceNotes: pump.maintenanceNotes ?? null,
    };
    this.pumps.set(id, newPump);
    return newPump;
  }

  async updatePump(id: number, pump: Partial<Pump>): Promise<Pump | undefined> {
    const existingPump = this.pumps.get(id);
    if (!existingPump) return undefined;
    
    const updatedPump = {
      ...existingPump,
      ...pump,
      id,
      updatedAt: new Date()
    };
    this.pumps.set(id, updatedPump);
    return updatedPump;
  }

  async deletePump(id: number): Promise<boolean> {
    return this.pumps.delete(id);
  }

  // Cooling system operations
  async getCoolingSystemsByBuildingId(buildingId: number): Promise<CoolingSystem[]> {
    return Array.from(this.coolingSystems.values()).filter(system => system.buildingId === buildingId);
  }

  async getCoolingSystem(id: number): Promise<CoolingSystem | undefined> {
    return this.coolingSystems.get(id);
  }

  async createCoolingSystem(coolingSystem: InsertCoolingSystem): Promise<CoolingSystem> {
    const id = this.coolingSystemId++;
    const timestamp = new Date();
    const newCoolingSystem = {
      ...coolingSystem,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure undefined fields become null
      type: coolingSystem.type ?? null,
      capacity: coolingSystem.capacity ?? null,
      efficiencyRating: coolingSystem.efficiencyRating ?? null,
      operatingHours: coolingSystem.operatingHours ?? null,
      fanControl: coolingSystem.fanControl ?? null,
      image: coolingSystem.image ?? null,
      maintenanceNotes: coolingSystem.maintenanceNotes ?? null,
    };
    this.coolingSystems.set(id, newCoolingSystem);
    return newCoolingSystem;
  }

  async updateCoolingSystem(id: number, coolingSystem: Partial<CoolingSystem>): Promise<CoolingSystem | undefined> {
    const existingSystem = this.coolingSystems.get(id);
    if (!existingSystem) return undefined;
    
    const updatedSystem = {
      ...existingSystem,
      ...coolingSystem,
      id,
      updatedAt: new Date()
    };
    this.coolingSystems.set(id, updatedSystem);
    return updatedSystem;
  }

  async deleteCoolingSystem(id: number): Promise<boolean> {
    return this.coolingSystems.delete(id);
  }

  // Heating system operations
  async getHeatingSystemsByBuildingId(buildingId: number): Promise<HeatingSystem[]> {
    return Array.from(this.heatingSystems.values()).filter(system => system.buildingId === buildingId);
  }

  async getHeatingSystem(id: number): Promise<HeatingSystem | undefined> {
    return this.heatingSystems.get(id);
  }

  async createHeatingSystem(heatingSystem: InsertHeatingSystem): Promise<HeatingSystem> {
    const id = this.heatingSystemId++;
    const timestamp = new Date();
    const newHeatingSystem = {
      ...heatingSystem,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure undefined fields become null for all heating system fields
      equipmentType: heatingSystem.equipmentType ?? null,
      manufacturer: heatingSystem.manufacturer ?? null,
      model: heatingSystem.model ?? null,
      capacity: heatingSystem.capacity ?? null,
      capacityUnit: heatingSystem.capacityUnit ?? null,
      locationDetail: heatingSystem.locationDetail ?? null,
      attributes: heatingSystem.attributes ?? null,
      fuelType: heatingSystem.fuelType ?? null,
      efficiency: heatingSystem.efficiency ?? null,
      controlType: heatingSystem.controlType ?? null,
      systemType: heatingSystem.systemType ?? null,
      flowRate: heatingSystem.flowRate ?? null,
      operatingTemp: heatingSystem.operatingTemp ?? null,
      pressureRating: heatingSystem.pressureRating ?? null,
      installationYear: heatingSystem.installationYear ?? null,
      condition: heatingSystem.condition ?? null,
      maintenanceNotes: heatingSystem.maintenanceNotes ?? null,
      serialNumber: heatingSystem.serialNumber ?? null,
      serviceLife: heatingSystem.serviceLife ?? null,
      image: heatingSystem.image ?? null,
    };
    this.heatingSystems.set(id, newHeatingSystem);
    return newHeatingSystem;
  }

  async updateHeatingSystem(id: number, heatingSystem: Partial<HeatingSystem>): Promise<HeatingSystem | undefined> {
    const existingSystem = this.heatingSystems.get(id);
    if (!existingSystem) return undefined;
    
    const updatedSystem = {
      ...existingSystem,
      ...heatingSystem,
      id,
      updatedAt: new Date()
    };
    this.heatingSystems.set(id, updatedSystem);
    return updatedSystem;
  }

  async deleteHeatingSystem(id: number): Promise<boolean> {
    return this.heatingSystems.delete(id);
  }

  // Zone control operations
  async getZoneControlsByBuildingId(buildingId: number): Promise<ZoneControl[]> {
    return Array.from(this.zoneControls.values()).filter(control => control.buildingId === buildingId);
  }

  async getZoneControl(id: number): Promise<ZoneControl | undefined> {
    return this.zoneControls.get(id);
  }

  async createZoneControl(zoneControl: InsertZoneControl): Promise<ZoneControl> {
    const id = this.zoneControlId++;
    const timestamp = new Date();
    const newZoneControl = {
      ...zoneControl,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure undefined fields become null
      maxCfm: zoneControl.maxCfm ?? null,
      minCfm: zoneControl.minCfm ?? null,
      reheatCoil: zoneControl.reheatCoil ?? null,
      coilType: zoneControl.coilType ?? null,
      controlType: zoneControl.controlType ?? null,
      occupancySensor: zoneControl.occupancySensor ?? null,
      maintenanceNotes: zoneControl.maintenanceNotes ?? null,
    };
    this.zoneControls.set(id, newZoneControl);
    return newZoneControl;
  }

  async updateZoneControl(id: number, zoneControl: Partial<ZoneControl>): Promise<ZoneControl | undefined> {
    const existingControl = this.zoneControls.get(id);
    if (!existingControl) return undefined;
    
    const updatedControl = {
      ...existingControl,
      ...zoneControl,
      id,
      updatedAt: new Date()
    };
    this.zoneControls.set(id, updatedControl);
    return updatedControl;
  }

  async deleteZoneControl(id: number): Promise<boolean> {
    return this.zoneControls.delete(id);
  }

  // Energy usage operations
  async getEnergyUsageByBuildingId(buildingId: number): Promise<EnergyUsage | undefined> {
    return Array.from(this.energyUsages.values()).find(usage => usage.buildingId === buildingId);
  }

  async createEnergyUsage(energyUsage: InsertEnergyUsage): Promise<EnergyUsage> {
    const id = this.energyUsageId++;
    const timestamp = new Date();
    const newEnergyUsage = {
      ...energyUsage,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure undefined fields become null
      meteringPoints: energyUsage.meteringPoints ?? null,
      monthlyKwh: energyUsage.monthlyKwh ?? null,
      monthlyMmbtu: energyUsage.monthlyMmbtu ?? null,
      energyBaseline: energyUsage.energyBaseline ?? null,
      temperatureDataPoints: energyUsage.temperatureDataPoints ?? null,
      humidityDataPoints: energyUsage.humidityDataPoints ?? null,
      pressureDataPoints: energyUsage.pressureDataPoints ?? null,
    };
    this.energyUsages.set(id, newEnergyUsage);
    return newEnergyUsage;
  }

  async updateEnergyUsage(id: number, energyUsage: Partial<EnergyUsage>): Promise<EnergyUsage | undefined> {
    const existingUsage = this.energyUsages.get(id);
    if (!existingUsage) return undefined;
    
    const updatedUsage = {
      ...existingUsage,
      ...energyUsage,
      id,
      updatedAt: new Date()
    };
    this.energyUsages.set(id, updatedUsage);
    return updatedUsage;
  }

  // Maintenance operations
  async getMaintenanceByBuildingId(buildingId: number): Promise<Maintenance | undefined> {
    return Array.from(this.maintenances.values()).find(maintenance => maintenance.buildingId === buildingId);
  }

  async createMaintenance(maintenance: InsertMaintenance): Promise<Maintenance> {
    const id = this.maintenanceId++;
    const timestamp = new Date();
    const newMaintenance = {
      ...maintenance,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure undefined fields become null
      maintenanceSchedule: maintenance.maintenanceSchedule ?? null,
      logs: maintenance.logs ?? null,
      knownIssues: maintenance.knownIssues ?? null,
      retrofits: maintenance.retrofits ?? null,
    };
    this.maintenances.set(id, newMaintenance);
    return newMaintenance;
  }

  async updateMaintenance(id: number, maintenance: Partial<Maintenance>): Promise<Maintenance | undefined> {
    const existingMaintenance = this.maintenances.get(id);
    if (!existingMaintenance) return undefined;
    
    const updatedMaintenance = {
      ...existingMaintenance,
      ...maintenance,
      id,
      updatedAt: new Date()
    };
    this.maintenances.set(id, updatedMaintenance);
    return updatedMaintenance;
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = this.userId++;
    const timestamp = new Date();
    const newUser = {
      ...user,
      id,
      createdAt: timestamp,
      updatedAt: timestamp,
      // Ensure undefined fields become null
      name: user.name ?? null,
      email: user.email ?? null,
    };
    this.users.set(id, newUser);
    return newUser;
  }

  // Document attachment operations
  async getDocumentsByBuildingId(buildingId: number): Promise<DocumentAttachment[]> {
    return Array.from(this.documents.values()).filter(doc => doc.buildingId === buildingId);
  }

  async getDocument(id: number): Promise<DocumentAttachment | undefined> {
    return this.documents.get(id);
  }

  async createDocument(document: InsertDocumentAttachment): Promise<DocumentAttachment> {
    const newDocument: DocumentAttachment = {
      id: this.documentId++,
      ...document,
      createdAt: new Date(),
      updatedAt: new Date(),
      // Ensure undefined fields become null
      description: document.description ?? null,
      uploadedAt: document.uploadedAt ?? null,
    };
    this.documents.set(newDocument.id, newDocument);
    return newDocument;
  }

  async updateDocument(id: number, documentData: Partial<DocumentAttachment>): Promise<DocumentAttachment | undefined> {
    const existingDocument = this.documents.get(id);
    if (!existingDocument) return undefined;
    
    const updatedDocument = { ...existingDocument, ...documentData, updatedAt: new Date() };
    this.documents.set(id, updatedDocument);
    return updatedDocument;
  }

  async deleteDocument(id: number): Promise<boolean> {
    return this.documents.delete(id);
  }
}

// Database Storage implementation
export class DatabaseStorage implements IStorage {
  // Building operations
  async getBuildings(): Promise<Building[]> {
    return db.select().from(buildings);
  }
  
  async getBuilding(id: number): Promise<Building | undefined> {
    const [building] = await db.select().from(buildings).where(eq(buildings.id, id));
    return building;
  }
  
  async createBuilding(building: InsertBuilding): Promise<Building> {
    const [newBuilding] = await db.insert(buildings).values(building).returning();
    return newBuilding;
  }
  
  async updateBuilding(id: number, building: Partial<Building>): Promise<Building | undefined> {
    const [updatedBuilding] = await db.update(buildings)
      .set(building)
      .where(eq(buildings.id, id))
      .returning();
    return updatedBuilding;
  }
  
  async deleteBuilding(id: number): Promise<boolean> {
    const result = await db.delete(buildings).where(eq(buildings.id, id));
    return result.rowCount > 0;
  }
  
  // AHU operations
  async getAhusByBuildingId(buildingId: number): Promise<AirHandlingUnit[]> {
    return db.select().from(airHandlingUnits).where(eq(airHandlingUnits.buildingId, buildingId));
  }
  
  async getAhu(id: number): Promise<AirHandlingUnit | undefined> {
    const [ahu] = await db.select().from(airHandlingUnits).where(eq(airHandlingUnits.id, id));
    return ahu;
  }
  
  async createAhu(ahu: InsertAirHandlingUnit): Promise<AirHandlingUnit> {
    const [newAhu] = await db.insert(airHandlingUnits).values(ahu).returning();
    return newAhu;
  }
  
  async updateAhu(id: number, ahu: Partial<AirHandlingUnit>): Promise<AirHandlingUnit | undefined> {
    const [updatedAhu] = await db.update(airHandlingUnits)
      .set(ahu)
      .where(eq(airHandlingUnits.id, id))
      .returning();
    return updatedAhu;
  }
  
  async deleteAhu(id: number): Promise<boolean> {
    const result = await db.delete(airHandlingUnits).where(eq(airHandlingUnits.id, id));
    return result.rowCount > 0;
  }
  
  // Pump operations
  async getPumpsByBuildingId(buildingId: number): Promise<Pump[]> {
    return db.select().from(pumps).where(eq(pumps.buildingId, buildingId));
  }
  
  async getPump(id: number): Promise<Pump | undefined> {
    const [pump] = await db.select().from(pumps).where(eq(pumps.id, id));
    return pump;
  }
  
  async createPump(pump: InsertPump): Promise<Pump> {
    const [newPump] = await db.insert(pumps).values(pump).returning();
    return newPump;
  }
  
  async updatePump(id: number, pump: Partial<Pump>): Promise<Pump | undefined> {
    const [updatedPump] = await db.update(pumps)
      .set(pump)
      .where(eq(pumps.id, id))
      .returning();
    return updatedPump;
  }
  
  async deletePump(id: number): Promise<boolean> {
    const result = await db.delete(pumps).where(eq(pumps.id, id));
    return result.rowCount > 0;
  }
  
  // Cooling system operations
  async getCoolingSystemsByBuildingId(buildingId: number): Promise<CoolingSystem[]> {
    return db.select().from(coolingSystems).where(eq(coolingSystems.buildingId, buildingId));
  }
  
  async getCoolingSystem(id: number): Promise<CoolingSystem | undefined> {
    const [system] = await db.select().from(coolingSystems).where(eq(coolingSystems.id, id));
    return system;
  }
  
  async createCoolingSystem(coolingSystem: InsertCoolingSystem): Promise<CoolingSystem> {
    const [newSystem] = await db.insert(coolingSystems).values(coolingSystem).returning();
    return newSystem;
  }
  
  async updateCoolingSystem(id: number, coolingSystem: Partial<CoolingSystem>): Promise<CoolingSystem | undefined> {
    const [updatedSystem] = await db.update(coolingSystems)
      .set(coolingSystem)
      .where(eq(coolingSystems.id, id))
      .returning();
    return updatedSystem;
  }
  
  async deleteCoolingSystem(id: number): Promise<boolean> {
    const result = await db.delete(coolingSystems).where(eq(coolingSystems.id, id));
    return result.rowCount > 0;
  }
  
  // Heating system operations
  async getHeatingSystemsByBuildingId(buildingId: number): Promise<HeatingSystem[]> {
    return db.select().from(heatingSystems).where(eq(heatingSystems.buildingId, buildingId));
  }
  
  async getHeatingSystem(id: number): Promise<HeatingSystem | undefined> {
    const [system] = await db.select().from(heatingSystems).where(eq(heatingSystems.id, id));
    return system;
  }
  
  async createHeatingSystem(heatingSystem: InsertHeatingSystem): Promise<HeatingSystem> {
    const [newSystem] = await db.insert(heatingSystems).values(heatingSystem).returning();
    return newSystem;
  }
  
  async updateHeatingSystem(id: number, heatingSystem: Partial<HeatingSystem>): Promise<HeatingSystem | undefined> {
    const [updatedSystem] = await db.update(heatingSystems)
      .set(heatingSystem)
      .where(eq(heatingSystems.id, id))
      .returning();
    return updatedSystem;
  }
  
  async deleteHeatingSystem(id: number): Promise<boolean> {
    const result = await db.delete(heatingSystems).where(eq(heatingSystems.id, id));
    return result.rowCount > 0;
  }
  
  // Zone control operations
  async getZoneControlsByBuildingId(buildingId: number): Promise<ZoneControl[]> {
    return db.select().from(zoneControls).where(eq(zoneControls.buildingId, buildingId));
  }
  
  async getZoneControl(id: number): Promise<ZoneControl | undefined> {
    const [control] = await db.select().from(zoneControls).where(eq(zoneControls.id, id));
    return control;
  }
  
  async createZoneControl(zoneControl: InsertZoneControl): Promise<ZoneControl> {
    const [newControl] = await db.insert(zoneControls).values(zoneControl).returning();
    return newControl;
  }
  
  async updateZoneControl(id: number, zoneControl: Partial<ZoneControl>): Promise<ZoneControl | undefined> {
    const [updatedControl] = await db.update(zoneControls)
      .set(zoneControl)
      .where(eq(zoneControls.id, id))
      .returning();
    return updatedControl;
  }
  
  async deleteZoneControl(id: number): Promise<boolean> {
    const result = await db.delete(zoneControls).where(eq(zoneControls.id, id));
    return result.rowCount > 0;
  }
  
  // Energy usage operations
  async getEnergyUsageByBuildingId(buildingId: number): Promise<EnergyUsage | undefined> {
    const [usage] = await db.select().from(energyUsage).where(eq(energyUsage.buildingId, buildingId));
    return usage;
  }
  
  async createEnergyUsage(energyUsageData: InsertEnergyUsage): Promise<EnergyUsage> {
    const [newUsage] = await db.insert(energyUsage).values(energyUsageData).returning();
    return newUsage;
  }
  
  async updateEnergyUsage(id: number, energyUsageData: Partial<EnergyUsage>): Promise<EnergyUsage | undefined> {
    const [updatedUsage] = await db.update(energyUsage)
      .set(energyUsageData)
      .where(eq(energyUsage.id, id))
      .returning();
    return updatedUsage;
  }
  
  // Maintenance operations
  async getMaintenanceByBuildingId(buildingId: number): Promise<Maintenance | undefined> {
    const [data] = await db.select().from(maintenance).where(eq(maintenance.buildingId, buildingId));
    return data;
  }
  
  async createMaintenance(maintenanceData: InsertMaintenance): Promise<Maintenance> {
    const [newData] = await db.insert(maintenance).values(maintenanceData).returning();
    return newData;
  }
  
  async updateMaintenance(id: number, maintenanceData: Partial<Maintenance>): Promise<Maintenance | undefined> {
    const [updatedData] = await db.update(maintenance)
      .set(maintenanceData)
      .where(eq(maintenance.id, id))
      .returning();
    return updatedData;
  }
  
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  
  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  // Document attachment operations
  async getDocumentsByBuildingId(buildingId: number): Promise<DocumentAttachment[]> {
    return db.select().from(documentAttachments).where(eq(documentAttachments.buildingId, buildingId));
  }

  async getDocument(id: number): Promise<DocumentAttachment | undefined> {
    const results = await db.select().from(documentAttachments).where(eq(documentAttachments.id, id));
    return results[0];
  }

  async createDocument(documentData: InsertDocumentAttachment): Promise<DocumentAttachment> {
    const [newDocument] = await db.insert(documentAttachments).values(documentData).returning();
    return newDocument;
  }

  async updateDocument(id: number, documentData: Partial<DocumentAttachment>): Promise<DocumentAttachment | undefined> {
    const results = await db.update(documentAttachments)
      .set({ ...documentData, updatedAt: new Date() })
      .where(eq(documentAttachments.id, id))
      .returning();
    return results[0];
  }

  async deleteDocument(id: number): Promise<boolean> {
    const result = await db.delete(documentAttachments).where(eq(documentAttachments.id, id));
    return result.rowCount > 0;
  }

  // BMS analysis operations
  async getBmsAnalysesByBuildingId(buildingId: number): Promise<BmsAnalysis[]> {
    return db.select().from(bmsAnalysis).where(eq(bmsAnalysis.buildingId, buildingId));
  }

  async getBmsAnalysesByEquipment(equipmentId: number, equipmentType: string): Promise<BmsAnalysis[]> {
    return db.select().from(bmsAnalysis).where(
      and(
        eq(bmsAnalysis.assignedEquipmentId, equipmentId),
        eq(bmsAnalysis.assignedEquipmentType, equipmentType)
      )
    );
  }

  async getBmsAnalysis(id: number): Promise<BmsAnalysis | undefined> {
    const results = await db.select().from(bmsAnalysis).where(eq(bmsAnalysis.id, id));
    return results[0];
  }

  async createBmsAnalysis(analysisData: InsertBmsAnalysis): Promise<BmsAnalysis> {
    const [newAnalysis] = await db.insert(bmsAnalysis).values(analysisData).returning();
    return newAnalysis;
  }

  async updateBmsAnalysis(id: number, analysisData: Partial<BmsAnalysis>): Promise<BmsAnalysis | undefined> {
    const results = await db.update(bmsAnalysis)
      .set({ ...analysisData, updatedAt: new Date() })
      .where(eq(bmsAnalysis.id, id))
      .returning();
    return results[0];
  }

  async deleteBmsAnalysis(id: number): Promise<boolean> {
    const result = await db.delete(bmsAnalysis).where(eq(bmsAnalysis.id, id));
    return result.rowCount > 0;
  }

  // AHU floor plan operations
  async getFloorPlansByAhuId(ahuId: number): Promise<AhuFloorPlan[]> {
    return db.select().from(ahuFloorPlans).where(eq(ahuFloorPlans.ahuId, ahuId));
  }

  async getFloorPlan(id: number): Promise<AhuFloorPlan | undefined> {
    const results = await db.select().from(ahuFloorPlans).where(eq(ahuFloorPlans.id, id));
    return results[0];
  }

  async createFloorPlan(floorPlanData: InsertAhuFloorPlan): Promise<AhuFloorPlan> {
    const [newFloorPlan] = await db.insert(ahuFloorPlans).values(floorPlanData).returning();
    return newFloorPlan;
  }

  async updateFloorPlan(id: number, floorPlanData: Partial<AhuFloorPlan>): Promise<AhuFloorPlan | undefined> {
    const results = await db.update(ahuFloorPlans)
      .set({ ...floorPlanData, updatedAt: new Date() })
      .where(eq(ahuFloorPlans.id, id))
      .returning();
    return results[0];
  }

  async deleteFloorPlan(id: number): Promise<boolean> {
    const result = await db.delete(ahuFloorPlans).where(eq(ahuFloorPlans.id, id));
    return result.rowCount > 0;
  }
}

// Use Database Storage instead of MemStorage
export const storage = new DatabaseStorage();
