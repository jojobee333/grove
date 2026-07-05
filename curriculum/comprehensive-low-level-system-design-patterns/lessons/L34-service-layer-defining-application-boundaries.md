# Service Layer: Defining Application Boundaries

**Module**: M05 · Enterprise and Domain Patterns
**Type**: applied
**Estimated time**: 20 minutes
**Claim**: C3 from Strata synthesis

---

## Introduction

In any non-trivial application, multiple client types—web controllers, CLI commands, background jobs, mobile APIs, third-party integrations—need to invoke domain logic. Each client has its own concerns: HTTP request parsing, command-line argument validation, job scheduling, API authentication. Without a clear architectural boundary separating these presentation concerns from business logic, applications quickly devolve into tangled code where domain rules leak into controllers, transaction management scatters across multiple layers, and changing one client type inadvertently breaks others.

The Service Layer pattern establishes a well-defined boundary between your application's core logic and its external clients. It defines the application's API in terms of coarse-grained operations that represent complete use cases—"place order," "register user," "transfer funds"—rather than fine-grained entity manipulations. Services coordinate domain objects, manage transaction boundaries, enforce authorization, and provide a stable contract that remains consistent regardless of which client invokes them. This separation makes testing easier, supports multiple client types without code duplication, and clarifies where critical concerns like security and atomicity are enforced.

## The approach: defining application boundaries

The Service Layer defines your application's external API using **coarse-grained operations** that represent complete use cases. Each service method should accomplish a meaningful business goal from start to finish, handling all coordination, transaction management, and side effects.

**Example 1: Order placement with full coordination**

```typescript
interface PlaceOrderRequest {
  userId: string;
  items: { productId: string; quantity: number }[];
  shippingAddress: Address;
  paymentDetails: PaymentDetails;
}

interface PlaceOrderResult {
  orderId: string;
  totalAmount: number;
  estimatedDelivery: Date;
}

class OrderService {
  constructor(
    private orderRepo: OrderRepository,
    private inventoryService: InventoryService,
    private paymentGateway: PaymentGateway,
    private shippingService: ShippingService,
    private emailService: EmailService,
    private unitOfWork: UnitOfWork
  ) {}
  
  async placeOrder(request: PlaceOrderRequest): Promise<PlaceOrderResult> {
    return this.unitOfWork.execute(async () => {
      // 1. Create domain object
      const order = Order.create(request.userId, request.items);
      
      // 2. Coordinate with inventory
      const reserved = await this.inventoryService.reserve(request.items);
      if (!reserved) {
        throw new Error('Insufficient inventory');
      }
      
      // 3. Process payment
      const paymentResult = await this.paymentGateway.charge(
        order.getTotalAmount(),
        request.paymentDetails
      );
      
      if (!paymentResult.success) {
        await this.inventoryService.release(request.items);
        throw new Error('Payment failed');
      }
      
      order.markAsPaid(paymentResult.transactionId);
      
      // 4. Calculate shipping
      const delivery = await this.shippingService.estimateDelivery(
        request.shippingAddress
      );
      
      // 5. Persist order
      await this.orderRepo.save(order);
      
      // 6. Send confirmation (side effect)
      await this.emailService.sendOrderConfirmation(order);
      
      return {
        orderId: order.id,
        totalAmount: order.getTotalAmount(),
        estimatedDelivery: delivery.date
      };
    });
  }
}
```

**Example 2: User registration with authorization and validation**

```typescript
interface RegisterUserRequest {
  email: string;
  password: string;
  name: string;
  invitationCode?: string;
}

class UserService {
  constructor(
    private userRepo: UserRepository,
    private passwordHasher: PasswordHasher,
    private emailService: EmailService,
    private authorizationService: AuthorizationService,
    private invitationRepo: InvitationRepository
  ) {}
  
  async registerUser(request: RegisterUserRequest): Promise<User> {
    // Authorization check
    if (request.invitationCode) {
      const invitation = await this.invitationRepo.findByCode(request.invitationCode);
      if (!invitation || !invitation.isValid()) {
        throw new Error('Invalid invitation code');
      }
    } else if (!await this.authorizationService.isPublicRegistrationEnabled()) {
      throw new Error('Registration requires an invitation code');
    }
    
    // Validate uniqueness
    const existing = await this.userRepo.findByEmail(request.email);
    if (existing) {
      throw new Error('Email already registered');
    }
    
    // Create domain entity
    const user = User.create(
      request.email,
      this.passwordHasher.hash(request.password),
      request.name
    );
    
    // Persist
    await this.userRepo.save(user);
    
    // Mark invitation as used
    if (request.invitationCode) {
      const invitation = await this.invitationRepo.findByCode(request.invitationCode);
      invitation!.markAsUsed(user.id);
      await this.invitationRepo.save(invitation!);
    }
    
    // Side effect: send welcome email
    await this.emailService.sendWelcome(user);
    
    return user;
  }
}
```

**Example 3: Financial transfer with multi-entity coordination**

```typescript
interface TransferRequest {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  description: string;
}

class AccountService {
  constructor(
    private accountRepo: AccountRepository,
    private transactionRepo: TransactionRepository,
    private auditLog: AuditLog,
    private unitOfWork: UnitOfWork
  ) {}
  
  async transfer(request: TransferRequest): Promise<Transaction> {
    return this.unitOfWork.execute(async () => {
      // Retrieve both accounts
      const fromAccount = await this.accountRepo.findById(request.fromAccountId);
      const toAccount = await this.accountRepo.findById(request.toAccountId);
      
      if (!fromAccount || !toAccount) {
        throw new Error('Account not found');
      }
      
      // Execute transfer (domain logic)
      fromAccount.withdraw(request.amount);
      toAccount.deposit(request.amount);
      
      // Create transaction record
      const transaction = Transaction.create(
        request.fromAccountId,
        request.toAccountId,
        request.amount,
        request.description
      );
      
      // Persist changes
      await this.accountRepo.save(fromAccount);
      await this.accountRepo.save(toAccount);
      await this.transactionRepo.save(transaction);
      
      // Audit trail (compliance requirement)
      await this.auditLog.recordTransfer(transaction);
      
      return transaction;
    });
  }
}
```
```

## Service Layer responsibilities

1. **Application coordination**: Orchestrate multiple domain objects and services
2. **Transaction boundaries**: Define what happens in a single transaction
3. **Security and authorization**: Enforce access control before domain operations
4. **API contract**: Provide a stable interface to external clients

**NOT the Service Layer's job:**
- Domain logic (lives in domain objects or domain services)
- Presentation logic (lives in controllers or view models)
- Data access (lives in repositories)

## Coarse-grained operations

Service methods represent **complete use cases**, not fine-grained getters/setters.

**❌ Bad:** Fine-grained, chatty
```typescript
class OrderService {
  async getOrder(id: string): Promise<Order> { ... }
  async setOrderStatus(id: string, status: string) { ... }
  async addItem(orderId: string, item: OrderItem) { ... }
}

// Client code becomes a multi-step transaction
const order = await orderService.getOrder(orderId);
await orderService.addItem(orderId, newItem);
await orderService.setOrderStatus(orderId, 'modified');
```

**✅ Good:** Coarse-grained, complete use case
```typescript
class OrderService {
  async addItemToOrder(orderId: string, item: OrderItem): Promise<void> {
    const order = await this.orderRepo.findById(orderId);
    order.addItem(item); // Domain logic lives in Order
    await this.orderRepo.save(order);
  }
}
```

## Service Layer vs Domain Services

**Application Services** (Service Layer) coordinate use cases for external clients.

**Domain Services** handle domain logic that doesn't naturally fit in a single entity (e.g., transferring money between accounts).

```typescript
// Application Service: coordinates use case
class AccountApplicationService {
  async transferMoney(request: TransferRequest) {
    const fromAccount = await this.accountRepo.findById(request.fromId);
    const toAccount = await this.accountRepo.findById(request.toId);
    
    // Delegate to domain service
    this.transferService.transfer(fromAccount, toAccount, request.amount);
    
    await this.accountRepo.save(fromAccount);
    await this.accountRepo.save(toAccount);
  }
}

// Domain Service: encapsulates domain logic
class MoneyTransferService {
  transfer(from: Account, to: Account, amount: Money) {
    if (from.balance.isLessThan(amount)) {
      throw new Error('Insufficient funds');
    }
    from.debit(amount);
    to.credit(amount);
  }
}
```

## Worked example: Multi-channel booking system

Consider a booking system that must support web, mobile, and call-center channels. Each channel has different client concerns—but all share the same business logic. The Service Layer provides a unified API.

**Domain entities:**

```typescript
class Reservation {
  private status: ReservationStatus = ReservationStatus.Pending;
  
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly resourceId: string,
    public readonly startTime: Date,
    public readonly endTime: Date,
    public readonly attendeeCount: number
  ) {
    this.validateTimeSlot();
  }
  
  private validateTimeSlot(): void {
    if (this.endTime <= this.startTime) {
      throw new Error('End time must be after start time');
    }
    
    const duration = this.endTime.getTime() - this.startTime.getTime();
    const minDuration = 30 * 60 * 1000; // 30 minutes
    
    if (duration < minDuration) {
      throw new Error('Minimum reservation duration is 30 minutes');
    }
  }
  
  confirm(): void {
    if (this.status !== ReservationStatus.Pending) {
      throw new Error(`Cannot confirm reservation with status: ${this.status}`);
    }
    this.status = ReservationStatus.Confirmed;
  }
  
  cancel(): void {
    if (this.status === ReservationStatus.Cancelled) {
      throw new Error('Reservation already cancelled');
    }
    this.status = ReservationStatus.Cancelled;
  }
  
  getStatus(): ReservationStatus {
    return this.status;
  }
}

enum ReservationStatus {
  Pending = 'pending',
  Confirmed = 'confirmed',
  Cancelled = 'cancelled'
}
```

**Service Layer (used by all clients):**

```typescript
interface CreateReservationRequest {
  userId: string;
  resourceId: string;
  startTime: Date;
  endTime: Date;
  attendeeCount: number;
}

class ReservationService {
  constructor(
    private reservationRepo: ReservationRepository,
    private resourceRepo: ResourceRepository,
    private availabilityChecker: AvailabilityChecker,
    private notificationService: NotificationService,
    private authorizationService: AuthorizationService,
    private unitOfWork: UnitOfWork
  ) {}
  
  async createReservation(
    request: CreateReservationRequest,
    actor: User
  ): Promise<Reservation> {
    return this.unitOfWork.execute(async () => {
      // Authorization: can this user make reservations?
      if (!await this.authorizationService.canMakeReservation(actor)) {
        throw new Error('User not authorized to make reservations');
      }
      
      // Validate resource exists
      const resource = await this.resourceRepo.findById(request.resourceId);
      if (!resource) {
        throw new Error('Resource not found');
      }
      
      // Check capacity
      if (request.attendeeCount > resource.capacity) {
        throw new Error(`Resource capacity is ${resource.capacity}`);
      }
      
      // Check availability
      const isAvailable = await this.availabilityChecker.isAvailable(
        request.resourceId,
        request.startTime,
        request.endTime
      );
      
      if (!isAvailable) {
        throw new Error('Resource not available for selected time slot');
      }
      
      // Create reservation (domain logic)
      const reservation = new Reservation(
        generateId(),
        request.userId,
        request.resourceId,
        request.startTime,
        request.endTime,
        request.attendeeCount
      );
      
      reservation.confirm();
      
      // Persist
      await this.reservationRepo.save(reservation);
      
      // Send notifications
      await this.notificationService.sendReservationConfirmation(
        reservation,
        actor.email
      );
      
      return reservation;
    });
  }
  
  async cancelReservation(
    reservationId: string,
    actor: User
  ): Promise<void> {
    return this.unitOfWork.execute(async () => {
      const reservation = await this.reservationRepo.findById(reservationId);
      
      if (!reservation) {
        throw new Error('Reservation not found');
      }
      
      // Authorization: can this user cancel this reservation?
      const canCancel = await this.authorizationService.canCancelReservation(
        actor,
        reservation
      );
      
      if (!canCancel) {
        throw new Error('Not authorized to cancel this reservation');
      }
      
      // Domain logic
      reservation.cancel();
      
      // Persist
      await this.reservationRepo.save(reservation);
      
      // Notify
      await this.notificationService.sendCancellationNotice(reservation);
    });
  }
}
```

**Client adapters (each uses the same service):**

```typescript
// Web controller
class ReservationController {
  constructor(private reservationService: ReservationService) {}
  
  async createReservation(req: HttpRequest, res: HttpResponse) {
    try {
      const actor = await this.authenticateRequest(req);
      const request = this.parseCreateRequest(req.body);
      
      const reservation = await this.reservationService.createReservation(
        request,
        actor
      );
      
      res.json({ success: true, reservationId: reservation.id });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

// CLI command
class CreateReservationCommand {
  constructor(private reservationService: ReservationService) {}
  
  async execute(args: string[]) {
    const actor = await this.getCurrentUser();
    const request = this.parseArgs(args);
    
    const reservation = await this.reservationService.createReservation(
      request,
      actor
    );
    
    console.log(`Reservation created: ${reservation.id}`);
  }
}

// Background job (automated reminders)
class SendReservationRemindersJob {
  constructor(
    private reservationRepo: ReservationRepository,
    private notificationService: NotificationService
  ) {}
  
  async run() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const reservations = await this.reservationRepo.findUpcoming(tomorrow);
    
    for (const reservation of reservations) {
      await this.notificationService.sendReminder(reservation);
    }
  }
}
```

In this example:
- **Service Layer** owns business logic: authorization, validation, coordination, transaction boundaries
- **Web, CLI, and background jobs** adapt their specific concerns (HTTP, command parsing, scheduling) to call the same service methods
- **No duplication:** all clients share authorization, validation, and coordination logic
- **Testing:** service can be tested once; clients test only their adaptation logic

## When to use Service Layer

Service Layer justifies its cost when you have measurable indicators of boundary complexity:

**Use Service Layer when:**

1. **Multiple client types exist or are planned:** Web + mobile + CLI + third-party API
2. **Transaction boundaries span multiple repositories:** Order creation requires updating inventory, customer balance, and audit log
3. **Authorization must be centralized:** Access control rules shouldn't scatter across controllers
4. **Coordination logic is non-trivial:** Use cases require orchestrating 3+ domain objects or external services
5. **Domain objects don't naturally own the operation:** "Generate monthly report" doesn't belong to any single entity

**Signals you need Service Layer:**
- Duplicate coordination logic across controllers, CLI commands, and background jobs
- Transaction management scattered throughout presentation layer
- Authorization checks duplicated in multiple places
- Testing requires spinning up web server or CLI parser to exercise business logic
- Changing one client type breaks others due to shared, scattered logic

**Don't use Service Layer if:**

1. **System is extremely simple:** Single-page CRUD app with no coordination
2. **Only one client will ever exist:** Internal admin tool with web-only access
3. **Presentation layer can coordinate directly:** In small Rails/Django apps, controllers can orchestrate domain objects without a service layer

**Anti-patterns to avoid:**

**1. Fine-grained, chatty services:**

```typescript
// ❌ Bad: Fine-grained operations force multi-step transactions in client
class OrderService {
  async getOrder(id: string): Promise<Order> { ... }
  async setOrderStatus(id: string, status: string) { ... }
  async addItem(orderId: string, item: OrderItem) { ... }
}

// Client must coordinate (loses atomicity)
const order = await orderService.getOrder(orderId);
await orderService.addItem(orderId, newItem);
await orderService.setOrderStatus(orderId, 'modified');
// What if addItem succeeds but setOrderStatus fails?
```

```typescript
// ✅ Good: Coarse-grained operation ensures atomicity
class OrderService {
  async addItemToOrder(orderId: string, item: OrderItem): Promise<void> {
    return this.unitOfWork.execute(async () => {
      const order = await this.orderRepo.findById(orderId);
      order.addItem(item); // Domain logic enforces invariants
      await this.orderRepo.save(order);
    });
  }
}
```

**2. Service methods that leak domain logic:**

Services should coordinate, not contain business rules. If your service has complex conditionals, consider moving that logic into domain objects.

**3. Services directly exposing repositories:**

```typescript
// ❌ Bad: Exposes repository, breaks encapsulation
class OrderService {
  getRepository(): OrderRepository {
    return this.orderRepo;
  }
}

// Clients bypass service layer
const repo = orderService.getRepository();
const order = await repo.findById(id);
```

## Key points

- **Service Layer defines application boundaries** with coarse-grained operations representing complete use cases ("place order", "register user") rather than fine-grained entity manipulations ("set status", "add item")
- **Services coordinate but don't own domain logic:** they orchestrate domain objects, manage transactions, enforce authorization, and handle side effects—but complex business rules live in domain entities
- **Application Services vs Domain Services:** Application Services expose use cases to external clients; Domain Services encapsulate domain logic that doesn't naturally fit in a single entity (e.g., MoneyTransferService coordinates two Account objects)
- **Transaction boundaries are explicit:** Service methods define what succeeds or fails atomically, typically using Unit of Work to ensure all-or-nothing persistence
- **Authorization lives at the service boundary:** checking permissions before domain operations ensures security rules are centralized and consistently enforced
- **Coarse-grained operations prevent client coordination errors:** a single service method should complete an entire business goal, avoiding multi-step client transactions that can leave partial state
- **Enables multiple client types without duplication:** web controllers, CLI commands, background jobs, and third-party APIs all invoke the same service methods, sharing authorization, validation, and coordination logic
- **Trade-off: additional indirection:** Service Layer adds a layer between clients and domain, which can feel like over-engineering in trivial systems but pays dividends as client diversity and coordination complexity grow
- **Testing benefits:** services can be tested with mocked repositories and gateways, exercising complete use cases without HTTP infrastructure or presentation concerns

## Go deeper

- [L37 Unit of Work: Coordinating Transactional Writes](./L37-unit-of-work-coordinating-transactional-writes.md) — Managing transaction boundaries
- [L35 Repository: Abstracting Data Access](./L35-repository-abstracting-data-access.md) — How services retrieve domain objects
- [S008](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S008-fowler-catalog.md) — Fowler's enterprise pattern catalog

---

*← [L33 Domain Logic Organization: Service vs Domain](./L33-domain-logic-organization-service-vs-domain.md)* · *[L35 Repository: Abstracting Data Access](./L35-repository-abstracting-data-access.md) →*
