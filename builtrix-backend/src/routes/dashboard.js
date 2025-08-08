const express = require('express');
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Helper function for pagination metadata
const getPaginationMeta = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  return {
    page: parseInt(page),
    limit: parseInt(limit),
    total: parseInt(total),
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1
  };
};

// Helper function to build WHERE clause with filters
const buildWhereClause = (filters, startParamIndex = 1) => {
  const conditions = [];
  const params = [];
  let paramIndex = startParamIndex;

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      switch (key) {
        case 'year':
          conditions.push(`EXTRACT(YEAR FROM date) = $${paramIndex++}`);
          params.push(parseInt(value));
          break;
        case 'month':
          conditions.push(`EXTRACT(MONTH FROM date) = $${paramIndex++}`);
          params.push(parseInt(value));
          break;
        case 'day':
          conditions.push(`EXTRACT(DAY FROM date) = $${paramIndex++}`);
          params.push(parseInt(value));
          break;
        case 'building':
          conditions.push(`cpe = $${paramIndex++}`);
          params.push(value);
          break;
        case 'yearColumn':
          conditions.push(`year = $${paramIndex++}`);
          params.push(parseInt(value));
          break;
        case 'monthColumn':
          conditions.push(`month = $${paramIndex++}`);
          params.push(parseInt(value));
          break;
        case 'timestampYear':
          conditions.push(`EXTRACT(YEAR FROM timestamp) = $${paramIndex++}`);
          params.push(parseInt(value));
          break;
        case 'timestampMonth':
          conditions.push(`EXTRACT(MONTH FROM timestamp) = $${paramIndex++}`);
          params.push(parseInt(value));
          break;
        case 'timestampDay':
          conditions.push(`EXTRACT(DAY FROM timestamp) = $${paramIndex++}`);
          params.push(parseInt(value));
          break;
      }
    }
  });

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params, nextParamIndex: paramIndex };
};

/**
 * @swagger
 * /api/dashboard/buildings:
 *   get:
 *     summary: Get all buildings metadata with annual consumption
 *     tags: [Dashboard - Buildings]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - name: search
 *         in: query
 *         description: Search by building name or address
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Buildings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 buildings:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Building'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/buildings', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 100, 1000); // Max 1000 per page
    const offset = (page - 1) * limit;
    const search = req.query.search;

    // Build search conditions
    let searchConditions = '';
    let searchParams = [];
    let paramIndex = 1;

    if (search) {
      searchConditions = `WHERE (m.name ILIKE $${paramIndex} OR m.fulladdress ILIKE $${paramIndex})`;
      searchParams.push(`%${search}%`);
      paramIndex++;
    }

    // Get total count for pagination
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM metadata m
      ${searchConditions}
    `, searchParams);

    const total = parseInt(countResult.rows[0].total);

    // Get paginated buildings with optimized query
    const buildingsResult = await query(`
      SELECT 
        m.cpe,
        m.lat,
        m.lon,
        m.name,
        m.fulladdress,
        m.totalarea,
        COALESCE(annual.total_annual_energy, 0) as annual_consumption
      FROM metadata m
      LEFT JOIN (
        SELECT 
          cpe,
          SUM(total_energy) as total_annual_energy
        FROM monthly_consumption
        GROUP BY cpe
      ) annual ON m.cpe = annual.cpe
      ${searchConditions}
      ORDER BY m.name
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `, [...searchParams, limit, offset]);

    const buildings = buildingsResult.rows.map(building => ({
      cpe: building.cpe,
      lat: parseFloat(building.lat),
      lon: parseFloat(building.lon),
      name: building.name,
      address: building.fulladdress,
      area: building.totalarea ? parseFloat(building.totalarea) : null,
      annualConsumption: parseFloat(building.annual_consumption || 0)
    }));

    res.json({
      success: true,
      buildings,
      pagination: getPaginationMeta(page, limit, total)
    });
  } catch (error) {
    console.error('Buildings error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/dashboard/years:
 *   get:
 *     summary: Get available years for filtering
 *     tags: [Dashboard - Filters]
 *     responses:
 *       200:
 *         description: Available years retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 years:
 *                   type: array
 *                   items:
 *                     type: integer
 *                   example: [2024, 2023, 2022]
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/years', authenticateToken, async (req, res) => {
  try {
    const result = await query(`
      SELECT DISTINCT year 
      FROM monthly_consumption 
      ORDER BY year DESC
    `);

    res.json({
      success: true,
      years: result.rows.map(row => row.year)
    });
  } catch (error) {
    console.error('Years error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/dashboard/consumption/monthly:
 *   get:
 *     summary: Get monthly consumption data with pagination
 *     tags: [Dashboard - Consumption]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/YearParam'
 *       - $ref: '#/components/parameters/BuildingParam'
 *     responses:
 *       200:
 *         description: Monthly consumption data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ConsumptionData'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/consumption/monthly', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 100, 1000);
    const offset = (page - 1) * limit;
    const { year, building } = req.query;
    
    // Build WHERE clause
    const filters = {
      yearColumn: year,
      building
    };
    const { whereClause, params } = buildWhereClause(filters);

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM (
        SELECT year, month ${building ? ', cpe' : ''}
        FROM monthly_consumption
        ${whereClause}
        GROUP BY year, month ${building ? ', cpe' : ''}
      ) grouped
    `, params);

    const total = parseInt(countResult.rows[0].total);

    // Get paginated data with optimized aggregation
    const dataResult = await query(`
      SELECT 
        year,
        month,
        ${building ? 'cpe,' : ''}
        SUM(total_energy) as total_energy,
        COUNT(DISTINCT cpe) as building_count
      FROM monthly_consumption
      ${whereClause}
      GROUP BY year, month ${building ? ', cpe' : ''}
      ORDER BY year DESC, month DESC ${building ? ', cpe' : ''}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const monthlyData = dataResult.rows.map(row => ({
      year: row.year,
      month: row.month,
      monthName: monthNames[row.month - 1],
      totalEnergy: parseFloat(row.total_energy),
      buildingCount: parseInt(row.building_count),
      ...(building && { cpe: row.cpe })
    }));

    res.json({
      success: true,
      data: monthlyData,
      pagination: getPaginationMeta(page, limit, total)
    });
  } catch (error) {
    console.error('Monthly consumption error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/dashboard/consumption/daily:
 *   get:
 *     summary: Get daily consumption data with pagination
 *     tags: [Dashboard - Consumption]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/YearParam'
 *       - $ref: '#/components/parameters/MonthParam'
 *       - $ref: '#/components/parameters/BuildingParam'
 *     responses:
 *       200:
 *         description: Daily consumption data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                       day:
 *                         type: integer
 *                       totalEnergy:
 *                         type: number
 *                         format: float
 *                       buildingCount:
 *                         type: integer
 *                       cpe:
 *                         type: string
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationMeta'
 *       400:
 *         description: Year and month parameters are required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/consumption/daily', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 100, 1000);
    const offset = (page - 1) * limit;
    const { year, month, building } = req.query;
    
    if (!year || !month) {
      return res.status(400).json({
        success: false,
        error: 'Year and month parameters are required'
      });
    }

    // Build WHERE clause for date filtering
    const filters = { year, month, building };
    const { whereClause, params } = buildWhereClause(filters);

    // Get total count
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM (
        SELECT date ${building ? ', cpe' : ''}
        FROM daily_consumption
        ${whereClause}
        GROUP BY date ${building ? ', cpe' : ''}
      ) grouped
    `, params);

    const total = parseInt(countResult.rows[0].total);

    // Get paginated daily data
    const dataResult = await query(`
      SELECT 
        date,
        ${building ? 'cpe,' : ''}
        SUM(total_energy) as total_energy,
        COUNT(DISTINCT cpe) as building_count
      FROM daily_consumption
      ${whereClause}
      GROUP BY date ${building ? ', cpe' : ''}
      ORDER BY date DESC ${building ? ', cpe' : ''}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `, [...params, limit, offset]);

    const dailyData = dataResult.rows.map(row => ({
      date: row.date,
      day: new Date(row.date).getDate(),
      totalEnergy: parseFloat(row.total_energy),
      buildingCount: parseInt(row.building_count),
      ...(building && { cpe: row.cpe })
    }));

    res.json({
      success: true,
      data: dailyData,
      pagination: getPaginationMeta(page, limit, total)
    });
  } catch (error) {
    console.error('Daily consumption error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/dashboard/consumption/fifteen-minute:
 *   get:
 *     summary: Get 15-minute consumption data with cursor-based pagination
 *     tags: [Dashboard - Consumption]
 *     parameters:
 *       - $ref: '#/components/parameters/LimitParam'
 *       - $ref: '#/components/parameters/YearParam'
 *       - $ref: '#/components/parameters/MonthParam'
 *       - name: day
 *         in: query
 *         description: Filter by day
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 31
 *       - $ref: '#/components/parameters/BuildingParam'
 *       - name: cursor
 *         in: query
 *         description: Cursor for pagination (timestamp)
 *         required: false
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: 15-minute consumption data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       timestamp:
 *                         type: string
 *                         format: date-time
 *                       hour:
 *                         type: integer
 *                       minute:
 *                         type: integer
 *                       totalEnergy:
 *                         type: number
 *                         format: float
 *                       buildingCount:
 *                         type: integer
 *                       cpe:
 *                         type: string
 *                 hasMore:
 *                   type: boolean
 *                 nextCursor:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Year, month, and day parameters are required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/consumption/fifteen-minute', authenticateToken, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 500, 2000); // Higher limit for time series
    const { year, month, day, building, cursor } = req.query;
    
    if (!year || !month || !day) {
      return res.status(400).json({
        success: false,
        error: 'Year, month, and day parameters are required'
      });
    }

    const targetDate = new Date(year, month - 1, day);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Build WHERE clause with cursor for pagination
    let whereConditions = ['timestamp >= $1', 'timestamp < $2'];
    let params = [targetDate, nextDay];
    let paramIndex = 3;

    if (building) {
      whereConditions.push(`cpe = $${paramIndex++}`);
      params.push(building);
    }

    if (cursor) {
      whereConditions.push(`timestamp > $${paramIndex++}`);
      params.push(new Date(cursor));
    }

    const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

    // Get data with cursor-based pagination (more efficient for large time series)
    const dataResult = await query(`
      SELECT 
        timestamp,
        ${building ? 'cpe,' : ''}
        SUM(active_energy) as total_energy,
        COUNT(DISTINCT cpe) as building_count
      FROM smart_meter_data
      ${whereClause}
      GROUP BY timestamp ${building ? ', cpe' : ''}
      ORDER BY timestamp ${building ? ', cpe' : ''}
      LIMIT $${paramIndex}
    `, [...params, limit + 1]); // Get one extra to check if there are more

    const hasMore = dataResult.rows.length > limit;
    const data = dataResult.rows.slice(0, limit); // Remove the extra row
    
    const fifteenMinuteData = data.map(row => ({
      timestamp: row.timestamp,
      hour: new Date(row.timestamp).getHours(),
      minute: new Date(row.timestamp).getMinutes(),
      totalEnergy: parseFloat(row.total_energy),
      buildingCount: parseInt(row.building_count),
      ...(building && { cpe: row.cpe })
    }));

    const response = {
      success: true,
      data: fifteenMinuteData,
      hasMore
    };

    if (hasMore && data.length > 0) {
      response.nextCursor = data[data.length - 1].timestamp;
    }

    res.json(response);
  } catch (error) {
    console.error('15-minute consumption error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/dashboard/energy-sources:
 *   get:
 *     summary: Get energy source breakdown data
 *     tags: [Dashboard - Energy Sources]
 *     parameters:
 *       - $ref: '#/components/parameters/YearParam'
 *       - $ref: '#/components/parameters/MonthParam'
 *       - name: day
 *         in: query
 *         description: Filter by day
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 31
 *     responses:
 *       200:
 *         description: Energy source breakdown retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/EnergySourceBreakdown'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/energy-sources', authenticateToken, async (req, res) => {
  try {
    const { year, month, day } = req.query;
    
    // Build WHERE clause for timestamp filtering
    const filters = {
      timestampYear: year,
      timestampMonth: month,
      timestampDay: day
    };
    const { whereClause, params } = buildWhereClause(filters);

    // Get aggregated energy source data with optimized query
    const result = await query(`
      SELECT 
        AVG(renewable) as renewable,
        AVG(renewable_biomass) as renewable_biomass,
        AVG(renewable_hydro) as renewable_hydro,
        AVG(renewable_solar) as renewable_solar,
        AVG(renewable_wind) as renewable_wind,
        AVG(renewable_geothermal) as renewable_geothermal,
        AVG(renewable_otherrenewable) as renewable_otherrenewable,
        AVG(nonrenewable) as nonrenewable,
        AVG(nonrenewable_coal) as nonrenewable_coal,
        AVG(nonrenewable_gas) as nonrenewable_gas,
        AVG(nonrenewable_nuclear) as nonrenewable_nuclear,
        AVG(nonrenewable_oil) as nonrenewable_oil,
        AVG(hydropumpedstorage) as hydropumpedstorage,
        AVG(unknown) as unknown
      FROM energy_source_breakdown
      ${whereClause}
    `, params);

    if (result.rows.length === 0) {
      return res.json({
        success: true,
        data: {
          renewable: 0,
          nonrenewable: 0,
          hydropumpedstorage: 0,
          unknown: 0,
          breakdown: {}
        }
      });
    }

    const row = result.rows[0];
    
    res.json({
      success: true,
      data: {
        renewable: parseFloat(row.renewable || 0),
        nonrenewable: parseFloat(row.nonrenewable || 0),
        hydropumpedstorage: parseFloat(row.hydropumpedstorage || 0),
        unknown: parseFloat(row.unknown || 0),
        breakdown: {
          renewable_biomass: parseFloat(row.renewable_biomass || 0),
          renewable_hydro: parseFloat(row.renewable_hydro || 0),
          renewable_solar: parseFloat(row.renewable_solar || 0),
          renewable_wind: parseFloat(row.renewable_wind || 0),
          renewable_geothermal: parseFloat(row.renewable_geothermal || 0),
          renewable_otherrenewable: parseFloat(row.renewable_otherrenewable || 0),
          nonrenewable_coal: parseFloat(row.nonrenewable_coal || 0),
          nonrenewable_gas: parseFloat(row.nonrenewable_gas || 0),
          nonrenewable_nuclear: parseFloat(row.nonrenewable_nuclear || 0),
          nonrenewable_oil: parseFloat(row.nonrenewable_oil || 0)
        }
      }
    });
  } catch (error) {
    console.error('Energy sources error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get dashboard summary statistics
 *     tags: [Dashboard - Summary]
 *     parameters:
 *       - $ref: '#/components/parameters/BuildingParam'
 *     responses:
 *       200:
 *         description: Dashboard summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalBuildings:
 *                       type: integer
 *                       example: 150
 *                     totalEnergyConsumption:
 *                       type: number
 *                       format: float
 *                       example: 1250000.75
 *                     currentMonthConsumption:
 *                       type: number
 *                       format: float
 *                       example: 95000.50
 *                     averageDailyConsumption:
 *                       type: number
 *                       format: float
 *                       example: 3200.25
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const { building } = req.query;
    
    let buildingFilter = building ? 'WHERE cpe = $1' : '';
    let params = building ? [building] : [];

    // Use parallel queries for better performance
    const queries = [
      // Total buildings
      query(`SELECT COUNT(*) as total FROM metadata ${buildingFilter}`, params),
      // Total energy consumption
      query(`SELECT SUM(total_energy) as total FROM monthly_consumption ${buildingFilter}`, params),
      // Current month consumption
      query(`
        SELECT SUM(total_energy) as total 
        FROM monthly_consumption 
        WHERE year = EXTRACT(YEAR FROM CURRENT_DATE) 
          AND month = EXTRACT(MONTH FROM CURRENT_DATE)
          ${building ? 'AND cpe = $1' : ''}
      `, params),
      // Average daily consumption for current month
      query(`
        SELECT AVG(total_energy) as average 
        FROM daily_consumption 
        WHERE EXTRACT(YEAR FROM date) = EXTRACT(YEAR FROM CURRENT_DATE) 
          AND EXTRACT(MONTH FROM date) = EXTRACT(MONTH FROM CURRENT_DATE)
          ${building ? 'AND cpe = $1' : ''}
      `, params)
    ];

    const [buildingsResult, energyResult, currentMonthResult, avgDailyResult] = await Promise.all(queries);

    res.json({
      success: true,
      summary: {
        totalBuildings: parseInt(buildingsResult.rows[0].total),
        totalEnergyConsumption: parseFloat(energyResult.rows[0].total || 0),
        currentMonthConsumption: parseFloat(currentMonthResult.rows[0].total || 0),
        averageDailyConsumption: parseFloat(avgDailyResult.rows[0].average || 0)
      }
    });
  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

module.exports = router;
