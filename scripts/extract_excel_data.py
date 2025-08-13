#!/usr/bin/env python3
"""
Script to help extract building data from Excel files
Since the attached Excel file couldn't be read directly, this script can help process building data
"""
import sys
import json

def process_building_data(building_list_text):
    """
    Process building list text and convert to JSON format for bulk import
    Expected format: Name, Code, Type, Year, Square Footage, etc.
    """
    buildings = []
    lines = building_list_text.strip().split('\n')
    
    for line in lines:
        if line.strip() and not line.startswith('#'):  # Skip comments and empty lines
            # Parse comma-separated values
            parts = [part.strip() for part in line.split(',')]
            if len(parts) >= 3:  # Minimum: name, code, type
                building = {
                    'name': parts[0],
                    'code': parts[1],
                    'type': parts[2] if parts[2] else 'Academic',
                    'status': 'Active'
                }
                
                # Optional fields
                if len(parts) > 3 and parts[3]:
                    try:
                        building['yearBuilt'] = int(parts[3])
                    except ValueError:
                        pass
                
                if len(parts) > 4 and parts[4]:
                    try:
                        building['squareFootage'] = int(parts[4].replace(',', ''))
                    except ValueError:
                        pass
                
                if len(parts) > 5 and parts[5]:
                    try:
                        building['floors'] = int(parts[5])
                    except ValueError:
                        pass
                
                if len(parts) > 6 and parts[6]:
                    building['location'] = parts[6]
                
                if len(parts) > 7 and parts[7]:
                    building['description'] = parts[7]
                
                buildings.append(building)
    
    return buildings

if __name__ == "__main__":
    print("Excel Building Data Extractor")
    print("=" * 40)
    print("To use this script:")
    print("1. Copy building data from Excel (Name, Code, Type, Year, SqFt, Floors, Location, Description)")
    print("2. Paste it as comma-separated values")
    print("3. The script will format it for bulk import")
    print()
    print("Example format:")
    print("Building Name, CODE, Medical, 2020, 100000, 5, 123 Main St, Description here")
    print()
    
    if len(sys.argv) > 1:
        # Read from file
        with open(sys.argv[1], 'r') as f:
            content = f.read()
        buildings = process_building_data(content)
        print(json.dumps(buildings, indent=2))
    else:
        print("Paste your building data below (Ctrl+D when finished):")
        try:
            content = sys.stdin.read()
            buildings = process_building_data(content)
            print("\nFormatted building data:")
            print(json.dumps(buildings, indent=2))
        except KeyboardInterrupt:
            print("\nOperation cancelled.")