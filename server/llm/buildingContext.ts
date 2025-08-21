import { DatabaseStorage } from "../storage";
import { 
  Building, 
  AirHandlingUnit, 
  Pump, 
  CoolingSystem, 
  HeatingSystem, 
  ZoneControl, 
  EnergyUsage, 
  Maintenance 
} from "@shared/schema";

const storage = new DatabaseStorage();

export interface BuildingContextData {
  building: Building;
  equipment: {
    ahus: AirHandlingUnit[];
    pumps: Pump[];
    coolingSystems: CoolingSystem[];
    heatingSystems: HeatingSystem[];
    zoneControls: ZoneControl[];
  };
  operations: {
    energyUsage?: EnergyUsage;
    maintenance?: Maintenance;
  };
}

export async function getBuildingContextData(buildingId: number): Promise<BuildingContextData | null> {
  try {
    // Get building info
    const building = await storage.getBuilding(buildingId);
    if (!building) return null;

    // Get all equipment data
    const [ahus, pumps, coolingSystems, heatingSystems, zoneControls] = await Promise.all([
      storage.getAhusByBuildingId(buildingId),
      storage.getPumpsByBuildingId(buildingId),
      storage.getCoolingSystemsByBuildingId(buildingId),
      storage.getHeatingSystemsByBuildingId(buildingId),
      storage.getZoneControlsByBuildingId(buildingId)
    ]);

    // Get operations data
    const [energyUsage, maintenance] = await Promise.all([
      storage.getEnergyUsageByBuildingId(buildingId),
      storage.getMaintenanceByBuildingId(buildingId)
    ]);

    return {
      building,
      equipment: {
        ahus,
        pumps,
        coolingSystems,
        heatingSystems,
        zoneControls
      },
      operations: {
        energyUsage,
        maintenance
      }
    };
  } catch (error) {
    console.error("Error fetching building context:", error);
    return null;
  }
}

export function formatBuildingContextForAI(data: BuildingContextData): string {
  const { building, equipment, operations } = data;

  let context = `# Building Information
Name: ${building.name}
Code: ${building.code || 'Not specified'}
Type: ${building.type || 'Not specified'}
Year Built: ${building.yearBuilt || 'Not specified'}
Square Footage: ${building.squareFootage ? building.squareFootage.toLocaleString() : 'Not specified'}
Floors: ${building.floors || 'Not specified'}
Operating Hours: ${building.operatingHoursStart && building.operatingHoursEnd ? 
  `${building.operatingHoursStart} - ${building.operatingHoursEnd}` : 'Not specified'}
Occupant Density: ${building.occupantDensity || 'Not specified'}
Control Sequence: ${building.controlSequence || 'Not specified'}
Energy Opportunities: ${building.energyOpportunities || 'Not specified'}
Status: ${building.status || 'Not specified'}

`;

  // Add equipment information
  if (equipment.ahus.length > 0) {
    context += `## Air Handling Units (${equipment.ahus.length} units)
`;
    equipment.ahus.forEach((ahu, index) => {
      context += `AHU ${index + 1}:
- ID: ${ahu.ahuId}
- Manufacturer: ${ahu.manufacturer || 'Not specified'}
- Model: ${ahu.model || 'Not specified'}
- Location: ${ahu.location || 'Not specified'}
- Supply Fan HP: ${ahu.supplyFanHp || 'Not specified'}
- Return Fan HP: ${ahu.returnFanHp || 'Not specified'}
- Design CFM: ${ahu.designCfm || 'Not specified'}
- Actual CFM: ${ahu.actualCfm || 'Not specified'}
- Heating Coil Type: ${ahu.heatingCoilType || 'Not specified'}
- Cooling Coil Type: ${ahu.coolingCoilType || 'Not specified'}
- System Type: ${ahu.systemType || 'Not specified'}
- Areas Served: ${ahu.areasServed || 'Not specified'}

`;
    });
  }

  if (equipment.pumps.length > 0) {
    context += `## Pump Systems (${equipment.pumps.length} pumps)
`;
    equipment.pumps.forEach((pump, index) => {
      context += `Pump ${index + 1}:
- ID: ${pump.pumpId}
- Type: ${pump.type || 'Not specified'}
- Manufacturer: ${pump.manufacturer || 'Not specified'}
- Model: ${pump.model || 'Not specified'}
- Horsepower: ${pump.horsepower || 'Not specified'}
- Flow Rate: ${pump.flowRate || 'Not specified'}
- Control Type: ${pump.controlType || 'Not specified'}
- Operating Hours: ${pump.operatingHours || 'Not specified'}

`;
    });
  }

  if (equipment.coolingSystems.length > 0) {
    context += `## Cooling Systems (${equipment.coolingSystems.length} systems)
`;
    equipment.coolingSystems.forEach((system, index) => {
      context += `Cooling System ${index + 1}:
- Equipment ID: ${system.equipmentId}
- Type: ${system.type || 'Not specified'}
- Capacity: ${system.capacity || 'Not specified'}
- Efficiency Rating: ${system.efficiencyRating || 'Not specified'}
- Operating Hours: ${system.operatingHours || 'Not specified'}
- Fan Control: ${system.fanControl || 'Not specified'}

`;
    });
  }

  if (equipment.heatingSystems.length > 0) {
    context += `## Heating Systems (${equipment.heatingSystems.length} systems)
`;
    equipment.heatingSystems.forEach((system, index) => {
      context += `Heating System ${index + 1}:
- Equipment ID: ${system.equipmentId}
- Capacity: ${system.capacity || 'Not specified'}
- Fuel Type: ${system.fuelType || 'Not specified'}
- Efficiency: ${system.efficiency || 'Not specified'}
- Control Type: ${system.controlType || 'Not specified'}

`;
    });
  }

  if (equipment.zoneControls.length > 0) {
    context += `## Zone Controls (${equipment.zoneControls.length} zones)
`;
    equipment.zoneControls.forEach((zone, index) => {
      context += `Zone Control ${index + 1}:
- VAV ID: ${zone.vavId}
- Max CFM: ${zone.maxCfm || 'Not specified'}
- Min CFM: ${zone.minCfm || 'Not specified'}
- Reheat Coil: ${zone.reheatCoil ? 'Yes' : 'No'}
- Coil Type: ${zone.coilType || 'Not specified'}
- Control Type: ${zone.controlType || 'Not specified'}
- Occupancy Sensor: ${zone.occupancySensor ? 'Yes' : 'No'}

`;
    });
  }

  // Add energy usage information
  if (operations.energyUsage) {
    const energy = operations.energyUsage;
    context += `## Energy Usage
- Metering Points: ${energy.meteringPoints || 'Not specified'}
- Monthly kWh: ${energy.monthlyKwh || 'Not specified'}
- Monthly MMBTU: ${energy.monthlyMmbtu || 'Not specified'}
- Energy Baseline: ${energy.energyBaseline || 'Not specified'}
- Temperature Data Points: ${energy.temperatureDataPoints ? 'Available' : 'Not available'}
- Humidity Data Points: ${energy.humidityDataPoints ? 'Available' : 'Not available'}
- Pressure Data Points: ${energy.pressureDataPoints ? 'Available' : 'Not available'}

`;
  }

  // Add maintenance information
  if (operations.maintenance) {
    const maint = operations.maintenance;
    context += `## Maintenance Information
- Known Issues: ${maint.knownIssues || 'None specified'}
- Retrofits: ${maint.retrofits || 'None specified'}
- Schedule: ${maint.maintenanceSchedule ? 'Defined' : 'Not defined'}
- Logs: ${maint.logs ? 'Available' : 'Not available'}

`;
  }

  return context;
}