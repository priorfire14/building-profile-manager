import { BuildingContextData } from "../llm/buildingContext";

interface ChatResponse {
  answer: string;
  suggestions?: string[];
  dataSource: string;
}

export function processLocalChat(message: string, buildingData: BuildingContextData): ChatResponse {
  const query = message.toLowerCase();
  const building = buildingData.building;
  const equipment = buildingData.equipment;
  const operations = buildingData.operations;

  // HVAC Equipment Questions
  if (query.includes('hvac') || query.includes('equipment') || query.includes('systems')) {
    let answer = `${building.name} has the following HVAC equipment:\n\n`;
    
    if (equipment.ahus.length > 0) {
      answer += `**Air Handling Units (${equipment.ahus.length} units):**\n`;
      equipment.ahus.forEach((ahu, index) => {
        answer += `• AHU ${ahu.ahuId}: ${ahu.manufacturer || 'Unknown'} ${ahu.model || ''}\n`;
        if (ahu.location) answer += `  Location: ${ahu.location}\n`;
        if (ahu.designCfm) answer += `  Capacity: ${ahu.designCfm} CFM\n`;
      });
      answer += '\n';
    }

    if (equipment.pumps.length > 0) {
      answer += `**Pump Systems (${equipment.pumps.length} pumps):**\n`;
      equipment.pumps.forEach((pump) => {
        answer += `• Pump ${pump.pumpId}: ${pump.type || 'Unknown type'}\n`;
        if (pump.horsepower) answer += `  Power: ${pump.horsepower} HP\n`;
        if (pump.flowRate) answer += `  Flow Rate: ${pump.flowRate}\n`;
      });
      answer += '\n';
    }

    if (equipment.coolingSystems.length > 0) {
      answer += `**Cooling Systems (${equipment.coolingSystems.length} systems):**\n`;
      equipment.coolingSystems.forEach((system) => {
        answer += `• ${system.equipmentId}: ${system.type || 'Cooling system'}\n`;
        if (system.capacity) answer += `  Capacity: ${system.capacity}\n`;
        if (system.efficiencyRating) answer += `  Efficiency: ${system.efficiencyRating}\n`;
      });
      answer += '\n';
    }

    if (equipment.heatingSystems.length > 0) {
      answer += `**Heating Systems (${equipment.heatingSystems.length} systems):**\n`;
      equipment.heatingSystems.forEach((system) => {
        answer += `• ${system.equipmentId}: ${system.fuelType || 'Heating system'}\n`;
        if (system.capacity) answer += `  Capacity: ${system.capacity}\n`;
        if (system.efficiency) answer += `  Efficiency: ${system.efficiency}\n`;
      });
    }

    return {
      answer: answer.trim(),
      suggestions: ['Tell me about energy usage', 'What maintenance is needed?', 'Show building details'],
      dataSource: 'building_database'
    };
  }

  // AHU specific questions
  if (query.includes('ahu') || query.includes('air handling') || query.includes('air handler')) {
    if (equipment.ahus.length === 0) {
      return {
        answer: `No Air Handling Units are currently recorded for ${building.name}.`,
        suggestions: ['Show all equipment', 'Tell me about building details'],
        dataSource: 'building_database'
      };
    }

    let answer = `${building.name} has ${equipment.ahus.length} Air Handling Units:\n\n`;
    equipment.ahus.forEach((ahu, index) => {
      answer += `**AHU ${index + 1} (${ahu.ahuId}):**\n`;
      answer += `• Manufacturer: ${ahu.manufacturer || 'Not specified'}\n`;
      answer += `• Model: ${ahu.model || 'Not specified'}\n`;
      answer += `• Location: ${ahu.location || 'Not specified'}\n`;
      if (ahu.designCfm) answer += `• Design CFM: ${ahu.designCfm}\n`;
      if (ahu.actualCfm) answer += `• Actual CFM: ${ahu.actualCfm}\n`;
      if (ahu.systemType) answer += `• System Type: ${ahu.systemType}\n`;
      if (ahu.areasServed) answer += `• Areas Served: ${ahu.areasServed}\n`;
      answer += '\n';
    });

    return {
      answer: answer.trim(),
      suggestions: ['Show pump systems', 'Tell me about cooling systems', 'What about heating?'],
      dataSource: 'building_database'
    };
  }

  // Building details questions
  if (query.includes('building') || query.includes('details') || query.includes('information') || query.includes('about')) {
    let answer = `**${building.name} Details:**\n\n`;
    answer += `• Building Code: ${building.code || 'Not specified'}\n`;
    answer += `• Type: ${building.type || 'Not specified'}\n`;
    answer += `• Year Built: ${building.yearBuilt || 'Not specified'}\n`;
    if (building.squareFootage) answer += `• Square Footage: ${building.squareFootage.toLocaleString()} sq ft\n`;
    answer += `• Floors: ${building.floors || 'Not specified'}\n`;
    if (building.operatingHoursStart && building.operatingHoursEnd) {
      answer += `• Operating Hours: ${building.operatingHoursStart} - ${building.operatingHoursEnd}\n`;
    }
    if (building.occupantDensity) answer += `• Occupant Density: ${building.occupantDensity}\n`;
    answer += `• Status: ${building.status || 'Not specified'}\n`;

    if (building.energyOpportunities) {
      answer += `\n**Energy Opportunities:**\n${building.energyOpportunities}`;
    }

    return {
      answer: answer.trim(),
      suggestions: ['Show HVAC equipment', 'Tell me about energy usage', 'What maintenance is needed?'],
      dataSource: 'building_database'
    };
  }

  // Energy usage questions
  if (query.includes('energy') || query.includes('usage') || query.includes('consumption') || query.includes('kwh') || query.includes('mmbtu')) {
    if (!operations.energyUsage) {
      return {
        answer: `No energy usage data is currently available for ${building.name}. You can add this information in the Energy Usage tab.`,
        suggestions: ['Show building details', 'Tell me about equipment', 'What maintenance is needed?'],
        dataSource: 'building_database'
      };
    }

    const energy = operations.energyUsage;
    let answer = `**Energy Usage for ${building.name}:**\n\n`;
    if (energy.meteringPoints) answer += `• Metering Points: ${energy.meteringPoints}\n`;
    if (energy.monthlyKwh) answer += `• Monthly kWh: ${energy.monthlyKwh}\n`;
    if (energy.monthlyMmbtu) answer += `• Monthly MMBTU: ${energy.monthlyMmbtu}\n`;
    if (energy.energyBaseline) answer += `• Energy Baseline: ${energy.energyBaseline}\n`;
    
    answer += '\n**Available Data Points:**\n';
    answer += `• Temperature Data: ${energy.temperatureDataPoints ? 'Available' : 'Not available'}\n`;
    answer += `• Humidity Data: ${energy.humidityDataPoints ? 'Available' : 'Not available'}\n`;
    answer += `• Pressure Data: ${energy.pressureDataPoints ? 'Available' : 'Not available'}\n`;

    return {
      answer: answer.trim(),
      suggestions: ['Show HVAC equipment', 'Tell me about maintenance', 'Show building details'],
      dataSource: 'building_database'
    };
  }

  // Maintenance questions
  if (query.includes('maintenance') || query.includes('repair') || query.includes('service') || query.includes('issue')) {
    if (!operations.maintenance) {
      return {
        answer: `No maintenance records are currently available for ${building.name}. You can add maintenance information in the Maintenance tab.`,
        suggestions: ['Show HVAC equipment', 'Tell me about energy usage', 'Show building details'],
        dataSource: 'building_database'
      };
    }

    const maint = operations.maintenance;
    let answer = `**Maintenance Information for ${building.name}:**\n\n`;
    
    if (maint.knownIssues) {
      answer += `**Known Issues:**\n${maint.knownIssues}\n\n`;
    }
    
    if (maint.retrofits) {
      answer += `**Retrofits:**\n${maint.retrofits}\n\n`;
    }
    
    answer += `• Maintenance Schedule: ${maint.maintenanceSchedule ? 'Defined' : 'Not defined'}\n`;
    answer += `• Maintenance Logs: ${maint.logs ? 'Available' : 'Not available'}\n`;

    return {
      answer: answer.trim(),
      suggestions: ['Show HVAC equipment', 'Tell me about energy usage', 'Show building details'],
      dataSource: 'building_database'
    };
  }

  // Cooling/Heating specific questions
  if (query.includes('cooling') || query.includes('chiller') || query.includes('ac') || query.includes('air conditioning')) {
    if (equipment.coolingSystems.length === 0) {
      return {
        answer: `No cooling systems are currently recorded for ${building.name}.`,
        suggestions: ['Show all HVAC equipment', 'Tell me about heating systems'],
        dataSource: 'building_database'
      };
    }

    let answer = `**Cooling Systems for ${building.name}:**\n\n`;
    equipment.coolingSystems.forEach((system, index) => {
      answer += `**System ${index + 1} (${system.equipmentId}):**\n`;
      answer += `• Type: ${system.type || 'Not specified'}\n`;
      if (system.capacity) answer += `• Capacity: ${system.capacity}\n`;
      if (system.efficiencyRating) answer += `• Efficiency Rating: ${system.efficiencyRating}\n`;
      if (system.operatingHours) answer += `• Operating Hours: ${system.operatingHours}\n`;
      if (system.fanControl) answer += `• Fan Control: ${system.fanControl}\n`;
      answer += '\n';
    });

    return {
      answer: answer.trim(),
      suggestions: ['Tell me about heating systems', 'Show AHUs', 'Show pump systems'],
      dataSource: 'building_database'
    };
  }

  if (query.includes('heating') || query.includes('boiler') || query.includes('heat pump') || query.includes('furnace')) {
    if (equipment.heatingSystems.length === 0) {
      return {
        answer: `No heating systems are currently recorded for ${building.name}.`,
        suggestions: ['Show all HVAC equipment', 'Tell me about cooling systems'],
        dataSource: 'building_database'
      };
    }

    let answer = `**Heating Systems for ${building.name}:**\n\n`;
    equipment.heatingSystems.forEach((system, index) => {
      answer += `**System ${index + 1} (${system.equipmentId}):**\n`;
      if (system.capacity) answer += `• Capacity: ${system.capacity}\n`;
      answer += `• Fuel Type: ${system.fuelType || 'Not specified'}\n`;
      if (system.efficiency) answer += `• Efficiency: ${system.efficiency}\n`;
      if (system.controlType) answer += `• Control Type: ${system.controlType}\n`;
      answer += '\n';
    });

    return {
      answer: answer.trim(),
      suggestions: ['Tell me about cooling systems', 'Show AHUs', 'Show pump systems'],
      dataSource: 'building_database'
    };
  }

  // Default response with building overview
  const totalEquipment = equipment.ahus.length + equipment.pumps.length + 
                         equipment.coolingSystems.length + equipment.heatingSystems.length + 
                         equipment.zoneControls.length;

  return {
    answer: `I can help you with information about ${building.name}. This building has ${totalEquipment} pieces of HVAC equipment recorded, including ${equipment.ahus.length} AHUs, ${equipment.pumps.length} pumps, ${equipment.coolingSystems.length} cooling systems, and ${equipment.heatingSystems.length} heating systems.\n\nWhat would you like to know more about?`,
    suggestions: [
      'Show HVAC equipment details',
      'Tell me about building information', 
      'What about energy usage?',
      'Show maintenance information'
    ],
    dataSource: 'building_database'
  };
}