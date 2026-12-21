# Godwit CRM: Claude Connector Data Privacy and Access Guide

Working summary of the guide dated Dec 21, 2026 (author: Himanshu).
Firebase project: `debuggodwit-3bd83`. Tenant data lives under `admins/{adminId}/...`.

The machine-readable version of every field rule is **`field-inventory.csv`** in this folder.
Claude Code: build `config/field-policy.json` from that CSV, and update the tests first (TDD).

## 1. The one rule

The connector is an **allowlist layer, not a pass-through to Firestore.**

- Only fields marked **Yes** may pass through. Everything not listed is **No** (deny by default).
- Blocked collections are never read at all.
- Never give Claude raw Firestore Admin SDK access. Use a read-only projection layer.

## 2. What must be stripped (five categories)

| Category | Examples in Godwit CRM |
|---|---|
| PII and government IDs | Passport and visa files and dates, PAN, GST, VAT/tax IDs, date of birth, phone or mobile (even AES-encrypted), email, home or billing address, father and mother name |
| Bank and payment details | Bank account numbers, SWIFT/BIC, wire routing, billing account snapshots, receipt URLs, payment proof, card or guarantee accounts |
| Commercial and profit data | Cost price, net rate, markup, profit, supplier commission, partner split %, commission margins, earning reports, central and account ledger cash balances |
| Credentials and tokens | Staff `password`, `authId`, `onboarding_tokens`, `public_codes`, `partnerPortalUsers`, encryption keys |
| Internal notes and SOPs | `generalNotes`, `additionalNotes`, `notes`, `sop`, `remarks`, internal comments, `cancelReason`, client priority and ranking |

Free text is always unsafe: drop `notes`, `remarks`, `additionalNotes`, `particulars`, `narration` and similar fields.

## 3. Collection-level access

Paths are relative to `admins/{adminId}/` unless they start with `masterData` or `onboarding_tokens`.

### 3.1 Shared, filtered fields only

| Collection | Access | Strip |
|---|---|---|
| `clients/{clientId}/sales/{saleId}` | Filtered fields | Cost, markup, commission, partner margin, internal notes, guarantee account, voucher URLs |
| `clients/{clientId}` | Filtered fields | Email, phone, address, PAN, GST, notes, SOPs, ledger balances |
| `customers/{customerId}` | Minimal metadata only | Mobile, email, DOB, address, parent names. Prefer anonymized traveller IDs |
| `enquiries/{enquiryId}` | Filtered fields | Free-text `remarks` and `additionalNotes`. Share service type, destination, dates, status |
| `quotations/{quotationId}` | Filtered fields | Cost, markup, supplier rates, client contact info. Share destination, dates, status |
| `invoices/{invoiceId}` | Filtered; restricted roles | Bank account snapshot, `invoicePdfUrl`, internal notes, FX and cost metadata |

### 3.2 Restricted (role-limited)

| Collection | Access | Notes |
|---|---|---|
| `clients/{clientId}/clientLedger/{entryId}` | Accounts/Admin only | Strip `bankName`, `receiptUrl`, `markupUsd`, `commissionUsd` |
| `stats`, `statsDaily`, `statsMonthly` | Admin only | Aggregated revenue and profit KPIs. No field list was given, so **blocked until reviewed** |

### 3.3 Blocked entirely (never read, for any role)

`customerProfile`, `billingDetails`, `accountLedger`, `centralLedger`, `expenseHeads`,
`suppliers`, `supplierComm`, `saleCommissions`, `partners` (and its subcollections
`agreements`, `bookings`, `commissions`, `statements`, `consultants`),
`partnerPortalUsers`, `onboarding_tokens`, `public_codes`, and `staff.password`.

`staff/{staffId}`: expose only `staffId`, `name`, `branchId`, and only if needed.
Never expose `password`, `email`, `mobile`, `authId`, `roles`.

### 3.4 Safe reference data

- `masterData/*` (hotelNames, hotelBrands, hotelChains, roomTypes, airlines, airports, currencies): fields `id`, `name`, `code`, `city`, `country`.
- `services`, `branch`, `tags`, `serviceTags`: fields `id`, `name`, `status`.

## 4. Allowed fields (the allowlist)

Everything not listed here is blocked. Full detail with reasons is in `field-inventory.csv`.

**Bookings: `sales`**
`customerVisitId`, `saleCode`, `clientId`, `customerId`, `clientName` (anonymize in strict PII mode),
`status`, `saleStatus`, `saleSource`, `serviceModelList[].name`, `serviceIdList`, `travellerIds`,
`walkInModel.travelDate`, `walkInModel.returnDate`, `walkInModel.hotelName`,
`walkInModel.destinationCity`, `walkInModel.route`, `walkInModel.roomType`, `walkInModel.mealPlan`,
`walkInModel.invoiceNo`, `walkInModel.invoiceId`, `cancellationPolicy`, `cancellationDate`,
`branchId`, `startStaffId`, `startStaffName`, `saleMadeOn`, `date`.
Role-gated: `walkInModel.billingInst`, `walkInModel.currency` (client selling price only, never cost or net).

**Clients: `clients`**
`clientId`, `name`, `type`, `clientServiceLevel`, `city`, `country`, `billingCurrency`, `active`.

**Travellers: `customers`**
`customerId`, `clientId`, `clientIds`, `active`, `status`.

**Enquiries: `enquiries`**
`enquiryId`, `clientId`, `serviceModelList[].name`, `serviceIdList`, `enquiryModel.status`
(0 = open, 1 = sold), `enquiryModel.destinationCity`, `enquiryModel.route`,
`enquiryModel.travelDate`, `enquiryModel.cabinClass`, `date`.

**Invoices: `invoices`** (restricted roles)
`invoiceId`, `invoiceNumber`, `invoiceDate`, `dueDate`, `clientId`, `serviceName`, `currency`,
`totalAmount`, `discount`, `finalAmount`, `receivedAmount`, `balanceAmount`, `status`,
`invoiceApprovalStatus`, `lineItems[]` (`serviceName`, `quantity`, `rate`, `amount`).

**Client ledger: `clientLedger`** (Accounts/Admin only)
`entryId`, `clientId`, `date`, `docNo`, `source`, `debitUsd`, `creditUsd`, `balanceUsd`, `currency`,
`amountNative`, `payableBy`, `linkedSaleCancelled`, `customerVisitId`.

### Never allowed (highlights)

- Traveller names, phone, email, DOB, address, parents' names
- `bookingReference`, `confirmationNo`, `ticketNumber` (can be used to retrieve live bookings)
- `bookingSource`, supplier rates, cost price, net rate, markup, commission, profit, partner data
- Voucher and PDF URLs, receipt URLs, bank details, guarantee accounts
- All notes, remarks and free text

## 5. Role-based visibility (from the CRM's own role code)

Source: `staff-role.util.ts` and `StaffModel.ts` in `godWitTravel-app`.

| Data domain | Main Admin | Accounts / Ledger staff | Sales / Agent | RM Manager | Partner Portal user |
|---|---|---|---|---|---|
| Bookings (`sales`), operational | All branches | All (for ledger sync) | Own branch or `startStaffId` | Assigned or all clients | Own partner bookings only |
| Bookings, cost / margin / commission | Yes | Restricted to ledger role | No | No | Own split % only |
| Clients and travellers | All | All | Branch or assigned | All (for RM assignment) | No |
| Passports and visas (`customerProfile`) | Yes | No | Operational need only | Operational need only | No |
| Enquiries | All | View | Own or branch | Assigned or all | No |
| Invoices | Yes (Main Admin only) | No, unless `mainAdmin` | No | No | No |
| Client ledger | Yes | Yes (`roles['clientledger'] > 0`) | No | No | No |
| Central ledger | Yes | Yes (`roles['centralledger'] > 0`) | No | No | No |
| Account profiles and bank (`billingDetails`, `accountLedger`) | Yes (Main Admin only) | No | No | No | No |
| Earning report and `saleCommissions` | Yes (Main Admin only) | No | No | No | No |
| Partner ledgers (`partners/*/commissions`) | Yes | Accounts | No | No | Own commissions and statements only |

**Important:** the connector's hard blocks override this table. For example, `customerProfile`,
cost, margin and commission data stay blocked for the connector even for Main Admin.

## 6. Sample booking: what Claude is allowed to see

The raw document is a dummy hotel booking at
`admins/{adminId}/clients/{clientId}/sales/{saleId}`. This is the exact projection the connector
should pass to Claude. Note that it flattens `walkInModel` fields to the top level and derives
`travellerCount` instead of passing traveller lists.

```json
{
  "customerVisitId": "sale_9f8a7b6c5d4e",
  "saleCode": "26-00412",
  "clientId": "client_dummy_101",
  "clientName": "Acme Family Office",
  "saleSource": "instant",
  "status": true,
  "saleStatus": true,
  "branchId": "branch_mumbai_01",
  "startStaffId": "staff_dummy_07",
  "startStaffName": "Aarav Sharma",
  "saleMadeOn": "2026-11-15T10:30:00.000Z",
  "serviceName": "HOTEL BOOKING",
  "travellerCount": 2,
  "travellerIds": ["cust_dummy_201", "cust_dummy_202"],
  "travelDate": "2026-12-20T00:00:00.000Z",
  "returnDate": "2026-12-25T00:00:00.000Z",
  "destinationCity": "Paris",
  "hotelName": "Four Seasons Hotel George V",
  "roomType": "Deluxe Suite",
  "mealPlan": "Bed & Breakfast",
  "currency": "USD",
  "billingInst": 12500,
  "invoiceId": "inv_dummy_412",
  "invoiceNo": "INV-2026/412",
  "cancellationPolicy": "Free cancellation until 13 Dec 2026. 1-night penalty thereafter.",
  "cancellationDate": "2026-12-13"
}
```

Fields removed from the raw document: traveller name, phone and guest list; PNR and hotel
confirmation numbers; booking source; cost price, markup, commission; partner and consultant
identity and split; voucher URL; supplier payment terms; guarantee billing account; deposit model;
internal notes.

This supports questions on trip counts, destinations, dates, stays, cancellations and revenue by
service, without exposing PII, PNRs, bank details, supplier rates, margins or notes.

## 7. Implementation rules for the connector

1. **No raw access.** Use a read-only projection layer that selects only fields marked Yes.
2. **Enforce the caller's CRM role.** A Sales Agent sees only their branch's safe `sales` and `enquiries`, never `invoices` or `clientLedger`.
3. **Hard-block collections:** `customerProfile`, `billingDetails`, `accountLedger`, `centralLedger`, `suppliers`, `supplierComm`, `saleCommissions`, `partners`, `partnerPortalUsers`, `onboarding_tokens`, `public_codes`, and `staff.password`.
4. **Derive, don't copy.** Replace traveller lists with `travellerCount` and prefer anonymized traveller IDs.
5. **Treat free text as unsafe.** Always drop notes, remarks, `additionalNotes`, `particulars`, narration and similar fields.

## 8. Open questions (resolve before relying on these rows)

| # | Question | Safe default until answered |
|---|---|---|
| 1 | Invoices: the collection table says "Admin/Accounts only", but the role table says Accounts has no access unless `mainAdmin`. Which is correct? | Main Admin only |
| 2 | `walkInModel.billingInst` and `currency` are "Yes, role-gated". Which roles may see them? | Main Admin only |
| 3 | `stats`, `statsDaily`, `statsMonthly` have no field list. Which fields are safe? | Blocked |
| 4 | Where does `public_codes` live in Firestore (root or under `admins/{adminId}`)? | Blocked wherever it is |
| 5 | `clientName` should be anonymized in "strict PII mode". Is that mode on by default? | Pass the account label, with a config flag to anonymize |
| 6 | `quotations` has a rule in the collection table but no field-level matrix. Which fields are safe? | Share only destination, dates and status once field names are confirmed; not in the CSV yet |
| 7 | Demo phase: which role does the connector run as for the manager demo? | Main Admin context, with all hard blocks still applied |