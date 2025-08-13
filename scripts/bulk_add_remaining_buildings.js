// Script to add remaining MUSC buildings from the facility list
const remainingBuildingsData = [
  {
    name: "211 Presidents Street",
    code: "213",
    type: "Administrative",
    location: "211 Presidents St, Charleston, SC 29425",
    description: "Administrative offices",
    status: "Active"
  },
  {
    name: "24 Presidents Street",
    code: "216", 
    type: "Administrative",
    location: "24 Presidents St, Charleston, SC 29425",
    description: "Administrative offices",
    status: "Active"
  },
  {
    name: "72 Presidents Street",
    code: "221",
    type: "Medical",
    location: "72 Presidents St, Charleston, SC 29425",
    description: "Medical office building",
    status: "Active"
  },
  {
    name: "90 Presidents Street",
    code: "224",
    type: "Medical", 
    location: "90 Presidents St, Charleston, SC 29425",
    description: "Medical office building",
    status: "Active"
  },
  {
    name: "19 Hagood Avenue Building",
    code: "225",
    type: "Administrative",
    location: "19 Hagood Ave, Charleston, SC 29403",
    description: "Administrative and academic offices",
    status: "Active"
  },
  {
    name: "Anderson House",
    code: "236",
    type: "Academic",
    location: "274 Calhoun Street, Charleston, SC 29425",
    description: "Medical education building",
    status: "Active"
  },
  {
    name: "57 Courtney Drive",
    code: "284",
    type: "Medical",
    location: "52 Courtney Dr, Charleston, SC 29401", 
    description: "Medical facility",
    status: "Active"
  },
  {
    name: "Psychiatry Art House",
    code: "295",
    type: "Medical",
    location: "70 Ashley Ave, Charleston, SC 29403",
    description: "Psychiatry residential specialized clinic",
    status: "Active"
  },
  {
    name: "University Hospital Main",
    code: "300",
    type: "Medical",
    yearBuilt: 1960,
    squareFootage: 800000,
    floors: 12,
    location: "96 Jonathan Lucas St, Charleston, SC 29425",
    description: "Main hospital facility with comprehensive medical care and emergency services",
    status: "Active"
  },
  {
    name: "Bioengineering Building",
    code: "335",
    type: "Research",
    location: "68 President Street, Charleston, SC 29425",
    description: "Bioengineering research facility with advanced technology labs",
    status: "Active"
  },
  {
    name: "Strom Thurmond Building",
    code: "344",
    type: "Research",
    location: "114 Doughty Street, Charleston, SC 29425", 
    description: "Research building for biomedical and dental sciences",
    status: "Active"
  },
  {
    name: "10 Barre Street Parking Garage",
    code: "356",
    type: "Parking",
    location: "10 Barre St, Charleston, SC 29401",
    description: "Multi-level parking garage with mechanical systems",
    status: "Active"
  },
  {
    name: "Sam Rittenberg Medical Pavilion",
    code: "359",
    type: "Medical",
    location: "1600 Sam Rittenburg Blvd, Charleston, SC 29407",
    description: "Medical pavilion specializing in Urology, ENT, Gastroenterology, Endocrinology and Oncology",
    status: "Active"
  },
  {
    name: "North Charleston Medical Pavilion",
    code: "380",
    type: "Medical",
    location: "2500 Mall Dr, North Charleston, SC 29406",
    description: "Comprehensive medical services pavilion",
    status: "Active"
  },
  {
    name: "Doughty Street Medical Building",
    code: "416",
    type: "Medical",
    location: "125 Doughty Street, Charleston, SC 29425",
    description: "Gastroenterology and allergy clinic with outpatient services",
    status: "Active"
  },
  {
    name: "Bee Street Medical Building",
    code: "420",
    type: "Medical",
    location: "160 Bee St, Charleston, SC 29425",
    description: "MUSC Health Sciences and Internal Medicine facility",
    status: "Active"
  },
  {
    name: "Leillers Point West",
    code: "447",
    type: "Medical", 
    location: "6400 Leillers Pt W, North Charleston, SC 29406",
    description: "MUSC Children's Health Sciences Urology and ENT facility",
    status: "Active"
  },
  {
    name: "Rutledge Administrative Building",
    code: "500",
    type: "Administrative",
    location: "171 Ashley Ave, Charleston, SC 29425",
    description: "Main administrative building",
    status: "Active"
  },
  {
    name: "Medical Library Building",
    code: "509",
    type: "Academic",
    location: "171 Ashley Ave, Charleston, SC 29425",
    description: "Medical library and academic resources",
    status: "Active"
  },
  {
    name: "Darby Children's Research Building",
    code: "515",
    type: "Research",
    location: "Ashley Ave, Charleston, SC 29425",
    description: "Pediatric research facility",
    status: "Active"
  },
  {
    name: "Dental Clinic Building",
    code: "525",
    type: "Medical",
    location: "173 Ashley Ave, Charleston, SC 29425",
    description: "Comprehensive dental clinic and treatment facility",
    status: "Active"
  },
  {
    name: "Rutledge Research Building",
    code: "575",
    type: "Research",
    location: "135 Rutledge Ave, Charleston, SC 29425",
    description: "Multi-disciplinary research facility",
    status: "Active"
  },
  {
    name: "Chuck Dailey Medical Park",
    code: "616",
    type: "Medical",
    location: "116 Chuck Dailey Blvd, Mt Pleasant, SC 29464",
    description: "MUSC Health Plan Management and medical services",
    status: "Active"
  },
  {
    name: "Charleston Health Sciences Institute",
    code: "625",
    type: "Academic",
    location: "167 Ashley Ave, Charleston, SC 29425",
    description: "Health sciences education and training institute",
    status: "Active"
  },
  {
    name: "Stone Biology Research Building", 
    code: "640",
    type: "Research",
    location: "77 President St, Charleston, SC 29425",
    description: "Biotechnology and molecular biology research facility",
    status: "Active"
  },
  {
    name: "45 Bee Street Research",
    code: "701",
    type: "Research",
    location: "45 Bee St, Charleston, SC 29425",
    description: "Research facility",
    status: "Active"
  },
  {
    name: "Public Safety Building",
    code: "800",
    type: "Administrative",
    location: "81 President St, Charleston, SC 29425",
    description: "Campus public safety and security services",
    status: "Active"
  },
  {
    name: "University Hospital Extension",
    code: "900", 
    type: "Medical",
    location: "165 Ashley Ave, Charleston, SC 29425",
    description: "Hospital extension and support services",
    status: "Active"
  },
  {
    name: "96 Bee Street Administrative",
    code: "917",
    type: "Administrative",
    location: "53 Bee St, Charleston, SC 29425",
    description: "Administrative offices",
    status: "Active"
  },
  {
    name: "Health Professions Complex",
    code: "951",
    type: "Academic",
    location: "151 Rutledge Ave Building B, Charleston, SC 29425",
    description: "College of Health Professions educational facility",
    status: "Active"
  },
  {
    name: "Rutledge Parking Garage",
    code: "959",
    type: "Parking",
    location: "168 Ashley Ave, Charleston, SC 29425",
    description: "Multi-level parking garage",
    status: "Active"
  },
  {
    name: "Harper Student Wellness Center",
    code: "975",
    type: "Academic",
    location: "45 Courtney Dr, Charleston, SC 29425",
    description: "Student wellness and recreation facility with fitness center",
    status: "Active"
  },
  {
    name: "43 Bee Street Building",
    code: "981", 
    type: "Administrative",
    location: "43 Bee St, Charleston, SC 29425",
    description: "Administrative offices",
    status: "Active"
  }
];

async function addRemainingBuildings() {
  try {
    console.log('Fetching current buildings...');
    const currentBuildings = await fetch('http://localhost:5000/api/buildings').then(r => r.json());
    const existingCodes = new Set(currentBuildings.map(b => b.code));
    const existingNames = new Set(currentBuildings.map(b => b.name.toLowerCase()));
    
    let added = 0;
    let skipped = 0;
    
    console.log('Processing remaining buildings...\n');
    
    for (const building of remainingBuildingsData) {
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
    
    console.log(`\n📊 Summary for remaining buildings:`);
    console.log(`   ✅ Added: ${added} buildings`);
    console.log(`   ⏭️  Skipped: ${skipped} duplicates`);
    console.log(`   📝 Total processed: ${remainingBuildingsData.length} buildings`);
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
  }
}

// Run the script
addRemainingBuildings();