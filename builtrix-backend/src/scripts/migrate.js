const { query } = require('../config/database');
require('dotenv').config();

async function createTables() {
  console.log('Creating database tables...');

  try {
    // Create users table for authentication
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create metadata table
    await query(`
      CREATE TABLE IF NOT EXISTS metadata (
        cpe VARCHAR(50) PRIMARY KEY,
        lat DECIMAL(10, 8) NOT NULL,
        lon DECIMAL(11, 8) NOT NULL,
        totalarea DECIMAL(10, 2),
        name VARCHAR(255),
        fulladdress TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create smart_meter_data table with partitioning consideration
    await query(`
      CREATE TABLE IF NOT EXISTS smart_meter_data (
        id SERIAL PRIMARY KEY,
        cpe VARCHAR(50) NOT NULL,
        timestamp TIMESTAMP NOT NULL,
        active_energy DECIMAL(12, 4) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cpe) REFERENCES metadata(cpe) ON DELETE CASCADE
      );
    `);

    // Create index for better performance on timestamp queries
    await query(`
      CREATE INDEX IF NOT EXISTS idx_smart_meter_timestamp 
      ON smart_meter_data(timestamp);
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_smart_meter_cpe 
      ON smart_meter_data(cpe);
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_smart_meter_cpe_timestamp 
      ON smart_meter_data(cpe, timestamp);
    `);

    // Create energy_source_breakdown table
    await query(`
      CREATE TABLE IF NOT EXISTS energy_source_breakdown (
        id SERIAL PRIMARY KEY,
        timestamp TIMESTAMP NOT NULL,
        renewable DECIMAL(5, 4) NOT NULL DEFAULT 0,
        renewable_biomass DECIMAL(5, 4) NOT NULL DEFAULT 0,
        renewable_hydro DECIMAL(5, 4) NOT NULL DEFAULT 0,
        renewable_solar DECIMAL(5, 4) NOT NULL DEFAULT 0,
        renewable_wind DECIMAL(5, 4) NOT NULL DEFAULT 0,
        renewable_geothermal DECIMAL(5, 4) NOT NULL DEFAULT 0,
        renewable_otherrenewable DECIMAL(5, 4) NOT NULL DEFAULT 0,
        nonrenewable DECIMAL(5, 4) NOT NULL DEFAULT 0,
        nonrenewable_coal DECIMAL(5, 4) NOT NULL DEFAULT 0,
        nonrenewable_gas DECIMAL(5, 4) NOT NULL DEFAULT 0,
        nonrenewable_nuclear DECIMAL(5, 4) NOT NULL DEFAULT 0,
        nonrenewable_oil DECIMAL(5, 4) NOT NULL DEFAULT 0,
        hydropumpedstorage DECIMAL(5, 4) NOT NULL DEFAULT 0,
        unknown DECIMAL(5, 4) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_energy_source_timestamp 
      ON energy_source_breakdown(timestamp);
    `);

    // Create aggregated data tables for performance
    await query(`
      CREATE TABLE IF NOT EXISTS hourly_consumption (
        id SERIAL PRIMARY KEY,
        cpe VARCHAR(50) NOT NULL,
        timestamp TIMESTAMP NOT NULL,
        total_energy DECIMAL(12, 4) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cpe) REFERENCES metadata(cpe) ON DELETE CASCADE,
        UNIQUE(cpe, timestamp)
      );
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_hourly_consumption_cpe_timestamp 
      ON hourly_consumption(cpe, timestamp);
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS daily_consumption (
        id SERIAL PRIMARY KEY,
        cpe VARCHAR(50) NOT NULL,
        date DATE NOT NULL,
        total_energy DECIMAL(12, 4) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cpe) REFERENCES metadata(cpe) ON DELETE CASCADE,
        UNIQUE(cpe, date)
      );
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_daily_consumption_cpe_date 
      ON daily_consumption(cpe, date);
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS monthly_consumption (
        id SERIAL PRIMARY KEY,
        cpe VARCHAR(50) NOT NULL,
        year INTEGER NOT NULL,
        month INTEGER NOT NULL,
        total_energy DECIMAL(12, 4) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (cpe) REFERENCES metadata(cpe) ON DELETE CASCADE,
        UNIQUE(cpe, year, month)
      );
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_monthly_consumption_cpe_year_month 
      ON monthly_consumption(cpe, year, month);
    `);

    // Insert default admin user
    const defaultUser = await query(
      'SELECT id FROM users WHERE email = $1',
      ['admin@builtrix.com']
    );

    if (defaultUser.rows.length === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await query(`
        INSERT INTO users (first_name, last_name, email, password_hash)
        VALUES ($1, $2, $3, $4)
      `, ['Admin', 'User', 'admin@builtrix.com', hashedPassword]);
    }

    console.log('Database tables created successfully!');
  } catch (error) {
    console.error('Error creating tables:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  createTables().then(() => {
    console.log('Migration completed.');
    process.exit(0);
  });
}

module.exports = { createTables };
