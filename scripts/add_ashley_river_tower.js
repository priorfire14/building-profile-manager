// Script to add Ashley River Tower with the provided image
const fs = require('fs');
const path = require('path');

const addAshleyRiverTower = async () => {
  try {
    // Building data
    const buildingData = {
      name: "Ashley River Tower",
      code: "ART", 
      type: "Medical",
      yearBuilt: 2008,
      squareFootage: 800000,
      floors: 12,
      operatingHoursStart: null,
      operatingHoursEnd: null,
      location: "125 Doughty Street",
      description: "Patient care tower with nearly 800 licensed beds serving digestive health, heart and vascular care, and cancer care. Features private rooms, concierge service, valet parking, family lounges, wireless capabilities, retail shops and dining. Houses the Digestive Disease Center, Heart and Vascular Center, and Emergency Department.",
      status: "Active"
    };

    // Create building
    const buildingResponse = await fetch('http://localhost:5000/api/buildings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(buildingData)
    });

    if (!buildingResponse.ok) {
      throw new Error(`Failed to create building: ${buildingResponse.statusText}`);
    }

    const building = await buildingResponse.json();
    console.log('Building created:', building);

    // Upload image if exists
    const imagePath = path.join(__dirname, '..', 'uploads', 'ashley_river_tower.png');
    if (fs.existsSync(imagePath)) {
      const FormData = require('form-data');
      const form = new FormData();
      
      form.append('file', fs.createReadStream(imagePath));
      form.append('category', 'Photos');
      form.append('description', 'Ashley River Tower exterior view showing modern medical facility architecture');

      const documentResponse = await fetch(`http://localhost:5000/api/buildings/${building.id}/documents`, {
        method: 'POST',
        body: form
      });

      if (!documentResponse.ok) {
        throw new Error(`Failed to upload image: ${documentResponse.statusText}`);
      }

      const document = await documentResponse.json();
      console.log('Image uploaded:', document);
    } else {
      console.log('Image file not found at:', imagePath);
    }

    console.log('Ashley River Tower added successfully!');
  } catch (error) {
    console.error('Error adding Ashley River Tower:', error);
  }
};

// Run if called directly
if (require.main === module) {
  addAshleyRiverTower();
}

module.exports = { addAshleyRiverTower };