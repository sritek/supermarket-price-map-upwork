import Papa from 'papaparse';
import { CSVRow, Supermarket } from './types';

/**
 * Parses CSV content into Supermarket data
 */
export function parseCSV(csvContent: string): {
  data: Supermarket[];
  errors: string[];
} {
  const errors: string[] = [];
  
  const result = Papa.parse<CSVRow>(csvContent, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  if (result.errors.length > 0) {
    result.errors.forEach((err) => {
      errors.push(`Row ${err.row}: ${err.message}`);
    });
  }

  const requiredColumns = ['name', 'latitude', 'longitude', 'price', 'updated_date'];
  const headers = result.meta.fields || [];
  const missingColumns = requiredColumns.filter(
    (col) => !headers.includes(col)
  );

  if (missingColumns.length > 0) {
    errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
    return { data: [], errors };
  }

  const supermarkets: Supermarket[] = [];

  result.data.forEach((row, index) => {
    const rowNum = index + 2; // Account for header row and 0-indexing

    // Validate name
    if (!row.name || row.name.trim() === '') {
      errors.push(`Row ${rowNum}: Missing name`);
      return;
    }

    // Validate and parse latitude
    const latitude = parseFloat(row.latitude);
    if (isNaN(latitude) || latitude < -90 || latitude > 90) {
      errors.push(`Row ${rowNum}: Invalid latitude "${row.latitude}"`);
      return;
    }

    // Validate and parse longitude
    const longitude = parseFloat(row.longitude);
    if (isNaN(longitude) || longitude < -180 || longitude > 180) {
      errors.push(`Row ${rowNum}: Invalid longitude "${row.longitude}"`);
      return;
    }

    // Validate and parse price
    const price = parseFloat(row.price);
    if (isNaN(price) || price < 0) {
      errors.push(`Row ${rowNum}: Invalid price "${row.price}"`);
      return;
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(row.updated_date)) {
      errors.push(
        `Row ${rowNum}: Invalid date format "${row.updated_date}" (expected YYYY-MM-DD)`
      );
      return;
    }

    supermarkets.push({
      id: `sm-${Date.now()}-${index}`,
      name: row.name.trim(),
      latitude,
      longitude,
      price,
      updatedAt: row.updated_date,
    });
  });

  return { data: supermarkets, errors };
}

/**
 * Generates a sample CSV template
 */
export function generateCSVTemplate(): string {
  return `name,latitude,longitude,price,updated_date
Colruyt Gent-Zuid,51.0380,3.7250,14.99,2026-01-10
Delhaize Kouter,51.0510,3.7230,16.49,2026-01-10
Albert Heijn Veldstraat,51.0530,3.7200,15.99,2026-01-10`;
}
