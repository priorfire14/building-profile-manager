import type { AirHandlingUnit, Pump, CoolingSystem, HeatingSystem } from '@shared/schema';
import { spawn } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { AIEquipmentClassifier } from './services/aiEquipmentClassifier';

// ES module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface ParsedEquipment {
  ahus: Partial<AirHandlingUnit>[];
  pumps: Partial<Pump>[];
  coolingSystems: Partial<CoolingSystem>[];
  heatingSystems: Partial<HeatingSystem>[];
  errors: string[];
}

export class PDFEquipmentParser {
  private aiClassifier: AIEquipmentClassifier;
  
  constructor() {
    this.aiClassifier = new AIEquipmentClassifier();
  }
  
  // Test method to verify parsing logic with sample text
  testParseEquipment(sampleText: string): ParsedEquipment {
    return this.extractEquipment(sampleText);
  }
  async parsePDF(buffer: Buffer): Promise<ParsedEquipment> {
    try {
      if (!buffer || buffer.length === 0) {
        throw new Error('Invalid PDF buffer provided');
      }
      
      console.log(`Parsing PDF buffer of size: ${buffer.length} bytes`);
      
      // Try to extract structured table data first
      const tableData = await this.extractTableData(buffer);
      
      if (tableData.equipment && tableData.equipment.length > 0) {
        console.log(`Found ${tableData.equipment.length} equipment items from tables, using structured data`);
        return await this.processStructuredEquipment(tableData.equipment);
      }
      
      // Fallback to text-based extraction if no tables found
      console.log('No tables found, falling back to text extraction');
      const text = await this.extractTextFallback(buffer);
      console.log(`Extracted text length: ${text.length} characters`);
      
      const equipment = await this.extractEquipmentWithAI(text);
      console.log(`Found equipment: ${equipment.ahus.length} AHUs, ${equipment.pumps.length} pumps, ${equipment.coolingSystems.length} cooling, ${equipment.heatingSystems.length} heating`);
      
      return equipment;
    } catch (error) {
      console.error('PDF parsing error:', error);
      throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Extract structured table data from PDF using pdfplumber
   */
  private async extractTableData(buffer: Buffer): Promise<any> {
    return new Promise((resolve, reject) => {
      const tempPath = join('/tmp', `pdf_${Date.now()}.pdf`);
      
      try {
        writeFileSync(tempPath, buffer);
      } catch (error) {
        reject(new Error(`Failed to write temp file: ${(error as Error).message}`));
        return;
      }

      const scriptPath = join(__dirname, 'extractScheduleTables.py');
      const python = spawn('python3', [scriptPath, tempPath]);

      let output = '';
      let error = '';

      python.stdout.on('data', (data) => {
        output += data.toString();
      });

      python.stderr.on('data', (data) => {
        error += data.toString();
      });

      python.on('close', (code) => {
        try {
          unlinkSync(tempPath);
        } catch (e) {
          // Ignore cleanup errors
        }

        if (code !== 0) {
          reject(new Error(`PDF table extraction failed: ${error}`));
        } else {
          try {
            const result = JSON.parse(output);
            resolve(result);
          } catch (parseError) {
            reject(new Error(`Failed to parse Python output: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`));
          }
        }
      });

      python.on('error', (err) => {
        try {
          unlinkSync(tempPath);
        } catch (e) {
          // Ignore cleanup errors
        }
        reject(new Error(`Failed to start Python process: ${err.message}`));
      });
    });
  }

  /**
   * Process structured equipment data directly from tables
   */
  private async processStructuredEquipment(equipmentData: any[]): Promise<ParsedEquipment> {
    const result: ParsedEquipment = {
      ahus: [],
      pumps: [],
      coolingSystems: [],
      heatingSystems: [],
      errors: []
    };

    for (const item of equipmentData) {
      try {
        // Format equipment data as a descriptive string for AI classification
        const description = Object.entries(item)
          .filter(([key, value]) => !key.startsWith('_') && !key.startsWith('col_') && value)
          .map(([key, value]) => `${key}: ${value}`)
          .join(', ');
        
        if (!description) continue;

        // Use AI to classify and enhance the equipment
        const classification = await this.aiClassifier.classifyEquipment(description);
        
        // Merge table data with AI suggestions
        const enhanced = {
          ...item,
          ...classification.suggestedFields
        };
        
        console.log(`Classified equipment from table as ${classification.type}: ${item.ahuId || item.equipmentId || item.symbol || 'unknown'}`);
        
        // Add to appropriate category
        switch (classification.type) {
          case 'ahu':
            result.ahus.push(this.createAHU(enhanced));
            break;
          case 'pump':
            result.pumps.push(this.createPump(enhanced));
            break;
          case 'cooling':
            result.coolingSystems.push(this.createCoolingSystem(enhanced));
            break;
          case 'heating':
            result.heatingSystems.push(this.createHeatingSystem(enhanced));
            break;
          default:
            result.ahus.push(this.createAHU(enhanced));
            break;
        }
      } catch (error) {
        result.errors.push(`Failed to process equipment: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    return result;
  }

  /**
   * Fallback text extraction for non-tabular PDFs
   */
  private async extractTextFallback(buffer: Buffer): Promise<string> {
    return new Promise((resolve, reject) => {
      console.log(`Creating temp file for PDF of size: ${buffer.length}`);
      
      // Save buffer to temporary file
      const tempPath = join('/tmp', `pdf_${Date.now()}.pdf`);
      
      try {
        writeFileSync(tempPath, buffer);
        console.log(`Temp file created at: ${tempPath}`);
      } catch (error) {
        reject(new Error(`Failed to write temp file: ${(error as Error).message}`));
        return;
      }

      // Use pdfplumber Python script for better table extraction
      const scriptPath = join(__dirname, 'extractScheduleTables.py');
      const python = spawn('python3', [scriptPath, tempPath]);

      let output = '';
      let error = '';

      python.stdout.on('data', (data) => {
        output += data.toString();
      });

      python.stderr.on('data', (data) => {
        error += data.toString();
      });

      python.on('close', (code) => {
        // Clean up temp file
        try {
          unlinkSync(tempPath);
        } catch (e) {
          // Ignore cleanup errors
        }

        if (code !== 0) {
          reject(new Error(`PDF table extraction failed: ${error}`));
        } else {
          try {
            // Parse the JSON output from Python script
            const result = JSON.parse(output);
            
            if (!result.success) {
              console.error('Python script error:', result.error);
              reject(new Error(`PDF extraction failed: ${result.error}`));
              return;
            }
            
            console.log(`Extracted ${result.total_equipment} equipment items from tables`);
            console.log(`Raw text length: ${result.raw_text.length} characters`);
            
            // If we have equipment from tables, format it as text for AI processing
            if (result.equipment && result.equipment.length > 0) {
              let formattedText = result.raw_text + '\n\n--- EXTRACTED EQUIPMENT DATA ---\n\n';
              
              result.equipment.forEach((eq: any, idx: number) => {
                formattedText += `Equipment ${idx + 1}:\n`;
                Object.entries(eq).forEach(([key, value]) => {
                  if (!key.startsWith('_') && !key.startsWith('col_')) {
                    formattedText += `  ${key}: ${value}\n`;
                  }
                });
                formattedText += '\n';
              });
              
              resolve(formattedText);
            } else {
              // Fallback to raw text if no tables found
              resolve(result.raw_text);
            }
          } catch (parseError) {
            reject(new Error(`Failed to parse Python output: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`));
          }
        }
      });

      python.on('error', (err) => {
        // Clean up temp file
        try {
          unlinkSync(tempPath);
        } catch (e) {
          // Ignore cleanup errors
        }
        reject(new Error(`Failed to start Python process: ${err.message}`));
      });
    });
  }

  private extractEquipment(text: string): ParsedEquipment {
    const lines = text.split('\n').filter(line => line.trim());
    
    console.log(`Analyzing ${lines.length} lines from PDF`);
    
    const result: ParsedEquipment = {
      ahus: [],
      pumps: [],
      coolingSystems: [],
      heatingSystems: [],
      errors: []
    };

    // Equipment type patterns enhanced for FCA documents
    const ahuPatterns = [
      /air.*handling.*unit/i,
      /\bahu\b/i,
      /roof.*top.*unit/i,
      /\brtu\b/i,
      /rooftop/i,
      /packaged.*unit/i,
      /hvac.*unit/i,
      /unit.*heater/i,
      /blower/i,
      /commercial.*unit/i,
      /split.*system/i,
      /make.*up.*air/i,
      /mau\b/i,
      /fan.*coil/i,
      /ventilat/i,
      /exhaust.*fan/i,
      /supply.*fan/i,
      /air.*handler/i
    ];

    const pumpPatterns = [
      /\bpump\b/i,
      /circulation/i,
      /booster/i,
      /centrifugal/i,
      /water.*system/i,
      /chilled.*water/i,
      /hot.*water/i,
      /condenser.*water/i,
      /domestic.*water/i,
      /fire.*pump/i,
      /sump.*pump/i,
      /well.*pump/i
    ];

    const coolingPatterns = [
      /chiller/i,
      /cooling.*tower/i,
      /condenser/i,
      /refriger/i,
      /a\/c|air.*condition/i,
      /cool.*system/i,
      /dx.*coil/i,
      /evaporator/i,
      /split.*system.*cool/i,
      /package.*cool/i,
      /central.*cool/i
    ];

    const heatingPatterns = [
      /boiler/i,
      /heater/i,
      /furnace/i,
      /heat.*pump/i,
      /heating.*system/i,
      /radiator/i,
      /baseboard/i,
      /unit.*heater/i,
      /gas.*fired/i,
      /electric.*heat/i,
      /steam.*heat/i,
      /hot.*water.*heat/i
    ];

    // Debug: Look for lines containing equipment keywords
    let potentialEquipmentLines = 0;
    let parsedLineCount = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Debug: Count lines that might contain equipment
      if (this.matchesPatterns(line, [...ahuPatterns, ...pumpPatterns, ...coolingPatterns, ...heatingPatterns])) {
        potentialEquipmentLines++;
        console.log(`Potential equipment line ${i}: ${line.substring(0, 100)}...`);
      }
      
      try {
        // Extract equipment info from each line
        const equipmentInfo = this.parseEquipmentLine(line);
        if (equipmentInfo) {
          parsedLineCount++;
          console.log(`Parsed equipment from line ${i}: ${JSON.stringify(equipmentInfo)}`);
        }
        
        if (!equipmentInfo) continue;

        // Determine equipment type based on description
        const description = equipmentInfo.description.toLowerCase();
        
        if (this.matchesPatterns(description, ahuPatterns)) {
          result.ahus.push(this.createAHU(equipmentInfo));
        } else if (this.matchesPatterns(description, pumpPatterns)) {
          result.pumps.push(this.createPump(equipmentInfo));
        } else if (this.matchesPatterns(description, coolingPatterns)) {
          result.coolingSystems.push(this.createCoolingSystem(equipmentInfo));
        } else if (this.matchesPatterns(description, heatingPatterns)) {
          result.heatingSystems.push(this.createHeatingSystem(equipmentInfo));
        }
      } catch (error) {
        result.errors.push(`Line ${i + 1}: ${error instanceof Error ? error.message : 'Parse error'}`);
      }
    }

    return result;
  }

  private matchesPatterns(text: string, patterns: RegExp[]): boolean {
    return patterns.some(pattern => pattern.test(text));
  }

  private parseEquipmentLine(line: string): any | null {
    const trimmedLine = line.trim();
    if (trimmedLine.length < 15) return null;

    // Skip header lines, page numbers, and non-equipment lines
    if (this.isHeaderOrPageNumber(trimmedLine)) return null;
    
    // Clean encoded characters from PDF text
    const cleanLine = this.cleanPDFText(trimmedLine);

    // Parse FCA document format - columns are separated by multiple spaces
    // Format appears to be: Item# | Year | Type | Description | Size | Location | Manufacturer | Model | Condition | Year
    const parts = cleanLine.split(/\s{3,}/); // Split on 3+ spaces
    
    let equipmentId: string | undefined, year: any, equipmentType: string | undefined, description: string | undefined, size: number | undefined, equipmentLocation: string | undefined, manufacturer: string | null | undefined, model: string | undefined, condition: string | undefined, capacityUnit: string | undefined;
    
    // Try to extract from structured columns
    if (parts.length >= 4) {
      const restParts = parts.slice(3);
      [equipmentId, year, equipmentType] = parts;
      description = restParts.join(' ');
      
      // Look for size/capacity in any part
      const sizeMatch = description.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(ton|tons|cfm|gpm|hp|btu|btuh|kw|kva)\b/i);
      if (sizeMatch) {
        size = parseFloat(sizeMatch[1].replace(/,/g, ''));
        capacityUnit = sizeMatch[2].toLowerCase();
      }
      
      // Look for manufacturer names in description
      const manufacturerPattern = /\b(TRANE|CARRIER|YORK|LENNOX|GOODMAN|RHEEM|RUUD|AMERICAN|BRYANT|PAYNE|TEMPSTAR|DUCANE|ARMSTRONG|ALLIED|COMFORTMAKER|HEIL|KEEPRITE|LUXAIRE|WESTINGHOUSE|GRUNDFOS|BELL|GOSSETT|TACO|WILO|FLOWSERVE|SULZER|KSB|ITT|PENTAIR|HAYWARD|WEIL|MCLAIN|BUDERUS|NAVIEN|BRADFORD|WHITE|SMITH|LOCHINVAR|RAYPAK|LAARS|BURNHAM|CROWN|DUNKIRV|ECR|HTP|NTI|PENNCO|PEERLESS|SLANT|FIN|TRIANGLE|TUBE|UTICA|VIESSMANN|VOKERA|WATTS|WEBER|WILLIAMS|JOHNSON|CONTROLS|HONEYWELL|SIEMENS|SCHNEIDER|BELIMO|DANFOSS|EMERSON|INVENSYS|KMC|DISTECH|RELIABLE|GREENHECK|PENN|RUSKIN|NAILOR|TUTTLE|PRICE|HART|COOLEY|CARNES|METAL|AIRE|HALTON|CAPTIVE|AIRE|SEMCO|MUNTERS|DECTRON|POOLPAK|STERLING|PHOENIX|AIRCUITY|TRION|CAMFIL|AAF|KOCH|PUROLATOR|FARR|FLANDERS|DYNAMIC|FRESH|VENMAR|FANTECH|CONTINENTAL|BROAN|NUTONE|PANASONIC|SOLER|PALAU|SYSTEMAIR|ZIEHL|ABEGG|EBM|PAPST)\b/i;
      const manufacturerMatch = description.match(manufacturerPattern);
      manufacturer = manufacturerMatch ? manufacturerMatch[0] : null;
      
      // Look for condition keywords
      const conditionPattern = /\b(excellent|good|fair|poor|critical|new|like|replace|maintain|repair|satisfactory|adequate|functional|operational)\b/i;
      const conditionMatch = description.match(conditionPattern);
      condition = conditionMatch ? conditionMatch[0] : 'Unknown';
      
      // Extract year if present
      const yearPattern = /\b(19|20)\d{2}\b/;
      const yearMatch = description.match(yearPattern) || year?.match(yearPattern);
      year = yearMatch ? parseInt(yearMatch[0]) : null;
      
    } else {
      // Fall back to simpler parsing for non-tabular data
      const words = trimmedLine.split(/\s+/);
      if (words.length < 3) return null;
      
      equipmentId = words[0];
      description = cleanLine;
      
      // Extract same patterns from full line
      const sizeMatch = description.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(ton|tons|cfm|gpm|hp|btu|btuh|kw|kva)\b/i);
      if (sizeMatch) {
        size = parseFloat(sizeMatch[1].replace(/,/g, ''));
        capacityUnit = sizeMatch[2].toLowerCase();
      }
      
      const manufacturerPattern = /\b(TRANE|CARRIER|YORK|LENNOX|GOODMAN|RHEEM|RUUD|AMERICAN|BRYANT|PAYNE|TEMPSTAR|DUCANE|ARMSTRONG|ALLIED|COMFORTMAKER|HEIL|KEEPRITE|LUXAIRE|WESTINGHOUSE|GRUNDFOS|BELL|GOSSETT|TACO|WILO|FLOWSERVE|SULZER|KSB|ITT|PENTAIR|HAYWARD|WEIL|MCLAIN|BUDERUS|NAVIEN|BRADFORD|WHITE|SMITH|LOCHINVAR|RAYPAK|LAARS|BURNHAM|CROWN|DUNKIRV|ECR|HTP|NTI|PENNCO|PEERLESS|SLANT|FIN|TRIANGLE|TUBE|UTICA|VIESSMANN|VOKERA|WATTS|WEBER|WILLIAMS|JOHNSON|CONTROLS|HONEYWELL|SIEMENS|SCHNEIDER|BELIMO|DANFOSS|EMERSON|INVENSYS|KMC|DISTECH|RELIABLE|GREENHECK|PENN|RUSKIN|NAILOR|TUTTLE|PRICE|HART|COOLEY|CARNES|METAL|AIRE|HALTON|CAPTIVE|AIRE|SEMCO|MUNTERS|DECTRON|POOLPAK|STERLING|PHOENIX|AIRCUITY|TRION|CAMFIL|AAF|KOCH|PUROLATOR|FARR|FLANDERS|DYNAMIC|FRESH|VENMAR|FANTECH|CONTINENTAL|BROAN|NUTONE|PANASONIC|SOLER|PALAU|SYSTEMAIR|ZIEHL|ABEGG|EBM|PAPST)\b/i;
      const manufacturerMatch = description.match(manufacturerPattern);
      manufacturer = manufacturerMatch ? manufacturerMatch[0] : null;
      
      const conditionPattern = /\b(excellent|good|fair|poor|critical|new|like|replace|maintain|repair|satisfactory|adequate|functional|operational)\b/i;
      const conditionMatch = description.match(conditionPattern);
      condition = conditionMatch ? conditionMatch[0] : 'Unknown';
      
      const yearPattern = /\b(19|20)\d{2}\b/;
      const yearMatch = description.match(yearPattern);
      year = yearMatch ? parseInt(yearMatch[0]) : null;
    }

    return {
      id: equipmentId?.trim() || `EQ-${Date.now()}`,
      year: year,
      location: (equipmentLocation && typeof equipmentLocation === 'string') ? equipmentLocation.trim() : 'Unknown',
      description: (description && typeof description === 'string') ? description.trim() : cleanLine,
      capacity: size,
      capacityUnit: capacityUnit,
      manufacturer: (manufacturer && typeof manufacturer === 'string') ? manufacturer.trim() : null,
      condition: (condition && typeof condition === 'string') ? condition.trim() : 'Unknown',
      line: cleanLine
    };
  }

  private isHeaderOrPageNumber(line: string): boolean {
    // Skip common header patterns, page numbers, and non-equipment lines
    const skipPatterns = [
      /^\d+\s*$/,  // Just a number (page number)
      /^page\s+\d+/i,
      /^facility\s+condition/i,
      /^building\s+assessment/i,
      /^equipment\s+inventory/i,
      /^item\s+number/i,
      /^id\s+year/i,
      /^\s*equipment\s+type\s*/i,
      /^\s*location\s+manufacturer/i,
      /^\s*condition\s+notes/i,
      /^[\-\=\+\s]+$/, // Lines of dashes, equals, or spaces
      /^\s*$/, // Empty lines
      /^\d{1,3}\s*$/, // Single numbers (likely page numbers)
      /^[a-z]\s*$/, // Single letters
      /^[A-Z]{1,3}\s*$/, // Short caps (likely headers)
      /hollings.*cancer.*center/i,
      /charleston.*sc/i,
      /facility.*condition.*assessment/i,
      /draft/i,
      /^\d+\s+\d+\s+\d+/,  // Multiple standalone numbers
      /^\(\w+\)\(\w+\)\(\w+\)/,  // Encoded character patterns
      /^\w+\s+\(\w+\)/,  // Single word followed by encoded chars
      /^table/i,
      /^figure/i,
      /^appendix/i
    ];
    
    return skipPatterns.some(pattern => pattern.test(line)) || line.length < 15;
  }
  
  private cleanPDFText(text: string): string {
    // Remove encoded characters like (cid:0), (cid:1), etc.
    let cleaned = text.replace(/\(cid:\d+\)/g, ' ');
    
    // Replace common PDF character mappings
    cleaned = cleaned.replace(/[^\x20-\x7E\n\r\t]/g, ' '); // Remove non-printable chars
    
    // Remove excessive whitespace
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    
    // If text is still mostly unreadable, try to extract readable parts
    const readableText = cleaned.match(/[a-zA-Z0-9\s\-\.,\/\(\)]{15,}/g);
    if (readableText && readableText.length > 0) {
      return readableText.join(' ').trim();
    }
    
    return cleaned;
  }

  private createAHU(info: any): Partial<AirHandlingUnit> {
    // Pass through ALL enhanced fields from AI, not just the basic ones!
    return {
      ahuId: info.ahuId || info.id,
      manufacturer: info.manufacturer,
      model: info.model || this.extractModel(info.description),
      location: info.location,
      // Technical specifications
      supplyFanHp: info.supplyFanHp,
      returnFanHp: info.returnFanHp,
      designCfm: info.designCfm || (info.capacityUnit === 'cfm' ? info.capacity?.toString() : null),
      actualCfm: info.actualCfm,
      heatingCoilType: info.heatingCoilType,
      coolingCoilType: info.coolingCoilType,
      coilCapacity: info.coilCapacity,
      filterType: info.filterType,
      fanType: info.fanType,
      fanControl: info.fanControl,
      systemType: info.systemType,
      economizer: info.economizer,
      mixedAirDampers: info.mixedAirDampers,
      controlSequence: info.controlSequence,
      temperatureSetpoint: info.temperatureSetpoint,
      humiditySetpoint: info.humiditySetpoint,
      areasServed: info.areasServed,
      // Schedule information - CRITICAL: Don't lose these!
      operatingSchedule: info.operatingSchedule,
      maintenanceSchedule: info.maintenanceSchedule,
      equipmentSchedule: info.equipmentSchedule,
      // Maintenance notes if available
      maintenanceNotes: info.maintenanceNotes || info.description
    };
  }

  private createPump(info: any): Partial<Pump> {
    return {
      pumpId: info.id,
      manufacturer: info.manufacturer,
      model: this.extractModel(info.description),
      flowRate: info.capacityUnit === 'gpm' ? info.capacity?.toString() : null
    };
  }

  private createCoolingSystem(info: any): Partial<CoolingSystem> {
    return {
      equipmentId: info.id,
      capacity: info.capacityUnit === 'ton' ? info.capacity?.toString() : null,
      efficiencyRating: null
    };
  }

  private createHeatingSystem(info: any): Partial<HeatingSystem> {
    return {
      equipmentId: info.id,
      capacity: info.capacityUnit === 'btu' ? info.capacity?.toString() : null,
      efficiency: null,
      fuelType: this.extractFuelType(info.description)
    };
  }

  private extractModel(description: string | undefined | null): string | null {
    if (!description) return null;
    // Look for model patterns (alphanumeric codes)
    const modelMatch = description.match(/\b([A-Z]{2,}[-\s]?[0-9A-Z]{2,})\b/i);
    return modelMatch ? modelMatch[1] : null;
  }

  private extractCondition(description: string | undefined | null): string {
    if (!description) return 'Good';
    
    const conditionKeywords = {
      'excellent': /excellent|like new|perfect/i,
      'good': /good|fair|adequate|satisfactory/i,
      'poor': /poor|bad|failing|broken|needs.*repair/i
    };

    for (const [condition, pattern] of Object.entries(conditionKeywords)) {
      if (pattern.test(description)) {
        return condition.charAt(0).toUpperCase() + condition.slice(1);
      }
    }

    return 'Good'; // Default condition
  }

  private extractRefrigerant(description: string | undefined | null): string | null {
    if (!description) return null;
    const refrigerantMatch = description.match(/R[-\s]?(\d{2,4}[A-Z]?)/i);
    return refrigerantMatch ? `R-${refrigerantMatch[1]}` : null;
  }

  private extractFuelType(description: string | undefined | null): string | null {
    if (!description) return null;
    
    const fuelPatterns = {
      'Natural Gas': /natural.*gas|gas/i,
      'Electric': /electric|electrical/i,
      'Oil': /oil|fuel.*oil/i,
      'Propane': /propane|lpg/i,
      'Steam': /steam/i
    };

    for (const [fuel, pattern] of Object.entries(fuelPatterns)) {
      if (pattern.test(description)) {
        return fuel;
      }
    }

    return null;
  }

  /**
   * AI-powered equipment extraction method
   */
  private async extractEquipmentWithAI(text: string): Promise<ParsedEquipment> {
    const lines = text.split('\n').filter(line => line.trim());
    
    console.log(`Analyzing ${lines.length} lines from PDF with AI classification`);
    
    const result: ParsedEquipment = {
      ahus: [],
      pumps: [],
      coolingSystems: [],
      heatingSystems: [],
      errors: []
    };

    try {
      // First, extract potential equipment lines using existing logic
      const potentialEquipmentItems: string[] = [];
      const equipmentInfos: any[] = [];
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        try {
          // Extract equipment info from each line using existing logic
          const equipmentInfo = this.parseEquipmentLine(line);
          if (equipmentInfo) {
            potentialEquipmentItems.push(equipmentInfo.description);
            equipmentInfos.push({ ...equipmentInfo, lineIndex: i });
          }
        } catch (error) {
          // Continue processing other lines if one fails
          result.errors.push(`Line ${i + 1}: ${error instanceof Error ? error.message : 'Parse error'}`);
        }
      }
      
      console.log(`Found ${potentialEquipmentItems.length} potential equipment items for AI classification`);
      
      if (potentialEquipmentItems.length === 0) {
        console.log('No equipment found in PDF');
        return result;
      }
      
      // Use AI to classify equipment in bulk (more efficient than individual calls)
      const classifications = await this.aiClassifier.classifyBulkEquipment(potentialEquipmentItems);
      
      // Process each classification result
      for (let i = 0; i < classifications.length; i++) {
        const classification = classifications[i];
        const equipmentInfo = equipmentInfos[i];
        
        if (!equipmentInfo) continue;
        
        console.log(`AI classified equipment as ${classification.type} (confidence: ${classification.confidence}): ${equipmentInfo.description.substring(0, 50)}...`);
        
        // Apply AI suggestions to equipment info
        const enhancedInfo = this.applyAISuggestions(equipmentInfo, classification);
        
        // Add to appropriate category based on AI classification
        switch (classification.type) {
          case 'ahu':
            result.ahus.push(this.createAHU(enhancedInfo));
            break;
          case 'pump':
            result.pumps.push(this.createPump(enhancedInfo));
            break;
          case 'cooling':
            result.coolingSystems.push(this.createCoolingSystem(enhancedInfo));
            break;
          case 'heating':
            result.heatingSystems.push(this.createHeatingSystem(enhancedInfo));
            break;
          default:
            // Default to AHU as per user requirements
            console.log(`Unknown equipment type, defaulting to AHU: ${equipmentInfo.description.substring(0, 50)}...`);
            result.ahus.push(this.createAHU(enhancedInfo));
            break;
        }
      }
      
      console.log(`AI classification completed: ${result.ahus.length} AHUs, ${result.pumps.length} pumps, ${result.coolingSystems.length} cooling, ${result.heatingSystems.length} heating`);
      
    } catch (aiError) {
      console.error('AI classification failed, falling back to rule-based classification:', aiError);
      result.errors.push(`AI classification failed: ${aiError instanceof Error ? aiError.message : 'Unknown AI error'}`);
      
      // Fallback to original rule-based method
      const fallbackResult = this.extractEquipment(text);
      return fallbackResult;
    }
    
    return result;
  }

  /**
   * Apply AI suggestions to enhance equipment information - NOW CAPTURES ALL FIELDS!
   */
  private applyAISuggestions(equipmentInfo: any, classification: any): any {
    const enhanced = { ...equipmentInfo };
    
    // Apply AI-suggested fields if they're better than what we extracted
    if (classification.suggestedFields) {
      const suggestions = classification.suggestedFields;
      
      // Apply ALL suggested fields - override if AI provides better data
      // Basic fields
      if (suggestions.ahuId && (!enhanced.ahuId || enhanced.ahuId.includes('UNKNOWN') || enhanced.ahuId.includes('EQ-'))) {
        enhanced.ahuId = suggestions.ahuId;
      }
      
      if (suggestions.equipmentId && (!enhanced.equipmentId || enhanced.equipmentId.includes('UNKNOWN') || enhanced.equipmentId.includes('EQ-'))) {
        enhanced.equipmentId = suggestions.equipmentId;
      }
      
      if (suggestions.location && (!enhanced.location || enhanced.location === 'Unknown')) {
        enhanced.location = suggestions.location;
      }
      
      if (suggestions.manufacturer && !enhanced.manufacturer) {
        enhanced.manufacturer = suggestions.manufacturer;
      }
      
      if (suggestions.model && !enhanced.model) {
        enhanced.model = suggestions.model;
      }
      
      if (suggestions.capacity && !enhanced.capacity) {
        enhanced.capacity = suggestions.capacity;
      }
      
      if (suggestions.capacityUnit && !enhanced.capacityUnit) {
        enhanced.capacityUnit = suggestions.capacityUnit;
      }
      
      if (suggestions.description && suggestions.description !== enhanced.description) {
        enhanced.aiEnhancedDescription = suggestions.description;
      }
      
      // === NEW: Apply ALL AHU-specific technical fields ===
      if (suggestions.supplyFanHp) enhanced.supplyFanHp = suggestions.supplyFanHp;
      if (suggestions.returnFanHp) enhanced.returnFanHp = suggestions.returnFanHp;
      if (suggestions.designCfm) enhanced.designCfm = suggestions.designCfm;
      if (suggestions.actualCfm) enhanced.actualCfm = suggestions.actualCfm;
      if (suggestions.heatingCoilType) enhanced.heatingCoilType = suggestions.heatingCoilType;
      if (suggestions.coolingCoilType) enhanced.coolingCoilType = suggestions.coolingCoilType;
      if (suggestions.coilCapacity) enhanced.coilCapacity = suggestions.coilCapacity;
      if (suggestions.filterType) enhanced.filterType = suggestions.filterType;
      if (suggestions.fanType) enhanced.fanType = suggestions.fanType;
      if (suggestions.fanControl) enhanced.fanControl = suggestions.fanControl;
      if (suggestions.systemType) enhanced.systemType = suggestions.systemType;
      if (suggestions.economizer !== undefined) enhanced.economizer = suggestions.economizer;
      if (suggestions.mixedAirDampers !== undefined) enhanced.mixedAirDampers = suggestions.mixedAirDampers;
      if (suggestions.controlSequence) enhanced.controlSequence = suggestions.controlSequence;
      if (suggestions.temperatureSetpoint) enhanced.temperatureSetpoint = suggestions.temperatureSetpoint;
      if (suggestions.humiditySetpoint) enhanced.humiditySetpoint = suggestions.humiditySetpoint;
      if (suggestions.areasServed) enhanced.areasServed = suggestions.areasServed;
      
      // === NEW: Apply schedule information ===
      if (suggestions.operatingSchedule) enhanced.operatingSchedule = suggestions.operatingSchedule;
      if (suggestions.maintenanceSchedule) enhanced.maintenanceSchedule = suggestions.maintenanceSchedule;
      if (suggestions.equipmentSchedule) enhanced.equipmentSchedule = suggestions.equipmentSchedule;
    }
    
    // Add classification metadata for debugging/auditing
    enhanced.aiClassification = {
      type: classification.type,
      confidence: classification.confidence,
      reasoning: classification.reasoning
    };
    
    return enhanced;
  }
}