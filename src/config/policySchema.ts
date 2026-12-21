/**
 * Zod schema for validating field-policy.json
 *
 * Policy shape:
 * - collections: record of collection name -> collection policy
 * - Each collection policy has:
 *   - allowedFields: list of allowed field paths (e.g., "customerVisitId", "walkInModel.travelDate")
 *   - blockedFields: list of blocked field paths (safety net)
 *   - maxResults: max number of results (optional, default 100)
 */

import { z } from 'zod'

export const fieldPolicySchema = z.object({
  collections: z.record(
    z.string(),
    z.object({
      allowedFields: z.array(z.string()).min(1),
      blockedFields: z.array(z.string()).optional(),
      maxResults: z.number().int().positive().optional(),
    }),
  ),
})

export type FieldPolicy = z.infer<typeof fieldPolicySchema>

// Type for raw JSON data (synthetic placeholders)
export interface FieldPolicyJson {
  collections: Record<string, CollectionPolicyJson>
}

export interface CollectionPolicyJson {
  allowedFields: string[]
  blockedFields?: string[]
  maxResults?: number
}