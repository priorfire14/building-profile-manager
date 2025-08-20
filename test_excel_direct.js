const ExcelJS = require('exceljs');
const fs = require('fs');

async function testExcelParsing() {
  try {
    const filePath = '/tmp/test_building_list.xlsx';
    
    console.log('Testing Excel parsing directly...');
    console.log('File exists:', fs.existsSync(filePath));
    
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    
    console.log('Workbook loaded successfully!');
    console.log('Number of sheets:', workbook.worksheets.length);
    
    workbook.eachSheet((worksheet, sheetId) => {
      console.log(`\nSheet ${sheetId}: ${worksheet.name}`);
      console.log(`Rows: ${worksheet.rowCount}, Columns: ${worksheet.columnCount}`);
      
      // Show first few rows
      for (let rowNum = 1; rowNum <= Math.min(5, worksheet.rowCount); rowNum++) {
        const row = worksheet.getRow(rowNum);
        const cellValues = row.values.slice(1); // Remove index 0
        console.log(`Row ${rowNum}:`, cellValues);
      }
    });
    
    console.log('\nExcel parsing test completed successfully!');
    
  } catch (error) {
    console.error('Error testing Excel parsing:', error);
  }
}

testExcelParsing();