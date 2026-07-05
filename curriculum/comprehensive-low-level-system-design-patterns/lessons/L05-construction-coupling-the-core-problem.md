# Construction Coupling: The Core Problem

**Module**: M02 · Creational Patterns: When Construction Becomes Complex  
**Type**: core  
**Estimated time**: 60 minutes  
**Claim**: C2 from Strata synthesis

---

## The core idea

When you write `new ConcreteClassName()` directly in your application code, you create a **coupling** — a direct dependency between the code that needs an object (the client) and the exact concrete class of that object (the dependency).

Early in a project, when you have one implementation and it never changes, this feels simple, direct, and correct. And it is. `new EmailSender()` is straightforward. No indirection. No abstraction ceremony. You can read the code and immediately see what happens.

But as systems grow, that coupling becomes a source of pressure. The moment you need to:

- **Swap implementations** based on environment (test vs. production)
- **Choose types at runtime** based on user input or configuration
- **Test components in isolation** without their heavyweight dependencies
- **Add new types** without editing existing client code

...then construction coupling becomes expensive. Every place that says `new ConcreteClassName()` must be found and changed. If there are 20 callsites, you must update 20 places. If the decision logic is complex (e.g., "use MockEmailSender in tests, but SMTPEmailSender in staging and SendGridSender in production"), that logic must be duplicated or centralized.

This lesson defines **construction coupling** as the fundamental pressure that creational patterns solve. Understanding it deeply is prerequisite to understanding when Factory Method, Abstract Factory, Builder, and Dependency Injection are justified.

## Why it matters

Most developers misuse creational patterns in one of two ways:

1. **Too early**: Adding a Factory or Dependency Injection before construction coupling appears, creating indirection debt for flexibility that isn't needed yet.

2. **Too late**: Living with scattered `new ConcreteClassName()` calls long after the codebase has grown to 10+ callsites and 3+ types, creating brittle code that's hard to test and hard to change.

Both failures stem from not recognizing when direct instantiation crosses the threshold from simple to costly.

Learning to spot construction coupling pressure lets you:

- Delay abstraction until it pays rent (avoiding premature indirection)
- Act decisively when coupling becomes expensive (avoiding technical debt)
- Choose the right creational pattern for the specific shape of pressure (Factory vs. Builder vs. DI)

This matters because:

- **Construction is everywhere**: Almost every module creates objects. If you get construction wrong, the pain is systemic.
- **Creational patterns are often over-applied**: Developers add factories "just in case" without measuring the coupling pressure.
- **Testing suffers first**: The earliest symptom of construction coupling is brittle tests that require bootstrapping heavyweight dependencies.

For someone learning to teach design patterns, this lesson is the foundation. You cannot explain when Factory Method is justified without first showing the pressure it solves. Construction coupling is that pressure.

## Example 1: Notification system (environment-based variation)

### Before construction coupling pressure appears

```typescript
class NotificationService {
  sendAlert(user: User, message: string) {
    const sender = new EmailSender();
    sender.send(user.email, message);
  }
}
```

One sender type. Direct instantiation. Simple and clear.

### As construction coupling pressure grows

Now you need:
- Email in test environments (fast, no external dependencies)
- SMS in production (real user notifications)

Without centralizing construction, every method that sends notifications must duplicate the conditional logic:

```typescript
class NotificationService {
  sendAlert(user: User, message: string) {
    const sender = config.env === 'production' 
      ? new SmsSender() 
      : new EmailSender();
    sender.send(user.contactInfo, message);
  }
  
  sendReminder(user: User, message: string) {
    const sender = config.env === 'production' 
      ? new SmsSender() 
      : new EmailSender();
    sender.send(user.contactInfo, message);
  }
  
  sendConfirmation(user: User, message: string) {
    const sender = config.env === 'production' 
      ? new SmsSender() 
      : new EmailSender();
    sender.send(user.contactInfo, message);
  }
}
```

This is construction coupling pressure: the decision of **which type to construct** is scattered. If you add a third environment (staging with a different sender), you must update every method. If you forget one, you introduce a bug.

### After relieving construction coupling with Dependency Injection

```typescript
interface MessageSender {
  send(recipient: string, message: string): void;
}

class EmailSender implements MessageSender {
  send(recipient: string, message: string) {
    console.log(`[EMAIL to ${recipient}] ${message}`);
  }
}

class SmsSender implements MessageSender {
  send(recipient: string, message: string) {
    console.log(`[SMS to ${recipient}] ${message}`);
  }
}

class NotificationService {
  constructor(private sender: MessageSender) {}
  
  sendAlert(user: User, message: string) {
    this.sender.send(user.contactInfo, message);
  }
  
  sendReminder(user: User, message: string) {
    this.sender.send(user.contactInfo, message);
  }
  
  sendConfirmation(user: User, message: string) {
    this.sender.send(user.contactInfo, message);
  }
}

// Configuration at application startup (composition root)
const sender: MessageSender = config.env === 'production' 
  ? new SmsSender() 
  : new EmailSender();

const service = new NotificationService(sender);
```

Now the type decision is made **once**, at startup. Every method in `NotificationService` works with the abstraction `MessageSender`. Adding a third sender type requires changing one line at the composition root, not hunting through 10 methods.

## Example 2: Report generation (type-based variation)

### Before construction coupling pressure appears

```typescript
class ReportService {
  generatePDF(data: Data): string {
    const generator = new PDFGenerator();
    return generator.generate(data);
  }
}
```

One report type. One method. Simple.

### As construction coupling pressure grows

Now you need PDF, CSV, HTML, JSON, and Excel. Each has its own generator class. Without a creational pattern, you scatter conditional logic:

```typescript
class ReportService {
  generate(format: string, data: Data): string {
    let generator;
    
    if (format === 'pdf') {
      generator = new PDFGenerator();
    } else if (format === 'csv') {
      generator = new CSVGenerator();
    } else if (format === 'html') {
      generator = new HTMLGenerator();
    } else if (format === 'json') {
      generator = new JSONGenerator();
    } else if (format === 'excel') {
      generator = new ExcelGenerator();
    } else {
      throw new Error('Unknown format');
    }
    
    return generator.generate(data);
  }
}
```

Now every method that creates a generator must repeat this conditional logic. If you add a sixth format, you must find and update every place that constructs generators.

This is construction coupling pressure: the decision of **which type to construct based on input** is scattered and duplicated.

### After relieving construction coupling with Factory Method

```typescript
interface ReportGenerator {
  generate(data: Data): string;
}

class PDFGenerator implements ReportGenerator {
  generate(data: Data): string {
    return `[PDF] ${JSON.stringify(data)}`;
  }
}

class CSVGenerator implements ReportGenerator {
  generate(data: Data): string {
    return `[CSV] ${JSON.stringify(data)}`;
  }
}

// Factory centralizes type selection
class ReportGeneratorFactory {
  private static generators = new Map<string, ReportGenerator>([
    ['pdf', new PDFGenerator()],
    ['csv', new CSVGenerator()],
    ['html', new HTMLGenerator()],
    ['json', new JSONGenerator()],
    ['excel', new ExcelGenerator()],
  ]);
  
  static create(format: string): ReportGenerator {
    const generator = this.generators.get(format);
    if (!generator) {
      throw new Error(`Unknown format: ${format}`);
    }
    return generator;
  }
}

class ReportService {
  generate(format: string, data: Data): string {
    const generator = ReportGeneratorFactory.create(format);
    return generator.generate(data);
  }
}
```

Now the type decision is centralized in the factory. Adding a sixth format is a one-line addition to the factory. Every method that needs a generator calls `ReportGeneratorFactory.create(format)`. No scattered conditionals.

## Example 3: Database testing (isolation-based variation)

### Before construction coupling pressure appears

```typescript
class OrderService {
  async saveOrder(order: Order) {
    const db = new PostgresDatabase();
    await db.query('INSERT INTO orders (id, total) VALUES (?, ?)', [order.id, order.total]);
  }
}
```

One database. One production implementation. Simple.

### As construction coupling pressure grows

Now you need to test `OrderService` without a real database. Tests should run in milliseconds, not seconds. They shouldn't depend on network or external state.

But the service directly instantiates `PostgresDatabase`, so every test must either:
1. Boot a real database (slow, flaky)
2. Mock the `new` operator (brittle, requires test framework magic)

This is construction coupling pressure: the **instantiation decision** is hardcoded, making the component untestable in isolation.

### After relieving construction coupling with Dependency Injection

```typescript
interface Database {
  query(sql: string, params: any[]): Promise<void>;
}

class PostgresDatabase implements Database {
  async query(sql: string, params: any[]) {
    // Real database connection
    console.log(`[POSTGRES] ${sql}`, params);
  }
}

class MockDatabase implements Database {
  public queries: Array<{ sql: string; params: any[] }> = [];
  
  async query(sql: string, params: any[]) {
    this.queries.push({ sql, params });
  }
}

class OrderService {
  constructor(private db: Database) {}
  
  async saveOrder(order: Order) {
    await this.db.query('INSERT INTO orders (id, total) VALUES (?, ?)', [order.id, order.total]);
  }
}

// Production
const productionService = new OrderService(new PostgresDatabase());

// Tests
const mockDb = new MockDatabase();
const testService = new OrderService(mockDb);
await testService.saveOrder(new Order('123', 100));
console.log(mockDb.queries); // Verify what was called without hitting a real DB
```

Now tests run in microseconds. No external dependencies. The construction decision (which database to use) is made at composition time, not hardcoded in the service.

## Example 4: Complex object construction (multi-step assembly)

### Before construction coupling pressure appears

```typescript
const report = new Report();
report.title = 'Q4 Sales';
report.author = 'Finance Team';
report.data = salesData;
```

Simple construction. A few properties. One object. No pressure.

### As construction coupling pressure grows

Now `Report` has 15 optional properties, validation rules, and multi-step construction:

```typescript
const report = new Report();
report.title = 'Q4 Sales';
report.author = 'Finance Team';
report.department = 'Sales';
report.startDate = new Date('2024-01-01');
report.endDate = new Date('2024-03-31');
report.includeCharts = true;
report.includeRawData = false;
report.format = 'pdf';
report.locale = 'en-US';
report.currency = 'USD';
report.aggregationLevel = 'monthly';
report.filterCriteria = { region: 'North America' };
report.sortOrder = 'descending';
report.data = salesData;

if (!report.validate()) {
  throw new Error('Invalid report configuration');
}
```

Now every place that creates a report must:
1. Remember all 15 property assignments in the right order
2. Know which are required vs. optional
3. Call `validate()` before use

This construction logic is duplicated in 20 places. That's construction coupling pressure: **complex assembly scattered across the codebase**.

### After relieving construction coupling with Builder

```typescript
class ReportBuilder {
  private report = new Report();
  
  setTitle(title: string): this {
    this.report.title = title;
    return this;
  }
  
  setAuthor(author: string): this {
    this.report.author = author;
    return this;
  }
  
  setDateRange(start: Date, end: Date): this {
    this.report.startDate = start;
    this.report.endDate = end;
    return this;
  }
  
  includeCharts(include: boolean = true): this {
    this.report.includeCharts = include;
    return this;
  }
  
  // ... all other properties
  
  build(): Report {
    if (!this.report.validate()) {
      throw new Error('Invalid report configuration');
    }
    return this.report;
  }
}

const report = new ReportBuilder()
  .setTitle('Q4 Sales')
  .setAuthor('Finance Team')
  .setDateRange(new Date('2024-01-01'), new Date('2024-03-31'))
  .includeCharts()
  .build();
```

Now construction is fluent and self-documenting. The builder encapsulates validation. Every callsite is clear about what's being configured. Adding a new property means updating the builder once, not 20 callsites.

## Recognizing construction coupling pressure

Ask these questions:

1. **How many places construct this type?**
   - 1-2 places: Direct instantiation is fine
   - 5+ places: Construction coupling may be expensive

2. **Does type selection vary by context?**
   - No variation: Direct instantiation is fine
   - Varies by environment/config/input: Factory or DI may pay rent

3. **Is construction complex (many steps, validation, optional parts)?**
   - Simple construction (1-3 lines): Direct instantiation is fine
   - Complex construction (10+ lines): Builder may pay rent

4. **Do tests require the real dependency?**
   - No external dependencies: Direct instantiation is fine
   - Requires database/network/filesystem: DI may pay rent

5. **When adding a new type, how many files must change?**
   - One file: Direct instantiation is fine
   - 5+ files: Factory or DI may centralize the decision

## When to use each creational pattern

| Pressure Shape | Pattern | Why |
|---------------|---------|-----|
| Type selection varies by runtime input (e.g., user choice, config value) | **Factory Method** | Centralizes mapping from input → concrete type |
| Multiple related families of types (e.g., cross-platform UI components) | **Abstract Factory** | Ensures consistent type families |
| Complex multi-step construction with optional parts | **Builder** | Encapsulates assembly logic, provides fluent API |
| Testing isolation, environment-based variation | **Dependency Injection** | Defers type decision to composition root, enables test doubles |
| Expensive object creation, need to clone variants | **Prototype** | Avoids re-initialization cost |
| Load implementations from config or plugins | **Plugin + Factory** | Enables runtime extensibility |

## Key points

- **Construction coupling** is the dependency created when client code directly instantiates concrete types via `new`
- Coupling becomes expensive when: type selection varies, construction is complex, testing requires isolation, or adding types requires editing many files
- Creational patterns solve construction coupling by **centralizing the instantiation decision**
- Choose patterns based on pressure shape: Factory (type selection), Builder (complex assembly), DI (environment/testing), Prototype (expensive clones)
- Delay creational patterns until coupling pressure is real — premature abstraction is worse than scattered `new` calls

## Go deeper

- [Claims C2](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/claims.md) — Creational patterns absorb construction coupling pressure
- [Narrative](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/narrative.md) — Construction as configuration, not business logic

---

*← [Previous lesson](./L04-pattern-languages-vs-pattern-catalogs.md)* · *[Next lesson](./L06-factory-method-deferring-concrete-type-selection.md) →*
