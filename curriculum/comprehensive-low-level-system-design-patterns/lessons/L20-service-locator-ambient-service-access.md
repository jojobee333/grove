# Service Locator: Ambient Service Access

**Module**: M03 · Structural Patterns: Managing Boundaries and Coupling  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

You are building a large application with many layers: controllers, services, repositories, utilities. Cross-cutting concerns — logging, configuration, caching, analytics — are needed throughout the codebase.

Without a centralized mechanism, you face two bad options:

1. **Pass services explicitly through every constructor** (dependency injection)
   ```typescript
   class OrderController {
     constructor(
       private orderService: OrderService,
       private logger: Logger,
       private config: Config,
       private cache: Cache,
       private analytics: Analytics,
       private emailer: EmailService,
       private notifier: NotificationService
     ) {}
   }
   ```
   **Problem**: Constructor bloat. Every class needs 5-10 services, most of which are infrastructure boilerplate.

2. **Use global variables**
   ```typescript
   const logger = new Logger();
   const config = new Config();
   // ... everywhere
   logger.log('Something happened');
   ```
   **Problem**: Global state is hard to test, couples code tightly, and makes dependencies invisible.

You want **ambient access** to shared services without threading them through every layer or using raw globals.

The solution is **Service Locator**: a central registry that provides on-demand access to services. Classes ask the locator for what they need instead of receiving it via constructor injection.

## The approach

**Service Locator** is a registry that stores service instances and provides them on demand. Instead of passing dependencies explicitly, classes retrieve them from the locator when needed.

### Core structure

```typescript
// Service Locator: central registry
class ServiceLocator {
  private static services = new Map<string, any>();
  
  static register<T>(name: string, service: T): void {
    this.services.set(name, service);
  }
  
  static get<T>(name: string): T {
    const service = this.services.get(name);
    if (!service) {
      throw new Error(`Service not registered: ${name}`);
    }
    return service as T;
  }
  
  static has(name: string): boolean {
    return this.services.has(name);
  }
  
  static clear(): void {
    this.services.clear();
  }
}

// Service interface
interface Logger {
  log(message: string): void;
  error(message: string): void;
}

// Concrete implementation
class ConsoleLogger implements Logger {
  log(message: string) {
    console.log(`[LOG] ${message}`);
  }
  
  error(message: string) {
    console.error(`[ERROR] ${message}`);
  }
}

// Setup phase: register services
ServiceLocator.register<Logger>('logger', new ConsoleLogger());

// Usage: classes retrieve services from the locator
class OrderProcessor {
  process(order: Order) {
    const logger = ServiceLocator.get<Logger>('logger');
    logger.log(`Processing order ${order.id}`);
    
    // ... order processing logic
    
    logger.log(`Order ${order.id} completed`);
  }
}

// No constructor injection needed
const processor = new OrderProcessor();
processor.process({ id: '123', items: [] });
```

**What just happened?**

- `ServiceLocator` is a static registry (could also be instance-based)
- Services are **registered** during application startup
- Classes **retrieve** services from the locator when needed
- No explicit dependencies in constructors — services are "ambient"

## Worked example: Game engine with ambient services

You are building a game engine. Every game object needs access to audio, rendering, input, and physics systems. Without Service Locator, every object's constructor would need all four systems.

```typescript
// Service interfaces
interface AudioService {
  play(sound: string): void;
  stop(sound: string): void;
}

interface RenderService {
  draw(sprite: Sprite, x: number, y: number): void;
}

interface InputService {
  isKeyPressed(key: string): boolean;
}

interface PhysicsService {
  applyGravity(entity: GameObject): void;
}

// Service Locator
class GameServices {
  private static services = new Map<string, any>();
  
  static registerAudio(service: AudioService) {
    this.services.set('audio', service);
  }
  
  static registerRenderer(service: RenderService) {
    this.services.set('renderer', service);
  }
  
  static registerInput(service: InputService) {
    this.services.set('input', service);
  }
  
  static registerPhysics(service: PhysicsService) {
    this.services.set('physics', service);
  }
  
  static getAudio(): AudioService {
    return this.services.get('audio') as AudioService;
  }
  
  static getRenderer(): RenderService {
    return this.services.get('renderer') as RenderService;
  }
  
  static getInput(): InputService {
    return this.services.get('input') as InputService;
  }
  
  static getPhysics(): PhysicsService {
    return this.services.get('physics') as PhysicsService;
  }
}

// Game object: uses services without constructor injection
class Player {
  constructor(
    private x: number,
    private y: number,
    private sprite: Sprite
  ) {}
  
  update(deltaTime: number) {
    // Get input service
    const input = GameServices.getInput();
    if (input.isKeyPressed('ArrowUp')) {
      this.jump();
    }
    
    // Apply physics
    const physics = GameServices.getPhysics();
    physics.applyGravity(this);
  }
  
  jump() {
    const audio = GameServices.getAudio();
    audio.play('jump.wav');
    this.y -= 50;
  }
  
  render() {
    const renderer = GameServices.getRenderer();
    renderer.draw(this.sprite, this.x, this.y);
  }
}

// Setup: register services at startup
GameServices.registerAudio(new SDLAudioService());
GameServices.registerRenderer(new WebGLRenderer());
GameServices.registerInput(new KeyboardInputService());
GameServices.registerPhysics(new Box2DPhysicsService());

// Usage: Player doesn't need services passed in
const player = new Player(100, 200, playerSprite);
player.update(16); // deltaTime in ms
player.render();
```

**Key insight**: Game objects access services **ambiently** without threading them through constructors. This is convenient in a framework where many entities need the same infrastructure.

## The hidden dependency problem

Service Locator's biggest cost: **hidden dependencies**. Looking at a class signature doesn't reveal what it needs.

```typescript
// Dependency Injection: dependencies are EXPLICIT
class OrderProcessor {
  constructor(
    private logger: Logger,
    private emailer: EmailService,
    private inventory: InventoryService
  ) {}
  
  process(order: Order) {
    this.logger.log(`Processing ${order.id}`);
    this.inventory.reserve(order.items);
    this.emailer.send(order.customer.email, 'Order confirmed');
  }
}

// You can see EXACTLY what OrderProcessor needs:
// - Logger
// - EmailService
// - InventoryService

// Service Locator: dependencies are HIDDEN
class OrderProcessor {
  process(order: Order) {
    ServiceLocator.get<Logger>('logger').log(`Processing ${order.id}`);
    ServiceLocator.get<InventoryService>('inventory').reserve(order.items);
    ServiceLocator.get<EmailService>('emailer').send(order.customer.email, 'Order confirmed');
  }
}

// You can't see what OrderProcessor needs without reading the implementation
// Dependencies are discovered at RUNTIME, not COMPILE TIME
```

**Consequences:**

- **Testing is harder**: You must configure the locator before every test
- **Runtime failures**: Missing services throw at runtime, not compile time
- **Refactoring is riskier**: Renaming a service breaks code in non-obvious ways
- **Understanding is harder**: You can't see a class's dependencies from its constructor

## Testability comparison: Dependency Injection vs. Service Locator

### Dependency Injection (testable, explicit)

```typescript
interface Logger {
  log(message: string): void;
}

class OrderService {
  constructor(private logger: Logger) {}
  
  placeOrder(order: Order) {
    this.logger.log(`Order placed: ${order.id}`);
    // ... order logic
  }
}

// Test: easy to provide a mock
class MockLogger implements Logger {
  logs: string[] = [];
  log(message: string) {
    this.logs.push(message);
  }
}

// Test
const mockLogger = new MockLogger();
const service = new OrderService(mockLogger);
service.placeOrder({ id: '123' });

assert(mockLogger.logs.includes('Order placed: 123'));
```

**Benefits:**
- Dependencies are **explicit** in the constructor
- Tests are **isolated** — each test configures its own dependencies
- **No global state** — tests can run in parallel

### Service Locator (harder to test, implicit)

```typescript
class OrderService {
  placeOrder(order: Order) {
    const logger = ServiceLocator.get<Logger>('logger');
    logger.log(`Order placed: ${order.id}`);
    // ... order logic
  }
}

// Test: must configure the global locator
const mockLogger = new MockLogger();
ServiceLocator.register<Logger>('logger', mockLogger);

const service = new OrderService();
service.placeOrder({ id: '123' });

assert(mockLogger.logs.includes('Order placed: 123'));

// CRITICAL: clear the locator after the test
ServiceLocator.clear();
```

**Problems:**
- **Global state** — must set up/tear down locator for every test
- **Test isolation is fragile** — forgetting to clear the locator causes test pollution
- **Hidden dependencies** — you don't know what services to register until runtime failures occur

## When Service Locator is justified

Despite its costs, Service Locator is appropriate in specific contexts:

### 1. Framework-level infrastructure (cross-cutting concerns)

```typescript
// Appropriate: logging, config, telemetry are truly cross-cutting
class ServiceRegistry {
  private static services = new Map<string, any>();
  
  // Infrastructure services
  static getLogger(): Logger {
    return this.services.get('logger') as Logger;
  }
  
  static getConfig(): Config {
    return this.services.get('config') as Config;
  }
  
  static getTelemetry(): TelemetryService {
    return this.services.get('telemetry') as TelemetryService;
  }
}

// Usage: every class needs logging, but passing it everywhere is tedious
class OrderController {
  handleRequest(req: Request) {
    ServiceRegistry.getLogger().log(`Request received: ${req.url}`);
    ServiceRegistry.getTelemetry().recordEvent('order.request');
    
    // ... actual business logic
  }
}
```

**Justification**: Logging and telemetry are **infrastructure**, not domain logic. They're needed everywhere but aren't core to the business logic. Service Locator reduces constructor noise.

### 2. Plugin systems and extensibility

```typescript
// Plugin API: plugins register themselves in a locator
class PluginRegistry {
  private static plugins = new Map<string, Plugin>();
  
  static registerPlugin(name: string, plugin: Plugin) {
    this.plugins.set(name, plugin);
  }
  
  static getPlugin(name: string): Plugin | undefined {
    return this.plugins.get(name);
  }
  
  static getAllPlugins(): Plugin[] {
    return Array.from(this.plugins.values());
  }
}

// Plugins register themselves at runtime
PluginRegistry.registerPlugin('syntax-highlighting', new SyntaxHighlightingPlugin());
PluginRegistry.registerPlugin('auto-complete', new AutoCompletePlugin());

// Host application discovers plugins dynamically
const plugins = PluginRegistry.getAllPlugins();
plugins.forEach(p => p.activate());
```

**Justification**: Plugins are discovered at **runtime**, not compile time. The host application doesn't know which plugins exist in advance. Service Locator enables dynamic extensibility.

### 3. Legacy codebases transitioning to DI

```typescript
// Old code: direct instantiation (tightly coupled)
class OrderService {
  private logger = new FileLogger('/var/log/app.log');
  
  placeOrder(order: Order) {
    this.logger.log(`Order placed`);
  }
}

// Transition step: Service Locator (decoupled, but still ambient)
class OrderService {
  placeOrder(order: Order) {
    ServiceLocator.get<Logger>('logger').log(`Order placed`);
  }
}

// Target: Dependency Injection (decoupled AND explicit)
class OrderService {
  constructor(private logger: Logger) {}
  
  placeOrder(order: Order) {
    this.logger.log(`Order placed`);
  }
}
```

**Justification**: Service Locator is a **stepping stone** from tight coupling to full DI. It's easier to introduce than rewriting every constructor, but should eventually be replaced with DI.

## Null Object pattern with Service Locator

Service Locator can integrate with the **Null Object** pattern to provide graceful degradation when services are missing.

```typescript
// Null Object implementation: does nothing safely
class NullLogger implements Logger {
  log(message: string) {
    // Silent no-op
  }
  
  error(message: string) {
    // Silent no-op
  }
}

// Service Locator with Null Object fallback
class ServiceLocator {
  private static services = new Map<string, any>();
  
  static register<T>(name: string, service: T): void {
    this.services.set(name, service);
  }
  
  static get<T>(name: string, nullObject?: T): T {
    const service = this.services.get(name);
    if (!service && nullObject) {
      return nullObject; // Return null object instead of throwing
    }
    if (!service) {
      throw new Error(`Service not registered: ${name}`);
    }
    return service as T;
  }
}

// Usage: service is optional, gracefully degrades
class OrderService {
  placeOrder(order: Order) {
    // If logger is not registered, use NullLogger instead of crashing
    const logger = ServiceLocator.get<Logger>('logger', new NullLogger());
    logger.log(`Order placed: ${order.id}`);
    
    // ... order processing logic
  }
}

// Scenario 1: Logger registered (normal operation)
ServiceLocator.register<Logger>('logger', new ConsoleLogger());
const service1 = new OrderService();
service1.placeOrder({ id: '123' }); // Logs to console

// Scenario 2: Logger not registered (graceful degradation)
ServiceLocator.clear();
const service2 = new OrderService();
service2.placeOrder({ id: '456' }); // No crash, silent no-op
```

**Key insight**: Null Object makes the Service Locator more resilient. Missing services don't crash the application — they degrade gracefully to safe default behavior.

**When to use this:**
- Optional telemetry or analytics (failure shouldn't break the app)
- Feature flags or A/B testing (missing feature service = feature disabled)
- Development mode where some services aren't available yet

**When NOT to use this:**
- Critical services (database, authentication) where failure should be visible
- Services with complex behavior (null object can't fake real logic)

## Comparison: Service Locator vs. Dependency Injection

| Dimension | Dependency Injection | Service Locator |
|-----------|---------------------|-----------------|
| **Dependencies** | Explicit (in constructor) | Hidden (discovered at runtime) |
| **Testability** | Easy (inject mocks) | Harder (configure global registry) |
| **Compile-time safety** | Yes (missing dependency = compiler error) | No (missing service = runtime error) |
| **Constructor complexity** | Higher (many parameters) | Lower (no parameters) |
| **Global state** | No | Yes |
| **Best for** | Domain logic, business services | Infrastructure, cross-cutting concerns |

**General rule**: **Prefer Dependency Injection by default.** Use Service Locator only for:
- Infrastructure services (logging, config, telemetry)
- Framework-level concerns
- Plugin/extensibility systems
- Legacy code transitions

**Never use Service Locator for**:
- Domain logic (business rules, use cases)
- Services with complex dependencies
- Anything you want to unit test in isolation

## Worked example: Hybrid approach

Many systems use **both** patterns: Dependency Injection for domain logic, Service Locator for infrastructure.

```typescript
// Infrastructure: Service Locator
class Infrastructure {
  private static logger: Logger;
  private static config: Config;
  
  static init(logger: Logger, config: Config) {
    this.logger = logger;
    this.config = config;
  }
  
  static getLogger(): Logger {
    return this.logger;
  }
  
  static getConfig(): Config {
    return this.config;
  }
}

// Domain logic: Dependency Injection
interface OrderRepository {
  save(order: Order): Promise<void>;
  findById(id: string): Promise<Order | null>;
}

interface PaymentGateway {
  charge(amount: number, cardToken: string): Promise<PaymentResult>;
}

class OrderService {
  constructor(
    private orderRepo: OrderRepository,      // DI: explicit domain dependency
    private paymentGateway: PaymentGateway   // DI: explicit domain dependency
  ) {}
  
  async placeOrder(order: Order, cardToken: string): Promise<void> {
    // Infrastructure: Service Locator (ambient)
    const logger = Infrastructure.getLogger();
    logger.log(`Placing order ${order.id}`);
    
    // Domain logic: Dependency Injection (explicit)
    const result = await this.paymentGateway.charge(order.total, cardToken);
    
    if (result.success) {
      await this.orderRepo.save(order);
      logger.log(`Order ${order.id} placed successfully`);
    } else {
      logger.error(`Payment failed for order ${order.id}`);
      throw new Error('Payment failed');
    }
  }
}

// Setup
Infrastructure.init(new ConsoleLogger(), new FileConfig());

// Usage: domain dependencies are explicit, infrastructure is ambient
const service = new OrderService(
  new PostgresOrderRepository(),
  new StripePaymentGateway()
);
```

**Key insight**: Domain dependencies (repositories, gateways) are **explicit via DI**. Infrastructure concerns (logging, config) are **ambient via Service Locator**. This balances explicitness with convenience.

## Key points

- Service Locator provides ambient access to services via a central registry
- **Convenient** but **hides dependencies** — you can't see what a class needs from its signature
- **Testing is harder**: must configure global registry, risk test pollution
- **Runtime failures**: missing services throw at runtime, not compile time
- **Best for infrastructure** (logging, config, telemetry), **not domain logic**
- **Dependency Injection is usually better** — makes dependencies explicit and testable
- **Hybrid approach**: DI for domain logic, Service Locator for cross-cutting infrastructure
- Use Service Locator sparingly — only when constructor injection is genuinely too painful

## Go deeper

- [L10 Singleton and Dependency Injection](./L10-singleton-and-dependency-injection.md) — Compares singleton with DI; Service Locator is a middle ground
- [S015](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S015-service-layer.md) — Service Layer defines clean boundaries for application use cases

---

*← [L19 Flyweight: Sharing Fine-Grained Objects Efficiently](./L19-flyweight-sharing-fine-grained-objects-efficiently.md)* · *[L21 Time and State: The Behavioral Challenge](./L21-time-and-state-the-behavioral-challenge.md) →*
