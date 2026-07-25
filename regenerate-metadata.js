import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PACKS_DIR = path.join(__dirname, 'public', 'packs');
const METADATA_FILE = path.join(__dirname, 'public', 'packs-metadata.json');
const DIST_PACKS_DIR = path.join(__dirname, 'dist', 'packs');
const DIST_METADATA_FILE = path.join(__dirname, 'dist', 'packs-metadata.json');

function log(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
}

// Log the absolute paths for debugging
log(`PACKS_DIR: ${PACKS_DIR}`);
log(`METADATA_FILE: ${METADATA_FILE}`);
log(`__dirname: ${__dirname}`);

// Regenerate metadata from all pack files
async function regenerateMetadata() {
  log('Starting metadata regeneration from pack files...');
  
  if (!fs.existsSync(PACKS_DIR)) {
    log(`Packs directory not found: ${PACKS_DIR}`);
    return;
  }
  
  const packFiles = fs.readdirSync(PACKS_DIR)
    .filter(file => file.startsWith('pack-') && file.endsWith('.json'))
    .sort((a, b) => {
      const numA = parseInt(a.match(/pack-(\d+)/)[1]);
      const numB = parseInt(b.match(/pack-(\d+)/)[1]);
      return numA - numB;
    });
  
  log(`Found ${packFiles.length} pack files`);
  
  const metadata = [];
  
  for (const packFile of packFiles) {
    try {
      const packPath = path.join(PACKS_DIR, packFile);
      const packData = JSON.parse(fs.readFileSync(packPath, 'utf8'));
      
      const packId = packFile.replace('.json', '');
      const packMetadata = {
        id: packId,
        url: packData.url || '',
        title: packData.title || '',
        range: packData.range || '',
        count: packData.count || packData.items?.length || 0
      };
      
      metadata.push(packMetadata);
      log(`Processed ${packId}: ${packMetadata.count} questions`);
    } catch (err) {
      log(`Error processing ${packFile}: ${err.message}`);
    }
  }
  
  // Save metadata to public (source of truth)
  const metadataJson = JSON.stringify(metadata, null, 2);
  fs.writeFileSync(METADATA_FILE, metadataJson, 'utf8');
  log(`Saved metadata to ${METADATA_FILE}`);
  log(`File size: ${metadataJson.length} bytes`);
  log(`Total packs: ${metadata.length}`);
  
  // Also save to dist if it exists (for production builds)
  if (fs.existsSync(DIST_PACKS_DIR)) {
    fs.writeFileSync(DIST_METADATA_FILE, metadataJson, 'utf8');
    log(`Also saved metadata to ${DIST_METADATA_FILE}`);
  }
  
  // Calculate totals by range
  const rangeTotals = {};
  metadata.forEach(pack => {
    const range = pack.range || 'unknown';
    if (!rangeTotals[range]) {
      rangeTotals[range] = { count: 0, questions: 0 };
    }
    rangeTotals[range].count++;
    rangeTotals[range].questions += pack.count;
  });
  
  log('Range totals:');
  Object.keys(rangeTotals).sort().forEach(range => {
    log(`  ${range}: ${rangeTotals[range].count} packs, ${rangeTotals[range].questions} questions`);
  });
}

regenerateMetadata().catch(err => {
  log(`Fatal error: ${err.message}`);
  process.exit(1);
});
