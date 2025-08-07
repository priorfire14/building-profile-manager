// Pre-populated MUSC building data for easy import
// This data is based on common MUSC facilities - please update with actual data from your PDF

export interface MUSCBuildingData {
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

export const muscBuildingsData: MUSCBuildingData[] = [
  {
    name: "Basic Biomedical Sciences Research Building",
    code: "BBSRB",
    type: "Research",
    yearBuilt: 2010,
    squareFootage: 125000,
    floors: 8,
    location: "173 Ashley Avenue",
    description: "Basic biomedical sciences research facility with laboratories and office space",
    status: "Active"
  },
  {
    name: "Medical University Hospital",
    code: "MUH",
    type: "Medical",
    yearBuilt: 1960,
    squareFootage: 800000,
    floors: 12,
    location: "169 Ashley Avenue",
    description: "Main hospital facility providing comprehensive medical services",
    status: "Active"
  },
  {
    name: "Shawn Jenkins Children's Hospital and Pearl Tourville Women's Pavilion",
    code: "SJCH",
    type: "Medical",
    yearBuilt: 2017,
    squareFootage: 625000,
    floors: 10,
    location: "10 McClennan Banks Drive",
    description: "State-of-the-art 250 bed hospital serving pediatrics and obstetrics. Features the state's largest Level 4 NICU with over 80 licensed beds, 70 cancer and medical-surgical beds, 57 PICU and cardiac ICU beds, 17 Labor & Delivery rooms, 36 mother/baby post-partum rooms, 2 obstetrical operating suites, Children's Emergency Room, indoor/outdoor play areas, family respite areas with showers and laundry facilities, and dedicated cafeteria overlooking the Ashley River.",
    status: "Active"
  },
  {
    name: "Drug Discovery Building",
    code: "DDB",
    type: "Research",
    yearBuilt: 2014,
    squareFootage: 195000,
    floors: 7,
    location: "70 President Street",
    description: "State-of-the-art drug discovery and pharmaceutical research facility",
    status: "Active"
  },
  {
    name: "College of Medicine Building",
    code: "COM",
    type: "Academic",
    yearBuilt: 1958,
    squareFootage: 180000,
    floors: 5,
    location: "96 Jonathan Lucas Street",
    description: "Main academic building for medical education",
    status: "Active"
  },
  {
    name: "College of Dental Medicine",
    code: "CDM",
    type: "Academic",
    yearBuilt: 1967,
    squareFootage: 150000,
    floors: 4,
    location: "173 Ashley Avenue",
    description: "Dental education and clinical facility",
    status: "Active"
  },
  {
    name: "Hollings Cancer Center",
    code: "HCC",
    type: "Medical",
    yearBuilt: 2009,
    squareFootage: 750000,
    floors: 12,
    location: "86 Jonathan Lucas Street",
    description: "Comprehensive cancer treatment and research facility",
    status: "Active"
  },
  {
    name: "College of Nursing",
    code: "CON",
    type: "Academic",
    yearBuilt: 1980,
    squareFootage: 120000,
    floors: 6,
    location: "99 Jonathan Lucas Street",
    description: "Nursing education and simulation facility",
    status: "Active"
  },
  {
    name: "Walton Research Building",
    code: "WRB",
    type: "Research",
    yearBuilt: 1990,
    squareFootage: 220000,
    floors: 7,
    location: "39 Sabin Street",
    description: "Biomedical research laboratories and offices",
    status: "Active"
  },
  {
    name: "Storm Eye Institute",
    code: "SEI",
    type: "Medical",
    yearBuilt: 1985,
    squareFootage: 85000,
    floors: 3,
    location: "167 Ashley Avenue",
    description: "Ophthalmology clinic and research facility",
    status: "Active"
  },
  {
    name: "Clinical Sciences Building",
    code: "CSB",
    type: "Academic",
    yearBuilt: 1975,
    squareFootage: 160000,
    floors: 8,
    location: "96 Jonathan Lucas Street",
    description: "Clinical education and training facility",
    status: "Active"
  },
  {
    name: "Bee Street Garage",
    code: "BSG",
    type: "Parking",
    yearBuilt: 2015,
    squareFootage: 400000,
    floors: 7,
    location: "25 Bee Street",
    description: "Multi-level parking garage",
    status: "Active"
  },
  {
    name: "Ashley River Tower",
    code: "ART",
    type: "Medical",
    yearBuilt: 2008,
    squareFootage: 800000,
    floors: 12,
    location: "125 Doughty Street",
    description: "Patient care tower with nearly 800 licensed beds serving digestive health, heart and vascular care, and cancer care. Features private rooms, concierge service, valet parking, family lounges, wireless capabilities, retail shops and dining. Houses the Digestive Disease Center, Heart and Vascular Center, and Emergency Department.",
    status: "Active"
  },
  {
    name: "Rutledge Tower",
    code: "RT",
    type: "Medical",
    yearBuilt: 1972,
    squareFootage: 250000,
    floors: 8,
    location: "10 McClennan Banks Drive",
    description: "Patient care and clinical services",
    status: "Active"
  },
  {
    name: "College of Pharmacy",
    code: "COP",
    type: "Academic",
    yearBuilt: 1994,
    squareFootage: 95000,
    floors: 4,
    location: "280 Calhoun Street",
    description: "Pharmacy education and research facility",
    status: "Active"
  }
];