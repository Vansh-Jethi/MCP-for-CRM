describe('Project Setup', () => {
  it('should have a passing test', () => {
    expect(1 + 1).toBe(2)
  })
})

describe('Synthetic Data Fixtures', () => {
  it('should create a valid booking structure', () => {
    const booking = {
      customerVisitId: 'sale_faux_test123',
      saleCode: 'FAKE-1234',
      clientId: 'client_faux_1',
      customerId: 'cust_faux_1',
      status: 'active',
      saleStatus: 'confirmed',
    }

    expect(booking.customerVisitId).toMatch(/^sale_faux_/)
    expect(booking.saleCode).toMatch(/^FAKE-\d+/)
    expect(booking.clientId).toMatch(/^client_faux_\d+/)
    expect(booking.customerId).toMatch(/^cust_faux_\d+/)
    expect(booking.status).toBe('active')
    expect(booking.saleStatus).toBe('confirmed')
  })

  it('should create a valid customer structure', () => {
    const customer = {
      customerId: 'cust_faux_123',
      clientId: 'client_faux_1',
      active: true,
      status: 'active',
      dob: '1990-01-15',
    }

    expect(customer.customerId).toMatch(/^cust_faux_\d+/)
    expect(customer.clientId).toMatch(/^client_faux_\d+/)
    expect(customer.active).toBe(true)
    expect(customer.status).toBe('active')
  })
})