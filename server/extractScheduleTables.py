#!/usr/bin/env python3
"""
Extract tabular data from equipment schedule PDFs using pdfplumber.
This handles complex engineering drawings with equipment schedule tables.
"""

import sys
import json
import pdfplumber

def extract_equipment_schedules(pdf_path):
    """Extract equipment schedule tables from PDF."""
    
    all_equipment = []
    all_text = []
    
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page_num, page in enumerate(pdf.pages):
                # Extract tables from the page
                tables = page.extract_tables()
                
                # Also get raw text for fallback
                page_text = page.extract_text() or ""
                all_text.append(page_text)
                
                # Process each table found on the page
                for table_idx, table in enumerate(tables):
                    if not table or len(table) < 2:
                        continue
                    
                    # Try to identify equipment schedule tables
                    # Look for headers that indicate equipment data
                    headers = []
                    data_rows = []
                    
                    # First row is usually headers
                    potential_headers = [str(cell).strip().upper() if cell else "" for cell in table[0]]
                    
                    # Check if this looks like an equipment schedule table
                    equipment_keywords = ['SYMBOL', 'MOTOR', 'CFM', 'TYPE', 'HP', 'FAN', 'COIL', 
                                         'AHU', 'UNIT', 'MODEL', 'MFR', 'LOCATION', 'TAG']
                    
                    is_equipment_table = any(
                        any(keyword in header for keyword in equipment_keywords) 
                        for header in potential_headers
                    )
                    
                    if is_equipment_table:
                        headers = potential_headers
                        data_rows = table[1:]  # Skip header row
                        
                        # Extract equipment from data rows
                        for row_idx, row in enumerate(data_rows):
                            if not row or not any(row):  # Skip empty rows
                                continue
                            
                            # Create equipment object from row
                            equipment = extract_equipment_from_row(headers, row)
                            if equipment:
                                equipment['_source'] = f'page_{page_num + 1}_table_{table_idx + 1}_row_{row_idx + 1}'
                                all_equipment.append(equipment)
    
    except Exception as e:
        return {
            'success': False,
            'error': str(e),
            'equipment': [],
            'raw_text': '\n'.join(all_text)
        }
    
    return {
        'success': True,
        'equipment': all_equipment,
        'raw_text': '\n'.join(all_text),
        'total_equipment': len(all_equipment)
    }

def extract_equipment_from_row(headers, row):
    """Extract equipment data from a table row based on headers."""
    
    if not row or not any(row):
        return None
    
    equipment = {}
    all_values = []  # Collect all values for description
    
    # Map headers to equipment fields
    header_mappings = {
        'SYMBOL': ['ahuId', 'equipmentId'],
        'MOTOR': ['motor'],
        'TYPE': ['systemType', 'type'],
        'CFM': ['designCfm', 'cfm'],
        'HP': ['supplyFanHp', 'hp'],
        'SUPPLY FAN': ['supplyFanHp'],
        'RETURN FAN': ['returnFanHp'],
        'MFR': ['manufacturer'],
        'MANUFACTURER': ['manufacturer'],
        'MODEL': ['model'],
        'LOCATION': ['location'],
        'LOC': ['location'],
        'TAG': ['ahuId', 'tag'],
        'FILTER': ['filterType'],
        'COOLING': ['coolingCoilType'],
        'HEATING': ['heatingCoilType'],
        'COIL': ['coilCapacity'],
        'FAN CONTROL': ['fanControl'],
        'ECONOMIZER': ['economizer'],
        'DAMPER': ['mixedAirDampers'],
        'CONTROL': ['controlSequence'],
        'SETPOINT': ['temperatureSetpoint'],
        'AREAS SERVED': ['areasServed'],
        'AREA': ['areasServed'],
        'DESCRIPTION': ['description'],
        'DESC': ['description']
    }
    
    # Process each cell in the row
    for idx, cell in enumerate(row):
        if cell and idx < len(headers):
            header = headers[idx].strip().upper()
            cell_value = str(cell).strip()
            
            if not cell_value or cell_value == '':
                continue
            
            # Collect for description
            all_values.append(cell_value)
            
            # Find matching field(s) for this header
            for header_key, field_names in header_mappings.items():
                if header_key in header:
                    # Use the first matching field name
                    field_name = field_names[0]
                    
                    # Special handling for certain fields
                    if 'economizer' in field_name.lower() or 'damper' in field_name.lower():
                        equipment[field_name] = cell_value.lower() in ['yes', 'y', 'true', 'x']
                    else:
                        equipment[field_name] = cell_value
                    break
            
            # Also store by column index for debugging
            equipment[f'col_{idx}'] = cell_value
    
    # Create a description from all values if one doesn't exist
    if 'description' not in equipment and all_values:
        equipment['description'] = ' '.join(all_values)
    
    # Only return if we have at least an ID or some useful data
    if len(equipment) > 1:  # More than just column indices
        return equipment
    
    return None

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(json.dumps({'success': False, 'error': 'No PDF path provided'}))
        sys.exit(1)
    
    pdf_path = sys.argv[1]
    result = extract_equipment_schedules(pdf_path)
    print(json.dumps(result, indent=2))
