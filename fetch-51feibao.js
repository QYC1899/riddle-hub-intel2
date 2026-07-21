import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const START_PACK_ID = 816;
const START_URL = 'https://www.51feibao.com/view/1686914195262223.html';
const END_URL = 'https://www.51feibao.com/view/1686914195262468.html';
const METADATA_FILE = path.join(__dirname, 'dist', 'packs-metadata.json');
const REFETCH_METADATA = true; // Set to true to regenerate metadata with proper encoding

// Logging function with timestamp
function log(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
}

// Fetch HTML from URL with encoding support
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    log(`Fetching: ${url}`);
    https.get(url, (res) => {
      let data = [];
      res.on('data', (chunk) => {
        data.push(chunk);
      });
      res.on('end', () => {
        const buffer = Buffer.concat(data);
        // Detect encoding from content-type or default to UTF-8
        const contentType = res.headers['content-type'] || '';
        const charsetMatch = contentType.match(/charset=([^;]+)/i);
        const charset = charsetMatch ? charsetMatch[1].trim().toLowerCase() : 'utf-8';
        
        let html;
        if (charset === 'gbk' || charset === 'gb2312') {
          // Try to use iconv-lite if available, otherwise try UTF-8
          try {
            const iconv = require('iconv-lite');
            html = iconv.decode(buffer, 'gbk');
          } catch (e) {
            log(`iconv-lite not available, using UTF-8 fallback`);
            html = buffer.toString('utf8');
          }
        } else {
          html = buffer.toString('utf8');
        }
        resolve(html);
      });
    }).on('error', (err) => {
      log(`Error fetching ${url}: ${err.message}`);
      reject(err);
    });
  });
}

// Parse HTML to extract riddles
function parseRiddles(html) {
  const riddles = [];
  // Updated parser to match the actual HTML structure from 51Feibao
  // Pattern: <p>1、谜面：question （type）——谜底：answer</p>
  // Also handle variations without type
  const riddleRegex = /<p>(\d+)、谜面：([^（]+)(?:（([^）]+)）)?——谜底：([^<]+)<\/p>/gi;
  
  let match;
  while ((match = riddleRegex.exec(html)) !== null) {
    const number = match[1];
    const question = match[2] ? match[2].trim() : '';
    const type = match[3] ? match[3].trim() : '';
    const answer = match[4] ? match[4].trim() : '';
    
    if (question && answer) {
      // Format: question with type included if present
      let fullQuestion = question;
      if (type) {
        fullQuestion = `${question} （${type}）`;
      }
      
      riddles.push({
        question: fullQuestion,
        answer: answer
      });
    }
  }
  
  return riddles;
}

// Extract title from HTML
function parseTitle(html) {
  const titleMatch = html.match(/<title>(.*?)<\/title>/i);
  if (titleMatch) {
    return titleMatch[1].replace(/_51飞豹脑筋急转弯/, '').trim();
  }
  return 'Unknown Title';
}

// Load existing metadata
function loadMetadata() {
  if (REFETCH_METADATA) {
    log('REFETCH_METADATA is true, starting with empty metadata');
    return [];
  }
  
  if (fs.existsSync(METADATA_FILE)) {
    try {
      const data = fs.readFileSync(METADATA_FILE, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      log(`Error loading metadata: ${err.message}`);
      return [];
    }
  }
  return [];
}

// Save metadata
function saveMetadata(metadata) {
  try {
    const dir = path.dirname(METADATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(METADATA_FILE, JSON.stringify(metadata, null, 2), 'utf8');
    log(`Saved metadata to ${METADATA_FILE}`);
  } catch (err) {
    log(`Error saving metadata: ${err.message}`);
  }
}

// Generate URL sequence
function generateUrls(startUrl, endUrl) {
  const urls = [];
  const startMatch = startUrl.match(/\/view\/(\d+)\.html/);
  const endMatch = endUrl.match(/\/view\/(\d+)\.html/);
  
  if (!startMatch || !endMatch) {
    log('Invalid URL format');
    return urls;
  }
  
  const startNum = parseInt(startMatch[1]);
  const endNum = parseInt(endMatch[1]);
  
  for (let i = startNum; i <= endNum; i++) {
    urls.push(`https://www.51feibao.com/view/${i}.html`);
  }
  
  return urls;
}

// Main fetching function
async function fetchPacks() {
  log('Starting fetch process...');
  log(`Starting from Pack ${START_PACK_ID}`);
  
  const urls = generateUrls(START_URL, END_URL);
  log(`Generated ${urls.length} URLs to fetch`);
  
  const metadata = loadMetadata();
  let packId = START_PACK_ID;
  let totalQuestions = 0;
  
  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    try {
      const html = await fetchUrl(url);
      const riddles = parseRiddles(html);
      const title = parseTitle(html);
      
      if (riddles.length > 0) {
        const packData = {
          url: url,
          title: title,
          range: '700',
          count: riddles.length,
          items: riddles
        };
        
        const packMetadata = {
          id: `pack-${packId}`,
          url: url,
          title: title,
          range: '700',
          count: riddles.length
        };
        
        metadata.push(packMetadata);
        totalQuestions += riddles.length;
        
        log(`Pack ${packId}: ${title} - ${riddles.length} questions`);
        
        // Save riddles to individual file
        const packFile = path.join(__dirname, 'dist', 'packs', `pack-${packId}.json`);
        const dir = path.dirname(packFile);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(packFile, JSON.stringify(packData, null, 2), 'utf8');
        log(`Saved riddles to ${packFile}`);
        
        packId++;
      } else {
        log(`No riddles found in ${url}`);
      }
      
      // Save metadata after each pack
      saveMetadata(metadata);
      
      // Delay to avoid overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (err) {
      log(`Error processing ${url}: ${err.message}`);
    }
  }
  
  log(`Fetch complete! Total packs: ${metadata.length}, Total questions: ${totalQuestions}`);
  log(`Metadata saved to ${METADATA_FILE}`);
}

// Run the script
fetchPacks().catch(err => {
  log(`Fatal error: ${err.message}`);
  process.exit(1);
});
