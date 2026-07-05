# Repository: Abstracting Data Access

**Module**: M05 · Enterprise and Domain Patterns
**Type**: applied
**Estimated time**: 20 minutes
**Claim**: C3 from Strata synthesis

---

## Introduction

Domain logic operates on domain concepts—Orders, Customers, Products—while databases speak in tables, rows, and foreign keys. Without a pattern to mediate this impedance mismatch, SQL queries scatter throughout your services, domain objects become tightly coupled to database schemas, and changing persistence mechanisms (migrating from SQL to NoSQL, swapping ORMs, adding caching layers) requires touching hundreds of files. Testing domain logic becomes painful because every test must manage database state.

The Repository pattern provides a collection-like abstraction over data access, allowing services and domain logic to retrieve and persist domain objects using domain-oriented query methods—findByUserId, findActiveOrders, findCustomersWithUnpaidInvoices—without knowing whether data lives in PostgreSQL, MongoDB, an in-memory cache, or test fixtures. Repositories encapsulate all query construction, object-relational mapping, and persistence logic, presenting a clean boundary between domain concerns and infrastructure concerns. This separation enables comprehensive unit testing of business logic, smooth evolution of both domain models and storage schemas, and confident refactoring without fear of breaking hidden database dependencies.

## The approach: collection-like abstraction

Repositories abstract data access with an interface that feels like working with an in-memory collection. Services think in domain terms—"find orders for this user"—not database terms—"SELECT * FROM orders WHERE user_id = ?"

**Example 1: Basic repository with domain-oriented queries**

```typescript
interface OrderRepository {
  findById(id: string): Promise<Order | null>;
  findByUserId(userId: string): Promise<Order[]>;
  findPendingOrders(): Promise<Order[]>;
  findOrdersReadyToShip(): Promise<Order[]>;
  findRecentOrders(limit: number): Promise<Order[]>;
  save(order: Order): Promise<void>;
  delete(order: Order): Promise<void>;
}

class PostgresOrderRepository implements OrderRepository {
  constructor(private db: Database) {}
  
  async findById(id: string): Promise<Order | null> {
    const row = await this.db.query(
      'SELECT * FROM orders WHERE id = $1',
      [id]
    );
    
    if (!row) return null;
    return this.toDomain(row);
  }
  
  async findByUserId(userId: string): Promise<Order[]> {
    const rows = await this.db.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return rows.map(r => this.toDomain(r));
  }
  
  async findPendingOrders(): Promise<Order[]> {
    const rows = await this.db.query(
      "SELECT * FROM orders WHERE status = 'pending' ORDER BY created_at ASC"
    );
    return rows.map(r => this.toDomain(r));
  }
  
  async findOrdersReadyToShip(): Promise<Order[]> {
    const rows = await this.db.query(
      "SELECT * FROM orders WHERE status = 'paid' AND shipped_at IS NULL"
    );
    return rows.map(r => this.toDomain(r));
  }
  
  async findRecentOrders(limit: number): Promise<Order[]> {
    const rows = await this.db.query(
      'SELECT * FROM orders ORDER BY created_at DESC LIMIT $1',
      [limit]
    );
    return rows.map(r => this.toDomain(r));
  }
  
  async save(order: Order): Promise<void> {
    const data = this.toDatabase(order);
    await this.db.query(
      `INSERT INTO orders (id, user_id, status, total_amount, created_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO UPDATE SET
         status = EXCLUDED.status,
         total_amount = EXCLUDED.total_amount`,
      [data.id, data.user_id, data.status, data.total_amount, data.created_at]
    );
  }
  
  async delete(order: Order): Promise<void> {
    await this.db.query('DELETE FROM orders WHERE id = $1', [order.id]);
  }
  
  private toDomain(row: any): Order {
    return new Order(
      row.id,
      row.user_id,
      row.status,
      row.total_amount,
      new Date(row.created_at)
    );
  }
  
  private toDatabase(order: Order): any {
    return {
      id: order.id,
      user_id: order.userId,
      status: order.getStatus(),
      total_amount: order.getTotalAmount(),
      created_at: order.createdAt.toISOString()
    };
  }
}
```

**Example 2: In-memory repository for testing**

```typescript
class InMemoryOrderRepository implements OrderRepository {
  private orders: Map<string, Order> = new Map();
  
  async findById(id: string): Promise<Order | null> {
    return this.orders.get(id) || null;
  }
  
  async findByUserId(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(order => order.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async findPendingOrders(): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(order => order.getStatus() === 'pending')
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
  
  async findOrdersReadyToShip(): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(order => order.getStatus() === 'paid');
  }
  
  async findRecentOrders(limit: number): Promise<Order[]> {
    return Array.from(this.orders.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }
  
  async save(order: Order): Promise<void> {
    this.orders.set(order.id, order);
  }
  
  async delete(order: Order): Promise<void> {
    this.orders.delete(order.id);
  }
}
```

Now services can be tested without a database:

```typescript
it('processes payment for pending orders', async () => {
  const orderRepo = new InMemoryOrderRepository();
  const paymentGateway = new MockPaymentGateway();
  const service = new OrderService(orderRepo, paymentGateway);
  
  const order = Order.create('user-123', [{ productId: 'p1', quantity: 2 }]);
  await orderRepo.save(order);
  
  await service.processPayment(order.id, { cardNumber: '4111111111111111' });
  
  const updated = await orderRepo.findById(order.id);
  expect(updated?.getStatus()).toBe('paid');
});
```

**Example 3: Repository with complex filtering**

```typescript
interface ProductSearchCriteria {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  tags?: string[];
}

interface ProductRepository {
  search(criteria: ProductSearchCriteria): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findByCategory(category: string): Promise<Product[]>;
  findLowStock(threshold: number): Promise<Product[]>;
  save(product: Product): Promise<void>;
}

class PostgresProductRepository implements ProductRepository {
  constructor(private db: Database) {}
  
  async search(criteria: ProductSearchCriteria): Promise<Product[]> {
    let query = 'SELECT * FROM products WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;
    
    if (criteria.category) {
      query += ` AND category = $${paramIndex++}`;
      params.push(criteria.category);
    }
    
    if (criteria.minPrice !== undefined) {
      query += ` AND price >= $${paramIndex++}`;
      params.push(criteria.minPrice);
    }
    
    if (criteria.maxPrice !== undefined) {
      query += ` AND price <= $${paramIndex++}`;
      params.push(criteria.maxPrice);
    }
    
    if (criteria.inStock !== undefined) {
      query += ` AND stock_quantity > 0`;
    }
    
    if (criteria.tags && criteria.tags.length > 0) {
      query += ` AND tags && $${paramIndex++}`;
      params.push(criteria.tags);
    }
    
    const rows = await this.db.query(query, params);
    return rows.map(r => this.toDomain(r));
  }
  
  async findLowStock(threshold: number): Promise<Product[]> {
    const rows = await this.db.query(
      'SELECT * FROM products WHERE stock_quantity <= $1 AND stock_quantity > 0',
      [threshold]
    );
    return rows.map(r => this.toDomain(r));
  }
  
  private toDomain(row: any): Product {
    return new Product(
      row.id,
      row.name,
      row.category,
      row.price,
      row.stock_quantity,
      row.tags
    );
  }
}
```

## Collection-like interface

Repositories feel like in-memory collections. Clients don't think in SQL — they think in domain terms.

```typescript
// ❌ Without Repository: SQL leaks into service
class OrderService {
  async getOrder(id: string) {
    const row = await this.db.query('SELECT * FROM orders WHERE id = $1', [id]);
    // Manual mapping, SQL knowledge required
    return new Order(row.id, row.user_id, row.status, row.total_amount);
  }
}

// ✅ With Repository: Domain-focused API
class OrderService {
  constructor(private orderRepo: OrderRepository) {}
  
  async getOrder(id: string) {
    return this.orderRepo.findById(id); // No SQL, no mapping
  }
}
```

## Query methods: domain-specific

Repository query methods reflect domain concepts, not database schema.

```typescript
interface OrderRepository {
  findById(id: string): Promise<Order | null>;
  findByUserId(userId: string): Promise<Order[]>;
  findPendingOrders(): Promise<Order[]>;
  findOrdersReadyToShip(): Promise<Order[]>;
  findRecentOrders(limit: number): Promise<Order[]>;
}
```

**Not a generic query builder.** Repositories expose specific queries the application needs.

## Worked example: User repository with eager loading and caching

Real repositories often need to handle related entities (User → Orders, User → Addresses) and performance optimizations (caching, query batching). Let's build a production-grade User repository that demonstrates these concerns.

**Domain entities:**

```typescript
class User {
  constructor(
    public readonly id: string,
    public email: string,
    public name: string,
    private addresses: Address[] = [],
    private preferences: UserPreferences = new UserPreferences()
  ) {}
  
  addAddress(address: Address): void {
    if (this.addresses.length >= 5) {
      throw new Error('Maximum 5 addresses allowed');
    }
    this.addresses.push(address);
  }
  
  getAddresses(): Address[] {
    return [...this.addresses];
  }
  
  getPreferences(): UserPreferences {
    return this.preferences;
  }
}

class Address {
  constructor(
    public readonly id: string,
    public street: string,
    public city: string,
    public postalCode: string,
    public country: string
  ) {}
}

class UserPreferences {
  constructor(
    public emailNotifications: boolean = true,
    public language: string = 'en',
    public timezone: string = 'UTC'
  ) {}
}
```

**Repository with loading strategies:**

```typescript
interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByIdWithAddresses(id: string): Promise<User | null>; // Eager load
  findByEmail(email: string): Promise<User | null>;
  findUsersInCity(city: string): Promise<User[]>;
  save(user: User): Promise<void>;
}

class CachedPostgresUserRepository implements UserRepository {
  constructor(
    private db: Database,
    private cache: Cache
  ) {}
  
  async findById(id: string): Promise<User | null> {
    // Check cache first
    const cached = await this.cache.get(`user:${id}`);
    if (cached) {
      return this.deserialize(cached);
    }
    
    // Query database
    const row = await this.db.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    
    if (!row) return null;
    
    // Load preferences (separate table)
    const prefsRow = await this.db.query(
      'SELECT * FROM user_preferences WHERE user_id = $1',
      [id]
    );
    
    const user = this.toDomain(row, prefsRow);
    
    // Cache the result
    await this.cache.set(`user:${id}`, this.serialize(user), 300); // 5 min TTL
    
    return user;
  }
  
  async findByIdWithAddresses(id: string): Promise<User | null> {
    const user = await this.findById(id);
    if (!user) return null;
    
    // Eager load addresses
    const addressRows = await this.db.query(
      'SELECT * FROM addresses WHERE user_id = $1',
      [id]
    );
    
    for (const row of addressRows) {
      const address = new Address(
        row.id,
        row.street,
        row.city,
        row.postal_code,
        row.country
      );
      user.addAddress(address);
    }
    
    return user;
  }
  
  async findByEmail(email: string): Promise<User | null> {
    const row = await this.db.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    
    if (!row) return null;
    
    const prefsRow = await this.db.query(
      'SELECT * FROM user_preferences WHERE user_id = $1',
      [row.id]
    );
    
    return this.toDomain(row, prefsRow);
  }
  
  async findUsersInCity(city: string): Promise<User[]> {
    const rows = await this.db.query(
      `SELECT DISTINCT u.* FROM users u
       JOIN addresses a ON a.user_id = u.id
       WHERE a.city = $1`,
      [city]
    );
    
    // Batch load preferences
    const userIds = rows.map((r: any) => r.id);
    const prefsRows = await this.db.query(
      'SELECT * FROM user_preferences WHERE user_id = ANY($1)',
      [userIds]
    );
    
    const prefsMap = new Map(prefsRows.map((r: any) => [r.user_id, r]));
    
    return rows.map((row: any) => this.toDomain(row, prefsMap.get(row.id)));
  }
  
  async save(user: User): Promise<void> {
    // Start transaction
    await this.db.beginTransaction();
    
    try {
      // Save user
      await this.db.query(
        `INSERT INTO users (id, email, name)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET
           email = EXCLUDED.email,
           name = EXCLUDED.name`,
        [user.id, user.email, user.name]
      );
      
      // Save preferences
      const prefs = user.getPreferences();
      await this.db.query(
        `INSERT INTO user_preferences (user_id, email_notifications, language, timezone)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id) DO UPDATE SET
           email_notifications = EXCLUDED.email_notifications,
           language = EXCLUDED.language,
           timezone = EXCLUDED.timezone`,
        [user.id, prefs.emailNotifications, prefs.language, prefs.timezone]
      );
      
      // Save addresses (delete-then-insert for simplicity)
      await this.db.query('DELETE FROM addresses WHERE user_id = $1', [user.id]);
      
      for (const address of user.getAddresses()) {
        await this.db.query(
          `INSERT INTO addresses (id, user_id, street, city, postal_code, country)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [address.id, user.id, address.street, address.city, address.postalCode, address.country]
        );
      }
      
      await this.db.commit();
      
      // Invalidate cache
      await this.cache.delete(`user:${user.id}`);
    } catch (error) {
      await this.db.rollback();
      throw error;
    }
  }
  
  private toDomain(userRow: any, prefsRow: any): User {
    const prefs = new UserPreferences(
      prefsRow?.email_notifications ?? true,
      prefsRow?.language ?? 'en',
      prefsRow?.timezone ?? 'UTC'
    );
    
    return new User(userRow.id, userRow.email, userRow.name, [], prefs);
  }
  
  private serialize(user: User): string {
    return JSON.stringify({
      id: user.id,
      email: user.email,
      name: user.name,
      preferences: user.getPreferences()
    });
  }
  
  private deserialize(data: string): User {
    const obj = JSON.parse(data);
    return new User(obj.id, obj.email, obj.name, [], obj.preferences);
  }
}
```

In this example:
- **Lazy loading:** `findById()` loads only user and preferences
- **Eager loading:** `findByIdWithAddresses()` loads related addresses
- **Caching:** Frequently accessed users are cached
- **Batch loading:** `findUsersInCity()` fetches preferences in one query
- **Transaction management:** `save()` ensures all related data persists atomically
- **Cache invalidation:** Cache is cleared after writes

## When to use Repository

Repository justifies its cost when you have measurable indicators of data access complexity:

**Use Repository when:**

1. **Domain logic needs isolation from persistence:** Business rules shouldn't depend on SQL or database schema
2. **Multiple persistence mechanisms are possible:** You might migrate from PostgreSQL to MongoDB, or add a caching layer
3. **Testing requires independence:** You want to test domain logic without database setup
4. **Query logic is complex:** Joins, filtering, and aggregation logic needs centralization to avoid duplication
5. **Multiple clients access the same data:** Web, CLI, and background jobs all query the same entities

**Signals you need Repository:**
- SQL queries scattered across services, making schema changes break many files
- Domain logic mixed with database queries, making unit testing require database fixtures
- Duplicate query logic across multiple services (same WHERE clause in 3+ places)
- Difficulty mocking data access for tests
- Schema changes ripple through dozens of files

**Don't use Repository if:**

1. **System is trivial CRUD:** Simple Rails/Django models with basic find/save are sufficient
2. **ORM already provides clean abstraction:** Modern ORMs like Prisma, TypeORM, or Entity Framework may satisfy your needs
3. **Only one persistence mechanism will ever exist:** If you'll never swap databases or add caching, the abstraction may not pay off
4. **You have more abstractions than concrete implementations:** If you have one SQL repository and zero plans for alternatives, you're prematurely abstracting

**Repository vs Data Mapper vs ORM:**

| Pattern | Purpose | Level |
|---------|---------|-------|
| **Repository** | Domain-focused query API | High-level (use cases) |
| **Data Mapper** | Object-to-row translation | Mid-level (mapping logic) |
| **ORM** | Generic database abstraction | Low-level (SQL generation) |

- **Repository** defines queries the application needs: `findOrdersReadyToShip()`
- **Data Mapper** translates domain objects to database rows and vice versa
- **ORM** generates SQL, manages connections, handles transactions

**Repository uses Data Mapper and ORM internally:**

```typescript
class PostgresOrderRepository implements OrderRepository {
  constructor(
    private orm: ORM, // Handles SQL generation
    private mapper: OrderMapper // Handles domain <-> row mapping
  ) {}
  
  async findOrdersReadyToShip(): Promise<Order[]> {
    // Repository defines domain query
    const rows = await this.orm.query(
      "SELECT * FROM orders WHERE status = 'paid' AND shipped_at IS NULL"
    );
    // Data Mapper translates rows to domain
    return rows.map(row => this.mapper.toDomain(row));
  }
}
```

**Anti-patterns to avoid:**

**1. Generic repository (CRUD-only):**

```typescript
// ❌ Bad: Generic repository loses domain meaning
interface Repository<T> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
  delete(entity: T): Promise<void>;
}

class OrderRepository extends Repository<Order> {}
```

This provides no value over an ORM—it's CRUD with extra steps. Repositories should expose domain queries:

```typescript
// ✅ Good: Domain-specific query methods
interface OrderRepository {
  findOrdersRequiringAttention(): Promise<Order[]>;
  findHighValueOrders(threshold: number): Promise<Order[]>;
  findAbandonedCarts(olderThanHours: number): Promise<Order[]>;
}
```

**2. Repository returning database primitives:**

```typescript
// ❌ Bad: Returns database row, not domain object
class OrderRepository {
  async findById(id: string): Promise<any> {
    return this.db.query('SELECT * FROM orders WHERE id = $1', [id]);
  }
}
```

Repositories must return domain objects, hiding database schema completely.

**3. Repositories with business logic:**

```typescript
// ❌ Bad: Business logic in repository
class OrderRepository {
  async processPayment(orderId: string, amount: number) {
    const order = await this.findById(orderId);
    if (order.getTotalAmount() !== amount) {
      throw new Error('Amount mismatch');
    }
    // Payment processing logic...
  }
}
```

Repositories handle data access only. Business logic lives in domain objects or services.

## Key points

- **Repository abstracts data access** with a collection-like interface, allowing services to query and persist domain objects using domain terminology without SQL or schema knowledge
- **Query methods reflect domain concepts:** `findOrdersReadyToShip()`, `findUsersInCity()`, `findLowStock()` express business queries, not generic `findAll()` or `findWhere()`
- **Repositories return domain objects, not database rows:** all object-relational mapping is encapsulated inside the repository, presenting a clean domain-focused API
- **Enables testing without databases:** in-memory repository implementations allow comprehensive unit testing of services and domain logic without fixture setup or database connections
- **Supports multiple persistence mechanisms:** the same repository interface can have PostgreSQL, MongoDB, in-memory, and cached implementations, with clients remaining unaffected
- **Loading strategies are explicit:** repositories provide specific methods for lazy loading (`findById()`) vs eager loading (`findByIdWithOrders()`) to control performance characteristics
- **Transaction and caching concerns live in repositories:** services remain ignorant of database transactions, connection pooling, query optimization, and cache invalidation—repositories handle it all
- **Repository ≠ generic CRUD wrapper:** effective repositories expose domain-specific queries, not just `findAll()`, `save()`, `delete()`; otherwise they add ceremony without value
- **Trade-off: indirection vs flexibility:** repositories add a layer between services and databases, which can feel like over-engineering until you need to swap storage, add caching, or test without a database
- **Pairs with Unit of Work:** repositories handle individual entity persistence, while Unit of Work coordinates multi-entity transactions (see L37)

## Go deeper

- [L36 Data Mapper: Separating Object and Schema](./L36-data-mapper-separating-object-and-schema.md) — How mapping works inside repositories
- [L37 Unit of Work: Coordinating Transactional Writes](./L37-unit-of-work-coordinating-transactional-writes.md) — Managing multi-repository transactions
- [S008](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S008-fowler-catalog.md) — Fowler's enterprise pattern catalog

---

*← [L34 Service Layer: Defining Application Boundaries](./L34-service-layer-defining-application-boundaries.md)* · *[L36 Data Mapper: Separating Object and Schema](./L36-data-mapper-separating-object-and-schema.md) →*
