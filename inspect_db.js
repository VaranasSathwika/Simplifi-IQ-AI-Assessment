const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
const envPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  });
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/leadflow';

async function main() {
  console.log('Connecting to MongoDB at:', MONGODB_URI);
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully!');

    const LeadSchema = new mongoose.Schema({
      name: String,
      email: String,
      company_name: String,
      company_website: String,
      status: String,
      error_message: String,
      created_at: Date
    }, { strict: false });

    const Lead = mongoose.models.Lead || mongoose.model('Lead', LeadSchema);

    const leads = await Lead.find().sort({ created_at: -1 });
    console.log(`\nFound ${leads.length} leads in database:\n`);
    leads.forEach((lead, i) => {
      console.log(`[Lead #${i+1}]`);
      console.log(`  Name:         ${lead.name}`);
      console.log(`  Email:        ${lead.email}`);
      console.log(`  Company Name: ${lead.company_name}`);
      console.log(`  Status:       ${lead.status}`);
      if (lead.error_message) {
        console.log(`  Error:        ${lead.error_message}`);
      }
      console.log(`  Created At:   ${lead.created_at}`);
      console.log('------------------------------------');
    });

  } catch (error) {
    console.error('Database inspection failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

main();
