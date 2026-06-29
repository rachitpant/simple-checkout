# Tax on Service Charges / Mandatory Gratuity — Research & Requirements

## Indiana Sales Tax Background

- **State Sales Tax**: 7% statewide on all prepared food (dine-in and takeout)
- **Food & Beverage (FAB) Tax**: Local surcharge — typically 1% (most counties), 2% (Marion County, Orange County Historic Hotel district)
- **Common Combined Rates**: 8% (7% + 1%) or 9% (7% + 2%)
- **Filing**: State sales tax via **Form ST-103**; local FAB tax via **Form FAB-103** — filed separately to Indiana DOR via INTIME

### Indiana: Mandatory Gratuity is EXEMPT

Mandatory gratuities are **not subject** to Indiana's 7% sales tax or FAB tax, provided:
1. The charge is **separately stated** as its own line item on the receipt
2. The charge is explicitly **for the service** of food or beverages

Indiana's FAB tax piggybacks on state sales tax — if exempt from one, exempt from both.

> **Current system gap**: `tipSubjectToTax` is a single boolean configured in restaurant settings. There is no built-in way to enforce "0% in Indiana, 9% in California." The business owner must manually toggle this. No validation prevents incorrect configuration.

---

## Terminology: "Service Charge" vs "Gratuity" vs "Tip"

| Term | IRS Classification | Common States |
|------|-------------------|---------------|
| Voluntary Tip | Employee property (tip) | All states |
| Mandatory Gratuity | Business revenue (service charge) | All states |
| Service Charge | Business revenue (service charge) | CA, NY, WA |
| Automatic Gratuity | Business revenue (service charge) | TX, IA, VA |

**IRS Rule (since 2014)**: Any mandatory payment is classified as a **service charge**, regardless of label on receipt. Must be processed as **payroll wages**, not tips. Not eligible for IRS Tip Credit (Form 8846).

### Why Label Matters for State Tax (Key POS Requirement)

In some states, the label on the receipt changes taxability — not just the configuration:

- **New York**: `"Service Charge"` = taxable; `"Gratuity"` = exempt only if separately stated AND 100% paid to staff
- **Texas**: ≤20% AND clearly labeled "tip/gratuity" = exempt; >20% or unlabeled = fully taxable
- **California**: Any mandatory payment (any label) = taxable gross receipts
- **Indiana**: Separately stated, labeled as for "service of food/beverage" = exempt

> **Gap identified**: Current system uses a fixed label ("Gratuity") and a single `tipSubjectToTax` toggle. It does not support label-based conditional taxability (e.g., the system would need to know that calling something "Service Charge" in NY triggers tax, while "Gratuity" does not).

---

## State-by-State Taxability

| State | Taxable? | Condition |
|-------|----------|-----------|
| Indiana | ❌ No | Exempt if separately stated for food service |
| California | ✅ Yes | All mandatory payments = taxable |
| New York | ⚠️ Conditional | Exempt only if labeled "gratuity," separately stated, 100% to staff |
| Texas | ⚠️ Conditional | Exempt if ≤20% AND clearly labeled; taxable if >20% |
| Maryland | ⚠️ Split rate | 9% on alcohol-attributed gratuity, 6% on food-attributed gratuity |
| Washington | ✅ Yes | Subject to retail sales tax + Retailing B&O tax |
| Pennsylvania | ❌ No | Generally exempt |

---

## Requirements for POS Architecture

### 1. Master Toggle: "Gratuity Subject to Sales Tax"
- **OFF** → service charge tax = 0%, period. No further configuration. *(Correct for Indiana)*
- **ON** → reveals choice: **Proportional Tax** or **Custom Tax Categories**
- Include info/warning: "Changing this may affect IRS Service Charge classification; consult a tax professional"

---

### 2. Proportional Tax Engine

Automatically inherits and applies item-level tax rates to the service charge, proportional to each item's contribution to the bill.

**Example:**
```
Bill:
  Food:    $100.00  (7% State + 1% FAB)
  Alcohol:  $50.00  (9% Alcohol Tax)
  Service Charge: $30.00

Proportional split:
  Food portion of charge:    $20.00  → taxed at 7% + 1%
  Alcohol portion of charge: $10.00  → taxed at 9%
```

The business owner does NOT need to define separate tax categories for the service charge — rates flow through from items automatically.

#### Required controls within Proportional Tax mode:

**a) Skip specific categories**
Even if food attracts Category A (State Sales Tax) and Category B (FAB Tax), allow Category B to be excluded from the service charge.
- Use case: A local "Arts & Culture" tax that legally only applies to food items, not labor/service fees.
- Implementation: Checklist of active food tax categories; user unchecks any that should not flow through.

**b) Override inheritance entirely**
"Ignore item rates, set to 0% for this line item."
- Use case: Indiana — food is taxed at 7%, but the service charge must be 0%.

**c) Threshold-based activation (condition per tax category)**
Conditions should apply at the **individual tax category level**, not the overall service charge:
- Different taxes can have different legal triggers on the same service charge
- Example: State Sales Tax activates only if charge >20%, but a local hospitality fee applies to every charge

---

### 3. Custom Tax Categories for Service Charge

Business defines explicit tax categories that only apply to the service charge (not to food items).

**Example:**
```
Custom Category C: "City Worker Health Surcharge"  0.5%
  → Applies only to service charges, not food purchases
```

---

### 4. Hybrid Mode: Proportional + Skip + Custom

A service charge can simultaneously:
- **Copy** Category A proportionally from food items
- **Skip** Category B (applies to food only)
- **Add** Custom Category C (applies only to service charge)

This covers jurisdictions with unique surcharges on service revenue that don't apply to food.

**Calculation rule for Custom Category C in hybrid mode:**
- Custom category applies to the **entire service charge base amount**
- Proportional categories apply to their respective proportional slices
- Custom category is NOT compounded on top of inherited taxes (unless jurisdiction requires tax-on-tax)

---

### 5. Conditional Tax Logic

Conditions apply at the **individual tax category level**.

| Condition Type | Example | Notes |
|----------------|---------|-------|
| Threshold (%) | Tax applies only if charge >20% | Texas rule. "All or nothing" — if threshold hit, applies to entire charge, not just excess |
| Label-based | Tax = 7% if label = "Service Charge"; Tax = 0% if label = "Gratuity" | New York rule |
| Item-linked (Proportional) | Charge portion attributed to alcohol taxed at 9%; food portion at 7% | Maryland example |

---

### 6. Categorical Tax Storage (Not Bundled)

Tax on service charges **must be stored categorically**, mirroring how food item taxes are stored:

```
Service Charge:   $20.00
Tax Entry A:      Category: IN_State_Sales,  Rate: 7%,  Amount: $1.40
Tax Entry B:      Category: IN_Local_FAB,    Rate: 1%,  Amount: $0.20
Displayed Total:  $1.60
```

**Why this matters:**
- State and local taxes are filed on **separate forms** (ST-103 vs FAB-103)
- Refund/void logic must know exactly which tax buckets to reverse independently
- Rate changes (state vs. local) must be independently trackable
- Tax liability reports must isolate "Category A from food" vs "Category A from service charge" for state filing

> **Current system gap**: `tipTaxAmount` is stored as a single number in Stripe metadata and folded into `taxAmount`. The breakdown in `taxDetails` only reflects item-level tax. If Indiana later taxes gratuity (or for states that do), there is no per-category breakdown for the gratuity tax. This is acceptable for now given Indiana's exemption, but is a gap for multi-state use.

---

### 7. Receipt Display

**Current implementation:**
- Tax line total: includes item tax + tip tax (folded)
- "Show details" breakdown: shows item tax by category + "Tax on Gratuity" as a separate line
- ✅ This is correct — total is accurate and breakdown is transparent

**Correct Indiana receipt display:**
```
Food Subtotal:               $10.59
Gratuity (18%):               $1.91   ← Tax Rate: 0% (exempt)
Sales Tax (7% on food):       $0.74
FAB Tax (1% on food):         $0.11
Total:                       $13.35
```

**If gratuity were taxed (other states):**
```
Food Subtotal:               $100.00
Service Charge (20%):         $20.00
Sales Tax (7% on food + SC):   $8.40   ← shows details: $7.00 food + $1.40 SC
FAB Tax (1% on food + SC):     $1.20   ← shows details: $1.00 food + $0.20 SC
Total:                        $129.60
```

---

### 8. Tax Holiday Edge Cases

Most holidays apply to food, not to service charges. A "Proportional" engine that automatically sets service charge tax to 0% when food tax goes to 0% is incorrect.

**Required architecture:**
- Date-specific rate overrides per tax category (schedule `rate = 0%` for a date range)
- Independent inheritance toggle for holidays: when food holiday is set, prompt: *"Does this holiday also apply to the inherited tax on service charges? [Yes / No]"*
- If No: food goes to 0%, service charge retains its original rate
- Alcohol is almost never included in tax holidays — mixed bill (food + alcohol + service charge) must maintain alcohol tax even during a food holiday
- Receipts during holidays should clearly show food tax = $0.00 while service charge tax remains

---

### 9. Tax-on-Tax (Compounding Taxes)

Rare in the U.S. but exists (Hawaii GET, some local regulatory fees defined as part of "sales price").

**Required: Tier/Sequence field on tax categories**
```
Tier 1: State Sales Tax   → calculated on subtotal
Tier 2: Compounding Fee   → calculated on (subtotal + Tier 1)
```

---

## Gaps in Current System

| Gap | Current State | Required |
|-----|---------------|----------|
| Indiana compliance | `tipSubjectToTax = false` disables gratuity tax — correct, but manually configured | Ideally enforced by jurisdiction rules |
| Per-category tip tax storage | Single `tipTaxAmount` in metadata | Categorical breakdown matching food tax structure |
| Label-based conditional taxability | Not supported | Needed for NY, TX compliance |
| Threshold-based conditions (e.g., >20%) | Not supported | Needed for TX compliance |
| Proportional tax engine | Not supported | Needed for multi-rate bills (food + alcohol) |
| Skip specific categories for service charge | Not supported | Needed for specialty local taxes |
| Hybrid: proportional + custom categories | Not supported | Needed for cities with service-charge-specific surcharges |
| Tax holiday override for service charge | Not supported | Needed to prevent under-collection during food holidays |
| Tax-on-tax (tiered calculation) | Not supported | Rare but needed for full compliance |
| Tax versioning (historical rates) | Not supported | Needed for audit accuracy |

---

## Comparison: Current POS Systems

| Feature | Toast | Menufy | Target Architecture |
|---------|-------|--------|-------------------|
| Food vs. alcohol different rates | ✅ | ✅ | ✅ |
| Flat rate on service charge | ✅ | ✅ | ✅ |
| Proportional tax on service charge | ❌ manual workaround | ❌ | ✅ |
| Skip specific tax category on service charge | ❌ | ❌ | ✅ |
| Custom tax category on service charge only | ❌ | ❌ | ✅ |
| Conditional tax (threshold/label-based) | ❌ separate buttons | ❌ | ✅ |
| Tax holiday: food exempt, service charge still taxed | ❌ | ❌ | ✅ |
| Categorical storage (state vs. local separate) | Partial | ❌ | ✅ |
| Tax versioning (historical rates) | ❌ | ❌ | ✅ |
| Tax-on-tax (tiered) | ❌ | ❌ | ✅ |

Toast users with complex needs typically integrate **Avalara or Vertex** (~$100+/month) to cover edge cases. Building these rules natively eliminates that dependency.

---

## Open Questions / To Resolve

1. **Rounding**: If proportional allocation splits a service charge across many items with different rates, how are fractional cents handled? (Sum of itemized must exactly equal displayed total)
2. **Tax holiday + alcohol**: During a food-only holiday, how does the proportional engine tax the service charge only on the alcohol portion while the food portion goes to 0%?
3. **Conditional logic scope**: Does the threshold (e.g., >20%) look at the requested percentage or the effective percentage after manual price adjustments?
4. **Partial refunds**: Which tax buckets are reversed first? Is reversal proportional across all categories?
5. **Tax-exempt customers**: Does "Gratuity subject to sales tax" automatically toggle off for non-profits/government with exemption certificates, or manual?
6. **Multi-FAB jurisdictions**: Cities like Carmel (Hamilton County) may have both county FAB (1%) and city FAB (1%) — does the system support multiple local FAB categories simultaneously?
7. **Combo meals**: If a combo has a taxed soda and a tax-holiday-exempt sandwich, how does the proportional service charge split the tax for the single combo price?
8. **"All or nothing" threshold**: In Texas, once a charge exceeds 20%, does the tax apply to the entire charge or only the excess? (Answer: entire charge)
9. **Payroll flagging**: Mandatory service charges must be flagged as "Service Charge Revenue" (not tips) so payroll exports don't count them toward IRS Tip Credit (Form 8846).
10. **Tax audit log**: Should each transaction record which conditions were evaluated and which triggered (e.g., "Threshold >20% triggered: true") for audit defense?
