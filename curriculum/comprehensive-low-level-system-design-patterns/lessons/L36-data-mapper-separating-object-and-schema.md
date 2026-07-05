# Data Mapper: Separating Object and Schema

**Module**: M05 · Enterprise and Domain Patterns
**Type**: applied
**Estimated time**: 20 minutes
**Claim**: C3 from Strata synthesis

---

## Introduction

Domain objects represent business concepts with structures optimized for behavior and expressiveness—nested value objects, collections, enums, invariants. Database schemas represent storage needs with structures optimized for querying and normalization—flat rows, foreign keys, join tables, denormalization for performance. These two concerns rarely align perfectly: a Customer domain object might have embedded Address value objects, while the database stores addresses in a separate table with foreign keys. An Order might calculate its total dynamically, while the database stores a cached total_amount column.

Without a pattern to manage this impedance mismatch, domain objects become polluted with persistence annotations (@Column, @Table, @ManyToOne), schema changes break domain logic, and migrating between storage mechanisms (SQL to NoSQL, adding a caching layer) requires rewriting entity classes. Testing domain logic becomes difficult because objects can't be instantiated without ORM frameworks.

The Data Mapper pattern establishes a strict separation: domain objects know nothing about persistence (no annotations, no save methods, no database awareness), while dedicated mapper classes translate between domain representations and database representations. This independence allows domain models to evolve based on business needs, schemas to evolve based on performance needs, and both to be tested in isolation.

## The approach

**Data Mapper** translates between domain objects and database rows. The domain model knows nothing about persistence; the mapper handles all translation logic.

```typescript
class Order {
  constructor(
    public readonly id: string,
    private items: OrderItem[],
    private status: OrderStatus,
    private createdAt: Date
  ) {}
  
  addItem(item: OrderItem) {
    if (this.status !== OrderStatus.Pending) {
      throw new Error('Cannot modify completed order');
    }
    this.items.push(item);
  }
  
  getItems(): OrderItem[] {
    return this.items;
  }
  
  getStatus(): OrderStatus {
    return this.status;
  }
}

class OrderMapper {
  toDomain(row: OrderRow, itemRows: OrderItemRow[]): Order {
    const items = itemRows.map(r => new OrderItem(r.product_id, r.quantity, r.price));
    const order = new Order(row.id, items, row.status as OrderStatus, new Date(row.created_at));
    return order;
  }
  
  toDatabase(order: Order): { orderRow: OrderRow; itemRows: OrderItemRow[] } {
    const orderRow: OrderRow = {
      id: order.id,
      status: order.getStatus(),
      created_at: order.createdAt.toISOString()
    };
    
    const itemRows: OrderItemRow[] = order.getItems().map(item => ({
      order_id: order.id,
      product_id: item.productId,
      quantity: item.quantity,
      price: item.price
    }));
    
    return { orderRow, itemRows };
  }
}
```

## Persistence ignorance

The domain model doesn't know it's being persisted. No annotations, no SQL, no ORM artifacts.

```typescript
// ❌ Active Record: Domain object knows about persistence
class Order {
  async save() {
    await db.query('INSERT INTO orders ...');
  }
  
  async delete() {
    await db.query('DELETE FROM orders WHERE id = ?', this.id);
  }
}

// ✅ Data Mapper: Domain object is persistence-ignorant
class Order {
  addItem(item: OrderItem) {
    // Pure domain logic, no persistence
  }
}
```

## Worked example: Polymorphic mapping with inheritance

Many domain models use inheritance (e.g., Payment hierarchy with CreditCardPayment, PayPalPayment, BankTransferPayment). Data Mappers handle this by mapping to either a single table (single-table inheritance) or multiple tables (class-table inheritance).

**Domain model with inheritance:**

```typescript
abstract class Payment {
  constructor(
    public readonly id: string,
    public readonly amount: number,
    public readonly currency: string,
    public readonly createdAt: Date
  ) {}
  
  abstract process(): Promise<PaymentResult>;
  abstract getType(): PaymentType;
}

class CreditCardPayment extends Payment {
  constructor(
    id: string,
    amount: number,
    currency: string,
    createdAt: Date,
    public readonly cardNumber: string,
    public readonly cardholderName: string,
    public readonly expiryDate: string
  ) {
    super(id, amount, currency, createdAt);
  }
  
  async process(): Promise<PaymentResult> {
    // Credit card processing logic
    return { success: true, transactionId: this.id };
  }
  
  getType(): PaymentType {
    return PaymentType.CreditCard;
  }
}

class PayPalPayment extends Payment {
  constructor(
    id: string,
    amount: number,
    currency: string,
    createdAt: Date,
    public readonly paypalEmail: string,
    public readonly paypalTransactionId: string
  ) {
    super(id, amount, currency, createdAt);
  }
  
  async process(): Promise<PaymentResult> {
    // PayPal processing logic
    return { success: true, transactionId: this.paypalTransactionId };
  }
  
  getType(): PaymentType {
    return PaymentType.PayPal;
  }
}

class BankTransferPayment extends Payment {
  constructor(
    id: string,
    amount: number,
    currency: string,
    createdAt: Date,
    public readonly accountNumber: string,
    public readonly routingNumber: string,
    public readonly beneficiaryName: string
  ) {
    super(id, amount, currency, createdAt);
  }
  
  async process(): Promise<PaymentResult> {
    // Bank transfer processing logic
    return { success: true, transactionId: this.id };
  }
  
  getType(): PaymentType {
    return PaymentType.BankTransfer;
  }
}

enum PaymentType {
  CreditCard = 'credit_card',
  PayPal = 'paypal',
  BankTransfer = 'bank_transfer'
}
```

**Single-table inheritance mapper:**

```typescript
class PaymentMapper {
  toDomain(row: any): Payment {
    const base = {
      id: row.id,
      amount: row.amount,
      currency: row.currency,
      createdAt: new Date(row.created_at)
    };
    
    switch (row.payment_type) {
      case 'credit_card':
        return new CreditCardPayment(
          base.id,
          base.amount,
          base.currency,
          base.createdAt,
          row.card_number,
          row.cardholder_name,
          row.expiry_date
        );
      
      case 'paypal':
        return new PayPalPayment(
          base.id,
          base.amount,
          base.currency,
          base.createdAt,
          row.paypal_email,
          row.paypal_transaction_id
        );
      
      case 'bank_transfer':
        return new BankTransferPayment(
          base.id,
          base.amount,
          base.currency,
          base.createdAt,
          row.account_number,
          row.routing_number,
          row.beneficiary_name
        );
      
      default:
        throw new Error(`Unknown payment type: ${row.payment_type}`);
    }
  }
  
  toDatabase(payment: Payment): any {
    const base = {
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      created_at: payment.createdAt.toISOString(),
      payment_type: payment.getType()
    };
    
    if (payment instanceof CreditCardPayment) {
      return {
        ...base,
        card_number: payment.cardNumber,
        cardholder_name: payment.cardholderName,
        expiry_date: payment.expiryDate,
        paypal_email: null,
        paypal_transaction_id: null,
        account_number: null,
        routing_number: null,
        beneficiary_name: null
      };
    } else if (payment instanceof PayPalPayment) {
      return {
        ...base,
        card_number: null,
        cardholder_name: null,
        expiry_date: null,
        paypal_email: payment.paypalEmail,
        paypal_transaction_id: payment.paypalTransactionId,
        account_number: null,
        routing_number: null,
        beneficiary_name: null
      };
    } else if (payment instanceof BankTransferPayment) {
      return {
        ...base,
        card_number: null,
        cardholder_name: null,
        expiry_date: null,
        paypal_email: null,
        paypal_transaction_id: null,
        account_number: payment.accountNumber,
        routing_number: payment.routingNumber,
        beneficiary_name: payment.beneficiaryName
      };
    }
    
    throw new Error('Unknown payment type');
  }
}
```

**Repository using polymorphic mapper:**

```typescript
class PaymentRepository {
  constructor(
    private db: Database,
    private mapper: PaymentMapper
  ) {}
  
  async findById(id: string): Promise<Payment | null> {
    const row = await this.db.query(
      'SELECT * FROM payments WHERE id = $1',
      [id]
    );
    
    if (!row) return null;
    return this.mapper.toDomain(row);
  }
  
  async findByType(type: PaymentType): Promise<Payment[]> {
    const rows = await this.db.query(
      'SELECT * FROM payments WHERE payment_type = $1',
      [type]
    );
    
    return rows.map(row => this.mapper.toDomain(row));
  }
  
  async save(payment: Payment): Promise<void> {
    const data = this.mapper.toDatabase(payment);
    
    const columns = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map((_, i) => `$${i + 1}`).join(', ');
    const values = Object.values(data);
    
    await this.db.query(
      `INSERT INTO payments (${columns})
       VALUES (${placeholders})
       ON CONFLICT (id) DO UPDATE SET
         amount = EXCLUDED.amount,
         currency = EXCLUDED.currency,
         payment_type = EXCLUDED.payment_type,
         card_number = EXCLUDED.card_number,
         cardholder_name = EXCLUDED.cardholder_name,
         expiry_date = EXCLUDED.expiry_date,
         paypal_email = EXCLUDED.paypal_email,
         paypal_transaction_id = EXCLUDED.paypal_transaction_id,
         account_number = EXCLUDED.account_number,
         routing_number = EXCLUDED.routing_number,
         beneficiary_name = EXCLUDED.beneficiary_name`,
      values
    );
  }
}
```

This example demonstrates:
- **Polymorphic mapping:** One mapper handles an entire inheritance hierarchy
- **Persistence ignorance:** Payment subclasses have no database knowledge
- **Single-table inheritance:** All payment types share one table with discriminator column
- **Type safety:** TypeScript's `instanceof` enables safe casting after type detection

## When to use Data Mapper

Data Mapper justifies its cost when domain structure and database structure diverge significantly:

**Use Data Mapper when:**

1. **Domain objects have complex structure:** Nested value objects, collections, inheritance hierarchies
2. **Database schema differs from domain model:** Denormalized tables for performance, legacy schemas you can't change, join tables for many-to-many
3. **Persistence ignorance is critical:** Domain logic must be testable without ORM or database
4. **Multiple storage mechanisms exist:** SQL for writes, NoSQL for reads, in-memory for tests
5. **Schema and domain evolve independently:** Database refactoring shouldn't break domain logic

**Signals you need Data Mapper:**
- Domain objects polluted with ORM annotations (@Column, @Table, @Transient)
- Schema changes ripple into domain logic
- Unit testing domain objects requires database connection or ORM initialization
- Domain models constrained by database limitations (can't use inheritance, value objects flatten awkwardly)

**Don't use Data Mapper if:**

1. **Schema mirrors domain perfectly:** One-to-one mapping makes Data Mapper ceremonious
2. **Active Record fits naturally:** Simple CRUD apps with minimal business logic
3. **ORM handles complexity well:** Modern ORMs like Prisma or TypeORM may suffice
4. **Mapping logic is trivial:** If toDomain/toDatabase just copy field-by-field, you're adding boilerplate without value

**Data Mapper vs Active Record:**

```typescript
// Active Record: domain knows about persistence
class User extends ActiveRecord {
  id: string;
  email: string;
  
  async save() {
    await db.query('INSERT INTO users ...');
  }
  
  static async find(id: string) {
    const row = await db.query('SELECT * FROM users WHERE id = $1', [id]);
    return new User(row);
  }
}

// Data Mapper: domain is persistence-ignorant
class User {
  constructor(
    public readonly id: string,
    public email: string
  ) {}
  
  // Pure domain logic, no persistence
  changeEmail(newEmail: string) {
    if (!this.isValidEmail(newEmail)) {
      throw new Error('Invalid email');
    }
    this.email = newEmail;
  }
}

class UserMapper {
  toDomain(row: any): User {
    return new User(row.id, row.email);
  }
  
  toDatabase(user: User): any {
    return { id: user.id, email: user.email };
  }
}
```

| **Data Mapper** | **Active Record** |
|-----------------|-------------------|
| Domain object is persistence-ignorant | Domain object has save/delete methods |
| Mapper class handles translation | Object handles its own persistence |
| Domain and schema evolve independently | Schema tightly coupled to domain |
| Harder to set up initially | Simpler for basic CRUD |
| Scales with domain complexity | Struggles with complex mappings |

**Anti-patterns to avoid:**

**1. Leaky abstraction:**

```typescript
// ❌ Bad: Mapper exposes database details
class OrderMapper {
  toDomain(row: any): Order {
    return new Order(
      row.id,
      row.items, // Raw database array, not domain objects!
      row.status
    );
  }
}
```

Mappers must fully translate to domain concepts—no database primitives should leak.

**2. Business logic in mapper:**

```typescript
// ❌ Bad: Business rules in mapper
class OrderMapper {
  toDatabase(order: Order): any {
    // Calculate discount (domain logic!)
    const discount = order.getTotalAmount() > 100 ? 0.1 : 0;
    
    return {
      id: order.id,
      total_amount: order.getTotalAmount() * (1 - discount)
    };
  }
}
```

Mappers translate structure only. Business logic lives in domain objects.
| Mapper handles translation | Domain object knows database schema |
| Schema and object can evolve independently | Schema and object are tightly coupled |
| More complex setup | Simpler for CRUD |

Use Data Mapper when domain and schema need to evolve independently.
Use Active Record for simple CRUD where coupling is acceptable.

## When to use it

Data Mapper justifies its cost when:
- Domain model and database schema have structural differences
- You want persistence-ignorant domain objects
- Schema changes shouldn't break domain logic

**Don't use it** if:
- Domain structure matches database structure exactly
- Active Record or simple ORMs are sufficient
- Mapping logic is trivial

## Key points

- **Data Mapper separates domain structure from database schema**, allowing domain objects and storage representations to evolve independently without coupling
- **Persistence ignorance:** domain objects have no knowledge of databases, ORMs, or persistence mechanisms—they're pure business logic with no @annotations or save() methods
- **Mappers translate bidirectionally:** `toDomain()` converts database rows to domain objects; `toDatabase()` converts domain objects to database rows
- **Handles impedance mismatch:** mappers bridge gaps between domain (nested objects, value objects, inheritance) and schema (flat rows, foreign keys, join tables)
- **Polymorphic mapping:** a single mapper can handle inheritance hierarchies using discriminator columns (single-table inheritance) or join queries (class-table inheritance)
- **Enables pure unit testing:** domain objects can be instantiated and tested without databases, ORMs, or persistence infrastructure
- **Lives inside repositories:** repositories use mappers internally to translate between domain and database, presenting a clean collection-like API to services
- **Data Mapper vs Active Record:** Data Mapper keeps persistence separate (domain-focused, scalable, testable); Active Record embeds persistence in domain objects (simpler setup, tighter coupling, harder to test)
- **Trade-off: indirection vs independence:** Data Mapper adds mapping classes and ceremony, but pays off when domain and schema diverge or when testability and flexibility matter
- **Anti-pattern: trivial mapping:** if toDomain/toDatabase just copy fields one-to-one with no translation logic, you're adding boilerplate without value—use Active Record or ORM directly instead

- Data Mapper translates between domain objects and database rows
- Domain objects remain persistence-ignorant
- Essential when schema and object structures diverge
- Over-engineering when structures align and ORMs provide clean mapping

## Go deeper

- [L35 Repository: Abstracting Data Access](./L35-repository-abstracting-data-access.md) — Repository uses Data Mapper internally
- [L37 Unit of Work: Coordinating Transactional Writes](./L37-unit-of-work-coordinating-transactional-writes.md) — Managing transaction consistency
- [S016](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S016-unit-of-work.md) — Martin Fowler on Data Mapper

---

*← [L35 Repository: Abstracting Data Access](./L35-repository-abstracting-data-access.md)* · *[L37 Unit of Work: Coordinating Transactional Writes](./L37-unit-of-work-coordinating-transactional-writes.md) →*
