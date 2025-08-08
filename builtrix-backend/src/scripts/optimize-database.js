const { query, pool } = require('../config/database');

/**
 * Database Optimization Script for Million+ Records
 * 
 * This script creates indexes and optimizations for handling large datasets
 * efficiently, particularly for smart meter data that can exceed millions of records.
 */

const optimizations = [
  // Smart meter data indexes for time-series queries
  {
    name: 'smart_meter_timestamp_idx',
    query: `CREATE INDEX IF NOT EXISTS smart_meter_timestamp_idx ON smart_meter_data (timestamp);`,
    description: 'Optimizes timestamp-based queries for 15-minute data'
  },
  {
    name: 'smart_meter_cpe_timestamp_idx',
    query: `CREATE INDEX IF NOT EXISTS smart_meter_cpe_timestamp_idx ON smart_meter_data (cpe, timestamp);`,
    description: 'Optimizes building-specific time-series queries'
  },
  {
    name: 'smart_meter_date_trunc_idx',
    query: `CREATE INDEX IF NOT EXISTS smart_meter_date_trunc_idx ON smart_meter_data (date_trunc('day', timestamp));`,
    description: 'Optimizes daily aggregation queries'
  },
  
  // Monthly consumption indexes
  {
    name: 'monthly_consumption_year_month_idx',
    query: `CREATE INDEX IF NOT EXISTS monthly_consumption_year_month_idx ON monthly_consumption (year, month);`,
    description: 'Optimizes monthly filtering'
  },
  {
    name: 'monthly_consumption_cpe_year_idx',
    query: `CREATE INDEX IF NOT EXISTS monthly_consumption_cpe_year_idx ON monthly_consumption (cpe, year);`,
    description: 'Optimizes building-specific annual queries'
  },
  
  // Daily consumption indexes
  {
    name: 'daily_consumption_date_idx',
    query: `CREATE INDEX IF NOT EXISTS daily_consumption_date_idx ON daily_consumption (date);`,
    description: 'Optimizes date-based queries'
  },
  {
    name: 'daily_consumption_cpe_date_idx',
    query: `CREATE INDEX IF NOT EXISTS daily_consumption_cpe_date_idx ON daily_consumption (cpe, date);`,
    description: 'Optimizes building-specific daily queries'
  },
  {
    name: 'daily_consumption_year_month_idx',
    query: `CREATE INDEX IF NOT EXISTS daily_consumption_year_month_idx ON daily_consumption (EXTRACT(YEAR FROM date), EXTRACT(MONTH FROM date));`,
    description: 'Optimizes year-month filtering on daily data'
  },
  
  // Energy source breakdown indexes
  {
    name: 'energy_source_timestamp_idx',
    query: `CREATE INDEX IF NOT EXISTS energy_source_timestamp_idx ON energy_source_breakdown (timestamp);`,
    description: 'Optimizes energy source time-based queries'
  },
  
  // Metadata indexes
  {
    name: 'metadata_cpe_idx',
    query: `CREATE INDEX IF NOT EXISTS metadata_cpe_idx ON metadata (cpe);`,
    description: 'Optimizes building lookups'
  },
  {
    name: 'metadata_name_search_idx',
    query: `CREATE INDEX IF NOT EXISTS metadata_name_search_idx ON metadata USING gin(to_tsvector('english', name || ' ' || fulladdress));`,
    description: 'Optimizes full-text search on building names and addresses'
  },
  
  // Users indexes
  {
    name: 'users_email_idx',
    query: `CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users (email);`,
    description: 'Optimizes user authentication lookups'
  }
];

// Partitioning for large tables (smart_meter_data)
const partitioningQueries = [
  {
    name: 'smart_meter_data_partitioning',
    queries: [
      // Create partitioned table if not exists (this would be part of migration)
      `DO $$ 
       BEGIN
         IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'smart_meter_data_y2024m01') THEN
           -- Example monthly partitions (would be created based on actual data range)
           CREATE TABLE smart_meter_data_y2024m01 PARTITION OF smart_meter_data
           FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
           
           CREATE TABLE smart_meter_data_y2024m02 PARTITION OF smart_meter_data
           FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');
           
           -- Add more partitions as needed based on data range
         END IF;
       END $$;`
    ],
    description: 'Creates monthly partitions for smart meter data'
  }
];

// Database configuration optimizations
const configOptimizations = [
  {
    name: 'shared_buffers',
    query: `SELECT setting FROM pg_settings WHERE name = 'shared_buffers';`,
    check: true,
    recommendation: 'Set shared_buffers to 25% of total RAM for better performance'
  },
  {
    name: 'effective_cache_size',
    query: `SELECT setting FROM pg_settings WHERE name = 'effective_cache_size';`,
    check: true,
    recommendation: 'Set effective_cache_size to 75% of total RAM'
  },
  {
    name: 'work_mem',
    query: `SELECT setting FROM pg_settings WHERE name = 'work_mem';`,
    check: true,
    recommendation: 'Increase work_mem for better sort and hash operations'
  }
];

async function createOptimizations() {
  console.log('🚀 Starting database optimization for million+ records...\n');
  
  try {
    // Create indexes
    console.log('📊 Creating database indexes...');
    for (const optimization of optimizations) {
      try {
        console.log(`  Creating: ${optimization.name}`);
        await query(optimization.query);
        console.log(`  ✅ ${optimization.description}`);
      } catch (error) {
        console.log(`  ❌ Failed to create ${optimization.name}:`, error.message);
      }
    }
    
    console.log('\n🔄 Setting up table partitioning...');
    for (const partition of partitioningQueries) {
      try {
        console.log(`  Setting up: ${partition.name}`);
        for (const partQuery of partition.queries) {
          await query(partQuery);
        }
        console.log(`  ✅ ${partition.description}`);
      } catch (error) {
        console.log(`  ❌ Failed to create ${partition.name}:`, error.message);
      }
    }
    
    console.log('\n📈 Database configuration recommendations:');
    for (const config of configOptimizations) {
      try {
        const result = await query(config.query);
        console.log(`  ${config.name}: ${result.rows[0]?.setting || 'N/A'}`);
        console.log(`    💡 ${config.recommendation}`);
      } catch (error) {
        console.log(`  ❌ Could not check ${config.name}`);
      }
    }
    
    // Analyze tables for better query planning
    console.log('\n🔍 Running ANALYZE on tables for query optimization...');
    const tables = ['smart_meter_data', 'monthly_consumption', 'daily_consumption', 'energy_source_breakdown', 'metadata'];
    for (const table of tables) {
      try {
        await query(`ANALYZE ${table};`);
        console.log(`  ✅ Analyzed ${table}`);
      } catch (error) {
        console.log(`  ❌ Could not analyze ${table}:`, error.message);
      }
    }
    
    console.log('\n✅ Database optimization completed successfully!');
    console.log('\n📝 Performance Tips:');
    console.log('  • Use pagination with LIMIT/OFFSET for large result sets');
    console.log('  • Implement cursor-based pagination for time-series data');
    console.log('  • Use date/time filters to limit query scope');
    console.log('  • Consider caching frequently accessed aggregations');
    console.log('  • Monitor query performance with EXPLAIN ANALYZE');
    
  } catch (error) {
    console.error('❌ Database optimization failed:', error);
    process.exit(1);
  }
}

async function checkPerformance() {
  console.log('📊 Checking database performance metrics...\n');
  
  try {
    // Check table sizes
    const tableSizes = await query(`
      SELECT 
        schemaname,
        tablename,
        pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
        pg_total_relation_size(schemaname||'.'||tablename) as bytes
      FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
    `);
    
    console.log('📦 Table sizes:');
    tableSizes.rows.forEach(row => {
      console.log(`  ${row.tablename}: ${row.size}`);
    });
    
    // Check index usage
    const indexStats = await query(`
      SELECT 
        schemaname,
        tablename,
        indexname,
        idx_scan,
        idx_tup_read,
        idx_tup_fetch
      FROM pg_stat_user_indexes 
      ORDER BY idx_scan DESC;
    `);
    
    console.log('\n📊 Index usage statistics:');
    indexStats.rows.slice(0, 10).forEach(row => {
      console.log(`  ${row.indexname}: ${row.idx_scan} scans`);
    });
    
    // Check slow queries (if pg_stat_statements is enabled)
    try {
      const slowQueries = await query(`
        SELECT 
          query,
          calls,
          total_time,
          mean_time,
          rows
        FROM pg_stat_statements 
        ORDER BY mean_time DESC 
        LIMIT 5;
      `);
      
      console.log('\n🐌 Slowest queries (avg time):');
      slowQueries.rows.forEach((row, i) => {
        console.log(`  ${i + 1}. ${row.mean_time.toFixed(2)}ms avg (${row.calls} calls)`);
        console.log(`     ${row.query.substring(0, 80)}...`);
      });
    } catch (error) {
      console.log('\n💡 Enable pg_stat_statements extension to see slow query statistics');
    }
    
  } catch (error) {
    console.error('❌ Performance check failed:', error);
  }
}

// Command line interface
if (require.main === module) {
  const command = process.argv[2];
  
  switch (command) {
    case 'optimize':
      createOptimizations().then(() => process.exit(0));
      break;
    case 'check':
      checkPerformance().then(() => process.exit(0));
      break;
    default:
      console.log('Usage:');
      console.log('  npm run db:optimize    - Create indexes and optimizations');
      console.log('  npm run db:check       - Check database performance');
      console.log('  node src/scripts/optimize-database.js optimize');
      console.log('  node src/scripts/optimize-database.js check');
      process.exit(1);
  }
}

module.exports = {
  createOptimizations,
  checkPerformance,
  optimizations
};
