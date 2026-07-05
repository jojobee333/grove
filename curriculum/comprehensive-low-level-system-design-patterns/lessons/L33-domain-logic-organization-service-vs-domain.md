# Domain Logic Organization: Service vs Domain

**Module**: M05 · Enterprise and Domain Patterns
**Type**: core
**Estimated time**: 18 minutes
**Claim**: C3 from Strata synthesis

---

## Introduction

When building enterprise applications, one of the most fundamental architectural decisions you face is where to place domain logic. Should business rules live in procedural service methods that orchestrate data structures, or should they be encapsulated within behavioral domain objects that own their invariants? This choice isn't merely academic—it determines how your codebase scales with complexity, how easily you can test business rules in isolation, and how naturally your code communicates domain concepts.

The two dominant patterns for organizing domain logic are **Transaction Script** (procedural service methods operating on passive data structures) and **Domain Model** (object-oriented entities with encapsulated behavior and state). Each pattern addresses different structural pressures: Transaction Script excels when operations are simple and independent, while Domain Model shines when complex invariants must be maintained across multiple interrelated business rules. Understanding when to use each—and how to combine them effectively—is essential for building maintainable enterprise systems that can evolve with changing business requirements.

## The two patterns explained

## Transaction Script: Procedural services

Each use case is implemented as a single procedure (function or method). All domain logic lives in the service layer, with domain objects serving purely as data structures without behavior. This pattern is conceptually simple: when a client needs to perform an operation, they call a service method that contains all the logic from start to finish.

**Example 1: Basic order payment processing**

```typescript
interface Order {
  id: string;
  items: OrderItem[];
  status: 'pending' | 'paid' | 'shipped' | 'delivered';
  totalAmount: number;
  userId: string;
}

interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

class OrderService {
  constructor(
    private orderRepo: OrderRepository,
    private paymentGateway: PaymentGateway,
    private emailService: EmailService
  ) {}
  
  async processPayment(orderId: string, paymentDetails: PaymentDetails) {
    const order = await this.orderRepo.findById(orderId);
    
    if (!order) {
      throw new Error('Order not found');
    }
    
    if (order.status !== 'pending') {
      throw new Error('Order already processed');
    }
    
    const result = await this.paymentGateway.charge(
      order.totalAmount,
      paymentDetails
    );
    
    if (result.success) {
      order.status = 'paid';
      await this.orderRepo.save(order);
      await this.emailService.sendPaymentConfirmation(order);
    }
    
    return result;
  }
}
```

**Example 2: Price calculation with business rules**

```typescript
class PricingService {
  calculateOrderTotal(order: Order, customer: Customer): number {
    let subtotal = 0;
    
    // Calculate item subtotal
    for (const item of order.items) {
      subtotal += item.price * item.quantity;
    }
    
    // Apply volume discount
    if (order.items.length > 10) {
      subtotal *= 0.95; // 5% bulk discount
    }
    
    // Apply customer loyalty discount
    if (customer.loyaltyTier === 'gold') {
      subtotal *= 0.9; // 10% loyalty discount
    } else if (customer.loyaltyTier === 'silver') {
      subtotal *= 0.95; // 5% loyalty discount
    }
    
    // Add shipping
    const shipping = subtotal > 50 ? 0 : 5.99;
    
    return subtotal + shipping;
  }
}
```

**Example 3: Multi-step workflow coordination**

```typescript
class InventoryService {
  constructor(
    private inventoryRepo: InventoryRepository,
    private orderRepo: OrderRepository,
    private warehouseService: WarehouseService
  ) {}
  
  async fulfillOrder(orderId: string): Promise<FulfillmentResult> {
    const order = await this.orderRepo.findById(orderId);
    
    if (order.status !== 'paid') {
      throw new Error('Cannot fulfill unpaid order');
    }
    
    // Check all items are in stock
    for (const item of order.items) {
      const inventory = await this.inventoryRepo.findByProductId(item.productId);
      if (inventory.available < item.quantity) {
        return {
          success: false,
          reason: `Insufficient stock for product ${item.productId}`
        };
      }
    }
    
    // Reserve inventory
    for (const item of order.items) {
      await this.inventoryRepo.decrementStock(item.productId, item.quantity);
    }
    
    // Create warehouse pick ticket
    const pickTicket = await this.warehouseService.createPickTicket(order);
    
    // Update order status
    order.status = 'shipped';
    await this.orderRepo.save(order);
    
    return {
      success: true,
      pickTicketId: pickTicket.id
    };
  }
}
```

**Strengths:**
- Simple and direct — easy to understand and follow the execution flow
- Minimal ceremony — no need for complex object hierarchies
- Perfect for CRUD operations and simple workflows
- Low cognitive overhead for junior developers
- Easy to locate logic — each use case is one method

**Weaknesses:**
- Logic scatters across service methods as domain complexity grows
- Duplicate validation and business rules across multiple procedures
- Hard to maintain invariants when many procedures modify the same entity
- No encapsulation — domain rules leak into service layer
- Difficult to unit test domain logic in isolation from infrastructure

## Domain Model: Behavioral objects

Domain entities encapsulate both data and behavior. Services orchestrate high-level workflows, but core business logic lives inside the domain objects themselves. Entities own their invariants and expose methods that maintain consistency.

**Example 1: Order with behavioral methods**

```typescript
class Order {
  private status: OrderStatus;
  private items: OrderItem[] = [];
  private totalAmount: number = 0;
  
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly createdAt: Date
  ) {
    this.status = OrderStatus.Pending;
  }
  
  processPayment(paymentGateway: PaymentGateway, details: PaymentDetails): PaymentResult {
    if (this.status !== OrderStatus.Pending) {
      throw new Error('Order already processed');
    }
    
    if (this.totalAmount <= 0) {
      throw new Error('Cannot process payment for empty order');
    }
    
    const result = paymentGateway.charge(this.totalAmount, details);
    
    if (result.success) {
      this.status = OrderStatus.Paid;
    }
    
    return result;
  }
  
  addItem(item: OrderItem) {
    if (this.status !== OrderStatus.Pending) {
      throw new Error('Cannot modify paid order');
    }
    
    if (item.quantity <= 0) {
      throw new Error('Item quantity must be positive');
    }
    
    this.items.push(item);
    this.recalculateTotal();
  }
  
  removeItem(productId: string) {
    if (this.status !== OrderStatus.Pending) {
      throw new Error('Cannot modify paid order');
    }
    
    const index = this.items.findIndex(i => i.productId === productId);
    if (index !== -1) {
      this.items.splice(index, 1);
      this.recalculateTotal();
    }
  }
  
  private recalculateTotal() {
    this.totalAmount = this.items.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    );
  }
  
  getStatus(): OrderStatus {
    return this.status;
  }
  
  getTotalAmount(): number {
    return this.totalAmount;
  }
}

enum OrderStatus {
  Pending = 'pending',
  Paid = 'paid',
  Shipped = 'shipped',
  Delivered = 'delivered'
}
```

**Example 2: BankAccount with invariant protection**

```typescript
class BankAccount {
  private balance: number;
  private isLocked: boolean = false;
  
  constructor(
    public readonly accountNumber: string,
    initialBalance: number
  ) {
    if (initialBalance < 0) {
      throw new Error('Initial balance cannot be negative');
    }
    this.balance = initialBalance;
  }
  
  deposit(amount: number): void {
    if (this.isLocked) {
      throw new Error('Account is locked');
    }
    
    if (amount <= 0) {
      throw new Error('Deposit amount must be positive');
    }
    
    this.balance += amount;
  }
  
  withdraw(amount: number): void {
    if (this.isLocked) {
      throw new Error('Account is locked');
    }
    
    if (amount <= 0) {
      throw new Error('Withdrawal amount must be positive');
    }
    
    if (amount > this.balance) {
      throw new Error('Insufficient funds');
    }
    
    this.balance -= amount;
  }
  
  lock(): void {
    this.isLocked = true;
  }
  
  unlock(): void {
    this.isLocked = false;
  }
  
  getBalance(): number {
    return this.balance;
  }
}
```

**Example 3: Customer with loyalty tier logic**

```typescript
enum LoyaltyTier {
  Bronze = 'bronze',
  Silver = 'silver',
  Gold = 'gold',
  Platinum = 'platinum'
}

class Customer {
  private loyaltyPoints: number = 0;
  private tier: LoyaltyTier = LoyaltyTier.Bronze;
  
  constructor(
    public readonly id: string,
    public readonly email: string,
    public name: string
  ) {}
  
  addPurchase(amount: number): void {
    const points = Math.floor(amount); // 1 point per dollar
    this.loyaltyPoints += points;
    this.updateTier();
  }
  
  private updateTier(): void {
    if (this.loyaltyPoints >= 10000) {
      this.tier = LoyaltyTier.Platinum;
    } else if (this.loyaltyPoints >= 5000) {
      this.tier = LoyaltyTier.Gold;
    } else if (this.loyaltyPoints >= 1000) {
      this.tier = LoyaltyTier.Silver;
    } else {
      this.tier = LoyaltyTier.Bronze;
    }
  }
  
  getDiscountRate(): number {
    switch (this.tier) {
      case LoyaltyTier.Platinum:
        return 0.15; // 15% discount
      case LoyaltyTier.Gold:
        return 0.10; // 10% discount
      case LoyaltyTier.Silver:
        return 0.05; // 5% discount
      default:
        return 0;
    }
  }
  
  applyDiscount(amount: number): number {
    return amount * (1 - this.getDiscountRate());
  }
  
  getTier(): LoyaltyTier {
    return this.tier;
  }
}
```

Now services become thin orchestrators:

```typescript
class OrderService {
  constructor(
    private orderRepo: OrderRepository,
    private paymentGateway: PaymentGateway,
    private emailService: EmailService
  ) {}
  
  async processPayment(orderId: string, paymentDetails: PaymentDetails) {
    const order = await this.orderRepo.findById(orderId);
    const result = order.processPayment(this.paymentGateway, paymentDetails);
    
    if (result.success) {
      await this.orderRepo.save(order);
      await this.emailService.sendPaymentConfirmation(order);
    }
    
    return result;
  }
}
```

**Strengths:**
- Domain logic lives in domain objects — easy to locate and reason about
- Invariants are enforced in one place (the entity constructor and methods)
- Business rules are encapsulated and can evolve independently
- Scales naturally with domain complexity
- Domain objects can be unit tested without infrastructure dependencies

**Weaknesses:**
- More ceremony for trivial CRUD operations
- Requires understanding of OO design principles and encapsulation
- Can become "anemic" if developers fall back to data-only objects
- May feel over-engineered for simple domains

## Worked example: E-commerce checkout with hybrid approach

Real systems rarely commit fully to one pattern. Let's examine a realistic e-commerce checkout that intelligently combines Transaction Script for simple operations with Domain Model for complex business logic.

**Scenario:** A checkout service needs to validate cart items, apply discounts, process payment, and create the order. Simple operations like fetching data remain procedural, while complex rules (discount calculation, payment processing) live in domain objects.

```typescript
// Domain Model: Complex discount logic
class DiscountCalculator {
  constructor(
    private customer: Customer,
    private cart: ShoppingCart
  ) {}
  
  calculateDiscount(): number {
    let discount = 0;
    
    // Customer loyalty discount
    discount += this.customer.getDiscountRate() * this.cart.getSubtotal();
    
    // Volume discount for bulk purchases
    if (this.cart.getItemCount() > 10) {
      discount += 0.05 * this.cart.getSubtotal();
    }
    
    // Promotional code discount
    if (this.cart.hasPromoCode()) {
      const promo = this.cart.getPromoCode();
      if (promo.isValid() && promo.appliesTo(this.cart)) {
        discount += promo.calculateDiscount(this.cart.getSubtotal());
      }
    }
    
    // Cap discount at 30% of subtotal
    const maxDiscount = this.cart.getSubtotal() * 0.3;
    return Math.min(discount, maxDiscount);
  }
}

// Domain Model: Shopping cart with invariants
class ShoppingCart {
  private items: CartItem[] = [];
  private promoCode: PromoCode | null = null;
  
  constructor(public readonly userId: string) {}
  
  addItem(product: Product, quantity: number): void {
    if (quantity <= 0) {
      throw new Error('Quantity must be positive');
    }
    
    const existingItem = this.items.find(i => i.productId === product.id);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity
      });
    }
  }
  
  applyPromoCode(code: PromoCode): void {
    if (!code.isValid()) {
      throw new Error('Promo code is expired or invalid');
    }
    this.promoCode = code;
  }
  
  getSubtotal(): number {
    return this.items.reduce(
      (sum, item) => sum + (item.price * item.quantity),
      0
    );
  }
  
  getItemCount(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }
  
  hasPromoCode(): boolean {
    return this.promoCode !== null;
  }
  
  getPromoCode(): PromoCode | null {
    return this.promoCode;
  }
  
  getItems(): CartItem[] {
    return [...this.items]; // Return copy to prevent external modification
  }
}

// Domain Model: Order with payment processing logic
class Order {
  private status: OrderStatus = OrderStatus.Pending;
  
  constructor(
    public readonly id: string,
    public readonly userId: string,
    private items: OrderItem[],
    private subtotal: number,
    private discount: number,
    public readonly createdAt: Date
  ) {}
  
  processPayment(
    paymentGateway: PaymentGateway,
    details: PaymentDetails
  ): PaymentResult {
    if (this.status !== OrderStatus.Pending) {
      throw new Error(`Cannot process payment for order with status: ${this.status}`);
    }
    
    const total = this.calculateTotal();
    const result = paymentGateway.charge(total, details);
    
    if (result.success) {
      this.status = OrderStatus.Paid;
    }
    
    return result;
  }
  
  private calculateTotal(): number {
    return Math.max(this.subtotal - this.discount, 0);
  }
  
  getTotalAmount(): number {
    return this.calculateTotal();
  }
}

// Transaction Script: Checkout service orchestrates the workflow
class CheckoutService {
  constructor(
    private cartRepo: CartRepository,
    private customerRepo: CustomerRepository,
    private orderRepo: OrderRepository,
    private inventoryService: InventoryService,
    private paymentGateway: PaymentGateway,
    private emailService: EmailService
  ) {}
  
  async checkout(userId: string, paymentDetails: PaymentDetails): Promise<CheckoutResult> {
    // Simple data retrieval — Transaction Script
    const cart = await this.cartRepo.findByUserId(userId);
    if (!cart || cart.getItems().length === 0) {
      throw new Error('Cart is empty');
    }
    
    const customer = await this.customerRepo.findById(userId);
    if (!customer) {
      throw new Error('Customer not found');
    }
    
    // Validate inventory availability — Transaction Script coordination
    for (const item of cart.getItems()) {
      const available = await this.inventoryService.checkAvailability(
        item.productId,
        item.quantity
      );
      if (!available) {
        throw new Error(`Product ${item.name} is out of stock`);
      }
    }
    
    // Complex discount calculation — Domain Model
    const discountCalc = new DiscountCalculator(customer, cart);
    const discount = discountCalc.calculateDiscount();
    
    // Create order — Domain Model
    const order = new Order(
      generateId(),
      userId,
      cart.getItems().map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      })),
      cart.getSubtotal(),
      discount,
      new Date()
    );
    
    // Process payment — Domain Model
    const paymentResult = order.processPayment(
      this.paymentGateway,
      paymentDetails
    );
    
    if (!paymentResult.success) {
      throw new Error('Payment failed');
    }
    
    // Reserve inventory — Transaction Script coordination
    for (const item of cart.getItems()) {
      await this.inventoryService.reserve(item.productId, item.quantity);
    }
    
    // Persist order — Transaction Script
    await this.orderRepo.save(order);
    
    // Clear cart — Transaction Script
    await this.cartRepo.delete(cart);
    
    // Send confirmation email — Transaction Script side effect
    await this.emailService.sendOrderConfirmation(order, customer.email);
    
    return {
      success: true,
      orderId: order.id,
      totalAmount: order.getTotalAmount()
    };
  }
}
```

In this example:
- **Transaction Script** handles orchestration: fetching data, coordinating services, handling side effects
- **Domain Model** owns complex logic: discount calculation, cart invariants, payment processing
- The service stays thin and focused on workflow, while domain objects encapsulate rules

## When to use which pattern

Choosing between Transaction Script and Domain Model depends on measurable factors:

**Use Transaction Script when:**
1. **Low complexity:** Business rules have few conditional branches (< 5 per use case)
2. **Independent operations:** Use cases don't share state or interact with each other
3. **Stable requirements:** Domain rules change infrequently (< quarterly)
4. **Simple validation:** Invariants are straightforward (null checks, range validation)
5. **CRUD-heavy:** Most operations are create-read-update-delete with minimal logic

**Use Domain Model when:**
1. **High complexity:** Business rules have many interrelated conditions and edge cases
2. **Shared invariants:** Multiple use cases must maintain the same consistency rules
3. **Frequent evolution:** Domain knowledge grows and changes regularly
4. **Rich behavior:** Entities have methods beyond simple getters and setters
5. **Domain expert involvement:** Non-technical stakeholders can review domain object names and methods

**Anti-patterns to avoid:**

**1. Anemic Domain Model:**
Using Domain Model objects as mere data containers defeats the purpose. If your "domain objects" have only getters and setters with all logic in services, you've created the worst of both worlds—ceremony without encapsulation.

```typescript
// ❌ Anemic Domain Model
class Order {
  id: string;
  status: string;
  totalAmount: number;
  
  getId() { return this.id; }
  setId(id: string) { this.id = id; }
  // ... all getters and setters, no behavior
}

class OrderService {
  processPayment(order: Order) {
    // All logic here — Order is just a bag of data
    if (order.getStatus() !== 'pending') {
      throw new Error('Order already processed');
    }
    // ... more logic in service
  }
}
```

**2. Premature Domain Modeling:**
Starting with complex Domain Model for a simple CRUD app wastes effort and confuses future maintainers.

**3. Mixed metaphors:**
Inconsistently applying both patterns to the same entity creates confusion about where logic lives.

**Heuristic for choosing:**
Start with Transaction Script. Refactor to Domain Model when you notice:
- The same validation logic duplicated across 3+ service methods
- Complex conditional logic that's hard to test in isolation
- Service methods exceeding 50 lines due to business rule complexity
- Domain experts struggling to review code because logic is scattered

## Key points

- **Transaction Script** organizes domain logic as procedural service methods operating on passive data structures, optimizing for simplicity and directness at the cost of scattered business rules
- **Domain Model** organizes logic as behavioral domain entities that encapsulate invariants, optimizing for complexity management and domain clarity at the cost of increased ceremony
- Most production systems employ a **hybrid approach**: Transaction Script for simple CRUD and reporting operations, Domain Model for complex business rules and workflows with intricate invariants
- The decision threshold typically emerges when business logic appears in 3+ service methods, when service methods exceed 50 lines due to conditional complexity, or when domain experts cannot easily review scattered procedural code
- **Avoid the Anemic Domain Model anti-pattern:** using Domain Model structure (classes, objects) without Domain Model benefits (encapsulated behavior and enforced invariants) creates maximum ceremony with minimum value
- **Migration path:** start with Transaction Script for speed, refactor to Domain Model when complexity signals emerge (duplicate validation, tangled conditionals, hard-to-test logic), and maintain both patterns in different subsystems as needed
- **Trade-off awareness:** Transaction Script offers lower entry barrier and faster initial development but scales poorly with domain complexity; Domain Model requires more upfront design skill but maintains velocity as rules evolve
- **Testing implications:** Transaction Script tests require infrastructure setup (databases, external services), while Domain Model enables pure unit tests of business logic in isolation

## Go deeper

- [L34 Service Layer: Defining Application Boundaries](./L34-service-layer-defining-application-boundaries.md) — How services coordinate domain logic
- [L41 The Anemic Domain Model Anti-Pattern](./L41-the-anemic-domain-model-anti-pattern.md) — When Domain Model loses its value
- [S008](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S008-fowler-catalog.md) — Fowler's enterprise pattern catalog

---

*← [L32 Interpreter: Building Domain-Specific Languages](./L32-interpreter-building-domain-specific-languages.md)* · *[L34 Service Layer: Defining Application Boundaries](./L34-service-layer-defining-application-boundaries.md) →*
