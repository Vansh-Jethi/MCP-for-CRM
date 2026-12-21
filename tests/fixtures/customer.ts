/**
 * Synthetic customer fixtures for T0.2
 * Using fake data only - no real customer information
 */

interface SyntheticCustomer {
  customerId: string
  clientId: string
  clientIds: string[]
  active: boolean
  status: string
  name: string
  email: string
  mobile: string
  mobileCountryCode: string
  mobileHash: string
  dob: string
  dobString: string
  address: string
  fatherName: string
  motherName: string
  extendedFormData: Record<string, unknown>
}

export const createSyntheticCustomer = (overrides: Partial<SyntheticCustomer> = {}): SyntheticCustomer => {
  return {
    customerId: `cust_faux_${Math.floor(Math.random() * 100000)}`,
    clientId: `client_faux_${Math.floor(Math.random() * 1000)}`,
    clientIds: [`client_faux_${Math.floor(Math.random() * 1000)}`],
    active: true,
    status: 'active',
    name: 'Test Traveller',
    email: 'test.traveller@example.com',
    mobile: '+1-555-000-0000',
    mobileCountryCode: '+1',
    mobileHash: 'hash_' + Math.random().toString(36).substring(2, 10),
    dob: '1985-06-15',
    dobString: '15 Jun 1985',
    address: '123 Fake Address, Fictional City',
    fatherName: 'John Doe Sr.',
    motherName: 'Jane Doe Sr.',
    extendedFormData: {
      passport: 'FAKE-PP-12345',
      visa: 'FAKE-VISA-67890',
    },
    ...overrides,
  }
}