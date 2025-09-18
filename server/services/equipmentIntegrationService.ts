import { DatabaseStorage } from '../storage';
import type { BmsAnalysis } from '../../shared/schema';

export interface EquipmentMatch {
  equipmentType: 'ahu' | 'pump' | 'cooling' | 'heating' | 'zone';
  equipmentId: string;
  databaseId: number;
  confidence: number;
}

export interface EquipmentInsight {
  equipmentType: string;
  equipmentId: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  issue: string;
  recommendation: string;
  detectedAt: Date;
  source: 'bms_analysis';
}

class EquipmentIntegrationService {
  constructor(private storage: DatabaseStorage) {}

  /**
   * Process BMS analysis results and integrate findings with equipment records
   */
  async integrateAnalysisFindings(analysis: BmsAnalysis): Promise<void> {
    // Get equipment matches and issues from the analysis
    const equipmentMatches = analysis.equipmentMatches as any[] || [];
    const detectedIssues = analysis.detectedIssues as any[] || [];
    
    // Process each equipment match and add findings to maintenance notes
    for (const match of equipmentMatches) {
      await this.updateEquipmentMaintenanceNotes(analysis.buildingId, match, detectedIssues, analysis.createdAt || new Date());
    }
    
    // Generate insights for critical issues
    await this.generateEquipmentInsights(analysis.buildingId, detectedIssues, analysis.createdAt || new Date());
  }

  /**
   * Update equipment maintenance notes with BMS analysis findings
   */
  private async updateEquipmentMaintenanceNotes(
    buildingId: number,
    equipmentMatch: any,
    detectedIssues: any[],
    analysisDate: Date
  ): Promise<void> {
    try {
      // Find issues related to this specific equipment
      const relevantIssues = detectedIssues.filter(issue => 
        this.isIssueRelatedToEquipment(issue, equipmentMatch)
      );

      if (relevantIssues.length === 0) return;

      // Create maintenance note entry
      const noteEntry = this.createMaintenanceNote(relevantIssues, analysisDate);
      
      // Update the appropriate equipment table based on type
      switch (equipmentMatch.equipment_type?.toLowerCase()) {
        case 'ahu':
        case 'air handling unit':
          await this.updateAHUMaintenanceNotes(buildingId, equipmentMatch.equipment_id, noteEntry);
          break;
        case 'pump':
          await this.updatePumpMaintenanceNotes(buildingId, equipmentMatch.equipment_id, noteEntry);
          break;
        case 'cooling':
        case 'chiller':
        case 'cooling system':
          await this.updateCoolingSystemMaintenanceNotes(buildingId, equipmentMatch.equipment_id, noteEntry);
          break;
        case 'heating':
        case 'boiler':
        case 'heating system':
          await this.updateHeatingSystemMaintenanceNotes(buildingId, equipmentMatch.equipment_id, noteEntry);
          break;
        case 'vav':
        case 'zone':
          await this.updateZoneControlMaintenanceNotes(buildingId, equipmentMatch.equipment_id, noteEntry);
          break;
      }
    } catch (error) {
      console.error(`Error updating maintenance notes for ${equipmentMatch.equipment_id}:`, error);
    }
  }

  /**
   * Check if an issue is related to a specific equipment
   */
  private isIssueRelatedToEquipment(issue: any, equipmentMatch: any): boolean {
    const issueText = (issue.issue || issue.description || '').toLowerCase();
    const equipmentId = equipmentMatch.equipment_id?.toLowerCase() || '';
    const equipmentType = equipmentMatch.equipment_type?.toLowerCase() || '';
    
    // Check if issue mentions the equipment ID or type
    return issueText.includes(equipmentId) || 
           issueText.includes(equipmentType) ||
           (equipmentType === 'ahu' && (issueText.includes('air handling') || issueText.includes('ahu'))) ||
           (equipmentType === 'pump' && issueText.includes('pump')) ||
           (equipmentType === 'cooling' && (issueText.includes('cooling') || issueText.includes('chiller'))) ||
           (equipmentType === 'heating' && (issueText.includes('heating') || issueText.includes('boiler'))) ||
           (equipmentType === 'vav' && (issueText.includes('vav') || issueText.includes('zone')));
  }

  /**
   * Create a formatted maintenance note entry
   */
  private createMaintenanceNote(issues: any[], analysisDate: Date): string {
    const dateStr = analysisDate.toLocaleDateString();
    const issueDescriptions = issues.map(issue => 
      `• ${issue.severity?.toUpperCase() || 'UNKNOWN'}: ${issue.issue || issue.description}`
    ).join('\n');
    
    return `\n\n--- BMS Analysis ${dateStr} ---\n${issueDescriptions}\n--- End BMS Analysis ---`;
  }

  /**
   * Update AHU maintenance notes
   */
  private async updateAHUMaintenanceNotes(buildingId: number, equipmentId: string, noteEntry: string): Promise<void> {
    const ahus = await this.storage.getAhusByBuildingId(buildingId);
    const ahu = ahus.find((a: any) => a.ahuId === equipmentId);
    
    if (ahu) {
      const updatedNotes = (ahu.maintenanceNotes || '') + noteEntry;
      await this.storage.updateAhu(ahu.id, { maintenanceNotes: updatedNotes });
    }
  }

  /**
   * Update pump maintenance notes
   */
  private async updatePumpMaintenanceNotes(buildingId: number, equipmentId: string, noteEntry: string): Promise<void> {
    const pumps = await this.storage.getPumpsByBuildingId(buildingId);
    const pump = pumps.find((p: any) => p.pumpId === equipmentId);
    
    if (pump) {
      const updatedNotes = (pump.maintenanceNotes || '') + noteEntry;
      await this.storage.updatePump(pump.id, { maintenanceNotes: updatedNotes });
    }
  }

  /**
   * Update cooling system maintenance notes
   */
  private async updateCoolingSystemMaintenanceNotes(buildingId: number, equipmentId: string, noteEntry: string): Promise<void> {
    const coolingSystems = await this.storage.getCoolingSystemsByBuildingId(buildingId);
    const coolingSystem = coolingSystems.find((c: any) => c.equipmentId === equipmentId);
    
    if (coolingSystem) {
      const updatedNotes = (coolingSystem.maintenanceNotes || '') + noteEntry;
      await this.storage.updateCoolingSystem(coolingSystem.id, { maintenanceNotes: updatedNotes });
    }
  }

  /**
   * Update heating system maintenance notes
   */
  private async updateHeatingSystemMaintenanceNotes(buildingId: number, equipmentId: string, noteEntry: string): Promise<void> {
    const heatingSystems = await this.storage.getHeatingSystemsByBuildingId(buildingId);
    const heatingSystem = heatingSystems.find((h: any) => h.equipmentId === equipmentId);
    
    if (heatingSystem) {
      const updatedNotes = (heatingSystem.maintenanceNotes || '') + noteEntry;
      await this.storage.updateHeatingSystem(heatingSystem.id, { maintenanceNotes: updatedNotes });
    }
  }

  /**
   * Update zone control maintenance notes
   */
  private async updateZoneControlMaintenanceNotes(buildingId: number, equipmentId: string, noteEntry: string): Promise<void> {
    const zoneControls = await this.storage.getZoneControlsByBuildingId(buildingId);
    const zoneControl = zoneControls.find((z: any) => z.vavId === equipmentId);
    
    if (zoneControl) {
      const updatedNotes = (zoneControl.maintenanceNotes || '') + noteEntry;
      await this.storage.updateZoneControl(zoneControl.id, { maintenanceNotes: updatedNotes });
    }
  }

  /**
   * Generate insights for critical equipment issues
   */
  private async generateEquipmentInsights(
    buildingId: number,
    detectedIssues: any[],
    analysisDate: Date
  ): Promise<EquipmentInsight[]> {
    const insights: EquipmentInsight[] = [];
    
    for (const issue of detectedIssues) {
      // Only generate insights for medium, high, or critical severity issues
      const severity = issue.severity?.toLowerCase();
      if (!severity || severity === 'low') continue;
      
      const insight: EquipmentInsight = {
        equipmentType: issue.equipment_type || 'unknown',
        equipmentId: issue.equipment_id || 'unknown',
        severity: severity as 'medium' | 'high' | 'critical',
        issue: issue.issue || issue.description || 'Unknown issue detected',
        recommendation: this.generateRecommendation(issue),
        detectedAt: analysisDate,
        source: 'bms_analysis'
      };
      
      insights.push(insight);
    }
    
    return insights;
  }

  /**
   * Generate recommendations based on detected issues
   */
  private generateRecommendation(issue: any): string {
    const issueText = (issue.issue || issue.description || '').toLowerCase();
    
    if (issueText.includes('valve') && issueText.includes('0%')) {
      return 'Check valve actuator and control signals. Verify valve is not stuck closed.';
    }
    if (issueText.includes('temperature') && issueText.includes('setpoint')) {
      return 'Review temperature control settings and verify sensor calibration.';
    }
    if (issueText.includes('alarm') || issueText.includes('fault')) {
      return 'Investigate alarm condition and reset if safe to do so. Check system documentation.';
    }
    if (issueText.includes('flow') || issueText.includes('cfm')) {
      return 'Check fan operation, belt condition, and filter status.';
    }
    if (issueText.includes('pressure')) {
      return 'Verify pressure sensors and check for blockages or leaks.';
    }
    
    return 'Review equipment operation and consult manufacturer documentation if needed.';
  }

  /**
   * Get equipment insights for a building
   */
  async getEquipmentInsights(buildingId: number): Promise<EquipmentInsight[]> {
    // For now, we'll return insights from recent BMS analyses
    // In the future, this could be stored in a separate insights table
    const analyses = await this.storage.getBmsAnalysesByBuildingId(buildingId);
    const insights: EquipmentInsight[] = [];
    
    for (const analysis of analyses) {
      const detectedIssues = analysis.detectedIssues as any[] || [];
      
      const analysisInsights = await this.generateEquipmentInsights(
        buildingId,
        detectedIssues,
        analysis.createdAt || new Date()
      );
      
      insights.push(...analysisInsights);
    }
    
    // Sort by severity and date (most critical and recent first)
    return insights.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const severityDiff = severityOrder[b.severity] - severityOrder[a.severity];
      if (severityDiff !== 0) return severityDiff;
      
      return b.detectedAt.getTime() - a.detectedAt.getTime();
    });
  }
}

export default EquipmentIntegrationService;