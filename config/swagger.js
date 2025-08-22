const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Lucid Backend API',
      version: '1.0.0',
      description: 'A comprehensive API for the Lucid app featuring Intuition Portal with Status System, User Management, Authentication, and Cloudinary Image Integration. Includes complete CRUD operations for intuitions, response management, review system, and real-time status tracking.',
      contact: {
        name: 'API Support',
        email: 'support@lucid.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      },
      {
        url: 'https://a9072959c7c9.ngrok-free.app',
        description: 'Development server'
      },
      {
        url: 'https://quickcashgaming.com/lucid',
        description: 'Production server'
      }
    ],
    security: [
      {
        bearerAuth: []
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication'
        }
      },
      schemas: {
        Intuition: {
          type: 'object',
          required: ['image', 'description', 'question'],
          properties: {
            _id: {
              type: 'string',
              description: 'Unique identifier for the intuition'
            },
            user: {
              type: 'string',
              description: 'User ID who created the intuition'
            },
                     image: {
           type: 'object',
           properties: {
             publicId: {
               type: 'string',
               description: 'Cloudinary public ID'
             },
             url: {
               type: 'string',
               description: 'Original image URL'
             },
             thumbnail: {
               type: 'string',
               description: 'Thumbnail image URL (150x150)'
             },
             small: {
               type: 'string',
               description: 'Small image URL (300x300)'
             },
             medium: {
               type: 'string',
               description: 'Medium image URL (500x500)'
             },
             large: {
               type: 'string',
               description: 'Large image URL (800x800)'
             }
           },
           required: ['publicId', 'url']
         },
            description: {
              type: 'string',
              maxLength: 1000,
              description: 'Description of the image and its meaning'
            },
            question: {
              type: 'string',
              maxLength: 500,
              description: 'Private question (only visible to creator)'
            },
            aiAssistance: {
              type: 'boolean',
              default: false,
              description: 'Whether AI assistance is enabled'
            },
            responses: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Response'
              },
              description: 'Array of responses to the intuition'
            },
            responseCount: {
              type: 'integer',
              default: 0,
              description: 'Number of responses received'
            },
            maxResponses: {
              type: 'integer',
              default: 20,
              description: 'Maximum number of responses allowed'
            },
            expiresAt: {
              type: 'string',
              format: 'date-time',
              description: 'Expiration date (7 days from creation)'
            },
            isActive: {
              type: 'boolean',
              default: true,
              description: 'Whether the intuition is active'
            },
            isExpired: {
              type: 'boolean',
              default: false,
              description: 'Whether the intuition has expired'
            },
            status: {
              type: 'string',
              enum: ['in_progress', 'to_be_reviewed', 'closed'],
              description: 'Current status of the intuition'
            },
            statusText: {
              type: 'string',
              description: 'Human-readable status text'
            },
            reviewStatus: {
              type: 'string',
              enum: ['in_progress', 'to_be_reviewed', 'closed'],
              description: 'Review status of the intuition'
            },
            reviewSubmittedAt: {
              type: 'string',
              format: 'date-time',
              description: 'When the review was submitted'
            },
            reviewSubmittedBy: {
              type: 'string',
              description: 'User ID who submitted the review'
            },
            remainingResponses: {
              type: 'integer',
              description: 'Number of responses remaining'
            },
            daysRemaining: {
              type: 'integer',
              description: 'Number of days remaining before expiration'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp'
            }
          }
        },
        Response: {
          type: 'object',
          required: ['user', 'response'],
          properties: {
            user: {
              type: 'string',
              description: 'User ID who provided the response'
            },
            response: {
              type: 'string',
              maxLength: 1000,
              description: 'Response text'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Response timestamp'
            },
            isLanded: {
              type: 'boolean',
              nullable: true,
              description: 'Whether the response landed (set during review)'
            },
            comment: {
              type: 'string',
              maxLength: 500,
              nullable: true,
              description: 'Review comment (set during review)'
            },
            reviewedAt: {
              type: 'string',
              format: 'date-time',
              nullable: true,
              description: 'When the response was reviewed'
            },
            reviewedBy: {
              type: 'string',
              nullable: true,
              description: 'User ID who reviewed the response'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'User ID'
            },
            username: {
              type: 'string',
              description: 'Username'
            },
            firstName: {
              type: 'string',
              description: 'First name'
            },
            lastName: {
              type: 'string',
              description: 'Last name'
            },
            avatar: {
              type: 'string',
              description: 'Avatar image URL'
            }
          }
        },
        IntuitionStats: {
          type: 'object',
          properties: {
            totalIntuitions: {
              type: 'integer',
              description: 'Total number of intuitions created'
            },
            activeIntuitions: {
              type: 'integer',
              description: 'Number of active intuitions'
            },
            totalResponses: {
              type: 'integer',
              description: 'Total number of responses received'
            },
            averageResponses: {
              type: 'number',
              description: 'Average responses per intuition'
            }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            currentPage: {
              type: 'integer',
              description: 'Current page number'
            },
            totalPages: {
              type: 'integer',
              description: 'Total number of pages'
            },
            totalItems: {
              type: 'integer',
              description: 'Total number of items'
            },
            itemsPerPage: {
              type: 'integer',
              description: 'Number of items per page'
            },
            hasNextPage: {
              type: 'boolean',
              description: 'Whether there is a next page'
            },
            hasPrevPage: {
              type: 'boolean',
              description: 'Whether there is a previous page'
            },
            nextPage: {
              type: 'integer',
              nullable: true,
              description: 'Next page number'
            },
            prevPage: {
              type: 'integer',
              nullable: true,
              description: 'Previous page number'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Error message'
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    description: 'Field name with error'
                  },
                  message: {
                    type: 'string',
                    description: 'Error message for the field'
                  }
                }
              }
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'User ID'
            },
            username: {
              type: 'string',
              description: 'Username'
            },
            email: {
              type: 'string',
              description: 'Email address'
            },
            firstName: {
              type: 'string',
              description: 'First name'
            },
            lastName: {
              type: 'string',
              description: 'Last name'
            },
            avatar: {
              type: 'string',
              description: 'Avatar URL'
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
              description: 'User role'
            },
            isActive: {
              type: 'boolean',
              description: 'Whether user account is active'
            },
            isEmailVerified: {
              type: 'boolean',
              description: 'Whether email is verified'
            },
            lastLogin: {
              type: 'string',
              format: 'date-time',
              description: 'Last login timestamp'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            accessToken: {
              type: 'string',
              description: 'JWT access token (short-lived)'
            },
            refreshToken: {
              type: 'string',
              description: 'Refresh token (long-lived)'
            },
            user: {
              $ref: '#/components/schemas/User'
            },
            expiresIn: {
              type: 'string',
              description: 'Access token expiration time',
              example: '7d'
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
              description: 'Email address'
            },
            password: {
              type: 'string',
              description: 'Password'
            }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['username', 'email', 'password', 'firstName', 'lastName'],
          properties: {
            username: {
              type: 'string',
              minLength: 3,
              maxLength: 30,
              description: 'Username (3-30 characters, alphanumeric and underscore only)'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address'
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'Password (minimum 6 characters, must contain uppercase, lowercase, and number)'
            },
            firstName: {
              type: 'string',
              minLength: 1,
              maxLength: 50,
              description: 'First name'
            },
            lastName: {
              type: 'string',
              minLength: 1,
              maxLength: 50,
              description: 'Last name'
            }
          }
        },
        ReviewSubmissionResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Review submitted successfully'
            },
            data: {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                  description: 'Intuition ID'
                },
                status: {
                  type: 'string',
                  enum: ['in_progress', 'to_be_reviewed', 'closed'],
                  description: 'Current status after review submission'
                },
                statusText: {
                  type: 'string',
                  description: 'Human-readable status text'
                },
                reviewSubmittedAt: {
                  type: 'string',
                  format: 'date-time',
                  description: 'Review submission timestamp'
                }
              }
            }
          }
        },
        IntuitionResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Response added successfully'
            },
            data: {
              type: 'object',
              properties: {
                responseCount: {
                  type: 'integer',
                  description: 'Total number of responses'
                },
                remainingResponses: {
                  type: 'integer',
                  description: 'Number of responses remaining'
                },
                isExpired: {
                  type: 'boolean',
                  description: 'Whether the intuition has expired'
                }
              }
            }
          }
        },
        IntuitionListResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            data: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Intuition'
              }
            },
            pagination: {
              $ref: '#/components/schemas/Pagination'
            }
          }
        },
        SubmittedIntuitionResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            data: {
              type: 'array',
              items: {
                allOf: [
                  { $ref: '#/components/schemas/Intuition' },
                  {
                    type: 'object',
                    properties: {
                      userResponse: {
                        type: 'object',
                        properties: {
                          isLanded: {
                            type: 'boolean',
                            nullable: true,
                            description: 'Whether the response was marked as landed'
                          },
                          comment: {
                            type: 'string',
                            nullable: true,
                            description: 'Review comment from the intuition creator'
                          },
                          reviewedAt: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                            description: 'When the review was submitted'
                          }
                        }
                      }
                    }
                  }
                ]
              }
            },
            pagination: {
              $ref: '#/components/schemas/Pagination'
            }
          }
        }
      },
      requestBodies: {
        CreateIntuition: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image', 'description', 'question'],
                properties: {
                  image: {
                    type: 'string',
                    format: 'binary',
                    description: 'Image file to upload'
                  },
                  description: {
                    type: 'string',
                    maxLength: 1000,
                    description: 'Description of the image and its meaning'
                  },
                  question: {
                    type: 'string',
                    maxLength: 500,
                    description: 'Private question (only visible to creator)'
                  },
                  aiAssistance: {
                    type: 'string',
                    enum: ['true', 'false'],
                    description: 'Whether to enable AI assistance'
                  }
                }
              }
            }
          }
        },
        AddResponse: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['response'],
                properties: {
                  response: {
                    type: 'string',
                    maxLength: 1000,
                    description: 'Response text'
                  }
                }
              }
            }
          }
        },
        Dream: {
          type: 'object',
          required: ['description', 'emotions'],
          properties: {
            _id: {
              type: 'string',
              description: 'Dream ID'
            },
            user: {
              $ref: '#/components/schemas/User'
            },
            description: {
              type: 'string',
              description: 'Dream description'
            },
            image: {
              type: 'string',
              description: 'Image URL (optional)'
            },
            emotions: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['calm', 'scary', 'happy', 'lucid+', 'confused']
              },
              description: 'Dream emotions'
            },
            dreamSigns: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Dream signs (hashtags)'
            },
            isLucidDream: {
              type: 'boolean',
              default: false
            },
            lucidMethod: {
              type: 'string',
              enum: ['wild', 'mild', 'happy', 'lucid'],
              description: 'Required when isLucidDream is true'
            },
            lucidEvents: {
              type: 'array',
              items: {
                type: 'string',
                enum: ['calm', 'scary', 'happy', 'lucid+', 'confused']
              },
              description: 'Lucid dream events (only if isLucidDream is true)'
            },
            isPublic: {
              type: 'boolean',
              default: false
            },
            dreamDate: {
              type: 'string',
              format: 'date-time'
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        DreamListResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean'
            },
            data: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Dream'
              }
            },
            pagination: {
              $ref: '#/components/schemas/Pagination'
            }
          }
        },
        DreamResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean'
            },
            data: {
              $ref: '#/components/schemas/Dream'
            },
            isOwner: {
              type: 'boolean'
            }
          }
        },
        DreamStats: {
          type: 'object',
          properties: {
            totalDreams: {
              type: 'number'
            },
            lucidDreams: {
              type: 'number'
            },
            publicDreams: {
              type: 'number'
            },
            dreamsThisMonth: {
              type: 'number'
            },
            lucidDreamsThisMonth: {
              type: 'number'
            },
            lucidDreamPercentage: {
              type: 'number'
            }
          }
        }
      }
    }
  },
  apis: ['./routes/*.js', './controllers/*.js', './models/*.js']
};

const specs = swaggerJsdoc(options);

module.exports = specs; 