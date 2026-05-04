module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'Movie API',
    version: '1.0.0',
    description: 'Movie API with CRUD + Authentication + JWT'
  },

  servers: [
    { url: 'http://localhost:3000' }
  ],

  tags: [
    { name: 'Movies' },
    { name: 'Authentication' }
  ],

  // 🔐 JWT AUTH
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },

    schemas: {

      // ================= MOVIE =================
      Movie: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          title: { type: 'string' },
          director: { type: 'string' },
          genre: { type: 'string' },
          release_date: { type: 'string' },
          rating: { type: 'number' },
          poster: { type: 'string' },
          description: { type: 'string' }
        }
      },

      CreateMovie: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string' },
          director: { type: 'string' },
          genre: { type: 'string' },
          release_date: { type: 'string' },
          rating: { type: 'number' },
          poster: { type: 'string' },
          description: { type: 'string' }
        }
      },

      UpdateMovie: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          director: { type: 'string' },
          genre: { type: 'string' },
          release_date: { type: 'string' },
          rating: { type: 'number' },
          poster: { type: 'string' },
          description: { type: 'string' }
        }
      },

      // ================= USER =================
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          fname: { type: 'string' },
          lname: { type: 'string' },
          username: { type: 'string' },
          email: { type: 'string' },
          role: { type: 'string' }
        }
      },

      // ================= AUTH =================
      RegisterRequest: {
        type: 'object',
        required: ['fname','lname','username','email','password'],
        properties: {
          fname: { type: 'string' },
          lname: { type: 'string' },
          username: { type: 'string' },
          email: { type: 'string' },
          password: { type: 'string' }
        }
      },

      LoginRequest: {
        type: 'object',
        required: ['username','password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' }
        }
      },

      LoginResponse: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: { $ref: '#/components/schemas/User' }
        }
      },

      Error: {
        type: 'object',
        properties: {
          message: { type: 'string' }
        }
      }
    }
  },

  paths: {

    // ================= MOVIES =================
    '/movies': {

      get: {
        tags: ['Movies'],
        summary: 'Get all movies',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
          { name: 'search', in: 'query', schema: { type: 'string' } }
        ],
        responses: {
          200: {
            description: 'Success',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Movie' }
                }
              }
            }
          }
        }
      },

      post: {
        tags: ['Movies'],
        summary: 'Create movie',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateMovie' }
            }
          }
        },
        responses: {
          201: { description: 'Created' },
          401: { description: 'Unauthorized' }
        }
      }
    },

    '/movies/{id}': {

      get: {
        tags: ['Movies'],
        summary: 'Get movie by id',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          200: {
            description: 'Success',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Movie' }
              }
            }
          },
          404: { description: 'Not found' }
        }
      },

      put: {
        tags: ['Movies'],
        summary: 'Update movie',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateMovie' }
            }
          }
        },
        responses: {
          200: { description: 'Updated' },
          401: { description: 'Unauthorized' },
          404: { description: 'Not found' }
        }
      },

      delete: {
        tags: ['Movies'],
        summary: 'Delete movie',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          200: { description: 'Deleted' },
          401: { description: 'Unauthorized' },
          404: { description: 'Not found' }
        }
      }
    },

    // ================= AUTH =================
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register user',
        requestBody: {
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' }
            }
          }
        },
        responses: {
          201: { description: 'User created' },
          400: { description: 'Bad request' }
        }
      }
    },

    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login',
        requestBody: {
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' }
            }
          }
        },
        responses: {
          200: {
            description: 'Success',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginResponse' }
              }
            }
          },
          401: { description: 'Unauthorized' }
        }
      }
    }

  }
};