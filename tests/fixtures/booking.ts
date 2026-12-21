/**
 * Synthetic booking fixtures for T0.2
 * Using fake data only - no real customer information
 */

interface SyntheticBooking {
  customerVisitId: string
  saleCode: string
  clientId: string
  customerId: string
  clientName: string
  name: string
  mobile: string
  email: string
  status: string
  saleStatus: string
  saleSource: string
  serviceModelList: Array<{ name: string }>
  serviceIdList: string[]
  travellerIds: string[]
  travellers: Array<{
    name: string
    phone: string
    email: string
    dob: string
    address: string
  }>
  walkInModel: {
    travelDate: string
    returnDate: string
    hotelName: string
    destinationCity: string
    route: string
    roomType: string
    mealPlan: string
    bookingReference: string
    confirmationNo: string
    ticketNumber: string
    bookingSource: string
    billingInst: number
    currency: string
    costPrice: number
    netRate: number
    supplierRate: number
    markup: number
    commission: number
    profit: number
    consultantName: string
    consultantMargin: number
    invoiceNo: string
    invoiceId: string
    billingProfileName: string
  }
  depositModel: {
    costPrice: number
    commissionPaymentList: Array<{ amount: number; method: string }>
    billingProfileName: string
  }
  additionalNotes: string
  branchId: string
  startStaffId: string
  startStaffName: string
  saleMadeOn: string
  date: string
  cancellationPolicy: string
  cancellationDate: string
}

export const createSyntheticBooking = (overrides: Partial<SyntheticBooking> = {}): SyntheticBooking => {
  return {
    customerVisitId: `sale_faux_${Math.random().toString(36).substring(2, 10)}`,
    saleCode: `FAKE-${Math.floor(Math.random() * 10000)}`,
    clientId: `client_faux_${Math.floor(Math.random() * 1000)}`,
    customerId: `cust_faux_${Math.floor(Math.random() * 1000)}`,
    clientName: 'Fake Client Company',
    name: 'John Doe',
    mobile: '+1-555-000-0001',
    email: 'fake@example.com',
    status: 'active',
    saleStatus: 'confirmed',
    saleSource: 'web',
    serviceModelList: [{ name: 'Hotel' }, { name: 'Flight' }],
    serviceIdList: ['hotel', 'flight'],
    travellerIds: ['cust_faux_1', 'cust_faux_2'],
    travellers: overrides.travellers || [
      {
        name: 'Jane Doe',
        phone: '+1-555-000-0002',
        email: 'jane@example.com',
        dob: '1990-01-15',
        address: '123 Fake Street, Somewhere',
      },
    ],
    walkInModel: {
      travelDate: new Date(Date.now() + 86400000).toISOString(),
      returnDate: new Date(Date.now() + 172800000).toISOString(),
      hotelName: 'Fictional Hotel',
      destinationCity: 'Paris',
      route: 'DEL -> CDG',
      roomType: 'Deluxe',
      mealPlan: 'Breakfast Included',
      bookingReference: 'PNR-FAKE123',
      confirmationNo: 'CONF-FAKE456',
      ticketNumber: 'TKT-FAKE789',
      bookingSource: 'web',
      billingInst: 2000,
      currency: 'USD',
      costPrice: 800,
      netRate: 1200,
      supplierRate: 1000,
      markup: 200,
      commission: 100,
      profit: 50,
      consultantName: 'Agent Smith',
      consultantMargin: 30,
      invoiceNo: 'INV-FAKE-001',
      invoiceId: 'inv_faux_001',
      billingProfileName: 'Main Account',
    },
    depositModel: {
      costPrice: 200,
      commissionPaymentList: [
        { amount: 50, method: 'bank_transfer' },
      ],
      billingProfileName: 'Main Account',
    },
    additionalNotes: 'VIP client, needs early check-in',
    branchId: 'branch_mumbai_01',
    startStaffId: 'staff_001',
    startStaffName: 'Test Agent',
    saleMadeOn: new Date().toISOString(),
    date: new Date().toISOString(),
    cancellationPolicy: 'Free cancellation until 7 days before',
    cancellationDate: new Date(Date.now() + 604800000).toISOString(),
    ...overrides,
  }
}