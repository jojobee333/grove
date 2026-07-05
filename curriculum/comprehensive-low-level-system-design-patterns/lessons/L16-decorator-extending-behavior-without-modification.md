# Decorator: Extending Behavior Without Modification

**Module**: M03 · Structural Patterns: Managing Interface Boundaries  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

You need to add responsibilities to objects dynamically—encryption, logging, caching, validation, rate limiting—without modifying their classes. Consider these scenarios:

- **Stream processing**: A file stream needs encryption, compression, and logging. Using inheritance you'd need `EncryptedCompressedLoggedStream`, `CompressedLoggedStream`, `EncryptedStream`, `LoggedStream`, etc.—combinatorial explosion.
- **HTTP middleware**: A request handler needs authentication, rate limiting, logging, and CORS. Each combination requires a different subclass.
- **UI components**: A text input needs validation, auto-formatting, and a character counter. Hard-coding these features makes the component rigid.

**The problem with inheritance**:

```typescript
// Without Decorator: class explosion
class FileStream { read() { /* ... */ } write(data: string) { /* ... */ } }

class EncryptedStream extends FileStream { /* override read/write */ }
class CompressedStream extends FileStream { /* override read/write */ }
class LoggedStream extends FileStream { /* override read/write */ }

// Need all combinations?
class EncryptedCompressedStream extends FileStream { /* ... */ }
class EncryptedLoggedStream extends FileStream { /* ... */ }
class CompressedLoggedStream extends FileStream { /* ... */ }
class EncryptedCompressedLoggedStream extends FileStream { /* ... */ }

// With N features, you need 2^N subclasses!
// 3 features = 8 classes, 5 features = 32 classes, 10 features = 1024 classes
```

**Additional problems**:
1. **Inflexibility**: Combinations are fixed at compile time (can't add logging only when debugging)
2. **Duplication**: Each combination re-implements the same decoration logic
3. **Coupling**: Subclasses are tightly coupled to the base class

**The decorator principle**: Wrap objects in decorator objects that add behavior while conforming to the same interface. Decorators stack, each adding one responsibility.

## The approach

**Decorator** wraps an object with another object that adds behavior while implementing the same interface. The client uses the decorated object exactly like the original.

### Pattern structure

```typescript
// Step 1: Define the core interface
interface DataSource {
  write(data: string): void;
  read(): string;
}

// Step 2: Implement the core functionality
class FileDataSource implements DataSource {
  constructor(private filename: string) {}
  
  write(data: string): void {
    console.log(`[FileDataSource] Writing to ${this.filename}`);
    // Simplified: in production, use fs.writeFileSync
  }
  
  read(): string {
    console.log(`[FileDataSource] Reading from ${this.filename}`);
    return 'file contents'; // Simplified
  }
}

// Step 3: Create a base decorator class (optional but useful)
abstract class DataSourceDecorator implements DataSource {
  constructor(protected wrappee: DataSource) {}
  
  write(data: string): void {
    this.wrappee.write(data); // Delegate to wrapped object
  }
  
  read(): string {
    return this.wrappee.read(); // Delegate to wrapped object
  }
}

// Step 4: Create concrete decorators
class EncryptionDecorator extends DataSourceDecorator {
  write(data: string): void {
    console.log('[EncryptionDecorator] Encrypting...');
    const encrypted = this.encrypt(data);
    super.write(encrypted); // Delegate to wrapped object
  }
  
  read(): string {
    const data = super.read();
    console.log('[EncryptionDecorator] Decrypting...');
    return this.decrypt(data);
  }
  
  private encrypt(data: string): string {
    // Simplified: real encryption would use crypto library
    return Buffer.from(data).toString('base64');
  }
  
  private decrypt(data: string): string {
    return Buffer.from(data, 'base64').toString('utf-8');
  }
}

class CompressionDecorator extends DataSourceDecorator {
  write(data: string): void {
    console.log('[CompressionDecorator] Compressing...');
    const compressed = this.compress(data);
    super.write(compressed);
  }
  
  read(): string {
    const data = super.read();
    console.log('[CompressionDecorator] Decompressing...');
    return this.decompress(data);
  }
  
  private compress(data: string): string {
    // Simplified: real compression would use zlib
    return `compressed(${data})`;
  }
  
  private decompress(data: string): string {
    return data.replace(/^compressed\(/, '').replace(/\)$/, '');
  }
}

class LoggingDecorator extends DataSourceDecorator {
  write(data: string): void {
    console.log(`[LoggingDecorator] Writing ${data.length} bytes`);
    super.write(data);
    console.log('[LoggingDecorator] Write complete');
  }
  
  read(): string {
    console.log('[LoggingDecorator] Reading...');
    const data = super.read();
    console.log(`[LoggingDecorator] Read ${data.length} bytes`);
    return data;
  }
}

// Step 5: Stack decorators at runtime
let source: DataSource = new FileDataSource('data.txt');

// Add compression
source = new CompressionDecorator(source);

// Add encryption (wraps compression, which wraps file source)
source = new EncryptionDecorator(source);

// Add logging (wraps encryption, which wraps compression, which wraps file source)
source = new LoggingDecorator(source);

// Client uses decorated object like the original
source.write('sensitive data');
// Output:
// [LoggingDecorator] Writing 14 bytes
// [EncryptionDecorator] Encrypting...
// [CompressionDecorator] Compressing...
// [FileDataSource] Writing to data.txt
// [LoggingDecorator] Write complete

const data = source.read();
// Output:
// [LoggingDecorator] Reading...
// [FileDataSource] Reading from data.txt
// [CompressionDecorator] Decompressing...
// [EncryptionDecorator] Decrypting...
// [LoggingDecorator] Read 13 bytes
```

**Key insight**: Each decorator adds **one responsibility**. Stack them in any order to compose complex behavior from simple pieces.

## Worked example: HTTP middleware chain

Express.js-style middleware is a real-world application of the Decorator pattern. Each middleware adds a responsibility (logging, auth, rate limiting) without modifying the core handler.

```typescript
// Core interface
type HttpHandler = (req: Request, res: Response) => Promise<void>;

interface Request {
  method: string;
  path: string;
  headers: Record<string, string>;
  body: any;
  user?: User;
  rateLimit?: RateLimitInfo;
}

interface Response {
  status: number;
  body: any;
  headers: Record<string, string>;
  setStatus(code: number): void;
  send(data: any): void;
}

interface User {
  id: string;
  email: string;
  roles: string[];
}

interface RateLimitInfo {
  remaining: number;
  resetAt: Date;
}

// Core handler (the component being decorated)
const apiHandler: HttpHandler = async (req, res) => {
  console.log('[API Handler] Processing request');
  res.setStatus(200);
  res.send({ message: 'Success', user: req.user });
};

// Decorator: Logging middleware
function withLogging(handler: HttpHandler): HttpHandler {
  return async (req, res) => {
    const start = Date.now();
    console.log(`[Logging] ${req.method} ${req.path}`);
    
    await handler(req, res); // Delegate to wrapped handler
    
    const duration = Date.now() - start;
    console.log(`[Logging] Response ${res.status} in ${duration}ms`);
  };
}

// Decorator: Authentication middleware
function withAuth(handler: HttpHandler): HttpHandler {
  return async (req, res) => {
    const token = req.headers['authorization'];
    
    if (!token) {
      console.log('[Auth] No token provided');
      res.setStatus(401);
      res.send({ error: 'Unauthorized' });
      return; // Short-circuit: don't call wrapped handler
    }
    
    // Simplified: real auth would verify JWT
    req.user = {
      id: 'user_123',
      email: 'user@example.com',
      roles: ['user']
    };
    console.log(`[Auth] Authenticated user ${req.user.email}`);
    
    await handler(req, res); // Delegate to wrapped handler
  };
}

// Decorator: Rate limiting middleware
function withRateLimit(limit: number, windowMs: number): (handler: HttpHandler) => HttpHandler {
  const requests = new Map<string, { count: number; resetAt: Date }>();
  
  return (handler: HttpHandler) => {
    return async (req, res) => {
      const clientId = req.headers['x-client-id'] || 'anonymous';
      const now = Date.now();
      const record = requests.get(clientId);
      
      if (!record || now > record.resetAt.getTime()) {
        // Reset window
        requests.set(clientId, {
          count: 1,
          resetAt: new Date(now + windowMs)
        });
      } else if (record.count >= limit) {
        // Limit exceeded
        console.log(`[RateLimit] Client ${clientId} exceeded limit`);
        res.setStatus(429);
        res.send({ error: 'Too many requests' });
        return;
      } else {
        // Increment count
        record.count++;
      }
      
      const current = requests.get(clientId)!;
      req.rateLimit = {
        remaining: limit - current.count,
        resetAt: current.resetAt
      };
      console.log(`[RateLimit] ${req.rateLimit.remaining} requests remaining`);
      
      await handler(req, res); // Delegate to wrapped handler
    };
  };
}

// Decorator: CORS middleware
function withCORS(handler: HttpHandler): HttpHandler {
  return async (req, res) => {
    console.log('[CORS] Adding CORS headers');
    res.headers['Access-Control-Allow-Origin'] = '*';
    res.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE';
    res.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
    
    await handler(req, res); // Delegate to wrapped handler
  };
}

// Stack decorators (order matters!)
let handler = apiHandler;
handler = withCORS(handler);          // Add CORS headers
handler = withRateLimit(100, 60000)(handler); // 100 requests per minute
handler = withAuth(handler);          // Authenticate
handler = withLogging(handler);       // Log (outermost, runs first)

// Usage
const req: Request = {
  method: 'GET',
  path: '/api/users',
  headers: {
    'authorization': 'Bearer token123',
    'x-client-id': 'client_abc'
  },
  body: null
};

const res: Response = {
  status: 200,
  body: null,
  headers: {},
  setStatus(code: number) { this.status = code; },
  send(data: any) { this.body = data; }
};

await handler(req, res);
// Output:
// [Logging] GET /api/users
// [Auth] Authenticated user user@example.com
// [RateLimit] 99 requests remaining
// [CORS] Adding CORS headers
// [API Handler] Processing request
// [Logging] Response 200 in 3ms
```

**Result**: Each middleware is a decorator that adds one responsibility. Stack them in different orders for different endpoints (e.g., public endpoints skip auth, admin endpoints add extra logging).

## Worked example: Coffee shop beverage builder

The classic Gang of Four example: a coffee shop models beverages with optional add-ons (milk, sugar, whipped cream). Without Decorator, you'd need a class for every combination (Espresso, MilkEspresso, MilkSugarEspresso, etc.).

```typescript
// Core interface
interface Beverage {
  cost(): number;
  description(): string;
  getIngredients(): string[];
}

// Core implementations
class Espresso implements Beverage {
  cost(): number {
    return 1.99;
  }
  
  description(): string {
    return 'Espresso';
  }
  
  getIngredients(): string[] {
    return ['espresso shot'];
  }
}

class DarkRoast implements Beverage {
  cost(): number {
    return 2.49;
  }
  
  description(): string {
    return 'Dark Roast Coffee';
  }
  
  getIngredients(): string[] {
    return ['dark roast coffee'];
  }
}

class Decaf implements Beverage {
  cost(): number {
    return 2.29;
  }
  
  description(): string {
    return 'Decaf Coffee';
  }
  
  getIngredients(): string[] {
    return ['decaf coffee'];
  }
}

// Base decorator
abstract class BeverageDecorator implements Beverage {
  constructor(protected beverage: Beverage) {}
  
  abstract cost(): number;
  abstract description(): string;
  
  getIngredients(): string[] {
    return this.beverage.getIngredients();
  }
}

// Concrete decorators (add-ons)
class Milk extends BeverageDecorator {
  cost(): number {
    return this.beverage.cost() + 0.50;
  }
  
  description(): string {
    return this.beverage.description() + ', Milk';
  }
  
  getIngredients(): string[] {
    return [...this.beverage.getIngredients(), 'milk'];
  }
}

class Sugar extends BeverageDecorator {
  private scoops: number;
  
  constructor(beverage: Beverage, scoops: number = 1) {
    super(beverage);
    this.scoops = scoops;
  }
  
  cost(): number {
    return this.beverage.cost() + (0.25 * this.scoops);
  }
  
  description(): string {
    return this.beverage.description() + `, ${this.scoops} sugar`;
  }
  
  getIngredients(): string[] {
    return [...this.beverage.getIngredients(), `${this.scoops} sugar`];
  }
}

class WhippedCream extends BeverageDecorator {
  cost(): number {
    return this.beverage.cost() + 0.75;
  }
  
  description(): string {
    return this.beverage.description() + ', Whipped Cream';
  }
  
  getIngredients(): string[] {
    return [...this.beverage.getIngredients(), 'whipped cream'];
  }
}

class Mocha extends BeverageDecorator {
  cost(): number {
    return this.beverage.cost() + 0.60;
  }
  
  description(): string {
    return this.beverage.description() + ', Mocha';
  }
  
  getIngredients(): string[] {
    return [...this.beverage.getIngredients(), 'chocolate syrup'];
  }
}

class CaramelDrizzle extends BeverageDecorator {
  cost(): number {
    return this.beverage.cost() + 0.40;
  }
  
  description(): string {
    return this.beverage.description() + ', Caramel Drizzle';
  }
  
  getIngredients(): string[] {
    return [...this.beverage.getIngredients(), 'caramel drizzle'];
  }
}

// Usage: compose beverages dynamically
let beverage1: Beverage = new Espresso();
beverage1 = new Milk(beverage1);
beverage1 = new WhippedCream(beverage1);
beverage1 = new Sugar(beverage1, 2);

console.log(beverage1.description()); // "Espresso, Milk, Whipped Cream, 2 sugar"
console.log(`$${beverage1.cost().toFixed(2)}`); // "$3.49"
console.log('Ingredients:', beverage1.getIngredients());
// ["espresso shot", "milk", "whipped cream", "2 sugar"]

// Another order (no class explosion!)
let beverage2: Beverage = new DarkRoast();
beverage2 = new Mocha(beverage2);
beverage2 = new Mocha(beverage2); // Double mocha!
beverage2 = new WhippedCream(beverage2);
beverage2 = new CaramelDrizzle(beverage2);

console.log(beverage2.description());
// "Dark Roast Coffee, Mocha, Mocha, Whipped Cream, Caramel Drizzle"
console.log(`$${beverage2.cost().toFixed(2)}`); // "$4.84"

// Without Decorator, you'd need:
// Espresso, MilkEspresso, MilkWhippedCreamEspresso, MilkWhippedCreamSugarEspresso, ...
// DarkRoast, MochaDarkRoast, DoubleMochaDarkRoast, DoubleMochaWhippedCreamDarkRoast, ...
// With 5 add-ons = 32 classes per base beverage! With 3 base beverages = 96 classes!
```

**Result**: Unlimited beverage combinations with only 3 base classes and 5 decorator classes (8 total), instead of hundreds of subclasses.

## When to use it

**Use Decorator when:**

1. **You need to add responsibilities dynamically** (at runtime, not compile time)
2. **Features compose orthogonally** (encryption + compression, logging + auth, milk + sugar)
3. **Inheritance leads to class explosion** (N features = 2^N subclasses)
4. **You want to combine behaviors flexibly** (some endpoints get auth, others don't; some beverages get milk, others don't)

**Red flags indicating you need Decorator:**

- You find yourself creating subclasses just to add one feature (e.g., `CachedUserRepository`, `LoggedUserRepository`, `CachedLoggedUserRepository`)
- Different clients need different combinations of features
- Features are optional or togglable (add logging only in debug mode)

**Don't use Decorator if:**

- **Features are mutually exclusive** (a payment can't be both approved and declined)
- **The added indirection hurts debugging** (stack traces become deep and confusing)
- **The number of combinations is small and stable** (just use inheritance)
- **Decorators need to know about each other** (e.g., encryption decorator needs to access compression decorator's state—this breaks the pattern)

**When Decorator becomes an anti-pattern:**

- **Decorator order matters** and isn't obvious (encryption before compression? logging before auth?)
- **Type safety is lost** (decorators return generic interfaces, losing specific methods)
- **Debugging is hard** because of deep decorator chains

**Decorator vs. other patterns:**

- **Adapter**: Changes an interface (makes incompatible interfaces work together)
- **Decorator**: Adds responsibilities (keeps the same interface)
- **Proxy**: Controls access (lazy loading, access control, remote communication)
- **Decorator**: Extends behavior (adds features like logging, caching, encryption)

## Key points

- Decorator adds responsibilities to objects by wrapping them in decorator objects
- Conforms to the same interface, so decorated objects are used like originals
- Enables flexible, runtime composition of features without class explosion
- Each decorator adds **one responsibility** (Single Responsibility Principle)
- Essential for orthogonal features (middleware, stream processing, UI enhancements)
- Becomes an anti-pattern when features don't compose, order is fragile, or debugging suffers

## Go deeper

- **Gang of Four Design Patterns**: Decorator pattern (the classic coffee shop example)
- **Strata claim C3**: Structural patterns manage boundaries by adding responsibilities transparently
- **Open/Closed Principle**: Classes should be open for extension (via decorators) but closed for modification
- **Middleware pattern**: HTTP middleware (Express, Koa) is Decorator applied to request handlers
- **Java I/O streams**: `BufferedInputStream`, `GZIPInputStream`, `DataInputStream` stack decorators

---

*← [L15 Facade: Simplifying Complex Subsystems](./L15-facade-simplifying-complex-subsystems.md)* · *[L17 Composite: Treating Part-Whole Hierarchies Uniformly](./L17-composite-treating-part-whole-hierarchies-uniformly.md) →*
