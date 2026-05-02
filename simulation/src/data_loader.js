const path = require('path');
const fs = require('fs');
const csvParse = require('csv-parse/sync');
const xlsx = require('xlsx');

/**
 * Utility to load a CSV file into an array of objects.
 * Returns empty array if file does not exist.
 */
function loadCsv(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return csvParse.parse(content, { columns: true, skip_empty_lines: true });
  } catch (e) {
    console.warn(`CSV load failed for ${filePath}: ${e.message}`);
    return [];
  }
}

/**
 * Utility to load the first sheet of an Excel workbook.
 */
function loadXlsx(filePath) {
  try {
    const wb = xlsx.readFile(filePath);
    const sheetName = wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    return xlsx.utils.sheet_to_json(ws);
  } catch (e) {
    console.warn(`XLSX load failed for ${filePath}: ${e.message}`);
    return [];
  }
}

/**
 * Load mock survey data when real files are missing.
 * Each record contains: drinkCategory (0,1,2), spend (USD), experienceScore (0‑10).
 */
function generateMockSurvey(num = 500) {
  const records = [];
  for (let i = 0; i < num; i++) {
    const drinkCategory = Math.floor(Math.random() * 3); // 0 abstainer, 1 moderate, 2 heavy
    const baseSpend = [30, 55, 80][drinkCategory]; // average spend per hour
    const spend = baseSpend + Math.random() * 20 - 10; // +/-10 variation
    const baseExp = [7, 8.5, 6][drinkCategory];
    const experienceScore = Math.max(0, Math.min(10, baseExp + (Math.random() - 0.5) * 2));
    records.push({ drinkCategory, spend, experienceScore });
  }
  return records;
}

/**
 * Public API – load survey data.
 * Looks for CSV/Excel files in RiverfestData folder. If none found, returns mock data.
 */
function loadSurveyData() {
  const dataDir = path.resolve(__dirname, '../../RiverfestData');
  // try CSV then XLSX
  const csvPath = path.join(dataDir, 'Survey2024.csv');
  if (fs.existsSync(csvPath)) return loadCsv(csvPath);
  const xlsxPath = path.join(dataDir, 'Survey2024.xlsx');
  if (fs.existsSync(xlsxPath)) return loadXlsx(xlsxPath);
  console.info('No survey file found – using mock data');
  return generateMockSurvey();
}

module.exports = { loadSurveyData };
