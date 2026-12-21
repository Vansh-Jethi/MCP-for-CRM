/**
 * Field Redactor
 *
 * Takes a Firestore document and collection policy, returns only allowed fields.
 * Handles nested objects and arrays. Never leaks a blocked field.
 */

import { CollectionPolicyJson } from '../config/policySchema'

/**
 * Redacts a document to only include allowed fields
 */
export const redactDocument = <T extends Record<string, unknown>>(
  document: T,
  policy: CollectionPolicyJson,
): Partial<T> => {
  const result: Record<string, unknown> = {}
  const allowedFields = new Set(policy.allowedFields)
  const blockedFields = new Set(policy.blockedFields || [])

  for (const field of allowedFields) {
    if (field in document && !blockedFields.has(field)) {
      result[field] = getValueByPath(document, field)
    }
  }

  return result as Partial<T>
}

/**
 * Gets a value from an object by dot-notation path
 */
export const getValueByPath = (obj: Record<string, unknown>, path: string): unknown => {
  // Handle array notation: "travellers[].name"
  if (path.includes('[]')) {
    return extractArrayField(obj, path)
  }

  // Handle nested objects: "walkInModel.travelDate"
  const parts = path.split('.')
  let value: unknown = obj
  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = (value as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  return value
}

/**
 * Extracts field from array notation
 */
export const extractArrayField = (obj: Record<string, unknown>, path: string): unknown[] => {
  const match = path.match(/^(.+)\[\]\.(.+)$/)
  if (!match) return []

  const [, objPath, fieldPath] = match
  const parent = getValueByPath(obj, objPath)

  if (!Array.isArray(parent)) {
    return []
  }

  return parent.map((item) => {
    if (typeof item !== 'object' || item === null) {
      return item
    }
    const fieldValue = getValueByPath(item as Record<string, unknown>, fieldPath)
    return { [fieldPath]: fieldValue }
  })
}

/**
 * Checks if a field path is blocked
 */
export const isFieldBlocked = (fieldPath: string, policy: CollectionPolicyJson): boolean => {
  return (policy.blockedFields || []).includes(fieldPath)
}

/**
 * Gets allowed field names for a collection
 */
export const getAllowedFields = (policy: CollectionPolicyJson): string[] => {
  return policy.allowedFields
}

/**
 * Gets blocked field names for a collection
 */
export const getBlockedFields = (policy: CollectionPolicyJson): string[] => {
  return policy.blockedFields || []
}