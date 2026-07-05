# Coordination Pressure: Making Time and Collaboration Explicit

**Module**: M04 · Behavioral Patterns: Managing Coordination and Responsibility  
**Type**: foundation  
**Estimated time**: 55 minutes  
**Claim**: C4 from Strata synthesis

---

## The situation

You've learned how creational patterns manage object creation and structural patterns manage object relationships. But there's a third category of pressure that's harder to see: **coordination pressure**.

Consider these scenarios:

**Scenario 1: UI Update Chain**
```typescript
class UserProfile {
  updateEmail(newEmail: string) {
    this.email = newEmail;
    // Now what? The header needs to update. The sidebar needs to update.
    // The email preferences panel needs to update.
    // Do we call them all directly?
    this.header.updateEmail(newEmail);
    this.sidebar.updateEmail(newEmail);
    this.emailPrefsPanel.updateEmail(newEmail);
  }
}
```

**Problem**: `UserProfile` knows too much. Every time you add a new component that displays the email, you have to modify `updateEmail()`.

**Scenario 2: State-Dependent Behavior**
```typescript
class Document {
  private state: string = 'draft';
  
  save() {
    if (this.state === 'draft') {
      // Save to local storage
      this.saveToLocalStorage();
    } else if (this.state === 'pending-review') {
      // Save and notify reviewers
      this.saveToLocalStorage();
      this.notifyReviewers();
    } else if (this.state === 'published') {
      // Error: can't edit published docs
      throw new Error('Cannot save published document');
    } else if (this.state === 'archived') {
      // Error: can't edit archived docs
      throw new Error('Cannot save archived document');
    }
  }
  
  publish() {
    if (this.state === 'draft') {
      throw new Error('Cannot publish draft - needs review');
    } else if (this.state === 'pending-review') {
      this.state = 'published';
      this.notifySubscribers();
    } else if (this.state === 'published') {
      throw new Error('Already published');
    }
    // ... more conditionals
  }
}
```

**Problem**: Every method has the same if-else chain. Adding a new state means updating every method. The state logic is scattered.

**Scenario 3: Algorithm Selection**
```typescript
class DataCompressor {
  compress(data: string, algorithm: string): string {
    if (algorithm === 'gzip') {
      // gzip implementation
      return this.gzipCompress(data);
    } else if (algorithm === 'brotli') {
      // brotli implementation
      return this.brotliCompress(data);
    } else if (algorithm === 'lz4') {
      // lz4 implementation
      return this.lz4Compress(data);
    } else {
      throw new Error('Unknown algorithm');
    }
  }
  
  private gzipCompress(data: string): string { /* ... */ return data; }
  private brotliCompress(data: string): string { /* ... */ return data; }
  private lz4Compress(data: string): string { /* ... */ return data; }
}
```

**Problem**: Adding a new compression algorithm means modifying the `compress()` method. Algorithms aren't interchangeable objects — they're hardcoded branches.

These are all examples of **coordination pressure**: when objects need to work together across time or events in ways that create tight coupling.

## What is coordination pressure?

**Coordination pressure** appears when:

1. **Objects need to notify each other** without knowing who needs to be notified
2. **Behavior changes based on state** and the state logic is scattered across methods
3. **Different algorithms need to be interchangeable** but are implemented as branches
4. **Operations need to be treated as data** (queued, logged, undone) but are just method calls
5. **A process has steps that vary** but the overall structure is the same

Behavioral patterns address these pressures by making **coordination explicit**:

- **Observer**: Makes "who needs to know" explicit
- **State**: Makes state-dependent behavior explicit
- **Strategy**: Makes algorithm choice explicit
- **Command**: Makes operations as objects explicit
- **Template Method**: Makes process structure explicit
- **Chain of Responsibility**: Makes request handling explicit
- **Mediator**: Makes object interactions explicit
- **Memento**: Makes object state snapshots explicit
- **Iterator**: Makes traversal explicit
- **Visitor**: Makes operations on structures explicit

## The core idea: Time and collaboration as first-class concepts

Most code treats time and collaboration **implicitly**:

```typescript
// Implicit coordination: direct calls
class Button {
  click() {
    this.analytics.track('button_clicked');
    this.logger.log('Button clicked');
    this.ui.showSpinner();
    this.api.sendRequest();
  }
}
```

**Problem**: `Button` knows about four other objects. If you add a fifth listener, you modify `Button`. If you remove analytics, you modify `Button`. The coordination is **hardcoded**.

Behavioral patterns make coordination **explicit**:

```typescript
// Explicit coordination: event system
type ClickListener = () => void;

class Button {
  private listeners: ClickListener[] = [];
  
  onClick(listener: ClickListener) {
    this.listeners.push(listener);
  }
  
  click() {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

// Setup: wire collaborators
const button = new Button();
button.onClick(() => analytics.track('button_clicked'));
button.onClick(() => logger.log('Button clicked'));
button.onClick(() => ui.showSpinner());
button.onClick(() => api.sendRequest());
```

**What changed?**

- `Button` doesn't know **who** listens — just that listeners exist
- Adding/removing listeners doesn't modify `Button`
- The coordination is **data** (an array of listeners), not **code** (hardcoded calls)

## Implicit vs. explicit coordination: Three examples

### Example 1: Notification chains

**Implicit (direct calls):**

```typescript
class Account {
  private balance: number;
  
  constructor(
    private ui: AccountUI,
    private logger: Logger,
    private analytics: Analytics,
    private emailService: EmailService
  ) {
    this.balance = 0;
  }
  
  deposit(amount: number) {
    this.balance += amount;
    // Hardcoded notification chain
    this.ui.updateBalance(this.balance);
    this.logger.log(`Deposited ${amount}`);
    this.analytics.track('deposit', { amount });
    
    if (this.balance > 1000) {
      this.emailService.send('user@example.com', 'Balance threshold reached');
    }
  }
}
```

**Problem**: Every collaborator is hardcoded. Adding a new listener (e.g., SMS notification) requires modifying `Account`. The business logic (deposit) is tangled with infrastructure concerns.

**Explicit (observer pattern):**

```typescript
type BalanceListener = (newBalance: number) => void;

class Account {
  private balance: number = 0;
  private listeners: BalanceListener[] = [];
  
  onBalanceChange(listener: BalanceListener) {
    this.listeners.push(listener);
  }
  
  removeBalanceListener(listener: BalanceListener) {
    this.listeners = this.listeners.filter(l => l !== listener);
  }
  
  deposit(amount: number) {
    this.balance += amount;
    // Notify all listeners - Account doesn't know who they are
    this.notifyListeners();
  }
  
  private notifyListeners() {
    for (const listener of this.listeners) {
      listener(this.balance);
    }
  }
  
  getBalance(): number {
    return this.balance;
  }
}

// Setup: wire collaborators
const account = new Account();

// Each concern registers independently
account.onBalanceChange((balance) => ui.updateBalance(balance));
account.onBalanceChange((balance) => logger.log(`Balance: ${balance}`));
account.onBalanceChange((balance) => analytics.track('balance_change', { balance }));
account.onBalanceChange((balance) => {
  if (balance > 1000) {
    emailService.send('user@example.com', 'Balance threshold reached');
  }
});

// Easy to add new listeners without modifying Account
account.onBalanceChange((balance) => {
  if (balance > 5000) {
    smsService.send('+1234567890', 'High balance alert');
  }
});
```

**What changed?** 

- Listeners are **data** (an array), not **code** (hardcoded calls)
- `Account` doesn't know who listens or why
- Adding/removing listeners is configuration, not code change
- Each listener encapsulates its own logic

### Example 2: State-dependent behavior

**Implicit (if-else chains):**

```typescript
type ConnectionState = 'closed' | 'listening' | 'established';

class TCPConnection {
  private state: ConnectionState = 'closed';
  private socket: any = null;
  
  open() {
    if (this.state === 'closed') {
      console.log('Opening connection...');
      this.state = 'listening';
      this.bindSocket();
    } else if (this.state === 'listening') {
      throw new Error('Already listening');
    } else if (this.state === 'established') {
      throw new Error('Connection already established');
    }
  }
  
  send(data: string) {
    if (this.state === 'closed') {
      throw new Error('Cannot send on closed connection');
    } else if (this.state === 'listening') {
      throw new Error('Cannot send while listening');
    } else if (this.state === 'established') {
      console.log(`Sending: ${data}`);
      this.socket.write(data);
    }
  }
  
  close() {
    if (this.state === 'closed') {
      console.log('Already closed');
    } else if (this.state === 'listening') {
      console.log('Closing listening connection');
      this.state = 'closed';
      this.unbindSocket();
    } else if (this.state === 'established') {
      console.log('Closing established connection');
      this.state = 'closed';
      this.socket.close();
    }
  }
  
  private bindSocket() { /* ... */ }
  private unbindSocket() { /* ... */ }
}
```

**Problem**: Every method has the same if-else structure. State logic is scattered across all methods. Adding a new state (e.g., `'connecting'`) means updating every method.

**Explicit (state pattern):**

```typescript
interface ConnectionState {
  open(conn: TCPConnection): void;
  send(conn: TCPConnection, data: string): void;
  close(conn: TCPConnection): void;
}

class ClosedState implements ConnectionState {
  open(conn: TCPConnection) {
    console.log('Opening connection...');
    conn.bindSocket();
    conn.setState(new ListeningState());
  }
  
  send(conn: TCPConnection, data: string) {
    throw new Error('Cannot send on closed connection');
  }
  
  close(conn: TCPConnection) {
    console.log('Already closed');
  }
}

class ListeningState implements ConnectionState {
  open(conn: TCPConnection) {
    throw new Error('Already listening');
  }
  
  send(conn: TCPConnection, data: string) {
    throw new Error('Cannot send while listening');
  }
  
  close(conn: TCPConnection) {
    console.log('Closing listening connection');
    conn.unbindSocket();
    conn.setState(new ClosedState());
  }
}

class EstablishedState implements ConnectionState {
  open(conn: TCPConnection) {
    throw new Error('Connection already established');
  }
  
  send(conn: TCPConnection, data: string) {
    console.log(`Sending: ${data}`);
    conn.socket.write(data);
  }
  
  close(conn: TCPConnection) {
    console.log('Closing established connection');
    conn.socket.close();
    conn.setState(new ClosedState());
  }
}

class TCPConnection {
  private state: ConnectionState = new ClosedState();
  public socket: any = null;
  
  setState(state: ConnectionState) {
    this.state = state;
  }
  
  open() { this.state.open(this); }
  send(data: string) { this.state.send(this, data); }
  close() { this.state.close(this); }
  
  public bindSocket() { /* ... */ }
  public unbindSocket() { /* ... */ }
}
```

**What changed?** 

- State logic is **encapsulated** in state objects
- Each state handles all operations for that state
- Adding a new state means creating a new state class, not modifying existing code
- TCPConnection delegates to the current state

### Example 3: Algorithm selection

**Implicit (switch statement):**

```typescript
class Sorter {
  sort(data: number[], algorithm: string): number[] {
    switch (algorithm) {
      case 'bubble':
        return this.bubbleSort([...data]);
      case 'quick':
        return this.quickSort([...data]);
      case 'merge':
        return this.mergeSort([...data]);
      case 'heap':
        return this.heapSort([...data]);
      default:
        throw new Error(`Unknown algorithm: ${algorithm}`);
    }
  }
  
  private bubbleSort(data: number[]): number[] {
    for (let i = 0; i < data.length; i++) {
      for (let j = 0; j < data.length - i - 1; j++) {
        if (data[j] > data[j + 1]) {
          [data[j], data[j + 1]] = [data[j + 1], data[j]];
        }
      }
    }
    return data;
  }
  
  private quickSort(data: number[]): number[] {
    if (data.length <= 1) return data;
    const pivot = data[0];
    const left = data.slice(1).filter(x => x <= pivot);
    const right = data.slice(1).filter(x => x > pivot);
    return [...this.quickSort(left), pivot, ...this.quickSort(right)];
  }
  
  private mergeSort(data: number[]): number[] {
    // Implementation...
    return data.sort((a, b) => a - b);
  }
  
  private heapSort(data: number[]): number[] {
    // Implementation...
    return data.sort((a, b) => a - b);
  }
}

// Usage
const sorter = new Sorter();
const sorted = sorter.sort([3, 1, 4, 1, 5], 'quick');
```

**Problem**: Adding a new algorithm requires modifying `Sorter`. Algorithms aren't first-class objects — they're methods buried inside a class.

**Explicit (strategy pattern):**

```typescript
interface SortStrategy {
  sort(data: number[]): number[];
  getName(): string;
}

class BubbleSort implements SortStrategy {
  getName() { return 'Bubble Sort'; }
  
  sort(data: number[]): number[] {
    const arr = [...data];
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        }
      }
    }
    return arr;
  }
}

class QuickSort implements SortStrategy {
  getName() { return 'Quick Sort'; }
  
  sort(data: number[]): number[] {
    if (data.length <= 1) return data;
    const pivot = data[0];
    const left = data.slice(1).filter(x => x <= pivot);
    const right = data.slice(1).filter(x => x > pivot);
    return [...this.sort(left), pivot, ...this.sort(right)];
  }
}

class MergeSort implements SortStrategy {
  getName() { return 'Merge Sort'; }
  
  sort(data: number[]): number[] {
    // Implementation
    return [...data].sort((a, b) => a - b);
  }
}

class Sorter {
  constructor(private strategy: SortStrategy) {}
  
  setStrategy(strategy: SortStrategy) {
    this.strategy = strategy;
  }
  
  sort(data: number[]): number[] {
    console.log(`Using ${this.strategy.getName()}`);
    return this.strategy.sort(data);
  }
}

// Usage
const sorter = new Sorter(new QuickSort());
const sorted1 = sorter.sort([3, 1, 4, 1, 5]);

// Change strategy at runtime
sorter.setStrategy(new BubbleSort());
const sorted2 = sorter.sort([3, 1, 4, 1, 5]);

// Easy to add new algorithms - just create a new strategy class
class HeapSort implements SortStrategy {
  getName() { return 'Heap Sort'; }
  sort(data: number[]): number[] {
    // Implementation
    return [...data].sort((a, b) => a - b);
  }
}

sorter.setStrategy(new HeapSort());
const sorted3 = sorter.sort([3, 1, 4, 1, 5]);
```

**What changed?** 

- Algorithms are **objects** that implement a common interface
- `Sorter` delegates to a strategy without knowing which one
- Adding a new algorithm means creating a new class, not modifying existing code
- Strategies can be swapped at runtime

## Coupling through time and events

Behavioral patterns address a specific kind of coupling: **temporal coupling** and **event coupling**.

**Temporal coupling** means objects are coupled through **when** things happen:

```typescript
// Temporal coupling: order matters
class Workflow {
  execute() {
    this.stepA();
    this.stepB(); // Must happen AFTER stepA
    this.stepC(); // Must happen AFTER stepB
  }
}
```

**Event coupling** means objects are coupled through **what happened**:

```typescript
// Event coupling: many objects care about the same event
class UserService {
  createUser(data: UserData) {
    const user = this.db.insert(data);
    // Other objects need to know a user was created
    this.emailService.sendWelcome(user);
    this.analyticsService.trackSignup(user);
    this.recommendationService.initialize(user);
    this.notificationService.notifyAdmins(user);
  }
}
```

Behavioral patterns decouple these:

- **Observer**: Decouples event source from listeners
- **Command**: Decouples request from execution time
- **State**: Decouples behavior from state checks
- **Strategy**: Decouples algorithm choice from algorithm implementation
- **Template Method**: Decouples process structure from step implementation

## What you'll learn in this module

The behavioral patterns in this module each address a specific coordination pressure:

1. **Command** (L22): Treat operations as objects — queue them, log them, undo them
2. **Observer** (L23): Decouple event sources from listeners
3. **State** (L24): Encapsulate state-dependent behavior in state objects
4. **Strategy** (L25): Make algorithms interchangeable
5. **Template Method** (L26): Define process structure, vary steps
6. **Chain of Responsibility** (L27): Pass requests along a handler chain
7. **Mediator** (L28): Centralize complex object interactions
8. **Memento** (L29): Capture and restore object state
9. **Iterator** (L30): Traverse collections without exposing internal structure
10. **Visitor** (L31): Add operations to object structures without modifying them

## Key insight: Behavioral patterns make invisible forces visible

The hardest design problems aren't about objects or relationships — they're about **coordination over time**.

- When does this happen?
- Who needs to know?
- What's the sequence?
- How do we vary this part without breaking that part?

Behavioral patterns make these invisible forces **visible** and **explicit** by turning them into objects, interfaces, and relationships you can reason about.

**Example**: Instead of hardcoded method calls scattered throughout your code (invisible), you have a list of observer objects (visible data structure) that you can inspect, modify, and reason about.

In the next lesson, we'll start with **Command**: treating operations as first-class objects so you can queue them, log them, and undo them.

---

**Next**: L22 · Command: Encapsulating Requests as Objects  
**Previous**: L20 · Service Locator: Ambient Service Access
