// Script to bulk add all MUSC buildings from the facility list
const completeMuscBuildingsData = [
  // Academic Buildings
  {
    name: "Baruch Auditorium",
    code: "107",
    type: "Academic",
    location: "284 Calhoun St, Charleston, SC 29425",
    description: "Large auditorium and event space for university lectures, ceremonies and special events",
    status: "Active"
  },
  {
    name: "Walton Research Building", 
    code: "108",
    type: "Research",
    location: "39 Sabin Street, Charleston, SC 29425",
    description: "Research in areas like cancer, neuroscience, and drug discovery. Features vivarium, labs, conference rooms, and cold rooms",
    status: "Active"
  },
  {
    name: "College of Medicine",
    code: "109", 
    type: "Academic",
    location: "96 Jonathan Lucas Street, Charleston, SC 29425",
    description: "Academic home for the College of Medicine with clinical and educational offices",
    status: "Active"
  },
  {
    name: "Colcock Hall",
    code: "124",
    type: "Academic",
    location: "171 Ashley Ave, Charleston, SC 29403",
    description: "Academic building for the first two years of undergraduate programs",
    status: "Active"
  },
  {
    name: "Waring Historical Library",
    code: "141",
    type: "Academic", 
    location: "175 Ashley Ave, Charleston, SC 29425",
    description: "Historical library housing rare books related to the history of health sciences in the South",
    status: "Active"
  },
  {
    name: "McClennan Banks Garage",
    code: "150",
    type: "Parking",
    location: "6 McClennan Banks Dr, Charleston, SC 29401",
    description: "Multi-level public parking garage",
    status: "Active"
  },
  {
    name: "Lucas Parking Lot",
    code: "151",
    type: "Parking", 
    location: "101 Ashley Ave, Charleston, SC 29403",
    description: "Open parking lot",
    status: "Active"
  },
  {
    name: "Wildlife House",
    code: "153",
    type: "Research",
    location: "178 Ashley Ave, Charleston, SC 29403",
    description: "Research facility for wildlife studies and veterinary programs",
    status: "Active"
  },
  {
    name: "Simons Dental Building",
    code: "155",
    type: "Academic",
    location: "24 Gamecock Street, Charleston, SC 29425",
    description: "Dental education facility with clinics and offices for dental medicine programs",
    status: "Active"
  },
  {
    name: "Cannon Park Plaza",
    code: "141A",
    type: "Administrative",
    location: "291 Calhoun St, Charleston, SC 29403",
    description: "Administrative offices",
    status: "Active"
  },
  {
    name: "123 Bee Street Building",
    code: "145",
    type: "Administrative",
    location: "123 Bee St, Charleston, SC 29425",
    description: "Administrative offices",
    status: "Active"
  },
  {
    name: "155 Cannon Street",
    code: "148",
    type: "Parking",
    location: "155 Cannon St, Charleston, SC 29403",
    description: "Parking facility",
    status: "Active"
  },
  {
    name: "Jonathan Lucas Street Garage",
    code: "162",
    type: "Parking",
    location: "97 Jonathan Lucas St, Charleston, SC 29425", 
    description: "Multi-level parking garage",
    status: "Active"
  },
  {
    name: "President Street Garage",
    code: "163",
    type: "Parking",
    location: "31 President Street, Charleston, SC 29425",
    description: "Multi-level parking garage",
    status: "Active"
  },
  {
    name: "Mount Pleasant Medical Center",
    code: "166",
    type: "Medical",
    location: "116 Hospital Dr, Mt Pleasant, SC 29464",
    description: "MUSC Health medical facility in Mount Pleasant",
    status: "Active"
  },
  {
    name: "MacAulay Museum",
    code: "191",
    type: "Academic",
    location: "175 Ashley Ave, Charleston, SC 29403",
    description: "Medical history museum facility",
    status: "Active"
  },
  {
    name: "Storm Eye Institute",
    code: "550",
    type: "Medical",
    yearBuilt: 1985,
    squareFootage: 85000,
    floors: 3,
    location: "167 Ashley Avenue, Charleston, SC 29425",
    description: "Ophthalmology clinic and research facility",
    status: "Active"
  },
  {
    name: "Drug Discovery Building",
    code: "DDB",
    type: "Research",
    yearBuilt: 2014,
    squareFootage: 195000,
    floors: 7,
    location: "70 President Street, Charleston, SC 29425",
    description: "State-of-the-art drug discovery and pharmaceutical research facility",
    status: "Active"
  },
  {
    name: "Basic Biomedical Sciences Research Building",
    code: "BBSRB",
    type: "Research",
    yearBuilt: 2010,
    squareFootage: 125000,
    floors: 8,
    location: "173 Ashley Avenue, Charleston, SC 29425",
    description: "Basic biomedical sciences research facility with laboratories and office space",
    status: "Active"
  },
  {
    name: "College of Nursing",
    code: "CON",
    type: "Academic",
    yearBuilt: 1980,
    squareFootage: 120000,
    floors: 6,
    location: "99 Jonathan Lucas Street, Charleston, SC 29425",
    description: "Nursing education and simulation facility",
    status: "Active"
  },
  {
    name: "College of Pharmacy",
    code: "COP",
    type: "Academic",
    yearBuilt: 1994,
    squareFootage: 95000,
    floors: 4,
    location: "280 Calhoun Street, Charleston, SC 29425",
    description: "Pharmacy education and research facility",
    status: "Active"
  },
  {
    name: "Clinical Sciences Building",
    code: "CSB",
    type: "Academic",
    yearBuilt: 1975,
    squareFootage: 160000,
    floors: 8,
    location: "96 Jonathan Lucas Street, Charleston, SC 29425",
    description: "Clinical education and training facility",
    status: "Active"
  },
  {
    name: "College of Dental Medicine",
    code: "CDM",
    type: "Academic",
    yearBuilt: 1967,
    squareFootage: 150000,
    floors: 4,
    location: "173 Ashley Avenue, Charleston, SC 29425",
    description: "Dental education and clinical facility",
    status: "Active"
  },
  {
    name: "Bee Street Garage",
    code: "BSG",
    type: "Parking",
    yearBuilt: 2015,
    squareFootage: 400000,
    floors: 7,
    location: "25 Bee Street, Charleston, SC 29425",
    description: "Multi-level parking garage",
    status: "Active"
  },
  {
    name: "Rutledge Tower",
    code: "RT",
    type: "Medical",
    yearBuilt: 1972,
    squareFootage: 250000,
    floors: 8,
    location: "10 McClennan Banks Drive, Charleston, SC 29425",
    description: "Patient care and clinical services",
    status: "Active"
  }
];

async function addBuildings() {
  try {
    console.log('Fetching current buildings...');
    const currentBuildings = await fetch('http://localhost:5000/api/buildings').then(r => r.json());
    const existingCodes = new Set(currentBuildings.map(b => b.code));
    const existingNames = new Set(currentBuildings.map(b => b.name.toLowerCase()));
    
    let added = 0;
    let skipped = 0;
    
    console.log('Processing buildings...\n');
    
    for (const building of completeMuscBuildingsData) {
      // Skip if building already exists by code or similar name
      const nameCheck = building.name.toLowerCase();
      const similarExists = Array.from(existingNames).some(existing => 
        existing.includes(nameCheck.split(' ')[0]) || nameCheck.includes(existing.split(' ')[0])
      );
      
      if (existingCodes.has(building.code) || similarExists) {
        console.log(`⏭️  Skipping duplicate: ${building.name} (${building.code})`);
        skipped++;
        continue;
      }
      
      try {
        const payload = {
          name: building.name,
          code: building.code,
          type: building.type,
          yearBuilt: building.yearBuilt || null,
          squareFootage: building.squareFootage || null,
          floors: building.floors || null,
          operatingHoursStart: null,
          operatingHoursEnd: null,
          location: building.location || null,
          description: building.description || null,
          status: building.status || 'Active'
        };
        
        const response = await fetch('http://localhost:5000/api/buildings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        
        if (response.ok) {
          const result = await response.json();
          console.log(`✅ Added: ${building.name} (${building.code}) - ID: ${result.id}`);
          added++;
        } else {
          const error = await response.text();
          console.log(`❌ Failed to add: ${building.name} - ${response.status}: ${error}`);
        }
      } catch (error) {
        console.log(`❌ Error adding ${building.name}: ${error.message}`);
      }
    }
    
    console.log(`\n📊 Summary:`);
    console.log(`   ✅ Added: ${added} buildings`);
    console.log(`   ⏭️  Skipped: ${skipped} duplicates`);
    console.log(`   📝 Total processed: ${completeMuscBuildingsData.length} buildings`);
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
  }
}

// Run the script
addBuildings();