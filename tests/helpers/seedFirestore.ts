/**
 * Test helper for seeding the Firebase Emulator Firestore database
 *
 * This helper provides functions to clear and seed synthetic test data
 * into the Firestore emulator for integration testing.
 *
 * IMPORTANT: This uses synthetic/fake data only - no real customer information.
 */

import { createSyntheticBooking } from '../fixtures/booking'
import { createSyntheticCustomer } from '../fixtures/customer'
import { createSyntheticLead } from '../fixtures/lead'

// Firestore emulator types (using firebase-admin types)
type FirestoreCollection = 'sales' | 'customers' | 'enquiries' | 'clients' | 'bookings' | 'leads'

interface SeedOptions {
  /** Number of bookings to create */
  bookingsCount?: number
  /** Number of customers to create */
  customersCount?: number
  /** Number of leads/enquiries to create */
  leadsCount?: number
  /** Number of clients to create */
  clientsCount?: number
}

/**
 * Clears all test data from the Firestore emulator
 */
export const clearFirestore = async (): Promise<void> => {
  const admin = await import('firebase-admin')

  // Initialize admin if not already initialized
  if (!admin.apps.length) {
    admin.initializeApp({
      projectId: 'demo-test',
    })
  }

  const db = admin.firestore()

  const collections: FirestoreCollection[] = [
    'sales',
    'customers',
    'enquiries',
    'clients',
    'bookings',
    'leads',
  ]

  for (const collection of collections) {
    const snapshot = await db.collection(collection).get()
    const batch = db.batch()
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref)
    })
    await batch.commit()
  }
}

/**
 * Seeds synthetic fixtures into the Firestore emulator
 * Collections are under admins/{adminId}/ for sales/customers/enquiries
 */
export const seedFirestore = async (options: SeedOptions = {}): Promise<number> => {
  const admin = await import('firebase-admin')

  // Initialize admin if not already initialized
  if (!admin.apps.length) {
    admin.initializeApp({
      projectId: 'demo-test',
    })
  }

  const db = admin.firestore()
  const adminId = 'demo_admin_001'

  const {
    bookingsCount = 5,
    customersCount = 10,
    leadsCount = 3,
    clientsCount = 2,
  } = options

  const batch = db.batch()
  let refCount = 0

  // Create sales (bookings)
  for (let i = 0; i < bookingsCount; i++) {
    const booking = createSyntheticBooking()
    const saleRef = db
      .collection('admins')
      .doc(adminId)
      .collection('clients')
      .doc(booking.clientId)
      .collection('sales')
      .doc(booking.customerVisitId)

    batch.set(saleRef, {
      ...booking,
      // Remove confidential nested data
      travellers: booking.travellers.map((t) => ({
        customerId: t.name === 'Jane Doe' ? 'cust_faux_1' : 'cust_faux_2',
      })),
      walkInModel: {
        ...booking.walkInModel,
        // Remove confidential fields
        bookingReference: undefined,
        confirmationNo: undefined,
        ticketNumber: undefined,
        bookingSource: undefined,
        costPrice: undefined,
        netRate: undefined,
        supplierRate: undefined,
        markup: undefined,
        commission: undefined,
        profit: undefined,
        consultantName: undefined,
        consultantMargin: undefined,
        billingProfileName: undefined,
        depositModel: {
          costPrice: undefined,
          commissionPaymentList: undefined,
          billingProfileName: undefined,
        },
      },
      depositModel: undefined,
      additionalNotes: undefined,
      startStaffName: undefined,
    })
    refCount++
  }

  // Create customers
  for (let i = 0; i < customersCount; i++) {
    const customer = createSyntheticCustomer()
    const customerRef = db
      .collection('admins')
      .doc(adminId)
      .collection('customers')
      .doc(customer.customerId)

    batch.set(customerRef, {
      ...customer,
      mobile: undefined,
      email: undefined,
      dob: undefined,
      dobString: undefined,
      address: undefined,
      fatherName: undefined,
      motherName: undefined,
      extendedFormData: undefined,
    })
    refCount++
  }

  // Create clients
  for (let i = 0; i < clientsCount; i++) {
    const client = createSyntheticCustomer()
    const clientRef = db
      .collection('admins')
      .doc(adminId)
      .collection('clients')
      .doc(client.clientId)

    batch.set(clientRef, {
      ...client,
      name: undefined,
      contactEmail: undefined,
      contactPhone: undefined,
      contactPhoneCountryCode: undefined,
      address: undefined,
      gstNumber: undefined,
      panNumber: undefined,
      billingMethod: undefined,
      creditTermsDays: undefined,
      creditLimit: undefined,
      clientLedgerBalanceUsd: undefined,
      clientLedgerSpendAllTimeUsd: undefined,
      clientLedgerTotalCreditUsd: undefined,
      extrasWalletBalance: undefined,
      priority: undefined,
      generalNotes: undefined,
      sop: undefined,
      preferences: undefined,
      programmeBenefits: undefined,
    })
    refCount++
  }

  // Create enquiries (leads)
  for (let i = 0; i < leadsCount; i++) {
    const lead = createSyntheticLead()
    const leadRef = db
      .collection('admins')
      .doc(adminId)
      .collection('enquiries')
      .doc(lead.enquiryId)

    batch.set(leadRef, {
      ...lead,
      travellerName: undefined,
      enquiryModel: {
        ...lead.enquiryModel,
        remarks: undefined,
      },
      additionalNotes: undefined,
    })
    refCount++
  }

  await batch.commit()
  return refCount
}

/**
 * Helper to ensure emulator is running
 */
export const ensureEmulatorStarted = async (): Promise<boolean> => {
  const admin = await import('firebase-admin')

  if (!admin.apps.length) {
    admin.initializeApp({
      projectId: 'demo-test',
    })
  }

  const db = admin.firestore()

  try {
    await db.collection('health_check').doc('test').get({ timeout: 5000 } as any)
    return true
  } catch (error) {
    console.error('Firestore emulator may not be running:', error)
    return false
  }
}