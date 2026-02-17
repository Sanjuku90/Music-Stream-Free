import { z } from 'zod';
import { insertSongSchema, insertPlaylistSchema, songs, playlists, playlistSongs } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  songs: {
    list: {
      method: 'GET' as const,
      path: '/api/songs' as const,
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof songs.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/songs/:id' as const,
      responses: {
        200: z.custom<typeof songs.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  playlists: {
    list: {
      method: 'GET' as const,
      path: '/api/playlists' as const,
      responses: {
        200: z.array(z.custom<typeof playlists.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/playlists/:id' as const,
      responses: {
        200: z.custom<typeof playlists.$inferSelect & { songs: typeof songs.$inferSelect[] }>(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/playlists' as const,
      input: insertPlaylistSchema,
      responses: {
        201: z.custom<typeof playlists.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/playlists/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    addSong: {
      method: 'POST' as const,
      path: '/api/playlists/:id/songs' as const,
      input: z.object({ songId: z.number() }),
      responses: {
        201: z.custom<typeof playlistSongs.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    removeSong: {
      method: 'DELETE' as const,
      path: '/api/playlists/:id/songs/:songId' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================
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

// ============================================
// TYPE HELPERS
// ============================================
export type SongResponse = z.infer<typeof api.songs.list.responses[200]>[number];
export type PlaylistResponse = z.infer<typeof api.playlists.list.responses[200]>[number];
export type PlaylistDetailResponse = z.infer<typeof api.playlists.get.responses[200]>;
export type CreatePlaylistInput = z.infer<typeof api.playlists.create.input>;
