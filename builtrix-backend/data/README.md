# Data Directory

This directory should contain the CSV files required for the Builtrix Challenge:

## Required Files

1. **metadata.csv** - Building metadata including:
   - `cpe` - Unique identifier for each building
   - `lat` - Latitude coordinate
   - `lon` - Longitude coordinate  
   - `totalarea` - Total area in square meters
   - `name` - Building name
   - `fulladdress` - Complete address

2. **smart_meter.csv** - Smart meter readings including:
   - `cpe` - Building identifier (matches metadata)
   - `timestamp` - Reading timestamp (every 15 minutes)
   - `active_energy` - Energy consumption in kWh

3. **energy_source_breakdown.csv** - Energy source data including:
   - `timestamp` - Hourly timestamp
   - `renewable` - Total renewable percentage (0-1)
   - `renewable_biomass` - Biomass percentage
   - `renewable_hydro` - Hydro percentage
   - `renewable_solar` - Solar percentage
   - `renewable_wind` - Wind percentage
   - `renewable_geothermal` - Geothermal percentage
   - `renewable_otherrenewable` - Other renewable percentage
   - `nonrenewable` - Total non-renewable percentage (0-1)
   - `nonrenewable_coal` - Coal percentage
   - `nonrenewable_gas` - Gas percentage
   - `nonrenewable_nuclear` - Nuclear percentage
   - `nonrenewable_oil` - Oil percentage
   - `hydropumpedstorage` - Pumped storage percentage
   - `unknown` - Unknown source percentage

## Data Loading

After placing the CSV files in this directory, run:

```bash
npm run load-data
```

This will:
1. Import all CSV data into PostgreSQL
2. Generate optimized aggregation tables
3. Create necessary indexes for performance

## File Paths

The system expects files at:
- `./data/metadata.csv`
- `./data/smart_meter.csv`
- `./data/energy_source_breakdown.csv`

You can also configure custom paths via environment variables:
- `CSV_METADATA_PATH`
- `CSV_SMART_METER_PATH`
- `CSV_ENERGY_SOURCE_PATH`
