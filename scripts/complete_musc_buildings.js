// Complete MUSC building list - all 92+ buildings from the facility list
const allMuscBuildings = [
  // Row 1-20
  { name: "E Building", code: "E", type: "Academic", location: "Charleston, SC", description: "Academic and administrative offices for the university", status: "Active" },
  { name: "Baruch Auditorium", code: "107", type: "Academic", location: "284 Calhoun St, Charleston, SC 29425", description: "Large auditorium and event space for university lectures", status: "Active" },
  { name: "Walton Research Building", code: "108", type: "Research", location: "39 Sabin Street, Charleston, SC 29425", description: "Research in cancer, neuroscience, and drug discovery", status: "Active" },
  { name: "College of Medicine", code: "109", type: "Academic", location: "96 Jonathan Lucas Street, Charleston, SC 29425", description: "Academic home for College of Medicine", status: "Active" },
  { name: "Clinical House", code: "122", type: "Medical", location: "Charleston, SC", description: "Clinical services building", status: "Active" },
  { name: "Colcock Hall", code: "124", type: "Academic", location: "171 Ashley Ave, Charleston, SC 29403", description: "Academic building for undergraduate programs", status: "Active" },
  { name: "Waring Historical Library", code: "141", type: "Academic", location: "175 Ashley Ave, Charleston, SC 29425", description: "Historical library for health sciences", status: "Active" },
  { name: "Harper Library", code: "148", type: "Academic", location: "Charleston, SC", description: "Medical library facility", status: "Active" },
  { name: "McClennan Banks Garage", code: "150", type: "Parking", location: "6 McClennan Banks Dr, Charleston, SC 29401", description: "Multi-level parking garage", status: "Active" },
  { name: "Lucas Parking", code: "151", type: "Parking", location: "101 Ashley Ave, Charleston, SC 29403", description: "Parking facility", status: "Active" },
  { name: "Wildlife House", code: "153", type: "Research", location: "178 Ashley Ave, Charleston, SC 29403", description: "Wildlife research facility", status: "Active" },
  { name: "Simons Dental Building", code: "155", type: "Academic", location: "24 Gamecock Street, Charleston, SC 29425", description: "Dental education facility", status: "Active" },
  { name: "Cannon Park Plaza", code: "141", type: "Administrative", location: "291 Calhoun St, Charleston, SC 29403", description: "Administrative offices", status: "Active" },
  { name: "123 Bee Street Building", code: "145", type: "Administrative", location: "123 Bee St, Charleston, SC 29425", description: "Administrative offices", status: "Active" },
  { name: "155 Cannon Street", code: "148", type: "Administrative", location: "155 Cannon St, Charleston, SC 29403", description: "Administrative building", status: "Active" },
  { name: "Jonathan Lucas Street Garage", code: "162", type: "Parking", location: "97 Jonathan Lucas St, Charleston, SC 29425", description: "Parking garage", status: "Active" },
  { name: "President Street Garage", code: "163", type: "Parking", location: "31 President Street, Charleston, SC 29425", description: "Parking garage", status: "Active" },
  { name: "116 Hospital Drive", code: "166", type: "Medical", location: "116 Hospital Dr, Mt Pleasant, SC 29464", description: "MUSC Health Education Medicine", status: "Active" },
  { name: "MacAulay Museum", code: "191", type: "Academic", location: "175 Ashley Ave, Charleston, SC 29403", description: "Medical history museum", status: "Active" },
  
  // Row 21-40
  { name: "211 Presidents Street", code: "211", type: "Administrative", location: "211 Presidents St, Charleston, SC 29425", description: "Administrative offices", status: "Active" },
  { name: "24 Presidents Street", code: "216", type: "Administrative", location: "24 Presidents St, Charleston, SC 29425", description: "Administrative offices", status: "Active" },
  { name: "72 Presidents Street", code: "221", type: "Medical", location: "72 Presidents St, Charleston, SC 29425", description: "Medical office", status: "Active" },
  { name: "90 Presidents Street", code: "224", type: "Medical", location: "90 Presidents St, Charleston, SC 29425", description: "Medical office", status: "Active" },
  { name: "72 Presidents Street", code: "225", type: "Administrative", location: "72 Presidents St, Charleston, SC 29425", description: "Administrative office", status: "Active" },
  { name: "90 Presidents Street", code: "226", type: "Administrative", location: "90 Presidents St, Charleston, SC 29425", description: "Administrative office", status: "Active" },
  { name: "19 Hagood Avenue Building", code: "228", type: "Administrative", location: "19 Hagood Ave, Charleston, SC 29403", description: "Administrative offices", status: "Active" },
  { name: "Anderson House", code: "236", type: "Academic", location: "274 Calhoun Street, Charleston, SC 29425", description: "Medical school", status: "Active" },
  { name: "91 University Blvd", code: "248", type: "Administrative", location: "91 University Blvd, Charleston, SC", description: "Administrative office", status: "Active" },
  { name: "Rutledge Avenue", code: "249", type: "Administrative", location: "206 Rutledge Ave, Charleston, SC 29403", description: "Administrative offices", status: "Active" },
  
  // Row 41-60
  { name: "57 Courtney Drive", code: "284", type: "Medical", location: "52 Courtney Dr, Charleston, SC 29401", description: "Medical facility", status: "Active" },
  { name: "70 Psychiatry Art House", code: "295", type: "Medical", location: "70 Ashley Ave, Charleston, SC 29403", description: "AFPT Housing - specialized clinic", status: "Active" },
  { name: "1 Poston Road/Hampshire University Hospital", code: "298", type: "Medical", location: "1 Poston Rd, Charleston, SC 29407", description: "Public Accessibility Outreach", status: "Active" },
  { name: "University Hospital", code: "300", type: "Medical", location: "96 Jonathan Lucas St, Charleston, SC 29425", yearBuilt: 1960, squareFootage: 800000, floors: 12, description: "Main hospital facility", status: "Active" },
  { name: "Ashley River Tower", code: "320", type: "Medical", location: "Ashley River Tower, 25 Courtenay Dr, Charleston, 5 Care", yearBuilt: 2008, squareFootage: 800000, description: "Patient care tower", status: "Active" },
  { name: "Shawn Jenkins Children's Hospital", code: "321", type: "Medical", location: "10 McClennan Banks Dr Floor 4, Charleston, SC 29425", yearBuilt: 2017, squareFootage: 625000, description: "Children's hospital", status: "Active" },
  { name: "Women's Pavilion", code: "321", type: "Medical", location: "10 McClennan Banks Dr Floor 4, Charleston, SC 29425", description: "Women's health pavilion", status: "Active" },
  { name: "Institute of Psychiatry Building", code: "330", type: "Medical", location: "67 President Street, Charleston, SC 29425", description: "Psychiatric care facility", status: "Active" },
  { name: "Bioengineering Building", code: "335", type: "Research", location: "68 President Street, Charleston, SC 29425", description: "Bio labs with advanced tech", status: "Active" },
  { name: "Storm Thurmond Building", code: "344", type: "Research", location: "114 Doughty Street, Charleston, SC 29425", description: "Biomedical research building", status: "Active" },
  
  // Row 61-80
  { name: "ADS Highway 17 North", code: "352", type: "Medical", location: "2118 Hwy 17 Suite 100, Mt Pleasant, SC 29464", description: "Medical facility", status: "Active" },
  { name: "10 Barre St Parking Garage", code: "356", type: "Parking", location: "10 Barre St, Charleston, SC 29401", description: "Parking garage with chillers", status: "Active" },
  { name: "Charleston Road Lithos Hours", code: "359", type: "Medical", location: "1600 Sam Rittenburg Blvd, Charleston, SC 29407", description: "Medical pavilion", status: "Active" },
  { name: "Pavilion", code: "380", type: "Medical", location: "2500 Mall Dr, North Charleston, SC 29406", description: "Medical pavilion", status: "Active" },
  { name: "Doughty Street Building", code: "416", type: "Medical", location: "125 Doughty Street, Charleston, SC 29425", description: "Gastroenterology clinic", status: "Active" },
  { name: "Bee Street Building", code: "420", type: "Medical", location: "160 Bee St, Charleston, SC 29425", description: "Health sciences facility", status: "Active" },
  { name: "Leillers Place West", code: "447", type: "Medical", location: "6400 Leillers Pt W, North Charleston, SC 29406", description: "Children's health services", status: "Active" },
  { name: "Rutledge Building", code: "500", type: "Administrative", location: "171 Ashley Ave, Charleston, SC 29425", description: "Administrative building", status: "Active" },
  { name: "Medical Library", code: "509", type: "Academic", location: "171 Ashley Ave, Charleston, SC 29425", description: "Medical library", status: "Active" },
  { name: "Darby Children's Research West", code: "515", type: "Research", location: "Ashley Ave, Charleston, SC 29425", description: "Pediatric research", status: "Active" },
  
  // Additional buildings from list
  { name: "Dental Clinic & Building", code: "525", type: "Medical", location: "173 Ashley Ave, Charleston, SC 29425", description: "Dental clinic", status: "Active" },
  { name: "Storm Eye Institute (Main)", code: "550", type: "Medical", location: "155 Rutledge Ave, Charleston, SC 29425", description: "Ophthalmology clinic", status: "Active" },
  { name: "Rutledge Research Building", code: "575", type: "Research", location: "135 Rutledge Ave, Charleston, SC 29425", description: "Research facility", status: "Active" },
  { name: "116 Chuck Dailey Blvd", code: "616", type: "Medical", location: "116 Chuck Dailey Blvd, Mt Pleasant, SC 29464", description: "MUSC Health Plan Management", status: "Active" },
  { name: "Charleston Institute", code: "625", type: "Academic", location: "167 Ashley Ave, Charleston, SC 29425", description: "Education institute", status: "Active" },
  { name: "Stone Biology Research Building", code: "640", type: "Research", location: "77 President St, Charleston, SC 29425", description: "Biology research", status: "Active" },
  { name: "45 Bee Street", code: "701", type: "Research", location: "45 Bee St, Charleston, SC 29425", description: "Research facility", status: "Active" },
  { name: "Drug Discovery Building", code: "776", type: "Research", location: "114 Doughty Street, Charleston, SC 29425", description: "Drug discovery research", status: "Active" },
  { name: "Public Safety Building", code: "800", type: "Administrative", location: "81 President St, Charleston, SC 29425", description: "Public safety services", status: "Active" },
  { name: "University Hospital Extension", code: "900", type: "Medical", location: "165 Ashley Ave, Charleston, SC 29425", description: "Hospital extension", status: "Active" },
  { name: "96 Bee Street", code: "917", type: "Administrative", location: "53 Bee St, Charleston, SC 29425", description: "Administrative offices", status: "Active" },
  { name: "Hollings Cancer Center", code: "929", type: "Medical", location: "86 Jonathan Lucas St, Charleston, SC 29425", description: "Cancer center", status: "Active" },
  { name: "COLL of HLTH PROF COMPLEX", code: "951", type: "Academic", location: "151 Rutledge Ave Building B, Charleston, SC 29425", description: "Health professions college", status: "Active" },
  { name: "Rutledge Garage (50V)", code: "959", type: "Parking", location: "168 Ashley Ave, Charleston, SC 29425", description: "Parking garage", status: "Active" },
  { name: "Harper's Student/Wellness Center", code: "975", type: "Academic", location: "45 Courtney Dr, Charleston, SC 29425", description: "Student wellness center", status: "Active" },
  { name: "43 Bee Street", code: "981", type: "Administrative", location: "43 Bee St, Charleston, SC 29425", description: "Administrative building", status: "Active" },
  
  // Parking and Surface lots
  { name: "Colcock Hall Surface Parking Lot", code: "PF09", type: "Parking", location: "173 Ashley Ave, Charleston, SC 29403", description: "Surface parking", status: "Active" },
  { name: "LCC-Courtyard", code: "PF20", type: "Parking", location: "56 Courtney Dr, Charleston, SC", description: "Courtyard parking", status: "Active" },
  { name: "Lockwood", code: "PF21", type: "Parking", location: "Charleston, SC", description: "Parking facility", status: "Active" },
  { name: "Balliot Surface Parking", code: "PF22", type: "Parking", location: "Corner of Bee St and Courtenay Dr, Charleston, SC", description: "Surface parking", status: "Active" },
  { name: "Balliot Surface Parking", code: "PF23", type: "Parking", location: "84 Courtenay Dr, Charleston, SC 29425", description: "Surface parking", status: "Active" },
  { name: "Sabin Street", code: "PH08", type: "Parking", location: "Sabin St, Charleston, SC 29425", description: "Street parking", status: "Active" }
];

async function addAllBuildings() {
  try {
    console.log('Fetching current buildings...');
    const currentBuildings = await fetch('http://localhost:5000/api/buildings').then(r => r.json());
    const existingCodes = new Set(currentBuildings.map(b => b.code));
    const existingNames = new Set(currentBuildings.map(b => b.name.toLowerCase()));
    
    let added = 0;
    let skipped = 0;
    let errors = 0;
    
    console.log(`Processing all ${allMuscBuildings.length} buildings from facility list...\n`);
    
    for (const building of allMuscBuildings) {
      // Check for duplicates
      const nameCheck = building.name.toLowerCase();
      const codeExists = existingCodes.has(building.code);
      const nameExists = existingNames.has(nameCheck);
      
      if (codeExists || nameExists) {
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
          
          // Add to existing sets to prevent future duplicates in this batch
          existingCodes.add(building.code);
          existingNames.add(nameCheck);
        } else {
          const error = await response.text();
          console.log(`❌ Failed to add: ${building.name} - ${response.status}: ${error}`);
          errors++;
        }
      } catch (error) {
        console.log(`❌ Error adding ${building.name}: ${error.message}`);
        errors++;
      }
    }
    
    console.log(`\n📊 Final Summary:`);
    console.log(`   ✅ Added: ${added} buildings`);
    console.log(`   ⏭️  Skipped: ${skipped} duplicates`);
    console.log(`   ❌ Errors: ${errors} failed`);
    console.log(`   📝 Total processed: ${allMuscBuildings.length} buildings`);
    
    // Show final count
    const finalBuildings = await fetch('http://localhost:5000/api/buildings').then(r => r.json());
    console.log(`   🏢 Total buildings in system: ${finalBuildings.length}`);
    
  } catch (error) {
    console.error('❌ Script failed:', error.message);
  }
}

addAllBuildings();