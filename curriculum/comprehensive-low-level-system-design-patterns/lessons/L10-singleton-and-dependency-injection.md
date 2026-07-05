# Singleton and Dependency Injection

**Module**: M02 · Creational Patterns: When Construction Becomes Complex
**Type**: applied
**Estimated time**: 22 minutes
**Claim**: C2 from Strata synthesis

---

## The situation

Some resources should have exactly one instance in a system: configuration managers, connection pools, logging systems, caches. Creating multiple instances wastes memory, causes synchronization issues, or leads to conflicting state.

Consider a database connection pool. It manages a fixed number of reusable connections to avoid the overhead of creating new connections for every query. If different parts of your application each instantiate their own pool, you've defeated the purpose — you're creating multiple pools, each with their own connections, consuming excessive database resources and losing the pooling benefit. Only one pool should exist.

Or consider a configuration manager that reads settings from a file at startup. If multiple configuration manager instances exist, each might cache different values, leading to inconsistent behavior across the application. Changes to configuration require updating every instance, and there's no single source of truth. The system should have exactly one configuration manager.

Logging systems face the same constraint. If multiple logger instances exist, each writing to the same file, you need file locking to prevent write conflicts. If each logger maintains separate buffering state, log entries might appear out of order. A single logger instance avoids these problems.

At the same time, you need a way to **provide** those singleton instances to the code that needs them. Hard-coding direct references creates tight coupling and makes testing nearly impossible. If every class in your system calls `DatabasePool.getInstance()` directly, you can't substitute a mock database in tests without global state manipulation. This is where the architectural decision becomes critical: **how do you ensure single-instance resources are available where needed without creating ambient global dependencies?**

## The approach

Two patterns address single-instance resources: **Singleton** (ensures one instance through pattern enforcement) and **Dependency Injection** (ensures controlled instance management through explicit provision).

### Singleton: Enforced single instance

Singleton uses a private constructor and static method to guarantee exactly one instance:

```typescript
class DatabaseConnectionPool {
  private static instance: DatabaseConnectionPool;
  private connections: Connection[] = [];
  private readonly maxConnections = 10;
  
  private constructor() {
    // Private constructor prevents external instantiation
    for (let i = 0; i < this.maxConnections; i++) {
      this.connections.push(new Connection());
    }
  }
  
  static getInstance(): DatabaseConnectionPool {
    if (!this.instance) {
      this.instance = new DatabaseConnectionPool();
    }
    return this.instance;
  }
  
  acquire(): Connection {
    const conn = this.connections.pop();
    if (!conn) throw new Error("No connections available");
    return conn;
  }
  
  release(conn: Connection): void {
    this.connections.push(conn);
  }
}

// Usage
const pool = DatabaseConnectionPool.getInstance();
const conn = pool.acquire();
// ... use connection ...
pool.release(conn);
```

The private constructor means only the class itself can create instances. The static `getInstance()` method lazily creates the instance on first call, then returns the same instance for every subsequent call.

**Thread-safe Singleton** (important for multi-threaded environments):

```typescript
class ThreadSafeLogger {
  private static instance: ThreadSafeLogger;
  private static lock = new Object();
  private logBuffer: string[] = [];
  
  private constructor() {}
  
  static getInstance(): ThreadSafeLogger {
    if (!this.instance) {
      synchronized(this.lock, () => {
        // Double-checked locking: check again inside lock
        if (!this.instance) {
          this.instance = new ThreadSafeLogger();
        }
      });
    }
    return this.instance;
  }
  
  log(message: string): void {
    this.logBuffer.push(`[${new Date().toISOString()}] ${message}`);
    if (this.logBuffer.length >= 100) {
      this.flush();
    }
  }
  
  private flush(): void {
    // Write buffered logs to file
    fs.appendFileSync('app.log', this.logBuffer.join('\n') + '\n');
    this.logBuffer = [];
  }
}
```

Double-checked locking prevents race conditions where two threads both see `instance === null` and create duplicate instances.

### Dependency Injection: Explicit provision

Dependency Injection provides controlled instance management without global access. Dependencies are passed in ("injected") from the outside:

**Constructor injection** (most common):

```typescript
interface Logger {
  log(message: string): void;
  error(message: string): void;
}

class ConsoleLogger implements Logger {
  log(message: string): void {
    console.log(`[LOG] ${message}`);
  }
  
  error(message: string): void {
    console.error(`[ERROR] ${message}`);
  }
}

class FileLogger implements Logger {
  constructor(private filePath: string) {}
  
  log(message: string): void {
    fs.appendFileSync(this.filePath, `[LOG] ${message}\n`);
  }
  
  error(message: string): void {
    fs.appendFileSync(this.filePath, `[ERROR] ${message}\n`);
  }
}

class UserService {
  constructor(
    private db: DatabaseConnection,
    private logger: Logger
  ) {} // Dependencies injected through constructor
  
  async getUser(id: string): Promise<User> {
    this.logger.log(`Fetching user ${id}`);
    try {
      const user = await this.db.query("SELECT * FROM users WHERE id = ?", [id]);
      this.logger.log(`User ${id} fetched successfully`);
      return user;
    } catch (err) {
      this.logger.error(`Failed to fetch user ${id}: ${err}`);
      throw err;
    }
  }
}

// Application root creates and injects dependencies
const db = new DatabaseConnection();
const logger = new FileLogger('app.log');
const userService = new UserService(db, logger);

// For testing, inject mocks
const mockDb = new MockDatabase();
const mockLogger = new MockLogger();
const testUserService = new UserService(mockDb, mockLogger);
```

**Property injection** (useful for optional dependencies):

```typescript
class EmailService {
  public logger?: Logger; // Optional dependency
  
  sendEmail(to: string, subject: string, body: string): void {
    this.logger?.log(`Sending email to ${to}`);
    // ... send email ...
    this.logger?.log(`Email sent to ${to}`);
  }
}

const emailService = new EmailService();
emailService.logger = new ConsoleLogger(); // Inject after construction
```

**Dependency Injection Container** (automates wiring):

```typescript
class DIContainer {
  private services = new Map<string, any>();
  private factories = new Map<string, () => any>();
  
  register<T>(name: string, instance: T): void {
    this.services.set(name, instance);
  }
  
  registerFactory<T>(name: string, factory: () => T): void {
    this.factories.set(name, factory);
  }
  
  resolve<T>(name: string): T {
    // Return existing instance if available
    if (this.services.has(name)) {
      return this.services.get(name);
    }
    
    // Create new instance from factory
    const factory = this.factories.get(name);
    if (factory) {
      const instance = factory();
      this.services.set(name, instance); // Cache as singleton
      return instance;
    }
    
    throw new Error(`Service '${name}' not registered`);
  }
}

// Configure container at application startup
const container = new DIContainer();

container.register('db', new DatabaseConnection());
container.registerFactory('logger', () => new FileLogger('app.log'));
container.registerFactory('userService', () => 
  new UserService(
    container.resolve('db'),
    container.resolve('logger')
  )
);

// Resolve dependencies when needed
const userService = container.resolve<UserService>('userService');
```

The container manages instance lifecycle, lazy initialization, and dependency graphs automatically.

## The critical tradeoff

**Singleton** makes instance control easy but creates ambient global access. Any code can call `getInstance()`, which:

- **Hides dependencies**: Function signatures don't reveal what the function uses. A method that calls `Logger.getInstance()` internally has a hidden dependency on the logger. New developers can't tell from the signature what the method needs.
- **Makes testing harder**: You can't easily substitute a mock. Tests must manipulate global state or use complex test setup to replace the singleton instance.
- **Creates implicit coupling**: Any code that calls `getInstance()` is coupled to that specific class. Changing to a different implementation requires finding and updating every call site.
- **Obscures initialization order**: If singleton A's constructor calls `B.getInstance()`, and B's constructor calls `A.getInstance()`, you have a circular dependency that's hard to detect.

**Dependency Injection** makes dependencies explicit but requires wiring infrastructure:

- **Explicit dependencies**: Every class lists its dependencies in constructor parameters. Looking at the constructor tells you exactly what the class needs. Code review, refactoring, and testing become easier.
- **Easy testing**: Just pass mock implementations to the constructor. No global state manipulation required.
- **Decoupled from concrete types**: Classes depend on interfaces, not concrete implementations. Swapping implementations (e.g., `FileLogger` for `ConsoleLogger`) requires no changes to dependent code.
- **Configuration complexity**: Someone must create all the instances and wire them together. In large systems, this wiring becomes complex, often requiring a DI container or framework.

### Worked example: Comparing both approaches

**Singleton approach:**

```typescript
class Logger {
  private static instance: Logger;
  
  private constructor() {}
  
  static getInstance(): Logger {
    if (!this.instance) {
      this.instance = new Logger();
    }
    return this.instance;
  }
  
  log(message: string): void {
    console.log(`[${new Date().toISOString()}] ${message}`);
  }
}

class OrderProcessor {
  process(order: Order): void {
    Logger.getInstance().log("Processing order"); // Hidden dependency
    // ... process order ...
    Logger.getInstance().log("Order processed");
  }
}

class PaymentService {
  charge(amount: number): void {
    Logger.getInstance().log(`Charging ${amount}`); // Hidden dependency
    // ... charge payment ...
  }
}

// Testing is awkward
class TestLogger extends Logger {
  public logs: string[] = [];
  log(message: string): void {
    this.logs.push(message);
  }
}

// Tests must manipulate global state
beforeEach(() => {
  // Hack: replace singleton instance for testing
  (Logger as any).instance = new TestLogger();
});

test('order processing logs correctly', () => {
  const processor = new OrderProcessor();
  processor.process(testOrder);
  
  const testLogger = Logger.getInstance() as TestLogger;
  expect(testLogger.logs).toContain("Processing order");
});
```

**Dependency Injection approach:**

```typescript
interface Logger {
  log(message: string): void;
}

class ConsoleLogger implements Logger {
  log(message: string): void {
    console.log(`[${new Date().toISOString()}] ${message}`);
  }
}

class OrderProcessor {
  constructor(private logger: Logger) {} // Explicit dependency
  
  process(order: Order): void {
    this.logger.log("Processing order");
    // ... process order ...
    this.logger.log("Order processed");
  }
}

class PaymentService {
  constructor(private logger: Logger) {} // Explicit dependency
  
  charge(amount: number): void {
    this.logger.log(`Charging ${amount}`);
    // ... charge payment ...
  }
}

// Application root creates and injects
const logger = new ConsoleLogger();
const orderProcessor = new OrderProcessor(logger);
const paymentService = new PaymentService(logger);

// Testing is trivial
class MockLogger implements Logger {
  public logs: string[] = [];
  log(message: string): void {
    this.logs.push(message);
  }
}

test('order processing logs correctly', () => {
  const mockLogger = new MockLogger();
  const processor = new OrderProcessor(mockLogger);
  
  processor.process(testOrder);
  
  expect(mockLogger.logs).toContain("Processing order");
  expect(mockLogger.logs).toContain("Order processed");
});
```

The DI version makes testing trivial — just inject a mock logger. The Singleton version requires global state manipulation to substitute the logger. The dependency is explicit in DI (visible in the constructor) but hidden in Singleton (buried in method bodies).

## Worked example

Consider a logging system. With Singleton:

```typescript
class Logger {
  private static instance: Logger;
  static getInstance(): Logger {
    if (!this.instance) this.instance = new Logger();
    return this.instance;
  }
  
  log(message: string) {
    console.log(`[${new Date().toISOString()}] ${message}`);
  }
}

class OrderProcessor {
  process(order: Order) {
    Logger.getInstance().log("Processing order"); // hidden dependency
    // ...
  }
}
```

With Dependency Injection:

```typescript
interface Logger {
  log(message: string): void;
}

class ConsoleLogger implements Logger {
  log(message: string) {
    console.log(`[${new Date().toISOString()}] ${message}`);
  }
}

class OrderProcessor {
  constructor(private logger: Logger) {} // explicit dependency
  
  process(order: Order) {
    this.logger.log("Processing order");
    // ...
  }
}

// Application root creates and injects dependencies
const logger = new ConsoleLogger();
const orderProcessor = new OrderProcessor(logger);
```

The DI version makes testing trivial — just inject a mock logger. The Singleton version requires global state manipulation to substitute the logger.

## When to use each

**Singleton** when:

- **Absolute single-instance guarantee required**: Thread-safe resource pools, hardware interfaces (printer manager, GPU allocator), license managers that must enforce exactly one instance regardless of how code is structured.
- **Dependency is truly universal and configuration-free**: Framework-level logging in some contexts, application-wide feature flags that every component queries, global event bus in event-driven architectures.
- **You accept the tradeoff of global access for convenience**: Prototyping, small scripts, or systems where testability and coupling aren't primary concerns.

**Dependency Injection** when:

- **You want testable, decoupled code**: Any system where unit testing is important. DI makes mocking trivial, while Singleton makes it painful.
- **Dependencies vary by environment**: Database connections differ between dev/staging/prod, loggers write to different destinations (console in dev, file in prod, remote service in monitoring), email services send real emails in production but log to console in testing.
- **You need to control instance lifecycle explicitly**: Some services need initialization parameters, cleanup on shutdown, or replacement during runtime (e.g., swapping a cache implementation without restarting).
- **You're building libraries**: Libraries should never use Singletons internally — callers should control instance creation and lifecycle through DI.

### Modern best practice

Prefer **Dependency Injection** as the default. Use **Singleton** only when the single-instance constraint is a hard requirement (not just "we probably only need one") and the global access tradeoff is acceptable.

The most credible pattern criticism is over-use of Singleton as default global access. Many developers reach for Singleton when they mean "I want this to be convenient to access everywhere," but convenience shouldn't override testability and maintainability. If you're tempted to use Singleton, ask:

1. **Must** there be exactly one instance, or do I just think there will usually be one?
2. Am I using Singleton to avoid wiring dependencies explicitly?
3. Will I need to mock this in tests?

If the answer to (1) is "probably just one," use DI with a single instance created at the application root. If the answer to (2) is yes, you're using Singleton for the wrong reason. If the answer to (3) is yes, Singleton will cause testing pain.

### Anti-patterns and pitfalls

**Singleton as global state container:**

```typescript
// Bad: Singleton as mutable global state
class AppState {
  private static instance: AppState;
  public currentUser?: User;
  public theme: string = "light";
  public settings: Map<string, any> = new Map();
  
  static getInstance(): AppState {
    if (!this.instance) this.instance = new AppState();
    return this.instance;
  }
}

// Anywhere in the app
AppState.getInstance().currentUser = user; // Mutating global state
```

This creates untestable, unpredictable code where any function can mutate global state. Use a state management library (Redux, MobX) or pass state explicitly instead.

**Testing with Singleton:**

```typescript
// Singleton makes test isolation nearly impossible
test('feature A', () => {
  const logger = Logger.getInstance();
  // Test A runs, logger accumulates state
});

test('feature B', () => {
  const logger = Logger.getInstance(); // Same instance as test A!
  // Test B sees state from test A
});
```

Tests share the singleton instance, causing flaky tests where order matters. With DI, each test creates a fresh mock.

**Lazy initialization causing race conditions:**

```typescript
// Without thread safety
static getInstance(): Logger {
  if (!this.instance) { // Thread A checks
    // Thread B also checks before A finishes
    this.instance = new Logger(); // Both threads create instances
  }
  return this.instance;
}
```

In multi-threaded environments, two threads can both see `instance === null` and create duplicate instances. Use double-checked locking or eager initialization.

**DI container over-complexity:**

```typescript
// Over-engineered DI container with magic
container.registerSingleton(UserService); // Auto-wires constructor
container.registerScoped(RequestContext); // New instance per request
container.registerFactory(Logger, (req) => new Logger(req.id));

// Dependency graph becomes invisible
const service = container.resolve<UserService>('UserService');
```

Complex DI containers hide the dependency graph behind magic. Explicit wiring (even if verbose) is often clearer for small to medium projects. Use DI containers when the wiring complexity justifies the abstraction (typically 20+ services).

## Key points

- **Singleton ensures one instance through pattern enforcement**: Private constructor and static accessor guarantee exactly one instance; enforces constraint at the class level
- **Dependency Injection ensures controlled instances through explicit provision**: Dependencies passed in from outside; enforces constraint at the application architecture level
- **Singleton creates ambient global access**: Any code can call `getInstance()`; convenient but hides dependencies, couples code to concrete types, and complicates testing
- **Dependency Injection makes dependencies explicit**: Constructor parameters reveal what a class needs; improves testability (easy mocking), maintainability (clear contracts), and flexibility (swap implementations)
- **Singleton is easier to implement**: Single class with private constructor and static method; no wiring infrastructure needed
- **Dependency Injection requires wiring**: Application root must create instances and pass them through constructors; DI containers automate this but add complexity
- **Trade-off: Convenience vs. testability**: Singleton is convenient (call `getInstance()` anywhere) but hard to test (must manipulate global state); DI is explicit (wire dependencies) but easy to test (inject mocks)
- **Trade-off: Coupling vs. configuration**: Singleton couples code to concrete classes (tight coupling); DI depends on interfaces (loose coupling) but requires configuration
- **Critical pitfall: Singleton as default global access**: Most common misuse; developers use Singleton for convenience when they just want "one instance usually" rather than "exactly one instance always"
- **Testing reveals the difference**: If you struggle to test code that uses a Singleton, it's a sign you should have used DI; if testing is easy (inject mocks), DI is working
- **Modern consensus: Prefer Dependency Injection**: Use Singleton only when single-instance is a hard technical requirement (resource pools, hardware interfaces, license managers), not a convenience preference
- **Best of both**: Single instance created at app root and injected everywhere gives you one instance (like Singleton) with explicit dependencies (like DI)

## Go deeper

- [S010](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S010-singleton-misuse.md) — Singleton commonly misused as ambient global access
- [S001](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S001-fowler-injection-locator.md) — Dependency injection vs. service locator tradeoffs

---

*← [L09 Prototype: Cloning Stateful Variants](./L09-prototype-cloning-stateful-variants.md)* · *[L11 Plugin Architecture: Runtime Extensibility](./L11-plugin-architecture-runtime-extensibility.md) →*
