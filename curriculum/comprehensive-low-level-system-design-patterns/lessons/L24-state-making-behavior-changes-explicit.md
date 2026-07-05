# State: Making Behavior Changes Explicit

**Module**: M04 · Behavioral Patterns  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C4 — Behavioral patterns make coordination explicit and testable by reifying time and collaboration

---

## The situation

You're building a TCP connection handler. A TCP connection has states:
- **Closed**: no connection
- **Listen**: waiting for incoming connection
- **Established**: connected and transferring data
- **Closing**: shutting down gracefully

Each state allows different operations:
- In **Closed** state: you can call `open()` to transition to **Listen**
- In **Listen** state: you can call `accept()` to transition to **Established**
- In **Established** state: you can call `send()` and `receive()`, or `close()` to transition to **Closing**
- In **Closing** state: only `finalize()` is allowed to transition back to **Closed**

Your first instinct: use a state enum and conditional logic:

```typescript
enum ConnectionState {
  CLOSED,
  LISTEN,
  ESTABLISHED,
  CLOSING,
}

class TcpConnection {
  private state: ConnectionState = ConnectionState.CLOSED;

  open(): void {
    if (this.state === ConnectionState.CLOSED) {
      this.state = ConnectionState.LISTEN;
      console.log("Listening for connections");
    } else {
      throw new Error("Cannot open: not in CLOSED state");
    }
  }

  accept(): void {
    if (this.state === ConnectionState.LISTEN) {
      this.state = ConnectionState.ESTABLISHED;
      console.log("Connection established");
    } else {
      throw new Error("Cannot accept: not in LISTEN state");
    }
  }

  send(data: string): void {
    if (this.state === ConnectionState.ESTABLISHED) {
      console.log(`Sending: ${data}`);
    } else {
      throw new Error("Cannot send: not in ESTABLISHED state");
    }
  }

  close(): void {
    if (this.state === ConnectionState.ESTABLISHED) {
      this.state = ConnectionState.CLOSING;
      console.log("Closing connection");
    } else {
      throw new Error("Cannot close: not in ESTABLISHED state");
    }
  }
}
```

This works for small state machines. But as the state machine grows, the conditionals multiply. Every method checks `if (this.state === ...)`. You end up with:
- **Scattered logic**: state-specific behavior is spread across many methods
- **Fragile transitions**: adding a new state means updating every method
- **Unclear constraints**: which methods are valid in which states? You have to read all the if-statements to find out

The State pattern solves this: **turn each state into a class**. Each state class knows which operations are valid and how to transition to the next state. The connection delegates to the current state object.

---

## The approach

The State pattern has three parts:

1. **Context**: the object whose behavior changes (e.g., `TcpConnection`)
2. **State interface**: defines methods for all possible operations
3. **Concrete states**: classes that implement the state interface, each representing a different state

Here's the TCP example refactored with the State pattern:

```typescript
// State interface: all operations
interface ConnectionState {
  open(context: TcpConnection): void;
  accept(context: TcpConnection): void;
  send(context: TcpConnection, data: string): void;
  close(context: TcpConnection): void;
  finalize(context: TcpConnection): void;
  getName(): string;
}

// Base class with default "invalid operation" behavior
abstract class BaseConnectionState implements ConnectionState {
  open(context: TcpConnection): void {
    this.invalidOperation("open");
  }
  accept(context: TcpConnection): void {
    this.invalidOperation("accept");
  }
  send(context: TcpConnection, data: string): void {
    this.invalidOperation("send");
  }
  close(context: TcpConnection): void {
    this.invalidOperation("close");
  }
  finalize(context: TcpConnection): void {
    this.invalidOperation("finalize");
  }
  abstract getName(): string;

  private invalidOperation(operation: string): void {
    throw new Error(
      `Cannot ${operation} in ${this.getName()} state`
    );
  }
}

// Concrete state: Closed
class ClosedState extends BaseConnectionState {
  open(context: TcpConnection): void {
    console.log("Opening connection...");
    context.setState(new ListenState());
  }

  getName(): string {
    return "CLOSED";
  }
}

// Concrete state: Listen
class ListenState extends BaseConnectionState {
  accept(context: TcpConnection): void {
    console.log("Accepting connection...");
    context.setState(new EstablishedState());
  }

  getName(): string {
    return "LISTEN";
  }
}

// Concrete state: Established
class EstablishedState extends BaseConnectionState {
  send(context: TcpConnection, data: string): void {
    console.log(`Sending: ${data}`);
  }

  close(context: TcpConnection): void {
    console.log("Closing connection...");
    context.setState(new ClosingState());
  }

  getName(): string {
    return "ESTABLISHED";
  }
}

// Concrete state: Closing
class ClosingState extends BaseConnectionState {
  finalize(context: TcpConnection): void {
    console.log("Finalizing shutdown...");
    context.setState(new ClosedState());
  }

  getName(): string {
    return "CLOSING";
  }
}

// Context: delegates to current state
class TcpConnection {
  private state: ConnectionState = new ClosedState();

  setState(newState: ConnectionState): void {
    console.log(`State transition: ${this.state.getName()} -> ${newState.getName()}`);
    this.state = newState;
  }

  open(): void {
    this.state.open(this);
  }

  accept(): void {
    this.state.accept(this);
  }

  send(data: string): void {
    this.state.send(this, data);
  }

  close(): void {
    this.state.close(this);
  }

  finalize(): void {
    this.state.finalize(this);
  }

  getStateName(): string {
    return this.state.getName();
  }
}
```

Usage:

```typescript
const conn = new TcpConnection();

conn.open();           // State transition: CLOSED -> LISTEN
conn.accept();         // State transition: LISTEN -> ESTABLISHED
conn.send("Hello");    // Sending: Hello
conn.send("World");    // Sending: World
conn.close();          // State transition: ESTABLISHED -> CLOSING
conn.finalize();       // State transition: CLOSING -> CLOSED

// Try invalid operation:
try {
  conn.send("Oops");   // Throws: Cannot send in CLOSED state
} catch (error) {
  console.error(error.message);
}
```

Notice what this buys you:
- **Localized state logic**: all behavior for a state is in one class
- **Explicit transitions**: state transitions are visible (`setState(new ListenState())`)
- **Easy to extend**: add a new state by creating a new state class — no need to touch existing states
- **Clear constraints**: looking at a state class, you can immediately see which operations are valid

The tradeoff: you've added classes. For a 4-state machine, you now have 5 classes (1 context + 4 states). For simple state machines with only 2-3 states and few operations, this is overkill.

---

## Worked example

Let's build an **order workflow** for an e-commerce system. An order progresses through states:
1. **Pending**: just created, payment not yet processed
2. **Paid**: payment confirmed, ready to ship
3. **Shipped**: on its way to customer
4. **Delivered**: customer received it
5. **Cancelled**: order was cancelled (can only cancel from Pending or Paid states)

Each state allows different operations:
- **Pending**: `pay()` or `cancel()`
- **Paid**: `ship()` or `cancel()`
- **Shipped**: `deliver()`
- **Delivered**: `refund()` (transitions back to a refund state, not shown here for brevity)
- **Cancelled**: no further transitions

```typescript
interface OrderState {
  pay(context: Order): void;
  ship(context: Order): void;
  deliver(context: Order): void;
  cancel(context: Order): void;
  refund(context: Order): void;
  getName(): string;
}

abstract class BaseOrderState implements OrderState {
  pay(context: Order): void {
    this.invalid("pay");
  }
  ship(context: Order): void {
    this.invalid("ship");
  }
  deliver(context: Order): void {
    this.invalid("deliver");
  }
  cancel(context: Order): void {
    this.invalid("cancel");
  }
  refund(context: Order): void {
    this.invalid("refund");
  }
  abstract getName(): string;

  private invalid(operation: string): void {
    throw new Error(`Cannot ${operation} order in ${this.getName()} state`);
  }
}

class PendingState extends BaseOrderState {
  pay(context: Order): void {
    console.log("Processing payment...");
    context.setState(new PaidState());
  }

  cancel(context: Order): void {
    console.log("Cancelling order...");
    context.setState(new CancelledState());
  }

  getName(): string {
    return "PENDING";
  }
}

class PaidState extends BaseOrderState {
  ship(context: Order): void {
    console.log("Shipping order...");
    context.setState(new ShippedState());
  }

  cancel(context: Order): void {
    console.log("Refunding payment and cancelling...");
    context.setState(new CancelledState());
  }

  getName(): string {
    return "PAID";
  }
}

class ShippedState extends BaseOrderState {
  deliver(context: Order): void {
    console.log("Order delivered!");
    context.setState(new DeliveredState());
  }

  getName(): string {
    return "SHIPPED";
  }
}

class DeliveredState extends BaseOrderState {
  refund(context: Order): void {
    console.log("Processing refund...");
    // Transition to refund state (not shown)
  }

  getName(): string {
    return "DELIVERED";
  }
}

class CancelledState extends BaseOrderState {
  getName(): string {
    return "CANCELLED";
  }
}

class Order {
  private state: OrderState = new PendingState();
  private orderId: string;

  constructor(orderId: string) {
    this.orderId = orderId;
  }

  setState(newState: OrderState): void {
    console.log(
      `Order ${this.orderId}: ${this.state.getName()} -> ${newState.getName()}`
    );
    this.state = newState;
  }

  pay(): void {
    this.state.pay(this);
  }

  ship(): void {
    this.state.ship(this);
  }

  deliver(): void {
    this.state.deliver(this);
  }

  cancel(): void {
    this.state.cancel(this);
  }

  refund(): void {
    this.state.refund(this);
  }

  getStatus(): string {
    return this.state.getName();
  }
}
```

Usage:

```typescript
const order1 = new Order("ORD-001");

order1.pay();       // Order ORD-001: PENDING -> PAID
order1.ship();      // Order ORD-001: PAID -> SHIPPED
order1.deliver();   // Order ORD-001: SHIPPED -> DELIVERED

const order2 = new Order("ORD-002");

order2.pay();       // Order ORD-002: PENDING -> PAID
order2.cancel();    // Refunding payment and cancelling...
                    // Order ORD-002: PAID -> CANCELLED

const order3 = new Order("ORD-003");

try {
  order3.ship();    // Throws: Cannot ship order in PENDING state
} catch (error) {
  console.error(error.message);
}

order3.cancel();    // Order ORD-003: PENDING -> CANCELLED
```

This design makes the workflow **explicit and testable**:
- Each state class can be unit tested in isolation
- Adding a new state (e.g., "PartiallyShipped") means creating one new class — no need to modify existing states
- State transition logic is localized — looking at `PaidState`, you immediately see it can transition to `ShippedState` or `CancelledState`

**State vs. Strategy**:

State looks similar to Strategy (both use polymorphism to vary behavior). The difference:
- **Strategy**: the client chooses which strategy to use, and strategies are typically stateless and interchangeable
- **State**: the context's behavior depends on its internal state, and states manage their own transitions

In State, the state objects themselves decide when to transition to another state (`context.setState(new NextState())`). In Strategy, the client swaps strategies explicitly.

---

## When to use it

**Use State when:**
- An object's behavior **depends on its state** and changes at runtime
- You have **conditional logic that checks state** scattered across many methods
- **State transitions** are complex or need to be explicit and auditable
- You're modeling **workflows**, **protocols**, or **UI navigation** with clear states

**Skip State when:**
- You have only **2-3 states** with simple transitions (a simple enum and if-statements are fine)
- **State behavior doesn't vary much** — the object does mostly the same thing in all states
- **Transitions are rare** — if state changes once at initialization and never again, you don't need State

**Common variations:**
- **Hierarchical state machines**: states can have sub-states (e.g., "Paid" state has sub-states "PaymentPending" and "PaymentConfirmed")
- **State machines with guards**: transitions require conditions to be met (e.g., can only ship if inventory is available)
- **State machines with entry/exit actions**: states perform actions when entered or exited

**Common gotchas:**
- **State explosion**: too many states leads to too many classes
- **Shared state**: if states need access to context data, you either pass the context to every method (as shown above) or give states direct access to context fields (tight coupling)
- **Thread safety**: if multiple threads can trigger state transitions, you need synchronization

---

## Key points

- State **turns each state into a class** so that state-specific behavior is localized
- The context delegates operations to the **current state object**
- States manage their own **transitions** by calling `context.setState(newState)`
- Use it when **conditional state logic is scattered** across many methods or when **state transitions need to be explicit**
- Skip it when you have **simple state machines** with only 2-3 states

---

## Go deeper

- [Gang of Four: State pattern](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/gang-of-four-design-patterns.md)
- [Fowler: State Machine](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/martin-fowler-state-machine.md)
- [XState documentation](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/xstate-docs.md) (state machines for JavaScript)

---

*← [L23: Observer](L23-observer-notifying-dependents-of-state-changes.md) · [L25: Strategy](L25-strategy-encapsulating-algorithms.md) →*
