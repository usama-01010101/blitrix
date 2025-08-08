const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Builtrix Backend API',
      version: '1.0.0',
      description: 'Energy Dashboard Backend API for managing smart meter data and energy consumption analytics',
      contact: {
        name: 'Builtrix Team',
        email: 'support@builtrix.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: process.env.SERVER_URL || 'http://localhost:5000',
        description: 'Development server'
      },
      {
        url: 'https://api.builtrix.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              example: 'Error message'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Operation completed successfully'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com'
            },
            firstName: {
              type: 'string',
              example: 'John'
            },
            lastName: {
              type: 'string',
              example: 'Doe'
            },
            role: {
              type: 'string',
              enum: ['admin', 'user'],
              example: 'user'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com'
            },
            password: {
              type: 'string',
              minLength: 6,
              example: 'password123'
            }
          }
        },
        LoginResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            token: {
              type: 'string',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
            },
            user: {
              $ref: '#/components/schemas/User'
            }
          }
        },
        Building: {
          type: 'object',
          properties: {
            cpe: {
              type: 'string',
              example: 'CPE001'
            },
            lat: {
              type: 'number',
              format: 'float',
              example: 40.7128
            },
            lon: {
              type: 'number',
              format: 'float',
              example: -74.0060
            },
            name: {
              type: 'string',
              example: 'Building A'
            },
            address: {
              type: 'string',
              example: '123 Main St, New York, NY'
            },
            area: {
              type: 'number',
              format: 'float',
              example: 1500.5
            },
            annualConsumption: {
              type: 'number',
              format: 'float',
              example: 45000.75
            }
          }
        },
        ConsumptionData: {
          type: 'object',
          properties: {
            year: {
              type: 'integer',
              example: 2024
            },
            month: {
              type: 'integer',
              minimum: 1,
              maximum: 12,
              example: 6
            },
            monthName: {
              type: 'string',
              example: 'Jun'
            },
            totalEnergy: {
              type: 'number',
              format: 'float',
              example: 3500.25
            },
            buildingCount: {
              type: 'integer',
              example: 15
            },
            cpe: {
              type: 'string',
              example: 'CPE001'
            }
          }
        },
        EnergySourceBreakdown: {
          type: 'object',
          properties: {
            renewable: {
              type: 'number',
              format: 'float',
              example: 65.5
            },
            nonrenewable: {
              type: 'number',
              format: 'float',
              example: 30.2
            },
            hydropumpedstorage: {
              type: 'number',
              format: 'float',
              example: 3.8
            },
            unknown: {
              type: 'number',
              format: 'float',
              example: 0.5
            },
            breakdown: {
              type: 'object',
              properties: {
                renewable_biomass: { type: 'number', format: 'float' },
                renewable_hydro: { type: 'number', format: 'float' },
                renewable_solar: { type: 'number', format: 'float' },
                renewable_wind: { type: 'number', format: 'float' },
                renewable_geothermal: { type: 'number', format: 'float' },
                renewable_otherrenewable: { type: 'number', format: 'float' },
                nonrenewable_coal: { type: 'number', format: 'float' },
                nonrenewable_gas: { type: 'number', format: 'float' },
                nonrenewable_nuclear: { type: 'number', format: 'float' },
                nonrenewable_oil: { type: 'number', format: 'float' }
              }
            }
          }
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              example: 1
            },
            limit: {
              type: 'integer',
              example: 100
            },
            total: {
              type: 'integer',
              example: 15000
            },
            totalPages: {
              type: 'integer',
              example: 150
            },
            hasNext: {
              type: 'boolean',
              example: true
            },
            hasPrev: {
              type: 'boolean',
              example: false
            }
          }
        }
      },
      parameters: {
        PageParam: {
          name: 'page',
          in: 'query',
          description: 'Page number for pagination',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1
          }
        },
        LimitParam: {
          name: 'limit',
          in: 'query',
          description: 'Number of items per page',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 1000,
            default: 100
          }
        },
        YearParam: {
          name: 'year',
          in: 'query',
          description: 'Filter by year',
          required: false,
          schema: {
            type: 'integer',
            minimum: 2020,
            maximum: 2030
          }
        },
        MonthParam: {
          name: 'month',
          in: 'query',
          description: 'Filter by month (1-12)',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 12
          }
        },
        BuildingParam: {
          name: 'building',
          in: 'query',
          description: 'Filter by building CPE identifier',
          required: false,
          schema: {
            type: 'string'
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ],
    responses: {
      Unauthorized: {
        description: 'Unauthorized',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      },
      InternalError: {
        description: 'Internal server error',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            }
          }
        }
      }
    }
  },
  apis: [
    './src/routes/*.js',
    './src/server.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = specs;
