export const commonSchemas = {
  SuccessResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      message: { type: 'string', example: 'Operation completed successfully' },
      data: { type: 'object' },
    },
  },
  PaginatedResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      message: { type: 'string', example: 'Data retrieved successfully' },
      data: { type: 'array', items: { type: 'object' } },
      meta: {
        type: 'object',
        properties: {
          total: { type: 'integer', example: 100 },
          page: { type: 'integer', example: 1 },
          limit: { type: 'integer', example: 10 },
          totalPages: { type: 'integer', example: 10 },
          hasNextPage: { type: 'boolean', example: true },
          hasPrevPage: { type: 'boolean', example: false },
        },
      },
    },
  },
  ErrorResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      message: { type: 'string', example: 'Error description message' },
      errorCode: { type: 'string', example: 'BAD_REQUEST' },
      errors: { type: 'array', items: { type: 'object' } },
    },
  },
  FilterPaginationRequestBody: {
    type: 'object',
    properties: {
      page: { type: 'integer', default: 1, description: 'Page number for pagination' },
      limit: { type: 'integer', default: 10, description: 'Number of items per page' },
      search: { type: 'string', description: 'Search keyword query string' },
      searchKeyword: { type: 'string', description: 'Alternative search keyword parameter' },
      category: { type: 'string', description: 'Category ID or category slug filter' },
      state: { type: 'string', description: 'State ID or state slug filter' },
      district: { type: 'string', description: 'District ID or district slug filter' },
      tehsil: { type: 'string', description: 'Tehsil ID or tehsil slug filter' },
      status: { type: 'string', description: 'Status filter (e.g. PUBLISHED, ACTIVE)' },
      sortBy: { type: 'string', default: 'createdAt', description: 'Field name to sort by' },
      sortOrder: { type: 'string', enum: ['asc', 'desc', 'ASC', 'DESC'], default: 'desc' },
    },
    example: {
      page: 1,
      limit: 10,
      search: 'ताज़ा समाचार',
      category: 'raajneeti',
      status: 'PUBLISHED',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    },
  },
};
