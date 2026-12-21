/**
 * Synthetic lead fixtures for T0.2
 */

interface SyntheticLead {
  enquiryId: string
  clientId: string
  serviceModelList: Array<{ name: string }>
  serviceIdList: string[]
  enquiryModel: {
    status: number
    destinationCity: string
    route: string
    travelDate: string
    cabinClass: string
    remarks: string
  }
  date: string
  travellerName: string
  additionalNotes: string
}

export const createSyntheticLead = (overrides: Partial<SyntheticLead> = {}): SyntheticLead => {
  return {
    enquiryId: `enq_faux_${Math.random().toString(36).substring(2, 10)}`,
    clientId: `client_faux_${Math.floor(Math.random() * 1000)}`,
    serviceModelList: [{ name: 'Hotel' }, { name: 'Flight' }],
    serviceIdList: ['hotel', 'flight'],
    enquiryModel: {
      status: 0,
      destinationCity: 'Tokyo',
      route: 'DEL -> HND',
      travelDate: new Date(Date.now() + 86400000).toISOString(),
      cabinClass: 'Economy',
      remarks: 'Looking for business trip booking',
    },
    date: new Date().toISOString(),
    travellerName: 'Lead Name',
    additionalNotes: 'VIP client request',
    ...overrides,
  }
}