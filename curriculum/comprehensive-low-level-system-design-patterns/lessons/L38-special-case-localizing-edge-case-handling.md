# Special Case: Localizing Edge-Case Handling

**Module**: M05 · Enterprise and Domain Patterns
**Type**: applied
**Estimated time**: 16 minutes
**Claim**: C3 from Strata synthesis

---

## Introduction

Null checks scatter throughout codebases: `if (user !== null) { user.sendEmail(...) }`, `if (logger !== null) { logger.log(...) }`, `if (items.length > 0) { calculateTotal(items) }`. Every client of an optional dependency must guard against absence, duplicating conditional logic across dozens of call sites. When a new edge case arises (guest users with limited permissions, silent loggers for production, empty search results), existing code breaks or requires widespread modification.

The Special Case pattern (also called Null Object) encapsulates edge-case behavior in a dedicated object that implements the same interface as the normal case but provides safe default behavior. Instead of returning `null` and forcing clients to check, you return a GuestCustomer with limited methods, a NullLogger that silently discards messages, or an EmptySearchResult that returns zero items. Clients use the special case object exactly like the real one—no conditionals needed. This localizes edge-case handling to one place, eliminates scattered null checks, and makes adding new special cases straightforward (add a new class, no client changes).

## The approach

**Special Case** (also called **Null Object**) encapsulates edge-case behavior in an object that conforms to the standard interface. Clients treat special cases and normal cases uniformly.

```typescript
interface Customer {
  getName(): string;
  getDiscount(): number;
  applyDiscount(amount: number): number;
}

class RealCustomer implements Customer {
  constructor(private name: string, private discount: number) {}
  
  getName() {
    return this.name;
  }
  
  getDiscount() {
    return this.discount;
  }
  
  applyDiscount(amount: number) {
    return amount * (1 - this.discount);
  }
}

class GuestCustomer implements Customer {
  getName() {
    return 'Guest';
  }
  
  getDiscount() {
    return 0; // No discount for guests
  }
  
  applyDiscount(amount: number) {
    return amount; // No discount applied
  }
}

// ❌ Without Special Case: Null checks everywhere
function calculatePrice(customer: Customer | null, amount: number): number {
  if (customer === null) {
    return amount; // No discount
  }
  return customer.applyDiscount(amount);
}

// ✅ With Special Case: No null checks
function calculatePrice(customer: Customer, amount: number): number {
  return customer.applyDiscount(amount); // Guest customer handles the edge case
}
```

## Worked example: Multi-tier customer privileges with edge cases

An e-commerce system has multiple customer tiers: Premium (unlimited returns, priority support, exclusive deals), Standard (limited returns, standard support, regular deals), and Guest (no returns, no support, public deals only). Without Special Case, every feature must check customer tier and handle guests specially.

**Domain model with Special Case:**

```typescript
interface Customer {
  getId(): string;
  getName(): string;
  getEmail(): string;
  canReturn(item: OrderItem): boolean;
  getPriority(): SupportPriority;
  getDiscountRate(): number;
  recordPurchase(order: Order): void;
}

class PremiumCustomer implements Customer {
  constructor(
    private readonly id: string,
    private readonly name: string,
    private readonly email: string,
    private purchaseHistory: Order[] = []
  ) {}
  
  getId(): string {
    return this.id;
  }
  
  getName(): string {
    return this.name;
  }
  
  getEmail(): string {
    return this.email;
  }
  
  canReturn(item: OrderItem): boolean {
    // Premium: unlimited returns within 90 days
    const daysSincePurchase = this.getDaysSincePurchase(item);
    return daysSincePurchase <= 90;
  }
  
  getPriority(): SupportPriority {
    return SupportPriority.High;
  }
  
  getDiscountRate(): number {
    return 0.15; // 15% discount
  }
  
  recordPurchase(order: Order): void {
    this.purchaseHistory.push(order);
  }
  
  private getDaysSincePurchase(item: OrderItem): number {
    const order = this.purchaseHistory.find(o => o.containsItem(item));
    if (!order) return 999; // Not found
    
    const diffMs = Date.now() - order.getCreatedAt().getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }
}

class StandardCustomer implements Customer {
  constructor(
    private readonly id: string,
    private readonly name: string,
    private readonly email: string,
    private purchaseHistory: Order[] = []
  ) {}
  
  getId(): string {
    return this.id;
  }
  
  getName(): string {
    return this.name;
  }
  
  getEmail(): string {
    return this.email;
  }
  
  canReturn(item: OrderItem): boolean {
    // Standard: returns within 30 days, max 3 returns per year
    const daysSincePurchase = this.getDaysSincePurchase(item);
    const returnsThisYear = this.countReturnsThisYear();
    
    return daysSincePurchase <= 30 && returnsThisYear < 3;
  }
  
  getPriority(): SupportPriority {
    return SupportPriority.Normal;
  }
  
  getDiscountRate(): number {
    return 0.05; // 5% discount
  }
  
  recordPurchase(order: Order): void {
    this.purchaseHistory.push(order);
  }
  
  private getDaysSincePurchase(item: OrderItem): number {
    const order = this.purchaseHistory.find(o => o.containsItem(item));
    if (!order) return 999;
    
    const diffMs = Date.now() - order.getCreatedAt().getTime();
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }
  
  private countReturnsThisYear(): number {
    const yearStart = new Date(new Date().getFullYear(), 0, 1);
    return this.purchaseHistory.filter(o => 
      o.wasReturned() && o.getReturnedAt()! >= yearStart
    ).length;
  }
}

class GuestCustomer implements Customer {
  private static readonly GUEST_ID = 'guest';
  private static readonly GUEST_NAME = 'Guest';
  private static readonly GUEST_EMAIL = '';
  
  getId(): string {
    return GuestCustomer.GUEST_ID;
  }
  
  getName(): string {
    return GuestCustomer.GUEST_NAME;
  }
  
  getEmail(): string {
    return GuestCustomer.GUEST_EMAIL;
  }
  
  canReturn(item: OrderItem): boolean {
    // Guests cannot return items
    return false;
  }
  
  getPriority(): SupportPriority {
    return SupportPriority.Low;
  }
  
  getDiscountRate(): number {
    return 0; // No discount for guests
  }
  
  recordPurchase(order: Order): void {
    // Guests don't have purchase history
    // Do nothing
  }
}

enum SupportPriority {
  Low = 'low',
  Normal = 'normal',
  High = 'high'
}
```

**Service using polymorphic customer handling:**

```typescript
class CheckoutService {
  constructor(
    private customerRepo: CustomerRepository,
    private pricingService: PricingService
  ) {}
  
  async checkout(userId: string | null, cart: Cart): Promise<Order> {
    // Fetch customer or use guest
    const customer = userId
      ? await this.customerRepo.findById(userId)
      : new GuestCustomer();
    
    if (!customer) {
      throw new Error('Customer not found');
    }
    
    // No null checks needed—GuestCustomer implements Customer interface
    const discount = customer.getDiscountRate();
    const total = this.pricingService.calculateTotal(cart, discount);
    
    const order = Order.create(customer.getId(), cart.getItems(), total);
    
    // Record purchase (no-op for guests)
    customer.recordPurchase(order);
    
    return order;
  }
}

class ReturnService {
  constructor(
    private customerRepo: CustomerRepository,
    private inventoryService: InventoryService
  ) {}
  
  async processReturn(userId: string | null, item: OrderItem): Promise<ReturnResult> {
    const customer = userId
      ? await this.customerRepo.findById(userId)
      : new GuestCustomer();
    
    if (!customer) {
      throw new Error('Customer not found');
    }
    
    // No conditional logic—special case handles guest rules
    if (!customer.canReturn(item)) {
      return {
        success: false,
        reason: 'Return not allowed for this customer'
      };
    }
    
    await this.inventoryService.restockItem(item);
    
    return {
      success: true,
      refundAmount: item.getPrice()
    };
  }
}

class SupportService {
  constructor(
    private customerRepo: CustomerRepository,
    private ticketQueue: TicketQueue
  ) {}
  
  async createSupportTicket(userId: string | null, issue: string): Promise<Ticket> {
    const customer = userId
      ? await this.customerRepo.findById(userId)
      : new GuestCustomer();
    
    if (!customer) {
      throw new Error('Customer not found');
    }
    
    // Priority automatically correct for guest (Low)
    const priority = customer.getPriority();
    
    const ticket = Ticket.create(customer.getId(), issue, priority);
    await this.ticketQueue.enqueue(ticket);
    
    return ticket;
  }
}
```

**Benefits demonstrated:**
- **No scattered null checks:** Services use `customer.canReturn()`, `customer.getDiscountRate()` without conditionals
- **Polymorphic behavior:** GuestCustomer provides safe defaults (no returns, no discounts, no purchase history)
- **Easy to add tiers:** Adding CorporateCustomer requires creating a new class, no service changes
- **Centralized edge-case logic:** Guest behavior lives in one place, not duplicated across services

## When to use Special Case

Special Case justifies its cost when edge-case handling scatters across many call sites:

**Use Special Case when:**

1. **Null checks duplicate across client code:** Same `if (obj !== null)` conditional repeated in 5+ places
2. **Edge cases have consistent behavior:** Guest users always have zero permissions, null loggers always do nothing, empty results always return zero
3. **New special cases emerge:** Adding a new tier (e.g., CorporateCustomer) should require one new class, not modifying every service
4. **Domain concept is polymorphic:** Customers, loggers, and search results naturally have variants with different behavior
5. **Conditionals obscure business logic:** Client code should express what happens, not guard against null constantly

**Signals you need Special Case:**
- Scattered null checks: `if (logger) { logger.log(...) }` appears in 10+ files
- Conditional logic for edge cases duplicated across services
- Adding a new tier (guest, premium, enterprise) requires touching dozens of files
- Clients must know internal details: "If user is null, treat as guest"
- Tests require mocking null behavior repeatedly

**Don't use Special Case if:**

1. **Edge case is truly exceptional:** If nulls represent errors (customer not found), throw exceptions instead
2. **Behavior varies by context:** If "what to do for null" differs across call sites, Special Case won't help
3. **Single call site:** One null check doesn't justify creating a class
4. **Language has better primitives:** Modern TypeScript `?.` optional chaining may suffice for simple cases

**Special Case vs other patterns:**

**1. Special Case vs throwing exceptions:**

```typescript
// Throw exception: absence is error
class UserRepository {
  findById(id: string): User {
    const user = this.db.query(...);
    if (!user) {
      throw new Error('User not found'); // Caller must handle
    }
    return user;
  }
}

// Special Case: absence is valid edge case
class UserRepository {
  findById(id: string): User {
    const user = this.db.query(...);
    if (!user) {
      return new GuestUser(); // Caller can proceed normally
    }
    return user;
  }
}
```

Use exceptions for errors, Special Case for valid edge cases.

**2. Special Case vs optional types:**

```typescript
// Optional type: caller checks explicitly
function getUser(id: string | null): User | null {
  return id ? db.findUser(id) : null;
}

const user = getUser(userId);
if (user) {
  user.sendEmail(); // Check required
}

// Special Case: caller uses directly
function getUser(id: string | null): User {
  return id ? db.findUser(id) : new GuestUser();
}

const user = getUser(userId);
user.sendEmail(); // No check needed (GuestUser.sendEmail() is no-op)
```

Use optional types when caller needs to know absence; use Special Case when caller should ignore absence.

**Anti-patterns to avoid:**

**1. Special Case with side effects:**

```typescript
// ❌ Bad: Special case should be passive, not active
class GuestCustomer implements Customer {
  recordPurchase(order: Order): void {
    // Don't track guest purchases
    
    // Bad: Sending email is a side effect!
    emailService.send(order.userId, 'Thanks for your purchase');
  }
}
```

Special cases should provide safe defaults (do nothing, return zero), not introduce new behavior.

**2. Special Case that throws:**

```typescript
// ❌ Bad: Defeats purpose of Special Case
class NullLogger implements Logger {
  info(message: string): void {
    throw new Error('Logging not configured'); // Defeats the point!
  }
}
```

Special cases must be safe to use without checks—throwing defeats the pattern.

**3. Over-use for complex behavior:**

```typescript
// ❌ Bad: Special case with complex behavior
class GuestCustomer implements Customer {
  canPurchase(item: OrderItem): boolean {
    // Complex business rules for guests
    if (item.requiresAccount) return false;
    if (item.price > 100) return false;
    if (item.isRestricted) return false;
    // ... 10 more conditions
    return true;
  }
}
```

If the special case has complex logic, it's not a simple edge case—model it explicitly as a first-class concept.

## Key points

- **Special Case (Null Object) encapsulates edge-case behavior** in a dedicated object that implements the same interface as normal cases, providing safe default behavior without null checks
- **Eliminates scattered conditionals:** clients use special case objects directly (`logger.info()`, `customer.canReturn()`) without checking for null or handling edge cases explicitly
- **Localizes edge-case logic:** guest behavior, null logging, and empty collections live in dedicated classes, not duplicated across every call site
- **Polymorphic substitution:** special cases implement the same interface as real cases, so clients treat them identically (Liskov Substitution Principle)
- **Safe defaults:** special cases provide harmless behavior (do nothing, return zero, return empty collection) that clients can invoke without error
- **Easy to extend:** adding a new special case (e.g., TrialCustomer) requires creating one new class, not modifying every service that uses customers
- **Special Case vs exceptions:** use exceptions for errors (user not found); use Special Case for valid edge cases (guest user with limited permissions)
- **Special Case vs optional types:** use optional types when caller needs to know absence; use Special Case when caller should ignore absence
- **Anti-pattern: side effects in special case:** special cases should be passive (do nothing, return zero), not introduce new behavior (sending emails, logging warnings)
- **Trade-off: additional classes vs scattered conditionals:** Special Case adds one class per edge case, but eliminates dozens of scattered `if (obj !== null)` checks across the codebase
- **Common use cases:** null loggers, guest users, empty search results, default configurations, missing optional dependencies

## Go deeper

- [L12 Boundary Coupling: Managing External Dependencies](./L12-boundary-coupling-managing-external-dependencies.md) — Special Case reduces boundary-checking duplication
- [S012](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S012-pattern-language-recurring.md) — Patterns compose; Special Case often used with Strategy or State

---

*← [L37 Unit of Work: Coordinating Transactional Writes](./L37-unit-of-work-coordinating-transactional-writes.md)* · *[L39 The Cost of Indirection](./L39-the-cost-of-indirection.md) →*
