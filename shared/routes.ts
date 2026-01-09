import { z } from 'zod';
import { 
  insertUserSchema, 
  insertTalentProfileSchema, 
  insertClientProfileSchema, 
  insertContentSchema,
  insertApplicationSchema,
  insertMessageSchema,
  users,
  contents,
  applications,
  conversations,
  messages,
  profilesTalent,
  profilesClient
} from './schema';

// Error Schemas
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// API Contract
export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/auth/register',
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login',
      input: z.object({
        username: z.string(), // Mapping email to username for passport compatibility
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout',
      responses: {
        200: z.void(),
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.custom<typeof users.$inferSelect & { talentProfile?: typeof profilesTalent.$inferSelect, clientProfile?: typeof profilesClient.$inferSelect }>(),
        401: z.null(),
      }
    },
  },
  profiles: {
    updateTalent: {
      method: 'PUT' as const,
      path: '/api/profiles/talent',
      input: insertTalentProfileSchema,
      responses: {
        200: z.custom<typeof profilesTalent.$inferSelect>(),
      }
    },
    updateClient: {
      method: 'PUT' as const,
      path: '/api/profiles/client',
      input: insertClientProfileSchema,
      responses: {
        200: z.custom<typeof profilesClient.$inferSelect>(),
      }
    }
  },
  contents: {
    list: {
      method: 'GET' as const,
      path: '/api/contents',
      input: z.object({
        type: z.enum(['listing', 'talent_post']).optional(),
        category: z.string().optional(),
        isPaid: z.string().optional(), // 'true' | 'false'
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof contents.$inferSelect & { owner: typeof users.$inferSelect }>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/contents/:id',
      responses: {
        200: z.custom<typeof contents.$inferSelect & { owner: typeof users.$inferSelect }>(),
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/contents',
      input: insertContentSchema,
      responses: {
        201: z.custom<typeof contents.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    moderate: {
      method: 'PATCH' as const,
      path: '/api/contents/:id/moderate',
      input: z.object({
        status: z.enum(['approved', 'changes_requested', 'rejected', 'inactive']),
        reviewNote: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof contents.$inferSelect>(),
      }
    }
  },
  applications: {
    create: {
      method: 'POST' as const,
      path: '/api/applications',
      input: insertApplicationSchema,
      responses: {
        201: z.custom<typeof applications.$inferSelect>(),
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/applications',
      responses: {
        200: z.array(z.custom<typeof applications.$inferSelect & { listing: typeof contents.$inferSelect }>()),
      }
    }
  },
  conversations: {
    list: {
      method: 'GET' as const,
      path: '/api/conversations',
      responses: {
        200: z.array(z.custom<typeof conversations.$inferSelect & { otherUser: typeof users.$inferSelect, lastMessage?: typeof messages.$inferSelect }>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/conversations/:id',
      responses: {
        200: z.custom<typeof conversations.$inferSelect & { messages: typeof messages.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      }
    },
    createMessage: {
      method: 'POST' as const,
      path: '/api/conversations/:id/messages',
      input: z.object({ text: z.string() }),
      responses: {
        201: z.custom<typeof messages.$inferSelect>(),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
