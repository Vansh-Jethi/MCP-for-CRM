/**
 * Field Policy Loader
 *
 * Loads and validates the field-policy.json configuration file.
 * Uses synthetic placeholders until real field list is provided.
 */

import { readFileSync } from 'fs'
import { resolve } from 'path'
import { z } from 'zod'
import { FieldPolicyJson } from './policySchema'

// Default synthetic policy for development
const defaultPolicy: FieldPolicyJson = {
  collections: {
    sales: {
      allowedFields: [
        'customerVisitId',
        'saleCode',
        'clientId',
        'customerId',
        'clientName',
        'status',
        'saleStatus',
        'saleSource',
        'serviceModelList[].name',
        'serviceIdList',
        'travellerIds',
        'walkInModel.travelDate',
        'walkInModel.returnDate',
        'walkInModel.hotelName',
        'walkInModel.destinationCity',
        'walkInModel.route',
        'walkInModel.roomType',
        'walkInModel.mealPlan',
        'walkInModel.currency',
        'walkInModel.billingInst',
        'branchId',
        'startStaffId',
        'startStaffName',
        'saleMadeOn',
        'date',
        'cancellationPolicy',
        'cancellationDate',
      ],
      blockedFields: [
        'mobile',
        'email',
        'password',
        'address',
        'dob',
        'costPrice',
        'markup',
        'commission',
        'profit',
        'supplierRate',
        'netRate',
        'consultantName',
        'consultantMargin',
        'additionalNotes',
        'travellers[].name',
        'travellers[].phone',
        'travellers[].email',
        'walkInModel.bookingReference',
        'walkInModel.confirmationNo',
        'walkInModel.ticketNumber',
        'walkInModel.bookingSource',
        'walkInModel.depositModel',
      ],
      maxResults: 100,
    },
    customers: {
      allowedFields: ['customerId', 'clientId', 'clientIds', 'active', 'status'],
      blockedFields: ['name', 'email', 'mobile', 'dob', 'address', 'fatherName', 'motherName'],
      maxResults: 100,
    },
    clients: {
      allowedFields: ['clientId', 'name', 'type', 'clientServiceLevel', 'city', 'country', 'billingCurrency', 'active'],
      blockedFields: ['contactEmail', 'contactPhone', 'address', 'gstNumber', 'panNumber', 'generalNotes', 'sop'],
      maxResults: 100,
    },
    enquiries: {
      allowedFields: [
        'enquiryId',
        'clientId',
        'serviceModelList[].name',
        'serviceIdList',
        'enquiryModel.status',
        'enquiryModel.destinationCity',
        'enquiryModel.route',
        'enquiryModel.travelDate',
        'enquiryModel.cabinClass',
        'date',
      ],
      blockedFields: ['travellerName', 'enquiryModel.remarks', 'additionalNotes'],
      maxResults: 100,
    },
  },
}

const fieldPolicyJsonSchema = z.object({
  collections: z.record(
    z.string(),
    z.object({
      allowedFields: z.array(z.string()).min(1),
      blockedFields: z.array(z.string()).optional(),
      maxResults: z.number().int().positive().optional(),
    }),
  ),
})

// Type for the policy JSON
interface PolicyJson {
  collections: Record<string, {
    allowedFields: string[]
    blockedFields?: string[]
    maxResults?: number
  }>
}

/**
 * Loads the field policy from the JSON file
 * Falls back to default synthetic policy if file doesn't exist
 */
export const loadFieldPolicy = (policyPath = 'config/field-policy.json'): PolicyJson => {
  try {
    const absolutePath = resolve(process.cwd(), policyPath)
    const fileContent = readFileSync(absolutePath, 'utf-8')
    const parsed = JSON.parse(fileContent)

    // Validate the parsed policy
    return fieldPolicyJsonSchema.parse(parsed)
  } catch (error) {
    if (error instanceof Error && error.message.includes('ENOENT')) {
      // File doesn't exist, return default synthetic policy
      console.warn(`Field policy file not found at ${policyPath}, using synthetic defaults`)
      return defaultPolicy
    }
    throw error
  }
}

/**
 * Gets a collection's policy, or undefined if not found
 */
export const getCollectionPolicy = (
  policy: PolicyJson,
  collectionName: string,
): { allowedFields: string[]; blockedFields?: string[]; maxResults?: number } | undefined => {
  return policy.collections[collectionName]
}

/**
 * Checks if a collection is allowed
 */
export const isCollectionAllowed = (
  policy: PolicyJson,
  collectionName: string,
): boolean => {
  return collectionName in policy.collections
}