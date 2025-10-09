import OpenAI from "openai";

// Initialize xAI client using the existing API key
const openai = new OpenAI({ 
  baseURL: "https://api.x.ai/v1", 
  apiKey: process.env.XAI_API_KEY 
});

export interface EquipmentClassificationResult {
  type: 'ahu' | 'pump' | 'cooling' | 'heating' | 'zone' | 'other';
  confidence: number;
  reasoning: string;
  suggestedFields: {
    ahuId?: string;
    equipmentId?: string;
    location?: string;
    manufacturer?: string;
    model?: string;
    capacity?: number;
    capacityUnit?: string;
    description?: string;
    // Schedule-specific fields
    operatingSchedule?: any;
    maintenanceSchedule?: any;
    equipmentSchedule?: any;
    // Additional AHU fields from schedules
    supplyFanHp?: string;
    returnFanHp?: string;
    designCfm?: string;
    actualCfm?: string;
    heatingCoilType?: string;
    coolingCoilType?: string;
    coilCapacity?: string;
    filterType?: string;
    fanType?: string;
    fanControl?: string;
    systemType?: string;
    economizer?: boolean;
    mixedAirDampers?: boolean;
    controlSequence?: string;
    temperatureSetpoint?: string;
    humiditySetpoint?: string;
    areasServed?: string;
  };
}

export class AIEquipmentClassifier {
  
  /**
   * Classify a single piece of equipment using AI
   */
  async classifyEquipment(equipmentText: string, context?: string): Promise<EquipmentClassificationResult> {
    try {
      const prompt = this.buildClassificationPrompt(equipmentText, context);
      
      const response = await openai.chat.completions.create({
        model: "grok-2-1212",
        messages: [
          {
            role: "system",
            content: this.getSystemPrompt()
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1 // Low temperature for consistent classification
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        type: result.type || 'other',
        confidence: Math.max(0, Math.min(1, result.confidence || 0)),
        reasoning: result.reasoning || 'No reasoning provided',
        suggestedFields: result.suggestedFields || {}
      };
      
    } catch (error) {
      console.error('Error in AI equipment classification:', error);
      
      // Fallback to rule-based classification
      return this.fallbackClassification(equipmentText);
    }
  }
  
  /**
   * Classify multiple equipment items in bulk
   */
  async classifyBulkEquipment(equipmentItems: string[]): Promise<EquipmentClassificationResult[]> {
    try {
      const bulkPrompt = this.buildBulkClassificationPrompt(equipmentItems);
      
      const response = await openai.chat.completions.create({
        model: "grok-2-1212",
        messages: [
          {
            role: "system",
            content: this.getBulkSystemPrompt()
          },
          {
            role: "user",
            content: bulkPrompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return result.classifications || equipmentItems.map(() => this.fallbackClassification(''));
      
    } catch (error) {
      console.error('Error in bulk AI equipment classification:', error);
      
      // Fallback to individual classification using rule-based approach
      return equipmentItems.map(item => this.fallbackClassification(item));
    }
  }
  
  private getSystemPrompt(): string {
    return `You are an expert HVAC equipment classifier. Your job is to analyze equipment descriptions and classify them into the correct categories.

CLASSIFICATION CATEGORIES:
1. "ahu" - Air Handling Units: All air movement and conditioning equipment including:
   - Air Handling Units (AHUs)
   - Roof Top Units (RTUs) 
   - Package Units
   - Exhaust Fans (ALL types)
   - Supply Fans
   - Return Fans
   - AC Units (ALL air conditioning units)
   - Split Systems
   - Package Heat Pumps
   - Make-up Air Units
   - Fan Coil Units
   - Unit Heaters with fans
   - VAV units
   - Any equipment that moves or conditions air

2. "pump" - Pumps: All fluid circulation equipment including:
   - Water pumps (any type)
   - Circulation pumps
   - Booster pumps
   - Fire pumps
   - Sump pumps
   - Chilled water pumps
   - Hot water pumps
   - Condenser water pumps

3. "cooling" - Cooling Systems: Equipment that provides cooling without air movement:
   - Chillers
   - Cooling Towers
   - Condensers (standalone)
   - Evaporators (standalone)
   - Refrigeration equipment
   - DX coils (standalone)

4. "heating" - Heating Systems: Equipment that provides heating without air movement:
   - Boilers
   - Furnaces (without fans)
   - Steam generators
   - Radiators
   - Baseboard heaters
   - Electric heating elements

5. "zone" - Zone Controls: Controls and terminal equipment:
   - Thermostats
   - Dampers
   - VAV boxes (control aspect)
   - Zone sensors

6. "other" - Anything that doesn't fit the above categories

CRITICAL RULES:
- ALL exhaust fans, supply fans, return fans → "ahu"
- ALL AC units, air conditioners, heat pumps → "ahu" 
- ALL equipment with "fan" in the description → "ahu"
- Package units, RTUs, split systems → "ahu"
- If equipment both heats/cools AND moves air → "ahu"

Always provide high confidence (0.8+) for clear cases and explain your reasoning.`;
  }
  
  private getBulkSystemPrompt(): string {
    return `You are an expert HVAC equipment classifier. Analyze the list of equipment and classify each item.

Use the same classification rules as the single equipment classifier:
- "ahu" for all air movement equipment (fans, AC units, RTUs, etc.)
- "pump" for fluid circulation equipment
- "cooling" for standalone cooling equipment
- "heating" for standalone heating equipment  
- "zone" for controls and terminal equipment
- "other" for unrecognized equipment

Return a JSON object with a "classifications" array containing results for each equipment item in order.`;
  }
  
  private buildClassificationPrompt(equipmentText: string, context?: string): string {
    let prompt = `Classify this HVAC equipment and extract ALL available data from equipment schedules:\n\nEquipment: ${equipmentText}`;
    
    if (context) {
      prompt += `\n\nContext: ${context}`;
    }
    
    prompt += `\n\nProvide a comprehensive JSON response with ALL available fields:
{
  "type": "ahu|pump|cooling|heating|zone|other",
  "confidence": 0.0-1.0,
  "reasoning": "explanation for classification",
  "suggestedFields": {
    "ahuId": "equipment identifier",
    "equipmentId": "equipment identifier", 
    "location": "where it's located",
    "manufacturer": "brand/manufacturer",
    "model": "model number",
    "capacity": numeric_value,
    "capacityUnit": "cfm|ton|hp|gpm|btu|kw",
    "description": "clean description",
    
    // Extract ALL AHU schedule data if available:
    "supplyFanHp": "supply fan horsepower",
    "returnFanHp": "return fan horsepower", 
    "designCfm": "design CFM value",
    "actualCfm": "actual CFM value",
    "heatingCoilType": "heating coil type",
    "coolingCoilType": "cooling coil type",
    "coilCapacity": "coil capacity",
    "filterType": "filter type/MERV rating",
    "fanType": "fan type (FC, belt-driven, etc)",
    "fanControl": "fan control method (VFD, etc)",
    "systemType": "system type (VAV, CAV, etc)",
    "economizer": true/false,
    "mixedAirDampers": true/false,
    "controlSequence": "control sequence description",
    "temperatureSetpoint": "temperature setpoint",
    "humiditySetpoint": "humidity setpoint",
    "areasServed": "areas/zones served",
    
    // Extract schedule information:
    "operatingSchedule": {
      "monday": "operating hours",
      "tuesday": "operating hours",
      // ... other days
      "description": "schedule description"
    },
    "maintenanceSchedule": {
      "frequency": "monthly/quarterly/annual",
      "tasks": ["task1", "task2"],
      "description": "maintenance schedule details"
    },
    "equipmentSchedule": {
      "description": "any equipment schedule info",
      "notes": "equipment scheduling notes"
    }
  }
}

IMPORTANT: Extract EVERY piece of data you can find, even if it's in abbreviated form on a schedule drawing. Leave fields undefined (don't include them) if not found.`;
    
    return prompt;
  }
  
  private buildBulkClassificationPrompt(equipmentItems: string[]): string {
    let prompt = `Classify these HVAC equipment items and extract ALL available data from equipment schedules:\n\n`;
    
    equipmentItems.forEach((item, index) => {
      prompt += `${index + 1}. ${item}\n`;
    });
    
    prompt += `\n\nProvide a comprehensive JSON response with ALL available fields for each item:
{
  "classifications": [
    {
      "type": "ahu|pump|cooling|heating|zone|other",
      "confidence": 0.0-1.0,
      "reasoning": "explanation",
      "suggestedFields": {
        "ahuId": "equipment ID",
        "location": "location",
        "manufacturer": "manufacturer",
        "model": "model",
        "supplyFanHp": "supply fan HP",
        "returnFanHp": "return fan HP",
        "designCfm": "design CFM",
        "actualCfm": "actual CFM",
        "heatingCoilType": "heating coil type",
        "coolingCoilType": "cooling coil type",
        "coilCapacity": "coil capacity",
        "filterType": "filter type",
        "fanType": "fan type",
        "fanControl": "fan control",
        "systemType": "system type",
        "economizer": true/false,
        "mixedAirDampers": true/false,
        "controlSequence": "control sequence",
        "temperatureSetpoint": "temp setpoint",
        "humiditySetpoint": "humidity setpoint",
        "areasServed": "areas served",
        "operatingSchedule": {...},
        "maintenanceSchedule": {...},
        "equipmentSchedule": {...}
        // Include any other fields you can extract
      }
    }
  ]
}

IMPORTANT: Extract EVERY piece of data from equipment schedules. Include schedule information, all technical specs, and operational details.`;
    
    return prompt;
  }
  
  private fallbackClassification(equipmentText: string): EquipmentClassificationResult {
    const text = equipmentText.toLowerCase();
    
    // AHU patterns - includes all air movement equipment
    const ahuPatterns = [
      /air.*handling.*unit/i, /\bahu\b/i, /roof.*top.*unit/i, /\brtu\b/i,
      /rooftop/i, /packaged.*unit/i, /hvac.*unit/i, /unit.*heater/i,
      /blower/i, /commercial.*unit/i, /split.*system/i, /make.*up.*air/i,
      /\bmau\b/i, /fan.*coil/i, /ventilat/i, /exhaust.*fan/i, /supply.*fan/i,
      /return.*fan/i, /air.*handler/i, /\bfan\b/i, /air.*condition/i, /\ba\/c\b/i,
      /heat.*pump/i, /package.*heat/i, /vav.*unit/i, /terminal.*unit/i
    ];
    
    // Pump patterns
    const pumpPatterns = [
      /\bpump\b/i, /circulation/i, /booster/i, /centrifugal/i,
      /chilled.*water.*pump/i, /hot.*water.*pump/i, /condenser.*water.*pump/i,
      /fire.*pump/i, /sump.*pump/i, /well.*pump/i
    ];
    
    // Cooling patterns (standalone cooling equipment)
    const coolingPatterns = [
      /chiller/i, /cooling.*tower/i, /condenser(?!.*pump)/i, /refriger/i,
      /dx.*coil(?!.*unit)/i, /evaporator(?!.*unit)/i
    ];
    
    // Heating patterns (standalone heating equipment)  
    const heatingPatterns = [
      /boiler/i, /furnace(?!.*fan)/i, /steam.*generat/i,
      /radiator/i, /baseboard/i, /electric.*heat(?!.*pump)/i
    ];
    
    // Check patterns in priority order
    if (ahuPatterns.some(pattern => pattern.test(text))) {
      return {
        type: 'ahu',
        confidence: 0.8,
        reasoning: 'Matched AHU/air movement equipment pattern',
        suggestedFields: { equipmentId: this.extractId(equipmentText) }
      };
    }
    
    if (pumpPatterns.some(pattern => pattern.test(text))) {
      return {
        type: 'pump',
        confidence: 0.8,
        reasoning: 'Matched pump equipment pattern',
        suggestedFields: { equipmentId: this.extractId(equipmentText) }
      };
    }
    
    if (coolingPatterns.some(pattern => pattern.test(text))) {
      return {
        type: 'cooling',
        confidence: 0.7,
        reasoning: 'Matched cooling system pattern',
        suggestedFields: { equipmentId: this.extractId(equipmentText) }
      };
    }
    
    if (heatingPatterns.some(pattern => pattern.test(text))) {
      return {
        type: 'heating',
        confidence: 0.7,
        reasoning: 'Matched heating system pattern',
        suggestedFields: { equipmentId: this.extractId(equipmentText) }
      };
    }
    
    // Default to AHU for unknown equipment per user's requirements
    return {
      type: 'ahu',
      confidence: 0.5,
      reasoning: 'Default classification - treating as AHU per system requirements',
      suggestedFields: { equipmentId: this.extractId(equipmentText) }
    };
  }
  
  private extractId(text: string): string {
    // Try to extract an equipment ID from the text
    const idMatch = text.match(/([A-Z]+[-_]?\d+|[A-Z]{2,}\d*|\d+[A-Z]+)/i);
    return idMatch?.[0] || 'UNKNOWN';
  }
}