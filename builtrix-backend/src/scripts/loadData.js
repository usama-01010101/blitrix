const fs = require('fs');
const csv = require('csv-parser');
const { query, getClient } = require('../config/database');
require('dotenv').config();

class DataLoader {
  constructor() {
    this.batchSize = 50; // Small batch size to prevent memory issues
    this.memoryCleanupInterval = 500; // Clean memory every 500 records
  }

  // Force garbage collection if available
  cleanMemory() {
    if (global.gc) {
      global.gc();
    }
    // Also clear any unused variables
    if (process.memoryUsage().heapUsed > 1024 * 1024 * 1024) { // If heap > 1GB
      console.log('🧹 Cleaning memory...', Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB used');
    }
  }

  async loadMetadata() {
    console.log('Loading metadata...');
    const filePath = process.env.CSV_METADATA_PATH || './data/metadata.csv';
    
    if (!fs.existsSync(filePath)) {
      console.error(`Metadata file not found: ${filePath}`);
      return;
    }

    const client = await getClient();
    let batch = [];
    let totalRows = 0;

    try {
      await client.query('BEGIN');

      return new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
          .pipe(csv())
          .on('data', async (row) => {
            // Handle BOM character in column names
            const cpe = row.cpe || row['﻿cpe'];
            const lat = row.lat;
            const lon = row.lon;
            const totalarea = row.totalarea;
            const name = row.name;
            const fulladdress = row.fulladdress;
            
            // Skip rows with missing CPE (primary key)
            if (!cpe || cpe.trim() === '') {
              console.log('Skipping row with missing CPE:', row);
              return;
            }
            
            batch.push([
              cpe.trim(),
              parseFloat(lat),
              parseFloat(lon),
              totalarea ? parseFloat(totalarea) : null,
              name || null,
              fulladdress || null
            ]);

            if (batch.length >= this.batchSize) {
              try {
                await this.insertMetadataBatch(client, batch);
                totalRows += batch.length;
                console.log(`Processed ${totalRows} metadata records...`);
                batch = [];
              } catch (error) {
                reject(error);
              }
            }
          })
          .on('end', async () => {
            try {
              if (batch.length > 0) {
                await this.insertMetadataBatch(client, batch);
                totalRows += batch.length;
              }
              
              await client.query('COMMIT');
              console.log(`Loaded ${totalRows} metadata records successfully!`);
              resolve();
            } catch (error) {
              await client.query('ROLLBACK');
              reject(error);
            } finally {
              client.release();
            }
          })
          .on('error', async (error) => {
            await client.query('ROLLBACK');
            client.release();
            reject(error);
          });
      });
    } catch (error) {
      await client.query('ROLLBACK');
      client.release();
      throw error;
    }
  }

  async insertMetadataBatch(client, batch) {
    const values = [];
    const params = [];
    
    for (let i = 0; i < batch.length; i++) {
      const paramIndex = i * 6;
      values.push(`($${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3}, $${paramIndex + 4}, $${paramIndex + 5}, $${paramIndex + 6})`);
      params.push(batch[i][0], batch[i][1], batch[i][2], batch[i][3], batch[i][4], batch[i][5]);
    }
    
    await client.query(`
      INSERT INTO metadata (cpe, lat, lon, totalarea, name, fulladdress)
      VALUES ${values.join(',')}
      ON CONFLICT (cpe) DO UPDATE SET
        lat = EXCLUDED.lat,
        lon = EXCLUDED.lon,
        totalarea = EXCLUDED.totalarea,
        name = EXCLUDED.name,
        fulladdress = EXCLUDED.fulladdress
    `, params);
  }

  async loadSmartMeterData() {
    console.log('Loading smart meter data...');
    const filePath = process.env.CSV_SMART_METER_PATH || './data/smart_meter.csv';
    
    if (!fs.existsSync(filePath)) {
      console.error(`Smart meter file not found: ${filePath}`);
      return;
    }

    const client = await getClient();
    let batch = [];
    let totalRows = 0;

    try {
      await client.query('BEGIN');

      return new Promise((resolve, reject) => {
        const stream = fs.createReadStream(filePath)
          .pipe(csv())
          .on('data', async (row) => {
            try {
              // Handle BOM character in column names
              const cpe = row.cpe || row['﻿cpe'];
              const timestamp = row.timestamp;
              const active_energy = row.active_energy;
              
              // Skip rows with missing required fields
              if (!cpe || !timestamp || !active_energy) {
                return;
              }
              
              // Validate timestamp
              const parsedDate = new Date(timestamp);
              if (isNaN(parsedDate.getTime())) {
                console.log(`Skipping invalid timestamp: ${timestamp}`);
                return;
              }
              
              // Validate energy value
              const energyValue = parseFloat(active_energy);
              if (isNaN(energyValue)) {
                console.log(`Skipping invalid energy value: ${active_energy}`);
                return;
              }
              
              batch.push([
                cpe.trim(),
                parsedDate,
                energyValue
              ]);

              if (batch.length >= this.batchSize) {
                stream.pause(); // Pause stream while processing
                
                await this.insertSmartMeterBatch(client, batch);
                totalRows += batch.length;
                console.log(`✓ Processed ${totalRows} smart meter records...`);
                
                // Memory cleanup every cleanup interval
                if (totalRows % this.memoryCleanupInterval === 0) {
                  this.cleanMemory();
                }
                
                batch = []; // Clear batch
                stream.resume(); // Resume stream
              }
            } catch (error) {
              reject(error);
            }
          })
          .on('end', async () => {
            try {
              if (batch.length > 0) {
                await this.insertSmartMeterBatch(client, batch);
                totalRows += batch.length;
              }
              
              await client.query('COMMIT');
              console.log(`Loaded ${totalRows} smart meter records successfully!`);
              resolve();
            } catch (error) {
              await client.query('ROLLBACK');
              reject(error);
            } finally {
              client.release();
            }
          })
          .on('error', async (error) => {
            await client.query('ROLLBACK');
            client.release();
            reject(error);
          });
      });
    } catch (error) {
      await client.query('ROLLBACK');
      client.release();
      throw error;
    }
  }

  async insertSmartMeterBatch(client, batch) {
    const values = [];
    const params = [];
    
    for (let i = 0; i < batch.length; i++) {
      const paramIndex = i * 3;
      values.push(`($${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3})`);
      params.push(batch[i][0], batch[i][1], batch[i][2]);
    }
    
    await client.query(`
      INSERT INTO smart_meter_data (cpe, timestamp, active_energy)
      VALUES ${values.join(',')}
      ON CONFLICT DO NOTHING
    `, params);
  }

  async loadEnergySourceBreakdown() {
    console.log('Loading energy source breakdown...');
    const filePath = process.env.CSV_ENERGY_SOURCE_PATH || './data/energy_source_breakdown.csv';
    
    if (!fs.existsSync(filePath)) {
      console.error(`Energy source file not found: ${filePath}`);
      return;
    }

    const client = await getClient();
    let batch = [];
    let totalRows = 0;

    try {
      await client.query('BEGIN');

      return new Promise((resolve, reject) => {
        const stream = fs.createReadStream(filePath)
          .pipe(csv())
          .on('data', async (row) => {
            try {
              // Skip rows with missing timestamp
              if (!row.timestamp) {
                return;
              }
              
              batch.push([
                new Date(row.timestamp),
                parseFloat(row.renewable || 0),
                parseFloat(row.renewable_biomass || 0),
                parseFloat(row.renewable_hydro || 0),
                parseFloat(row.renewable_solar || 0),
                parseFloat(row.renewable_wind || 0),
                parseFloat(row.renewable_geothermal || 0),
                parseFloat(row.renewable_otherrenewable || 0),
                parseFloat(row.nonrenewable || 0),
                parseFloat(row.nonrenewable_coal || 0),
                parseFloat(row.nonrenewable_gas || 0),
                parseFloat(row.nonrenewable_nuclear || 0),
                parseFloat(row.nonrenewable_oil || 0),
                parseFloat(row.hydropumpedstorage || 0),
                parseFloat(row.unknown || 0)
              ]);

              if (batch.length >= this.batchSize) {
                stream.pause(); // Pause stream while processing
                
                await this.insertEnergySourceBatch(client, batch);
                totalRows += batch.length;
                console.log(`✓ Processed ${totalRows} energy source records...`);
                
                // Memory cleanup every cleanup interval
                if (totalRows % this.memoryCleanupInterval === 0) {
                  this.cleanMemory();
                }
                
                batch = []; // Clear batch
                stream.resume(); // Resume stream
              }
            } catch (error) {
              reject(error);
            }
          })
          .on('end', async () => {
            try {
              if (batch.length > 0) {
                await this.insertEnergySourceBatch(client, batch);
                totalRows += batch.length;
              }
              
              await client.query('COMMIT');
              console.log(`Loaded ${totalRows} energy source records successfully!`);
              resolve();
            } catch (error) {
              await client.query('ROLLBACK');
              reject(error);
            } finally {
              client.release();
            }
          })
          .on('error', async (error) => {
            await client.query('ROLLBACK');
            client.release();
            reject(error);
          });
      });
    } catch (error) {
      await client.query('ROLLBACK');
      client.release();
      throw error;
    }
  }

  async insertEnergySourceBatch(client, batch) {
    const values = [];
    const params = [];
    
    for (let i = 0; i < batch.length; i++) {
      const paramIndex = i * 15;
      values.push(`($${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3}, $${paramIndex + 4}, $${paramIndex + 5}, $${paramIndex + 6}, $${paramIndex + 7}, $${paramIndex + 8}, $${paramIndex + 9}, $${paramIndex + 10}, $${paramIndex + 11}, $${paramIndex + 12}, $${paramIndex + 13}, $${paramIndex + 14}, $${paramIndex + 15})`);
      params.push(...batch[i]);
    }
    
    await client.query(`
      INSERT INTO energy_source_breakdown (
        timestamp, renewable, renewable_biomass, renewable_hydro, renewable_solar,
        renewable_wind, renewable_geothermal, renewable_otherrenewable,
        nonrenewable, nonrenewable_coal, nonrenewable_gas, nonrenewable_nuclear,
        nonrenewable_oil, hydropumpedstorage, unknown
      )
      VALUES ${values.join(',')}
      ON CONFLICT DO NOTHING
    `, params);
  }

  async generateAggregatedData() {
    console.log('Generating aggregated consumption data...');
    
    // Generate hourly aggregations
    console.log('Generating hourly consumption...');
    await query(`
      INSERT INTO hourly_consumption (cpe, timestamp, total_energy)
      SELECT 
        cpe,
        date_trunc('hour', timestamp) as hour,
        SUM(active_energy) as total_energy
      FROM smart_meter_data
      GROUP BY cpe, date_trunc('hour', timestamp)
      ON CONFLICT (cpe, timestamp) DO UPDATE SET
        total_energy = EXCLUDED.total_energy
    `);

    // Generate daily aggregations
    console.log('Generating daily consumption...');
    await query(`
      INSERT INTO daily_consumption (cpe, date, total_energy)
      SELECT 
        cpe,
        date_trunc('day', timestamp)::date as date,
        SUM(total_energy) as total_energy
      FROM hourly_consumption
      GROUP BY cpe, date_trunc('day', timestamp)::date
      ON CONFLICT (cpe, date) DO UPDATE SET
        total_energy = EXCLUDED.total_energy
    `);

    // Generate monthly aggregations
    console.log('Generating monthly consumption...');
    await query(`
      INSERT INTO monthly_consumption (cpe, year, month, total_energy)
      SELECT 
        cpe,
        EXTRACT(YEAR FROM date) as year,
        EXTRACT(MONTH FROM date) as month,
        SUM(total_energy) as total_energy
      FROM daily_consumption
      GROUP BY cpe, EXTRACT(YEAR FROM date), EXTRACT(MONTH FROM date)
      ON CONFLICT (cpe, year, month) DO UPDATE SET
        total_energy = EXCLUDED.total_energy
    `);

    console.log('Aggregated data generation completed!');
  }

  async loadAllData() {
    try {
      await this.loadMetadata();
      await this.loadSmartMeterData();
      await this.loadEnergySourceBreakdown();
      await this.generateAggregatedData();
      console.log('All data loaded successfully!');
    } catch (error) {
      console.error('Error loading data:', error);
      process.exit(1);
    }
  }
}

if (require.main === module) {
  const loader = new DataLoader();
  loader.loadAllData().then(() => {
    console.log('Data loading completed.');
    process.exit(0);
  });
}

module.exports = DataLoader;
