import { apiRequest } from "./queryClient";
import ExcelJS from 'exceljs';

export async function generateExcelReport(buildingId: number) {
  try {
    // Fetch all building data needed for the report
    const response = await apiRequest("GET", `/api/buildings/${buildingId}/export`);
    const data = await response.json();
    
    // Create a new workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Building Profile Manager';
    workbook.lastModifiedBy = 'Building Profile Manager';
    workbook.created = new Date();
    workbook.modified = new Date();
    
    // Add building info worksheet
    const buildingWorksheet = workbook.addWorksheet('Building Information');
    buildingWorksheet.columns = [
      { header: 'Property', key: 'property', width: 30 },
      { header: 'Value', key: 'value', width: 50 }
    ];
    
    // Add building data
    const buildingRows = [
      { property: 'Name', value: data.building.name || 'N/A' },
      { property: 'Code', value: data.building.code || 'N/A' },
      { property: 'Type', value: data.building.type || 'N/A' },
      { property: 'Year Built', value: data.building.yearBuilt || 'N/A' },
      { property: 'Square Footage', value: data.building.squareFootage || 'N/A' },
      { property: 'Floors', value: data.building.floors || 'N/A' },
      { property: 'Operating Hours Start', value: data.building.operatingHoursStart || 'N/A' },
      { property: 'Operating Hours End', value: data.building.operatingHoursEnd || 'N/A' },
      { property: 'Occupant Density', value: data.building.occupantDensity || 'N/A' },
      { property: 'Control Sequence', value: data.building.controlSequence || 'N/A' },
      { property: 'Biggest Energy Opportunity/Issues', value: data.building.energyOpportunities || 'N/A' },
      { property: 'Status', value: data.building.status || 'N/A' }
    ];
    buildingWorksheet.addRows(buildingRows);
    
    // Add AHU worksheet
    if (data.equipmentSystems.airHandlingUnits && data.equipmentSystems.airHandlingUnits.length > 0) {
      const ahuWorksheet = workbook.addWorksheet('Air Handling Units');
      ahuWorksheet.columns = [
        { header: 'AHU ID', key: 'ahuId', width: 15 },
        { header: 'Manufacturer', key: 'manufacturer', width: 20 },
        { header: 'Model', key: 'model', width: 20 },
        { header: 'Location', key: 'location', width: 30 },
        { header: 'Supply Fan HP', key: 'supplyFanHp', width: 15 },
        { header: 'Return Fan HP', key: 'returnFanHp', width: 15 },
        { header: 'Design CFM', key: 'designCfm', width: 15 },
        { header: 'Actual CFM', key: 'actualCfm', width: 15 },
        { header: 'Heating Coil Type', key: 'heatingCoilType', width: 20 },
        { header: 'Cooling Coil Type', key: 'coolingCoilType', width: 20 },
        { header: 'Fan Control', key: 'fanControl', width: 15 },
        { header: 'Economizer', key: 'economizer', width: 15 },
        { header: 'Areas Served', key: 'areasServed', width: 30 }
      ];
      
      // Add AHU data
      data.equipmentSystems.airHandlingUnits.forEach((ahu: any) => {
        ahuWorksheet.addRow({
          ahuId: ahu.ahuId || 'N/A',
          manufacturer: ahu.manufacturer || 'N/A',
          model: ahu.model || 'N/A',
          location: ahu.location || 'N/A',
          supplyFanHp: ahu.supplyFanHp || 'N/A',
          returnFanHp: ahu.returnFanHp || 'N/A',
          designCfm: ahu.designCfm || 'N/A',
          actualCfm: ahu.actualCfm || 'N/A',
          heatingCoilType: ahu.heatingCoilType || 'N/A',
          coolingCoilType: ahu.coolingCoilType || 'N/A',
          fanControl: ahu.fanControl || 'N/A',
          economizer: ahu.economizer ? 'Yes' : 'No',
          areasServed: ahu.areasServed || 'N/A'
        });
      });
    }
    
    // Add Pump Systems worksheet
    if (data.equipmentSystems.pumps && data.equipmentSystems.pumps.length > 0) {
      const pumpWorksheet = workbook.addWorksheet('Pump Systems');
      pumpWorksheet.columns = [
        { header: 'Pump ID', key: 'pumpId', width: 15 },
        { header: 'Type', key: 'type', width: 20 },
        { header: 'Manufacturer', key: 'manufacturer', width: 20 },
        { header: 'Model', key: 'model', width: 20 },
        { header: 'GPM', key: 'gpm', width: 15 },
        { header: 'Head', key: 'head', width: 15 },
        { header: 'Motor HP', key: 'motorHp', width: 15 },
        { header: 'Operating Hours', key: 'operatingHours', width: 20 }
      ];
      
      // Add pump data
      data.equipmentSystems.pumps.forEach((pump: any) => {
        pumpWorksheet.addRow({
          pumpId: pump.pumpId || 'N/A',
          type: pump.type || 'N/A',
          manufacturer: pump.manufacturer || 'N/A',
          model: pump.model || 'N/A',
          gpm: pump.flowRate || pump.gpm || 'N/A',  // Handle both field names
          head: pump.head || 'N/A',
          motorHp: pump.horsepower || pump.motorHp || 'N/A',  // Handle both field names
          operatingHours: pump.operatingHours || 'N/A'
        });
      });
    }
    
    // Add Cooling Systems worksheet
    if (data.equipmentSystems.coolingSystems && data.equipmentSystems.coolingSystems.length > 0) {
      const coolingWorksheet = workbook.addWorksheet('Cooling Systems');
      coolingWorksheet.columns = [
        { header: 'Equipment ID', key: 'equipmentId', width: 15 },
        { header: 'Type', key: 'type', width: 20 },
        { header: 'Capacity', key: 'capacity', width: 15 },
        { header: 'Efficiency Rating', key: 'efficiencyRating', width: 20 },
        { header: 'Fan Control', key: 'fanControl', width: 20 },
        { header: 'Operating Hours', key: 'operatingHours', width: 20 }
      ];
      
      // Add cooling system data
      data.equipmentSystems.coolingSystems.forEach((system: any) => {
        coolingWorksheet.addRow({
          equipmentId: system.equipmentId || 'N/A',
          type: system.type || 'N/A',
          capacity: system.capacity || 'N/A',
          efficiencyRating: system.efficiencyRating || 'N/A',
          fanControl: system.fanControl || 'N/A',
          operatingHours: system.operatingHours || 'N/A'
        });
      });
    }
    
    // Add Heating Systems worksheet
    if (data.equipmentSystems.heatingSystems && data.equipmentSystems.heatingSystems.length > 0) {
      const heatingWorksheet = workbook.addWorksheet('Heating Systems');
      heatingWorksheet.columns = [
        { header: 'Equipment ID', key: 'equipmentId', width: 15 },
        { header: 'Control Type', key: 'controlType', width: 20 },
        { header: 'Capacity', key: 'capacity', width: 15 },
        { header: 'Fuel Type', key: 'fuelType', width: 20 },
        { header: 'Efficiency', key: 'efficiency', width: 15 }
      ];
      
      // Add heating system data
      data.equipmentSystems.heatingSystems.forEach((system: any) => {
        heatingWorksheet.addRow({
          equipmentId: system.equipmentId || 'N/A',
          controlType: system.controlType || 'N/A',
          capacity: system.capacity || 'N/A',
          fuelType: system.fuelType || 'N/A',
          efficiency: system.efficiency || 'N/A'
        });
      });
    }
    
    // Add Zone Controls worksheet
    if (data.equipmentSystems.zoneControls && data.equipmentSystems.zoneControls.length > 0) {
      const zoneWorksheet = workbook.addWorksheet('Zone Controls');
      zoneWorksheet.columns = [
        { header: 'VAV ID', key: 'vavId', width: 15 },
        { header: 'Control Type', key: 'controlType', width: 20 },
        { header: 'Max CFM', key: 'maxCfm', width: 15 },
        { header: 'Min CFM', key: 'minCfm', width: 15 },
        { header: 'Reheat Coil', key: 'reheatCoil', width: 15 },
        { header: 'Coil Type', key: 'coilType', width: 20 },
        { header: 'Occupancy Sensor', key: 'occupancySensor', width: 20 }
      ];
      
      // Add zone control data
      data.equipmentSystems.zoneControls.forEach((zone: any) => {
        zoneWorksheet.addRow({
          vavId: zone.vavId || 'N/A',
          controlType: zone.controlType || 'N/A',
          maxCfm: zone.maxCfm || 'N/A',
          minCfm: zone.minCfm || 'N/A',
          reheatCoil: zone.reheatCoil ? 'Yes' : 'No',
          coilType: zone.coilType || 'N/A',
          occupancySensor: zone.occupancySensor ? 'Yes' : 'No'
        });
      });
    }
    
    // Add Energy Usage worksheet if available
    if (data.energyUsage) {
      const energyWorksheet = workbook.addWorksheet('Energy Usage');
      energyWorksheet.columns = [
        { header: 'Property', key: 'property', width: 30 },
        { header: 'Value', key: 'value', width: 50 }
      ];
      
      // Add energy usage data with fallbacks to handle different field names
      const energyRows = [
        { property: 'Metering Points', value: data.energyUsage.meteringPoints || 'N/A' },
        { property: 'Annual Electricity (kWh)', value: data.energyUsage.annualElectricityKwh || data.energyUsage.electricityUsage || 'N/A' },
        { property: 'Annual Natural Gas (therms)', value: data.energyUsage.annualNaturalGasTherms || data.energyUsage.naturalGasUsage || 'N/A' },
        { property: 'Annual Water (gallons)', value: data.energyUsage.annualWaterGallons || data.energyUsage.waterUsage || 'N/A' },
        { property: 'Energy Star Score', value: data.energyUsage.energyStarScore || data.energyUsage.energyStar || 'N/A' },
        { property: 'EUI', value: data.energyUsage.eui || 'N/A' },
        { property: 'Energy Savings Opportunities', value: data.energyUsage.savingsOpportunities || data.energyUsage.savingsOpportunity || 'N/A' }
      ];
      energyWorksheet.addRows(energyRows);
    }
    
    // Add Maintenance worksheet if available
    if (data.maintenance) {
      const maintenanceWorksheet = workbook.addWorksheet('Maintenance');
      maintenanceWorksheet.columns = [
        { header: 'Property', key: 'property', width: 30 },
        { header: 'Value', key: 'value', width: 50 }
      ];
      
      // Add maintenance data
      const maintenanceRows = [
        { property: 'Preventive Maintenance Schedule', value: data.maintenance.preventiveMaintenanceSchedule || 'N/A' },
        { property: 'Last Major Renovation', value: data.maintenance.lastMajorRenovation || 'N/A' },
        { property: 'Building Automation System', value: data.maintenance.buildingAutomationSystem || 'N/A' },
        { property: 'Known Issues', value: data.maintenance.knownIssues || 'N/A' },
        { property: 'Emergency Contacts', value: data.maintenance.emergencyContacts || 'N/A' }
      ];
      maintenanceWorksheet.addRows(maintenanceRows);
    }
    
    // Generate Excel file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    
    // Trigger download
    const fileName = `${data.building.name.replace(/\s+/g, '-')}_Building_Profile.xlsx`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    return true;
  } catch (error) {
    console.error("Error generating Excel report:", error);
    throw error;
  }
}

// In a real application, we would use the ExcelJS library to create a proper Excel file
// The implementation would look something like this:

/*
import ExcelJS from 'exceljs';

export async function generateExcelReport(buildingId: number) {
  // Fetch building data
  const response = await apiRequest("GET", `/api/buildings/${buildingId}/export`);
  const data = await response.json();
  
  // Create a new workbook
  const workbook = new ExcelJS.Workbook();
  
  // Add building info worksheet
  const buildingWorksheet = workbook.addWorksheet('Building Information');
  buildingWorksheet.columns = [
    { header: 'Property', key: 'property', width: 30 },
    { header: 'Value', key: 'value', width: 50 }
  ];
  
  // Add building data
  const buildingRows = [
    { property: 'Name', value: data.building.name },
    { property: 'Code', value: data.building.code },
    { property: 'Type', value: data.building.type },
    { property: 'Year Built', value: data.building.yearBuilt },
    { property: 'Square Footage', value: data.building.squareFootage },
    { property: 'Floors', value: data.building.floors },
    { property: 'Operating Hours', value: `${data.building.operatingHoursStart} - ${data.building.operatingHoursEnd}` },
    { property: 'Status', value: data.building.status }
  ];
  buildingWorksheet.addRows(buildingRows);
  
  // Add AHU worksheet
  if (data.equipmentSystems.airHandlingUnits.length > 0) {
    const ahuWorksheet = workbook.addWorksheet('Air Handling Units');
    ahuWorksheet.columns = [
      { header: 'AHU ID', key: 'ahuId', width: 15 },
      { header: 'Manufacturer & Model', key: 'model', width: 30 },
      { header: 'Location', key: 'location', width: 30 },
      { header: 'Supply Fan HP', key: 'supplyFanHp', width: 15 },
      { header: 'Return Fan HP', key: 'returnFanHp', width: 15 },
      { header: 'Design CFM', key: 'designCfm', width: 15 },
      { header: 'Actual CFM', key: 'actualCfm', width: 15 },
      { header: 'Heating Coil Type', key: 'heatingCoilType', width: 20 },
      { header: 'Cooling Coil Type', key: 'coolingCoilType', width: 20 },
      { header: 'Fan Control', key: 'fanControl', width: 15 },
      { header: 'Economizer', key: 'economizer', width: 15 },
      { header: 'Areas Served', key: 'areasServed', width: 30 }
    ];
    
    // Add AHU data
    data.equipmentSystems.airHandlingUnits.forEach(ahu => {
      ahuWorksheet.addRow({
        ahuId: ahu.ahuId,
        model: `${ahu.manufacturer} ${ahu.model}`,
        location: ahu.location,
        supplyFanHp: ahu.supplyFanHp,
        returnFanHp: ahu.returnFanHp,
        designCfm: ahu.designCfm,
        actualCfm: ahu.actualCfm,
        heatingCoilType: ahu.heatingCoilType,
        coolingCoilType: ahu.coolingCoilType,
        fanControl: ahu.fanControl,
        economizer: ahu.economizer ? 'Yes' : 'No',
        areasServed: ahu.areasServed
      });
    });
  }
  
  // Add similar worksheets for other systems (pumps, cooling, heating, zones)
  
  // Generate Excel file
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = window.URL.createObjectURL(blob);
  
  // Trigger download
  const fileName = `${data.building.name.replace(/\s+/g, '-')}_Building_Profile.xlsx`;
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  return true;
}
*/
