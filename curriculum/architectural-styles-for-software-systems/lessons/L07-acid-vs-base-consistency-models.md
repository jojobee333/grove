# ACID vs. BASE: Consistency Models Across Architectural Styles

**Module**: M05 · Data Consistency Patterns
**Type**: applied
**Estimated time**: 30 minutes
**Claim**: C4 from Strata synthesis

---

## The core idea

Architectural styles enable fundamentally different data consistency guarantees:

**Monolithic and layered architectures** naturally support **ACID** (Atomicity, Consistency, Isolation, Durability) via shared databases. All components access the same database, so transactions either fully succeed or fully fail—simple to reason about, familiar programming model.

**Distributed architectures** (microservices, event-driven) push systems toward **BASE** (Basically Available, Soft state, Eventual consistency). Each service owns its data (data autonomy principle), preventing ACID transactions across service boundaries. Systems become eventually consistent via async patterns (Saga, event sourcing), which are **significantly harder to implement correctly** than database ACID transactions.

Chris Richardson's "dark matter forces" framework identifies this tradeoff: **"prefer ACID over BASE" is a force favoring monolithic architecture**. If your domain requires strong consistency (financial transactions, inventory management, order processing), distributed architectures add significant complexity without delivering proportional value.

## Why it matters

**Consistency complexity is often underestimated in microservices adoption.** Teams see the benefits (team autonomy, independent scaling) but miss the data consistency cost. Eventual consistency is hard—you must handle:
- **Partial failures** (service A commits, service B fails—how to rollback A?)
- **Compensating transactions** (undo committed work when later step fails)
- **Idempotency** (retry-safe operations—what if retry executes twice?)
- **Debugging async flows** (transaction spans multiple services over time)

This lesson gives you a **decision framework**: if strong consistency is required, recognize that distributed architectures impose complexity tax. If eventual consistency is tolerable, distributed architectures are viable.

## ACID: Strong consistency via shared database

**ACID guarantees**:
- **Atomicity**: Transaction either fully succeeds or fully fails (no partial state)
- **Consistency**: Database remains in valid state (constraints enforced)
- **Isolation**: Concurrent transactions don't interfere (serializable execution)
- **Durability**: Committed data persists (survives crashes)

### Example: E-commerce order placement (monolithic with shared DB)

```sql
BEGIN TRANSACTION;

-- Deduct inventory
UPDATE products SET quantity = quantity - 1 WHERE id = 'PROD123';

-- Create order
INSERT INTO orders (user_id, product_id, amount) VALUES (42, 'PROD123', 99.99);

-- Charge payment
INSERT INTO payments (order_id, amount, status) VALUES (LAST_INSERT_ID(), 99.99, 'charged');

COMMIT; -- Atomicity: All three steps succeed or all roll back
```

**Reasoning**:
- If payment fails, entire transaction rolls back—inventory not deducted, order not created
- Database guarantees consistency—can't have order without inventory deduction
- **Simple programming model**: Write transaction, database handles consistency

**Monolithic context**: All components (inventory, orders, payments) share same database, so ACID transactions work naturally.

---

## BASE: Eventual consistency via distributed transactions

**BASE characteristics**:
- **Basically Available**: System remains available even during partial failures
- **Soft state**: State may change without input (async updates propagating)
- **Eventual consistency**: System eventually becomes consistent, but may be temporarily inconsistent

### Example: Same order placement in microservices (distributed with data autonomy)

**Microservices architecture**:
- **Inventory Service**: Owns `products` table, manages inventory
- **Order Service**: Owns `orders` table, creates orders
- **Payment Service**: Owns `payments` table, charges customers

**Cannot use ACID transaction across services** (each service has its own database).

---

### Saga Pattern: Distributed transaction via compensating actions

**Orchestration-based Saga** (order service coordinates):

```javascript
async function placeOrder(userId, productId, amount) {
    const sagaId = generateSagaId();
    
    try {
        // Step 1: Reserve inventory
        const inventoryReserved = await inventoryService.reserve(productId, sagaId);
        if (!inventoryReserved) throw new Error('Out of stock');
        
        // Step 2: Create order
        const order = await orderService.create(userId, productId, amount, sagaId);
        
        // Step 3: Charge payment
        const paymentCharged = await paymentService.charge(order.id, amount, sagaId);
        if (!paymentCharged) throw new Error('Payment failed');
        
        // Success - commit Saga
        await inventoryService.confirmReservation(sagaId);
        return order;
        
    } catch (error) {
        // Failure - compensate (undo committed steps)
        await inventoryService.cancelReservation(sagaId); // Undo step 1
        await orderService.cancel(sagaId); // Undo step 2
        throw error;
    }
}
```

**Compensating transaction** (`cancelReservation`):
```javascript
async function cancelReservation(sagaId) {
    // Undo inventory reservation - return quantity to available pool
    await db.query('UPDATE products SET reserved_quantity = reserved_quantity - 1 WHERE saga_id = ?', [sagaId]);
    await db.query('DELETE FROM inventory_reservations WHERE saga_id = ?', [sagaId]);
}
```

---

**Complexity introduced**:
1. **Compensating transactions required** for each Saga step—must implement undo logic manually
2. **Partial failure handling**—what if inventory confirmed but payment service is down? System in inconsistent state temporarily.
3. **Idempotency required**—what if network retry causes `reserve()` to execute twice? Must detect and deduplicate.
4. **Eventual consistency window**—between Saga start and completion, system is inconsistent (inventory reserved but order not confirmed)
5. **Debugging**—Saga spans multiple services over time, harder to trace than single ACID transaction

**ACID version**: Single `BEGIN TRANSACTION ... COMMIT` block, database handles all of this.

---

## When to accept eventual consistency cost

**BASE is appropriate when**:
- **Domain tolerates eventual consistency** (social media feeds, recommendation systems, analytics dashboards)—temporary inconsistency doesn't violate business rules
- **Scale demands distributed architecture** (Netflix: 1B+ calls/day)—ACID doesn't scale to this level, eventual consistency trade-off justified
- **Availability more important than consistency** (system must stay up during partial failures, even if temporarily inconsistent)

**ACID is simpler when**:
- **Domain requires strong consistency** (financial transactions, inventory management, order processing)—temporary inconsistency violates business rules (can't show product as available if inventory is actually 0)
- **Scale doesn't demand distributed architecture** (most systems don't have Netflix's scale)—complexity of Saga pattern not justified
- **Team lacks distributed systems expertise**—implementing Saga correctly is hard, ACID is familiar

---

## Decision framework

| Domain Characteristic | Recommended Approach | Rationale |
|-----------------------|---------------------|-----------|
| **Financial transactions** (money transfer, payment processing) | ACID (monolithic or shared database) | Consistency violation is unacceptable (can't deduct sender's balance without crediting receiver) |
| **Inventory management** (e-commerce stock, reservation systems) | ACID (monolithic or shared database) | Temporary inconsistency creates customer experience problems (selling out-of-stock items) |
| **Social media feeds** (timeline updates, follower counts) | BASE (microservices or event-driven) | Temporary inconsistency tolerable (follower count off by a few for a second is acceptable) |
| **Analytics dashboards** (metrics, reporting) | BASE (event-driven) | Eventual consistency acceptable (dashboard showing stale data for a minute is fine) |
| **Order processing** (multi-step workflows) | **ACID if possible**, Saga if scale demands | Consistency is important, but Saga complexity justified at high scale |

---

## Key points

- **Monolithic and layered architectures naturally support ACID** via shared databases—simple programming model, familiar transaction semantics
- **Distributed architectures force eventual consistency (BASE)**—data autonomy prevents ACID transactions across services, requires Saga pattern or event sourcing
- **Saga pattern adds significant complexity**: compensating transactions, idempotency, partial failure handling, eventual consistency window, harder debugging
- **Decision rule**: If domain requires strong consistency (financial, inventory), distributed complexity is high cost—monolithic with ACID is simpler unless scale absolutely demands distributed

## Go deeper

- [S001: Microservices Pattern](../../research/architectural-styles-for-software-systems/01-sources/web/S001-microservices-pattern.md) — Chris Richardson on "dark matter forces" (prefer ACID over BASE) and Saga pattern
- [S002: Microsoft Azure Architecture Styles](../../research/architectural-styles-for-software-systems/01-sources/web/S002-microsoft-azure-architecture-styles.md) — Data autonomy principle in microservices
- [S005: Event-Driven Architecture](../../research/architectural-styles-for-software-systems/01-sources/web/S005-azure-event-driven-architecture.md) — Eventual consistency patterns in event-driven systems

---

*← [Previous lesson](./L06-client-server-centralization-tradeoffs.md)*
