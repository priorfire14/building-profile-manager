// Complete MUSC building data extracted from the facility list
export interface CompleteMUSCBuildingData {
  name: string;
  code: string;
  type: string;
  yearBuilt?: number;
  squareFootage?: number;
  floors?: number;
  location?: string;
  description?: string;
  status: string;
}

export const completeMuscBuildingsData: CompleteMUSCBuildingData[] = [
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
    code: "141",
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
    name: "Jonathan Lucas Street Lot Parking Booth",
    code: "149",
    type: "Parking",
    location: "155 Spring St, Charleston, SC 29403",
    description: "Parking booth facility",
    status: "Active"
  },
  {
    name: "Jonathan Lucas Street Garage (PoD)",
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
    name: "116 Hospital Drive",
    code: "166",
    type: "Medical",
    location: "116 Hospital Dr, Mt Pleasant, SC 29464",
    description: "MUSC Health Education Medicine facility",
    status: "Active"
  },
  {
    name: "MacAulay Museum",
    code: "191",
    type: "Academic",
    location: "175 Ashley Ave, Charleston, SC 29403",
    description: "Museum facility",
    status: "Active"
  },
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
    type: "Administrative",
    location: "72 Presidents St, Charleston, SC 29425",
    description: "Medical office",
    status: "Active"
  },
  {
    name: "90 Presidents Street",
    code: "224",
    type: "Administrative", 
    location: "90 Presidents St, Charleston, SC 29425",
    description: "Medical office",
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
    description: "Medical school building",
    status: "Active"
  },
  {
    name: "Rutledge Avenue",
    code: "249",
    type: "Administrative",
    location: "206 Rutledge Ave, Charleston, SC 29403",
    description: "Administrative offices",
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
    name: "70 Psychiatry Art House",
    code: "295",
    type: "Medical",
    location: "70 Ashley Ave, Charleston, SC 29403",
    description: "AFPT HOUSING - Residential specialized clinic",
    status: "Active"
  },
  {
    name: "1 Poston Road/Hampshire",
    code: "298",
    type: "Administrative", 
    location: "1 Poston Rd, Charleston, SC 29407",
    description: "Public Accessibility Outreach",
    status: "Active"
  },
  {
    name: "University Hospital",
    code: "300",
    type: "Medical",
    location: "96 Jonathan Lucas St, Charleston, SC 29425",
    description: "Main hospital facility with comprehensive medical care and emergency services",
    status: "Active"
  },
  {
    name: "Ashley River Tower",
    code: "320", 
    type: "Medical",
    yearBuilt: 2008,
    squareFootage: 800000,
    floors: 12,
    location: "25 Courtenay Dr, Charleston, 5 Care",
    description: "Patient care tower with nearly 800 licensed beds serving digestive health, heart and vascular care, and cancer care",
    status: "Active"
  },
  {
    name: "Shawn Jenkins Children's Hospital",
    code: "321",
    type: "Medical",
    yearBuilt: 2017,
    squareFootage: 625000,
    floors: 10,
    location: "10 McClennan Banks Dr Floor 4, Charleston, SC 29425",
    description: "250 bed pediatric and obstetrics hospital with Level 4 NICU",
    status: "Active"
  },
  {
    name: "Women's Pavilion", 
    code: "321",
    type: "Medical",
    yearBuilt: 2017,
    location: "10 McClennan Banks Dr Floor 4, Charleston, SC 29425",
    description: "Pearl Tourville Women's Pavilion integrated with Children's Hospital",
    status: "Active"
  },
  {
    name: "Hollings Cancer Center",
    code: "330",
    type: "Medical",
    yearBuilt: 2009,
    squareFootage: 750000,
    floors: 12,
    location: "86 Jonathan Lucas St, Charleston, SC 29425",
    description: "Comprehensive cancer treatment and research facility",
    status: "Active"
  },
  {
    name: "Bioengineering Building",
    code: "335",
    type: "Research",
    location: "68 President Street, Charleston, SC 29425",
    description: "Bio labs with advanced tech x 4",
    status: "Active"
  },
  {
    name: "Strom Thurmond Building",
    code: "344",
    type: "Research",
    location: "114 Doughty Street, Charleston, SC 29425", 
    description: "Strom Thurmond Building x Biomedical x Dental Spm",
    status: "Active"
  },
  {
    name: "ADS Highway 17 North",
    code: "352",
    type: "Medical",
    location: "2116 Hwy 17 Suite 100, Mt Pleasant, SC 29464",
    description: "Medical facility",
    status: "Active"
  },
  {
    name: "10 Barre St Parking Garage",
    code: "356",
    type: "Parking", 
    location: "10 Barre St, Charleston, SC 29401",
    description: "Three 3,300 ton chillers paired with three cooling towers, three 4500w ice tube thermal energy storage plus ice harvesting system, two steam generating fire tubes to feed 2x 3000kw generators",
    status: "Active"
  },
  {
    name: "Charleston Road Lithos Hours",
    code: "359",
    type: "Medical",
    location: "1600 Sam Rittenburg Blvd, Charleston, SC 29407",
    description: "Medical facility specializing in Urology Ear, Nose, Throat Gastroenterology & Endocrinology & Oncology and Surgery Medical Pavilion Banahan",
    status: "Active"
  },
  {
    name: "Pavilion",
    code: "380",
    type: "Medical",
    location: "2500 Mall Dr, North Charleston, SC 29406",
    description: "Pavilion Banahan",
    status: "Active"
  },
  {
    name: "Doughty Street Building",
    code: "416",
    type: "Medical",
    location: "125 Doughty Street, Charleston, SC 29425",
    description: "Gastroenterology Clinic and allergy Clinic with allergy outpatient services",
    status: "Active"
  },
  {
    name: "Bee Street Building",
    code: "420",
    type: "Administrative",
    location: "160 Bee St, Charleston, SC 29425",
    description: "MUSC College Health Science and Internal Medicine Ear Nose Throat",
    status: "Active"
  },
  {
    name: "Leillers Place West",
    code: "447",
    type: "Medical", 
    location: "6400 Leillers Pt W, North Charleston, SC 29406",
    description: "MUSC Children Health Science Urology Ear Nose-Throat",
    status: "Active"
  },
  {
    name: "Rutledge Building",
    code: "500",
    type: "Administrative",
    location: "171 Ashley Ave, Charleston, SC 29425",
    description: "Administrative building",
    status: "Active"
  },
  {
    name: "Medical Library",
    code: "509",
    type: "Academic",
    location: "171 Ashley Ave, Charleston, SC 29425",
    description: "Medical library facility",
    status: "Active"
  },
  {
    name: "Darby Children Research West",
    code: "515",
    type: "Research",
    location: "Ashley Ave, Charleston, SC 29425",
    description: "Research facility",
    status: "Active"
  },
  {
    name: "Dental Clinic & Building",
    code: "525",
    type: "Academic",
    location: "173 Ashley Ave, Charleston, SC 29425",
    description: "5.6pm per goofc closed weekends",
    status: "Active"
  },
  {
    name: "Storm Eye Institute (Main)",
    code: "550",
    type: "Medical",
    location: "155 Rutledge Ave, Charleston, SC 29425",
    description: "Ophthalmology clinic and research facility",
    status: "Active"
  },
  {
    name: "Rutledge Research Building (PoD)",
    code: "575",
    type: "Research",
    location: "135 Rutledge Ave, Charleston, SC 29425",
    description: "Research building",
    status: "Active"
  },
  {
    name: "116 Chuck Dailey Blvd",
    code: "616",
    type: "Medical",
    location: "116 Chuck Dailey Blvd, Mt Pleasant, SC 29464",
    description: "MUSC Health Plan Management at Chuck Dailey Medical Park - 5.6pm per goofc closed weekends",
    status: "Active"
  },
  {
    name: "Charleston Institute",
    code: "625",
    type: "Academic",
    location: "167 Ashley Ave, Charleston, SC 29425",
    description: "5.6pm per goofc closed weekends",
    status: "Active"
  },
  {
    name: "Stone Biology Research Building", 
    code: "640",
    type: "Research",
    location: "77 President St, Charleston, SC 29425",
    description: "Biotechnology research facility",
    status: "Active"
  },
  {
    name: "Basic Street",
    code: "701",
    type: "Research",
    location: "45 Bee St, Charleston, SC 29425",
    description: "Research facility",
    status: "Active"
  },
  {
    name: "Drug Discovery Building",
    code: "776",
    type: "Research", 
    location: "114 Doughty Street, Charleston, SC 29425",
    description: "med tv charly the iv psychiatric hospital",
    status: "Active"
  },
  {
    name: "Public Safety Building",
    code: "800",
    type: "Administrative",
    location: "81 President St, Charleston, SC 29425",
    description: "Public safety and security services",
    status: "Active"
  },
  {
    name: "University Hospital Extension",
    code: "900", 
    type: "Medical",
    location: "165 Ashley Ave, Charleston, SC 29425",
    description: "Hospital extension facility",
    status: "Active"
  },
  {
    name: "96 Bee Street",
    code: "917",
    type: "Administrative",
    location: "53 Bee St, Charleston, SC 29425",
    description: "Administrative offices",
    status: "Active"
  },
  {
    name: "Holling's Cancer Center",
    code: "929",
    type: "Medical",
    location: "86 Jonathan Lucas St, Charleston, SC 29425", 
    description: "Comprehensive cancer center with clinical and research facilities",
    status: "Active"
  },
  {
    name: "COLL of HLTH PROF COMPLEX",
    code: "951",
    type: "Academic",
    location: "151 Rutledge Ave Building B, Charleston, SC 29425",
    description: "College of Health Professions",
    status: "Active"
  },
  {
    name: "Rutledge Garage (SoV)",
    code: "959",
    type: "Parking",
    location: "168 Ashley Ave, Charleston, SC 29425",
    description: "Multi-level parking garage",
    status: "Active"
  },
  {
    name: "Harper's Student/Wellness Center",
    code: "975",
    type: "Academic",
    location: "45 Courtney Dr, Charleston, SC 29425",
    description: "Student wellness and recreation facility",
    status: "Active"
  },
  {
    name: "Bee St Street",
    code: "981", 
    type: "Administrative",
    location: "43 Bee St, Charleston, SC 29425",
    description: "Administrative building",
    status: "Active"
  }
];