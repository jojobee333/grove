# Unit of Work: Coordinating Transactional Writes

**Module**: M05 · Enterprise and Domain Patterns
**Type**: applied
**Estimated time**: 18 minutes
**Claim**: C4 from Strata synthesis

---

## Introduction

In non-trivial use cases, a single business operation often affects multiple domain objects: placing an order creates an Order, reserves Inventory, updates Customer loyalty points, and logs an AuditEntry. Each modification must either succeed completely or fail completely—partial success (order created but inventory not reserved) leaves the system in an inconsistent state. Without a pattern, services manually track which objects changed, determine save order to satisfy foreign key constraints, wrap everything in transaction boundaries, and handle rollback on errors. This logic scatters across service methods, making it easy to miss objects or create subtle race conditions.

The Unit of Work pattern maintains a registry of objects affected by a business transaction and coordinates writing them all atomically to the database. Instead of calling `repository.save()` after every domain object modification, you register changes with the Unit of Work, then call `commit()` once at transaction boundary. The Unit of Work tracks new objects (inserts), modified objects (updates), and deleted objects (deletes), executing all persistence operations within a single database transaction. This ensures atomicity, prevents duplicate saves, handles dependency ordering automatically, and provides a single, clear commit point.

## The approach

**Unit of Work** tracks changes to domain objects within a transaction boundary. At commit time, it writes all changes in a single database transaction, ensuring atomicity and consistency.

```typescript
class UnitOfWork {
  private newObjects: Set<any> = new Set();
  private dirtyObjects: Set<any> = new Set();
  private deletedObjects: Set<any> = new Set();
  
  registerNew(object: any) {
    this.newObjects.add(object);
  }
  
  registerDirty(object: any) {
    if (!this.newObjects.has(object)) {
      this.dirtyObjects.add(object);
    }
  }
  
  registerDeleted(object: any) {
    if (this.newObjects.has(object)) {
      this.newObjects.delete(object);
    } else {
      this.dirtyObjects.delete(object);
      this.deletedObjects.add(object);
    }
  }
  
  async commit() {
    // Start transaction
    await this.db.beginTransaction();
    
    try {
      // Insert new objects
      for (const obj of this.newObjects) {
        await this.insertObject(obj);
      }
      
      // Update dirty objects
      for (const obj of this.dirtyObjects) {
        await this.updateObject(obj);
      }
      
      // Delete removed objects
      for (const obj of this.deletedObjects) {
        await this.deleteObject(obj);
      }
      
      // Commit transaction
      await this.db.commit();
      
      // Clear tracking
      this.newObjects.clear();
      this.dirtyObjects.clear();
      this.deletedObjects.clear();
    } catch (error) {
      // Rollback on failure
      await this.db.rollback();
      throw error;
    }
  }
  
  private async insertObject(obj: any) {
    // Map object to SQL INSERT
  }
  
  private async updateObject(obj: any) {
    // Map object to SQL UPDATE
  }
  
  private async deleteObject(obj: any) {
    // Map object to SQL DELETE
  }
}
```

## Worked example: Complex order fulfillment with rollback

Order fulfillment involves coordinated writes across multiple entities: Order, Inventory, ShippingManifest, CustomerLoyaltyAccount, AuditLog. All must succeed atomically.

**Domain entities:**

```typescript
class Order {
  private status: OrderStatus = OrderStatus.Pending;
  
  constructor(
    public readonly id: string,
    public readonly userId: string,
    private items: OrderItem[],
    private totalAmount: number
  ) {}
  
  markAsFulfilled(shippingTrackingNumber: string): void {
    if (this.status !== OrderStatus.Paid) {
      throw new Error('Cannot fulfill unpaid order');
    }
    this.status = OrderStatus.Fulfilled;
  }
  
  getStatus(): OrderStatus {
    return this.status;
  }
  
  getTotalAmount(): number {
    return this.totalAmount;
  }
}

class Inventory {
  constructor(
    public readonly productId: string,
    private availableQuantity: number,
    private reservedQuantity: number
  ) {}
  
  reserve(quantity: number): void {
    if (this.availableQuantity < quantity) {
      throw new Error(`Insufficient inventory: ${this.availableQuantity} available`);
    }
    this.availableQuantity -= quantity;
    this.reservedQuantity += quantity;
  }
  
  commitReservation(quantity: number): void {
    if (this.reservedQuantity < quantity) {
      throw new Error('Insufficient reserved inventory');
    }
    this.reservedQuantity -= quantity;
    // Quantity is now permanently allocated (shipped)
  }
}

class ShippingManifest {
  constructor(
    public readonly id: string,
    public readonly orderId: string,
    public readonly items: ShippingItem[],
    public readonly trackingNumber: string,
    public readonly createdAt: Date
  ) {}
  
  static create(orderId: string, items: ShippingItem[]): ShippingManifest {
    return new ShippingManifest(
      generateId(),
      orderId,
      items,
      generateTrackingNumber(),
      new Date()
    );
  }
}

class CustomerLoyaltyAccount {
  private points: number = 0;
  
  constructor(
    public readonly userId: string,
    points: number
  ) {
    this.points = points;
  }
  
  addPoints(orderAmount: number): void {
    const earned = Math.floor(orderAmount / 10); // 1 point per $10
    this.points += earned;
  }
  
  getPoints(): number {
    return this.points;
  }
}

enum OrderStatus {
  Pending = 'pending',
  Paid = 'paid',
  Fulfilled = 'fulfilled',
  Shipped = 'shipped'
}
```

**Unit of Work implementation:**

```typescript
class UnitOfWork {
  private newObjects: Set<any> = new Set();
  private dirtyObjects: Set<any> = new Set();
  private deletedObjects: Set<any> = new Set();
  private isActive: boolean = false;
  
  constructor(
    private db: Database,
    private repositories: Map<string, any> // Type -> Repository
  ) {}
  
  registerNew(object: any): void {
    if (!this.isActive) {
      throw new Error('Unit of Work not active. Call begin() first.');
    }
    
    if (this.deletedObjects.has(object)) {
      throw new Error('Cannot register deleted object as new');
    }
    
    this.newObjects.add(object);
  }
  
  registerDirty(object: any): void {
    if (!this.isActive) {
      throw new Error('Unit of Work not active');
    }
    
    if (!this.newObjects.has(object) && !this.deletedObjects.has(object)) {
      this.dirtyObjects.add(object);
    }
  }
  
  registerDeleted(object: any): void {
    if (!this.isActive) {
      throw new Error('Unit of Work not active');
    }
    
    if (this.newObjects.has(object)) {
      this.newObjects.delete(object);
    } else {
      this.dirtyObjects.delete(object);
      this.deletedObjects.add(object);
    }
  }
  
  async begin(): Promise<void> {
    this.isActive = true;
    await this.db.beginTransaction();
  }
  
  async commit(): Promise<void> {
    if (!this.isActive) {
      throw new Error('No active transaction');
    }
    
    try {
      // Insert new objects
      for (const obj of this.newObjects) {
        const repo = this.getRepositoryFor(obj);
        await repo.insert(obj);
      }
      
      // Update dirty objects
      for (const obj of this.dirtyObjects) {
        const repo = this.getRepositoryFor(obj);
        await repo.update(obj);
      }
      
      // Delete removed objects
      for (const obj of this.deletedObjects) {
        const repo = this.getRepositoryFor(obj);
        await repo.delete(obj);
      }
      
      await this.db.commit();
      this.clear();
    } catch (error) {
      await this.rollback();
      throw error;
    }
  }
  
  async rollback(): Promise<void> {
    await this.db.rollback();
    this.clear();
  }
  
  private clear(): void {
    this.newObjects.clear();
    this.dirtyObjects.clear();
    this.deletedObjects.clear();
    this.isActive = false;
  }
  
  private getRepositoryFor(object: any): any {
    const type = object.constructor.name;
    const repo = this.repositories.get(type);
    if (!repo) {
      throw new Error(`No repository registered for type: ${type}`);
    }
    return repo;
  }
}
```

**Service using Unit of Work:**

```typescript
class OrderFulfillmentService {
  constructor(
    private orderRepo: OrderRepository,
    private inventoryRepo: InventoryRepository,
    private shippingRepo: ShippingManifestRepository,
    private loyaltyRepo: LoyaltyAccountRepository,
    private auditRepo: AuditLogRepository,
    private unitOfWork: UnitOfWork
  ) {}
  
  async fulfillOrder(orderId: string): Promise<ShippingManifest> {
    await this.unitOfWork.begin();
    
    try {
      // Load order
      const order = await this.orderRepo.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }
      
      if (order.getStatus() !== OrderStatus.Paid) {
        throw new Error('Cannot fulfill unpaid order');
      }
      
      // Reserve and commit inventory for each item
      const shippingItems: ShippingItem[] = [];
      
      for (const item of order.getItems()) {
        const inventory = await this.inventoryRepo.findByProductId(item.productId);
        if (!inventory) {
          throw new Error(`Inventory not found for product: ${item.productId}`);
        }
        
        // Domain logic: commit reservation
        inventory.commitReservation(item.quantity);
        this.unitOfWork.registerDirty(inventory);
        
        shippingItems.push({
          productId: item.productId,
          quantity: item.quantity
        });
      }
      
      // Create shipping manifest
      const manifest = ShippingManifest.create(orderId, shippingItems);
      this.unitOfWork.registerNew(manifest);
      
      // Update order status
      order.markAsFulfilled(manifest.trackingNumber);
      this.unitOfWork.registerDirty(order);
      
      // Award loyalty points
      const loyaltyAccount = await this.loyaltyRepo.findByUserId(order.userId);
      if (loyaltyAccount) {
        loyaltyAccount.addPoints(order.getTotalAmount());
        this.unitOfWork.registerDirty(loyaltyAccount);
      }
      
      // Create audit log entry
      const auditEntry = AuditLogEntry.create(
        'order_fulfilled',
        { orderId, trackingNumber: manifest.trackingNumber }
      );
      this.unitOfWork.registerNew(auditEntry);
      
      // Commit all changes atomically
      await this.unitOfWork.commit();
      
      return manifest;
    } catch (error) {
      // Rollback on any failure
      await this.unitOfWork.rollback();
      throw error;
    }
  }
}
```

In this example:
- **Single transaction:** All changes (order, inventory, shipping, loyalty, audit) commit together or roll back together
- **Explicit registration:** Service registers each modified object
- **Automatic ordering:** Unit of Work handles insert/update/delete order
- **Rollback on failure:** If inventory reservation fails, all prior changes roll back
  
  // All saves happen in one transaction
});
```

## When to use Unit of Work

Unit of Work justifies its cost when transaction coordination becomes complex:

**Use Unit of Work when:**

1. **Use cases modify 3+ domain objects:** Order + Inventory + Customer + AuditLog
2. **Transaction boundaries are non-trivial:** You need all-or-nothing semantics across multiple repositories
3. **Save order matters:** Foreign key constraints require inserts/updates in specific sequence
4. **Duplicate saves are costly:** Tracking which objects changed prevents unnecessary database writes
5. **Rollback logic is complex:** Partial failure requires coordinated rollback across multiple tables

**Signals you need Unit of Work:**
- Services manually track which objects to save: `const modifiedObjects: Order[] = []`
- Transaction management duplicated across service methods: every method calls `db.begin()`, `db.commit()`, `db.rollback()`
- Partial failures leave inconsistent state (order created but inventory not reserved)
- Foreign key constraint violations from incorrect save order
- Performance issues from saving objects that didn't change

**Don't use Unit of Work if:**

1. **Use cases touch single entities:** Simple CRUD with one object per operation
2. **ORM handles it automatically:** Many ORMs (TypeORM, Hibernate, Entity Framework) include built-in change tracking
3. **Transactions are trivial:** Single repository saves don't need coordination
4. **Stateless services:** If services don't accumulate changes (e.g., pure query operations), Unit of Work adds no value

**Unit of Work patterns:**

**1. Explicit registration (shown in worked example):**
```typescript
uow.registerNew(order);
uow.registerDirty(inventory);
await uow.commit();
```
- **Pros:** Clear what's tracked, no magic, predictable
- **Cons:** Manual tracking, easy to forget registration

**2. Automatic change tracking:**
```typescript
uow.attach(order);
order.addItem(item); // Change detected automatically
await uow.commit();
```
- **Pros:** No manual registration, fewer bugs
- **Cons:** Requires object snapshots, performance overhead, "magic" behavior

**3. Execute pattern (simplest):**
```typescript
await uow.execute(async () => {
  await orderRepo.save(order);
  await inventoryRepo.save(inventory);
});
```
- **Pros:** Clean API, clear transaction boundary
- **Cons:** Less control over commit timing

**Anti-patterns to avoid:**

**1. Nested Unit of Work:**

```typescript
// ❌ Bad: Nested transactions
await uow1.execute(async () => {
  await orderRepo.save(order);
  
  await uow2.execute(async () => { // Don't nest!
    await inventoryRepo.save(inventory);
  });
});
```

Transactions don't nest cleanly—use a single Unit of Work per use case.

**2. Long-lived Unit of Work:**

```typescript
// ❌ Bad: Unit of Work outlives use case
const uow = new UnitOfWork();
await uow.begin();

// ... many operations over time ...

await uow.commit(); // Transaction held open too long
```

Unit of Work should live only for duration of one use case—long transactions lock tables and hurt concurrency.

**3. Mixing manual saves with Unit of Work:**

```typescript
// ❌ Bad: Some saves inside UoW, some outside
await uow.execute(async () => {
  uow.registerNew(order);
  await inventoryRepo.save(inventory); // Bypasses UoW!
});
```

Either use Unit of Work for everything or nothing—mixing causes inconsistency.

## Key points

- **Unit of Work coordinates transactional writes** by maintaining a registry of new, modified, and deleted objects, then persisting all changes atomically within a single database transaction
- **Ensures atomicity:** all persistence operations succeed together or fail together, preventing partial updates that leave the system in an inconsistent state
- **Explicit registration pattern:** services call `registerNew()`, `registerDirty()`, `registerDeleted()` to track changes, then `commit()` to persist everything at once
- **Automatic change tracking variant:** some implementations snapshot objects on `attach()` and detect modifications automatically, reducing manual tracking at the cost of performance overhead
- **Execute pattern provides clean API:** `uow.execute(async () => { ... })` wraps work in transaction boundaries with automatic rollback on error
- **Handles save ordering:** Unit of Work can determine correct insert/update/delete sequence to satisfy foreign key constraints and avoid database errors
- **Prevents duplicate saves:** tracking which objects changed avoids unnecessary database writes for unmodified entities
- **Rollback on failure:** if any persistence operation fails, the entire transaction rolls back automatically, restoring database to pre-transaction state
- **Lives for one use case:** Unit of Work should be created at service method start, accumulate changes during execution, and commit/rollback at method end—long-lived transactions hurt concurrency
- **Trade-off: coordination complexity vs manual transaction management:** Unit of Work adds infrastructure and ceremony, but eliminates scattered transaction code and prevents subtle consistency bugs in multi-entity operations
- **Pairs with Repository:** repositories handle individual entity persistence; Unit of Work coordinates multi-entity transactions (see L35)

## Go deeper

- [L35 Repository: Abstracting Data Access](./L35-repository-abstracting-data-access.md) — Repositories work with Unit of Work to manage persistence
- [L34 Service Layer: Defining Application Boundaries](./L34-service-layer-defining-application-boundaries.md) — Services define transaction boundaries
- [S016](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S016-unit-of-work.md) — Martin Fowler on Unit of Work

---

*← [L36 Data Mapper: Separating Object and Schema](./L36-data-mapper-separating-object-and-schema.md)* · *[L38 Special Case: Localizing Edge-Case Handling](./L38-special-case-localizing-edge-case-handling.md) →*
