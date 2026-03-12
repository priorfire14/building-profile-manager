import OpenAI from "openai";
import { 
  AirHandlingUnit, 
  Pump, 
  CoolingSystem, 
  HeatingSystem, 
  ZoneControl,
  InsertBmsAnalysis,
  EquipmentType
} from "@shared/schema";

const openai = new OpenAI({ 
  baseURL: "https://api.x.ai/v1", 
  apiKey: process.env.XAI_API_KEY 
});

export interface BMSAnalysisResult {
  equipmentMatches: EquipmentMatch[];
  detectedIssues: DetectedIssue[];
  operationalData: OperationalData[];
  alarmData: AlarmData[];
  analysisText: string;
  confidence: number;
}

export interface EquipmentMatch {
  equipmentId: string;
  equipmentType: EquipmentType;
  matchedDatabaseId?: number;
  confidence: number;
  location?: string;
}

export interface DetectedIssue {
  equipmentId: string;
  issueType: 'performance' | 'alarm' | 'efficiency' | 'mechanical';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  recommendation?: string;
  confidence: number;
}

export interface OperationalData {
  equipmentId: string;
  parameter: string;
  value: string;
  unit?: string;
  status: 'normal' | 'warning' | 'alarm';
}

export interface AlarmData {
  equipmentId: string;
  alarmType: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  active: boolean;
}

export class BMSAnalysisService {
  
  /**
   * Analyze a BMS screenshot using XAI GROK vision model
   */
  async analyzeBMSScreenshot(
    base64Image: string, 
    buildingEquipment: {
      ahus: AirHandlingUnit[];
      pumps: Pump[];
      coolingSystems: CoolingSystem[];
      heatingSystems: HeatingSystem[];
      zoneControls: ZoneControl[];
    }
  ): Promise<BMSAnalysisResult> {
    
    // Create equipment context for AI
    const equipmentContext = this.buildEquipmentContext(buildingEquipment);
    
    const systemPrompt = `You are an expert HVAC systems analyst specializing in Building Management System (BMS) interface analysis. 

Your task is to analyze BMS screenshots and extract:
1. Equipment identification (AHU, pumps, cooling, heating, VAV/zone controls)
2. Operational issues and alarms
3. Performance data (temperatures, pressures, valve positions, CFM, etc.)
4. Equipment efficiency problems

CONTEXT - Known equipment in this building:
${equipmentContext}

ANALYSIS RULES:
- Match equipment IDs from screenshot to known database equipment when possible
- Identify operational issues like: valve stuck (0% position but calling for cooling/heating), temperature anomalies, alarm conditions
- Extract numerical data: temperatures, pressures, CFM, valve positions, setpoints
- Assess equipment performance and efficiency
- Rate confidence 0-100 for each finding

Respond with valid JSON in this exact format:
{
  "equipmentMatches": [
    {
      "equipmentId": "AHU-01", 
      "equipmentType": "ahu",
      "matchedDatabaseId": 123,
      "confidence": 95,
      "location": "Mechanical Room"
    }
  ],
  "detectedIssues": [
    {
      "equipmentId": "AHU-01",
      "issueType": "performance", 
      "severity": "high",
      "description": "Chilled water valve at 0% but discharge air temp 45°F indicates valve failure",
      "recommendation": "Check valve actuator and position feedback",
      "confidence": 90
    }
  ],
  "operationalData": [
    {
      "equipmentId": "AHU-01",
      "parameter": "Discharge Air Temp",
      "value": "45",
      "unit": "°F",
      "status": "warning"
    }
  ],
  "alarmData": [
    {
      "equipmentId": "AHU-01", 
      "alarmType": "High Temperature",
      "description": "Zone temperature alarm active",
      "severity": "medium",
      "active": true
    }
  ],
  "analysisText": "Detailed analysis summary...",
  "confidence": 85
}`;

    try {
      const response = await openai.chat.completions.create({
        model: "grok-2-vision-1212",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this BMS screenshot for equipment status, operational data, alarms, and potential issues. Focus on HVAC equipment performance and identify any operational problems."
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              }
            ],
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000,
      });

      const analysisText = response.choices[0].message.content;
      if (!analysisText) {
        throw new Error("No analysis result received from AI");
      }

      const result = JSON.parse(analysisText) as BMSAnalysisResult;
      
      // Validate and enhance the result
      return this.validateAndEnhanceResult(result, buildingEquipment);

    } catch (error) {
      console.error("Error analyzing BMS screenshot:", error);
      throw new Error(`BMS analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create equipment context string for AI prompt
   */
  private buildEquipmentContext(equipment: {
    ahus: AirHandlingUnit[];
    pumps: Pump[];
    coolingSystems: CoolingSystem[];
    heatingSystems: HeatingSystem[];
    zoneControls: ZoneControl[];
  }): string {
    let context = "BUILDING EQUIPMENT DATABASE:\n\n";
    
    if (equipment.ahus.length > 0) {
      context += "AIR HANDLING UNITS:\n";
      equipment.ahus.forEach(ahu => {
        context += `- ${ahu.ahuId} (ID: ${ahu.id}): ${ahu.manufacturer || 'Unknown'} ${ahu.model || ''} at ${ahu.location || 'Unknown location'}\n`;
      });
      context += "\n";
    }

    if (equipment.pumps.length > 0) {
      context += "PUMPS:\n";
      equipment.pumps.forEach(pump => {
        context += `- ${pump.pumpId} (ID: ${pump.id}): ${pump.type || ''} ${pump.manufacturer || 'Unknown'} ${pump.model || ''}\n`;
      });
      context += "\n";
    }

    if (equipment.coolingSystems.length > 0) {
      context += "COOLING SYSTEMS:\n";
      equipment.coolingSystems.forEach(cooling => {
        context += `- ${cooling.equipmentId} (ID: ${cooling.id}): ${cooling.type || ''} ${cooling.capacity || ''}\n`;
      });
      context += "\n";
    }

    if (equipment.heatingSystems.length > 0) {
      context += "HEATING SYSTEMS:\n";
      equipment.heatingSystems.forEach(heating => {
        context += `- ${heating.equipmentId} (ID: ${heating.id}): ${heating.equipmentType || ''} ${heating.manufacturer || ''}\n`;
      });
      context += "\n";
    }

    if (equipment.zoneControls.length > 0) {
      context += "ZONE CONTROLS:\n";
      equipment.zoneControls.forEach(zone => {
        context += `- ${zone.vavId} (ID: ${zone.id}): Max CFM ${zone.maxCfm || 'Unknown'}\n`;
      });
      context += "\n";
    }

    return context;
  }

  /**
   * Validate AI result and enhance with equipment matching
   */
  private validateAndEnhanceResult(
    result: BMSAnalysisResult, 
    buildingEquipment: {
      ahus: AirHandlingUnit[];
      pumps: Pump[];
      coolingSystems: CoolingSystem[];
      heatingSystems: HeatingSystem[];
      zoneControls: ZoneControl[];
    }
  ): BMSAnalysisResult {
    
    // Enhance equipment matches with database IDs
    result.equipmentMatches = result.equipmentMatches.map(match => {
      let databaseId = match.matchedDatabaseId;
      
      if (!databaseId) {
        // Try to find matching equipment in database
        switch (match.equipmentType) {
          case 'ahu':
            const ahu = buildingEquipment.ahus.find(a => 
              a.ahuId.toLowerCase().includes(match.equipmentId.toLowerCase()) ||
              match.equipmentId.toLowerCase().includes(a.ahuId.toLowerCase())
            );
            if (ahu) databaseId = ahu.id;
            break;
          case 'pump':
            const pump = buildingEquipment.pumps.find(p => 
              p.pumpId.toLowerCase().includes(match.equipmentId.toLowerCase()) ||
              match.equipmentId.toLowerCase().includes(p.pumpId.toLowerCase())
            );
            if (pump) databaseId = pump.id;
            break;
          case 'cooling':
            const cooling = buildingEquipment.coolingSystems.find(c => 
              c.equipmentId.toLowerCase().includes(match.equipmentId.toLowerCase()) ||
              match.equipmentId.toLowerCase().includes(c.equipmentId.toLowerCase())
            );
            if (cooling) databaseId = cooling.id;
            break;
          case 'heating':
            const heating = buildingEquipment.heatingSystems.find(h => 
              h.equipmentId.toLowerCase().includes(match.equipmentId.toLowerCase()) ||
              match.equipmentId.toLowerCase().includes(h.equipmentId.toLowerCase())
            );
            if (heating) databaseId = heating.id;
            break;
          case 'zone':
            const zone = buildingEquipment.zoneControls.find(z => 
              z.vavId.toLowerCase().includes(match.equipmentId.toLowerCase()) ||
              match.equipmentId.toLowerCase().includes(z.vavId.toLowerCase())
            );
            if (zone) databaseId = zone.id;
            break;
        }
      }
      
      return { ...match, matchedDatabaseId: databaseId };
    });

    // Ensure confidence is within valid range
    result.confidence = Math.max(0, Math.min(100, result.confidence));
    
    // Validate arrays exist
    result.equipmentMatches = result.equipmentMatches || [];
    result.detectedIssues = result.detectedIssues || [];
    result.operationalData = result.operationalData || [];
    result.alarmData = result.alarmData || [];
    result.analysisText = result.analysisText || "Analysis completed";

    return result;
  }

  /**
   * Convert analysis result to database format
   */
  createBmsAnalysisRecord(
    buildingId: number,
    documentId: number,
    analysisResult: BMSAnalysisResult,
    assignedEquipmentId?: number,
    assignedEquipmentType?: string
  ): InsertBmsAnalysis {
    return {
      buildingId,
      documentId,
      equipmentMatches: analysisResult.equipmentMatches,
      detectedIssues: analysisResult.detectedIssues,
      operationalData: analysisResult.operationalData,
      alarmData: analysisResult.alarmData,
      analysisText: analysisResult.analysisText,
      confidence: analysisResult.confidence,
      assignedEquipmentId: assignedEquipmentId || null,
      assignedEquipmentType: (assignedEquipmentType || null) as "ahu" | "pump" | "cooling" | "heating" | "zone" | null | undefined,
      reviewStatus: "pending"
    };
  }
}

export const bmsAnalysisService = new BMSAnalysisService();