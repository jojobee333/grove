# When Simple Code Starts to Fail

**Module**: M01 · Patterns as Pressure-Responses  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C1 from Strata synthesis

---

## The core idea

There is a tipping point in every software system where naive, direct code stops being the simplest option. You add a new feature and suddenly must change five files. You try to write a unit test and discover you need to boot an entire database. You add a third conditional branch and can no longer hold the control flow in your head.

That moment — when maintaining directness becomes more complex than introducing indirection — is when simple code starts to fail. Not because the code is wrong, but because the design pressure has grown strong enough that keeping it simple actually makes it harder to understand, test, and change.

The pressure is a real phenomenon. It has measurable symptoms: duplication, scattered conditionals, deep dependency chains, brittle tests, and change amplification (one conceptual change requires edits in many places). Recognizing when these symptoms cross the threshold from annoyance to genuine productivity drag is the central skill of pattern-driven design.

This lesson teaches you how to spot those tipping points for each of the five design pressures, how to estimate whether you've crossed the threshold, and how to avoid both under-abstraction (living with pain) and over-abstraction (adding structure too early).

## Why it matters

Most pattern misuse happens in one of two failure modes:

1. **Premature abstraction**: Introducing a pattern before the pressure appears, creating indirection that costs more than it saves. You pay immediately for flexibility you might never use.

2. **Technical debt accumulation**: Living with pain long after the pressure has crossed the threshold, creating code that's hard to change, test, or reason about.

Both failures stem from the same root cause: not knowing where the tipping point is. Without a heuristic for recognizing when direct code has become too costly, you either add patterns defensively (just in case) or reactively (way too late).

Learning to spot the tipping point lets you introduce structure at the right moment: when the total cost of the pattern (indirection, conceptual overhead, extra classes) becomes less than the total cost of the pressure it relieves (duplication, scattered changes, brittle tests, cognitive load).

This matters because:

- **Most code starts simple and grows complex**. The right design for 100 lines is not the right design for 10,000 lines. Evolutionary design means recognizing when growth has crossed a threshold.

- **Abstraction has real costs**. Every pattern adds indirection. More classes to navigate. More concepts to hold in working memory. More places where bugs can hide. Those costs are always immediate and certain.

- **Pressure relief is conditional and future-oriented**. The pattern only pays off if the pressure continues. If the code stabilizes after you add the pattern, you paid the cost for no benefit.

The skill is learning to delay abstraction until the pressure is real, then act decisively once it crosses the threshold.

## Tipping point 1: Volatility (change frequency)

**The pressure**: A part of the system changes frequently — new types, new rules, new edge cases — and each change ripples through multiple files.

### Before the tipping point

You have two or three similar types. Adding a new one is a single-file change. Example: three report formats (PDF, CSV, HTML).

```typescript
class ReportService {
  generate(format: string, data: Data): string {
    if (format === 'pdf') return this.generatePDF(data);
    if (format === 'csv') return this.generateCSV(data);
    if (format === 'html') return this.generateHTML(data);
    throw new Error('Unknown format');
  }
}
```

This is fine. Direct. Three branches. One place to change. No indirection.

### At the tipping point

You now have 8-10 report types. Adding a new one requires edits in three places: the generation method, the validation method, and the config schema. Each addition is a three-file change.

```typescript
class ReportService {
  generate(format: string, data: Data): string {
    if (format === 'pdf') return this.generatePDF(data);
    if (format === 'csv') return this.generateCSV(data);
    if (format === 'html') return this.generateHTML(data);
    if (format === 'json') return this.generateJSON(data);
    if (format === 'xml') return this.generateXML(data);
    if (format === 'excel') return this.generateExcel(data);
    if (format === 'markdown') return this.generateMarkdown(data);
    if (format === 'latex') return this.generateLaTeX(data);
    throw new Error('Unknown format');
  }
  
  validate(format: string): boolean {
    return ['pdf', 'csv', 'html', 'json', 'xml', 'excel', 'markdown', 'latex'].includes(format);
  }
}
```

Now adding `format: 'word'` requires updating three methods. If report types change monthly, you've crossed the volatility threshold.

### After introducing the pattern

A Strategy or Factory pattern centralizes the variation:

```typescript
interface ReportGenerator {
  generate(data: Data): string;
}

class PDFGenerator implements ReportGenerator {
  generate(data: Data): string { /* ... */ }
}

class CSVGenerator implements ReportGenerator {
  generate(data: Data): string { /* ... */ }
}

// Registration happens once
const generators = new Map<string, ReportGenerator>();
generators.set('pdf', new PDFGenerator());
generators.set('csv', new CSVGenerator());
// ... all other formats

class ReportService {
  generate(format: string, data: Data): string {
    const generator = generators.get(format);
    if (!generator) throw new Error('Unknown format');
    return generator.generate(data);
  }
}
```

Adding a new format is now a one-line registration. The pattern absorbed the volatility.

### Recognizing the threshold

**Symptom**: Adding a new variant requires edits in 3+ places  
**Threshold**: 5-8 variants, or monthly additions  
**Signal**: You forget to update all the places and introduce bugs  
**Pattern**: Factory Method, Abstract Factory, Plugin, or Strategy

## Tipping point 2: Coupling (dependency web)

**The pressure**: Component A depends on component B, which depends on C and D. Testing A requires bootstrapping C and D. Changes to D break A's tests.

### Before the tipping point

```typescript
class OrderService {
  processOrder(order: Order) {
    const db = new MySQLDatabase();
    db.save(order);
    
    const emailer = new SMTPEmailer();
    emailer.send(order.customerEmail, 'Order confirmed');
  }
}
```

Direct dependencies. Hard to test. But if this is your only service and tests are trivial, coupling is tolerable.

### At the tipping point

You now have 10 services. Each directly instantiates database and email clients. Testing requires:
- A running MySQL instance
- SMTP credentials
- Network access

Tests take 30 seconds each. Half of them are flaky because of network issues. Changing from MySQL to Postgres requires editing 50 files.

### After introducing the pattern

```typescript
interface Database {
  save(order: Order): void;
}

interface Emailer {
  send(to: string, message: string): void;
}

class OrderService {
  constructor(
    private db: Database,
    private emailer: Emailer
  ) {}
  
  processOrder(order: Order) {
    this.db.save(order);
    this.emailer.send(order.customerEmail, 'Order confirmed');
  }
}

// Testing
const service = new OrderService(
  new MockDatabase(),
  new MockEmailer()
);
```

Tests run in milliseconds. No external dependencies. Switching databases is a one-line change at the composition root.

### Recognizing the threshold

**Symptom**: Testing one component requires bootstrapping 3+ dependencies  
**Threshold**: Deep dependency chains (A→B→C→D), or dependencies that are slow/unreliable (database, network)  
**Signal**: Tests are slow, flaky, or hard to write  
**Pattern**: Dependency Injection, Repository, Facade

## Tipping point 3: Runtime variation

**The pressure**: Behavior must change at runtime based on configuration, user input, or deployment environment — not at compile time.

### Before the tipping point

```typescript
function calculatePrice(basePrice: number, userType: string): number {
  if (userType === 'premium') {
    return basePrice * 0.8; // 20% discount
  }
  return basePrice;
}
```

Two user types. One conditional. Simple. Direct.

### At the tipping point

```typescript
function calculatePrice(basePrice: number, user: User): number {
  if (user.type === 'premium') {
    return basePrice * 0.8;
  } else if (user.type === 'enterprise') {
    return basePrice * 0.7;
  } else if (user.type === 'trial') {
    return user.trialDaysLeft > 0 ? basePrice * 0.9 : basePrice;
  } else if (user.type === 'legacy_plan_a') {
    return basePrice * 0.85;
  } else if (user.type === 'legacy_plan_b') {
    return basePrice * 0.75;
  } else if (user.type === 'student') {
    return user.hasValidStudentId ? basePrice * 0.5 : basePrice;
  }
  return basePrice;
}
```

Now imagine this conditional appears in 8 different pricing methods (cart total, shipping, tax calculation). Adding a new user type requires updating 8 places.

### After introducing the pattern

```typescript
interface PricingStrategy {
  calculate(basePrice: number): number;
}

class PremiumPricing implements PricingStrategy {
  calculate(basePrice: number): number {
    return basePrice * 0.8;
  }
}

class EnterprisePricing implements PricingStrategy {
  calculate(basePrice: number): number {
    return basePrice * 0.7;
  }
}

class User {
  constructor(
    public type: string,
    private strategy: PricingStrategy
  ) {}
  
  calculatePrice(basePrice: number): number {
    return this.strategy.calculate(basePrice);
  }
}

// Configuration at runtime
const user = new User('premium', new PremiumPricing());
```

Pricing logic is centralized. Adding a new user type is a one-class change.

### Recognizing the threshold

**Symptom**: Same conditional logic duplicated in 3+ places  
**Threshold**: 5+ variants, or frequent additions  
**Signal**: You forget to update all conditionals and introduce inconsistencies  
**Pattern**: Strategy, State, Plugin

## Tipping point 4: Coordination (temporal and cross-subsystem coupling)

**The pressure**: Objects must collaborate across time (undo/redo, workflows), across subsystems (pub-sub), or with explicit state transitions.

### Before the tipping point

```typescript
class Document {
  private content: string = '';
  
  insert(text: string, position: number) {
    this.content = this.content.slice(0, position) + text + this.content.slice(position);
  }
  
  delete(start: number, end: number) {
    this.content = this.content.slice(0, start) + this.content.slice(end);
  }
}
```

Simple inline mutations. No undo/redo needed. This works fine.

### At the tipping point

Now you need:
- Undo/redo (last 50 operations)
- Collaboration (multiple users editing simultaneously)
- Audit log (who changed what, when)
- Macro recording (replay sequences of edits)

Trying to add undo means tracking state in every method. Collaboration means synchronizing state. Audit means logging every change. The coordination complexity explodes.

### After introducing the pattern

```typescript
interface Command {
  execute(): void;
  undo(): void;
  metadata(): { user: string; timestamp: number };
}

class InsertCommand implements Command {
  constructor(
    private doc: Document,
    private text: string,
    private position: number,
    private user: string
  ) {}
  
  private oldContent: string = '';
  
  execute() {
    this.oldContent = this.doc.getContent();
    this.doc.setContent(
      this.oldContent.slice(0, this.position) + 
      this.text + 
      this.oldContent.slice(this.position)
    );
  }
  
  undo() {
    this.doc.setContent(this.oldContent);
  }
  
  metadata() {
    return { user: this.user, timestamp: Date.now() };
  }
}

class CommandHistory {
  private history: Command[] = [];
  private current: number = -1;
  
  execute(cmd: Command) {
    cmd.execute();
    this.history = this.history.slice(0, this.current + 1);
    this.history.push(cmd);
    this.current++;
  }
  
  undo() {
    if (this.current >= 0) {
      this.history[this.current].undo();
      this.current--;
    }
  }
  
  redo() {
    if (this.current < this.history.length - 1) {
      this.current++;
      this.history[this.current].execute();
    }
  }
  
  getAuditLog(): Array<{ user: string; timestamp: number }> {
    return this.history.map(cmd => cmd.metadata());
  }
}
```

Undo/redo, collaboration, and audit are now trivial. The pattern made coordination explicit.

### Recognizing the threshold

**Symptom**: Workflow logic scattered across many methods; state changes hard to track  
**Threshold**: Need for undo/redo, pub-sub across 3+ components, or state machine with 5+ states  
**Signal**: Adding new workflow features requires rewriting existing methods  
**Pattern**: Command, Observer, State, Mediator

## Tipping point 5: Boundary mismatch

**The pressure**: Two subsystems must work together, but their interfaces or concerns don't align.

### Before the tipping point

```typescript
class OrderService {
  async saveOrder(order: Order) {
    await db.query(
      'INSERT INTO orders (id, total) VALUES (?, ?)',
      [order.id, order.total]
    );
  }
}
```

One method, one table. Mapping is trivial.

### At the tipping point

```typescript
class OrderService {
  async saveOrder(order: Order) {
    // Flatten rich domain object to 3 tables
    await db.query(
      'INSERT INTO orders (id, customer_id, total, status) VALUES (?, ?, ?, ?)',
      [order.id, order.customer.id, order.calculateTotal(), order.status]
    );
    
    for (const item of order.items) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [order.id, item.product.id, item.quantity, item.price]
      );
    }
    
    for (const payment of order.payments) {
      await db.query(
        'INSERT INTO payments (order_id, amount, method) VALUES (?, ?, ?)',
        [order.id, payment.amount, payment.method]
      );
    }
  }
  
  async loadOrder(id: string): Promise<Order> {
    const orderRow = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    const itemRows = await db.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
    const paymentRows = await db.query('SELECT * FROM payments WHERE order_id = ?', [id]);
    
    // Reconstruct object graph
    // ... 50 lines of mapping code
  }
}
```

This save/load logic appears in 10 different service methods. Domain logic is mixed with SQL. That's boundary mismatch pressure.

### After introducing the pattern

```typescript
class OrderMapper {
  async save(order: Order) {
    await db.query(
      'INSERT INTO orders (id, customer_id, total, status) VALUES (?, ?, ?, ?)',
      [order.id, order.customer.id, order.calculateTotal(), order.status]
    );
    
    for (const item of order.items) {
      await this.saveItem(order.id, item);
    }
    
    for (const payment of order.payments) {
      await this.savePayment(order.id, payment);
    }
  }
  
  async load(id: string): Promise<Order> {
    const orderRow = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    const items = await this.loadItems(id);
    const payments = await this.loadPayments(id);
    
    return new Order(
      orderRow.id,
      await Customer.findById(orderRow.customer_id),
      items,
      payments,
      orderRow.status
    );
  }
  
  private async saveItem(orderId: string, item: OrderItem) { /* ... */ }
  private async loadItems(orderId: string): Promise<OrderItem[]> { /* ... */ }
  // ...
}
```

Now domain code never touches SQL. Persistence is isolated. Changing the schema doesn't ripple through the domain model.

### Recognizing the threshold

**Symptom**: Translation code duplicated in 5+ places; domain concerns mixed with persistence/API concerns  
**Threshold**: Rich domain models + relational databases, or third-party APIs with awkward interfaces  
**Signal**: Changing the database schema or API format requires editing many domain methods  
**Pattern**: Adapter, Data Mapper, Repository, Special Case

## How to apply the tipping point heuristic

When you feel pain, run this checklist:

1. **Name the pressure**: Which of the five am I feeling? Volatility? Coupling? Runtime variation? Coordination? Boundary mismatch?

2. **Count the pain**: How many files/methods/conditionals would introducing a pattern eliminate or centralize?

3. **Estimate the threshold**: Have I crossed it, or am I close? Use the thresholds above as rough guides.

4. **Compare costs**: Is the pain worse than the cost of adding one or two new classes and an interface?

5. **Act or wait**: If yes, introduce the pattern now. If no, keep it simple and revisit in a month.

The key is honesty. If you're adding a pattern because it feels sophisticated, you're probably too early. If you're gritting your teeth every time you add a new variant, you're probably too late.

## Key points

- Naive directness is good until design pressure makes it more complex than adding structure
- Five tipping points: volatility (3-5 places to change per addition), coupling (deep dependency chains or slow tests), runtime variation (scattered conditionals), coordination (undo/redo or complex workflows), boundary mismatch (repeated translation logic)
- Introduce patterns just past the tipping point — not before (premature abstraction) or way after (technical debt)
- Count the pain: how many edit sites, how many duplicated conditionals, how many layers of dependencies
- Compare costs: indirection vs pain. If pain > indirection, refactor. Otherwise, wait.

## Go deeper

- [Claims C1 & C5](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/claims.md) — Patterns become useful when pressure justifies cost; premature abstraction is the main failure mode
- [Narrative](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/narrative.md) — Evolutionary design: grow into patterns as forces appear

---

*← [Previous lesson](./L02-the-five-design-pressures.md)* · *[Next lesson](./L04-pattern-languages-vs-pattern-catalogs.md) →*
