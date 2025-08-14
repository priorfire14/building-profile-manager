import type { AirHandlingUnit, Pump, CoolingSystem, HeatingSystem } from '@shared/schema';
import { spawn } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { join } from 'path';

interface ParsedEquipment {
  ahus: Partial<AirHandlingUnit>[];
  pumps: Partial<Pump>[];
  coolingSystems: Partial<CoolingSystem>[];
  heatingSystems: Partial<HeatingSystem>[];
  errors: string[];
}

export class PDFEquipmentParser {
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
      const text = await this.extractTextFromPDF(buffer);
      console.log(`Extracted text length: ${text.length} characters`);
      
      const equipment = this.extractEquipment(text);
      console.log(`Found equipment: ${equipment.ahus.length} AHUs, ${equipment.pumps.length} pumps, ${equipment.coolingSystems.length} cooling, ${equipment.heatingSystems.length} heating`);
      
      return equipment;
    } catch (error) {
      console.error('PDF parsing error:', error);
      throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async extractTextFromPDF(buffer: Buffer): Promise<string> {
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

      // Use Python script to extract text
      const pythonScript = `
import sys
import PyPDF2

try:
    with open('${tempPath}', 'rb') as file:
        reader = PyPDF2.PdfReader(file)
        text = ""
        for page_num, page in enumerate(reader.pages):
            page_text = page.extract_text()
            text += page_text + "\\n"
            print(f"Processed page {page_num + 1}, extracted {len(page_text)} characters", file=sys.stderr)
        print(text)
except Exception as e:
    print(f"Python Error: {str(e)}", file=sys.stderr)
    sys.exit(1)
`;

      const python = spawn('python3', ['-c', pythonScript]);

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
          reject(new Error(`PDF text extraction failed: ${error}`));
        } else {
          resolve(output);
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
    
    const result: ParsedEquipment = {
      ahus: [],
      pumps: [],
      coolingSystems: [],
      heatingSystems: [],
      errors: []
    };

    // Equipment type patterns
    const ahuPatterns = [
      /air.*handling.*unit/i,
      /\bahu\b/i,
      /roof.*top.*unit/i,
      /\brtu\b/i,
      /fan.*coil/i,
      /ventilat/i
    ];

    const pumpPatterns = [
      /\bpump\b/i,
      /circulation/i,
      /booster/i,
      /centrifugal/i,
      /water.*system/i
    ];

    const coolingPatterns = [
      /chiller/i,
      /cooling.*tower/i,
      /condenser/i,
      /refriger/i,
      /a\/c|air.*condition/i,
      /cool.*system/i
    ];

    const heatingPatterns = [
      /boiler/i,
      /heater/i,
      /furnace/i,
      /heat.*pump/i,
      /heating.*system/i,
      /radiator/i
    ];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      try {
        // Extract equipment info from each line
        const equipmentInfo = this.parseEquipmentLine(line);
        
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
    // More flexible parsing - handle different formats
    const trimmedLine = line.trim();
    if (trimmedLine.length < 10) return null;

    // Try different parsing approaches
    // Approach 1: Space-separated columns (FCA format)
    let parts = trimmedLine.split(/\s{2,}/);
    let id, year, location, description;
    
    if (parts.length >= 3) {
      const [idVal, yearVal, locationVal, ...rest] = parts;
      id = idVal;
      year = yearVal;
      location = locationVal;
      description = rest.join(' ');
    } else {
      // Approach 2: Simple space-separated (simpler formats)
      parts = trimmedLine.split(/\s+/);
      if (parts.length >= 3) {
        id = parts[0];
        year = null;
        location = null;
        description = trimmedLine;
      } else {
        return null;
      }
    }

    // Use entire line as description if parsing fails
    if (!description || description.trim().length === 0) {
      description = trimmedLine;
      id = id || 'UNKNOWN';
      location = location || 'Unknown';
    }

    // Extract capacity/size information from description
    const capacityMatch = description.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(ton|cfm|gpm|hp|btu|kw|kva)/i);
    const capacity = capacityMatch ? parseFloat(capacityMatch[1].replace(/,/g, '')) : null;
    const capacityUnit = capacityMatch ? capacityMatch[2] : null;

    // Extract year from various formats
    const yearMatch = year?.match(/\b(19|20)\d{2}\b/) || description.match(/\b(19|20)\d{2}\b/);
    const extractedYear = yearMatch ? parseInt(yearMatch[0]) : null;

    // Extract manufacturer and model
    const manufacturerMatch = description.match(/\b([A-Z][a-zA-Z]+)\b/);
    const manufacturer = manufacturerMatch ? manufacturerMatch[1] : null;

    return {
      id: id?.trim(),
      year: extractedYear,
      location: location?.trim(),
      description: description?.trim() || '',
      capacity,
      capacityUnit,
      manufacturer
    };
  }

  private createAHU(info: any): Partial<AirHandlingUnit> {
    return {
      ahuId: info.id,
      location: info.location,
      manufacturer: info.manufacturer,
      model: this.extractModel(info.description),
      yearInstalled: info.year,
      supplyFanCfm: info.capacityUnit === 'cfm' ? info.capacity?.toString() : null,
      coolingCapacity: info.capacityUnit === 'ton' ? (info.capacity * 12000)?.toString() : null,
      heatingCapacity: info.capacityUnit === 'btu' ? info.capacity?.toString() : null,
      description: info.description,
      condition: this.extractCondition(info.description),
      status: 'Active'
    };
  }

  private createPump(info: any): Partial<Pump> {
    return {
      equipmentId: info.id,
      location: info.location,
      manufacturer: info.manufacturer,
      model: this.extractModel(info.description),
      yearInstalled: info.year,
      capacity: info.capacityUnit === 'gpm' ? info.capacity?.toString() : null,
      description: info.description,
      condition: this.extractCondition(info.description),
      status: 'Active'
    };
  }

  private createCoolingSystem(info: any): Partial<CoolingSystem> {
    return {
      equipmentId: info.id,
      location: info.location,
      manufacturer: info.manufacturer,
      model: this.extractModel(info.description),
      yearInstalled: info.year,
      capacity: info.capacityUnit === 'ton' ? (info.capacity * 12000)?.toString() : 
                      info.capacityUnit === 'btu' ? info.capacity?.toString() : null,
      efficiencyRating: null,
      description: info.description,
      condition: this.extractCondition(info.description),
      status: 'Active'
    };
  }

  private createHeatingSystem(info: any): Partial<HeatingSystem> {
    return {
      equipmentId: info.id,
      location: info.location,
      manufacturer: info.manufacturer,
      model: this.extractModel(info.description),
      yearInstalled: info.year,
      capacity: info.capacityUnit === 'btu' ? info.capacity?.toString() : null,
      efficiency: null,
      fuelType: this.extractFuelType(info.description),
      description: info.description,
      condition: this.extractCondition(info.description),
      status: 'Active'
    };
  }

  private extractModel(description: string): string | null {
    // Look for model patterns (alphanumeric codes)
    const modelMatch = description.match(/\b([A-Z]{2,}[-\s]?[0-9A-Z]{2,})\b/i);
    return modelMatch ? modelMatch[1] : null;
  }

  private extractCondition(description: string): string {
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

  private extractRefrigerant(description: string): string | null {
    const refrigerantMatch = description.match(/R[-\s]?(\d{2,4}[A-Z]?)/i);
    return refrigerantMatch ? `R-${refrigerantMatch[1]}` : null;
  }

  private extractFuelType(description: string): string | null {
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
}