# The Five Design Pressures

**Module**: M01 · Patterns as Pressure-Responses  
**Type**: core  
**Estimated time**: 60 minutes  
**Claim**: C1 from Strata synthesis

---

## The core idea

Design patterns become useful when one or more of five recurring design pressures appear in your code. These pressures are the *forces* that make simple, direct code too costly to maintain. Recognizing these pressures is the foundation of pattern-based design judgment.

The five pressures are:

1. **Volatility pressure** — a part of the system changes frequently, and those changes ripple through many files
2. **Coupling pressure** — direct dependencies make the code hard to test, reuse, or change independently
3. **Runtime variation pressure** — behavior must change at runtime based on configuration, user input, or deployment environment
4. **Coordination pressure** — multiple objects must collaborate in complex ways, manage state over time, or handle deferred work
5. **Boundary mismatch pressure** — two subsystems with incompatible interfaces or concerns must work together

Every design pattern in the catalog relieves one or more of these five pressures. When none of these pressures are present, patterns are premature abstraction — structure that costs more than it saves.

Learning to recognize these pressures early, and to estimate their strength, is the core skill of pattern-driven design.

## Why it matters

Most developers learn patterns as a catalog: Factory, Strategy, Observer, Adapter. They memorize the structure but struggle to know *when* to apply each one. The result is either pattern-phobia (never using patterns, even when justified) or pattern-fever (applying them prematurely, creating unnecessary complexity).

Recognizing the five design pressures gives you a decision framework. When code starts to feel difficult, you can ask:

- **Which of these five pressures am I feeling right now?**
- **Which patterns are designed to relieve that specific pressure?**
- **Is the pressure strong enough to justify the cost of adding that pattern?**

This shifts pattern learning from memorization to diagnosis. You stop asking "Which pattern should I use?" and start asking "What pressure am I facing, and is it strong enough to justify the indirection?"

The five-pressure model also helps you avoid premature abstraction. If you can't name a pressure that's currently expensive, you probably don't need a pattern yet. Keep the code simple until one of these five forces appears and starts costing you real time and cognitive load.

## Pressure 1: Volatility

**Definition**: A part of the system changes frequently, and each change forces you to edit multiple files or classes.

**Why it matters**: Volatility becomes a design pressure when the cost of making a single conceptual change (adding a new type, changing a rule) is spread across many files. Each change site is an opportunity for error, inconsistency, or forgetting a spot.

### Worked example: Payment methods

Imagine an e-commerce system that accepts three payment types: credit card, PayPal, bank transfer. Version 1:

```typescript
class OrderProcessor {
  async processOrder(order: Order, paymentType: string, paymentData: any) {
    // Validation
    if (paymentType === 'credit_card') {
      if (!paymentData.cardNumber || !paymentData.cvv) {
        throw new Error('Invalid credit card data');
      }
    } else if (paymentType === 'paypal') {
      if (!paymentData.email) {
        throw new Error('Invalid PayPal data');
      }
    } else if (paymentType === 'bank_transfer') {
      if (!paymentData.accountNumber) {
        throw new Error('Invalid bank transfer data');
      }
    }

    // Processing
    if (paymentType === 'credit_card') {
      await stripePay Processor.charge(paymentData.cardNumber, order.total);
    } else if (paymentType === 'paypal') {
      await paypalClient.sendPayment(paymentData.email, order.total);
    } else if (paymentType === 'bank_transfer') {
      await bankingAPI.transfer(paymentData.accountNumber, order.total);
    }

    // Logging
    if (paymentType === 'credit_card') {
      logger.log(`Credit card payment: ${order.total}`);
    } else if (paymentType === 'paypal') {
      logger.log(`PayPal payment: ${order.total}`);
    } // ... and so on
  }
}
```

Every payment type appears in three places: validation, processing, logging. Adding a new payment type (cryptocurrency, Apple Pay) requires finding and updating all three sections. This is volatility pressure.

A Strategy pattern absorbs this pressure:

```typescript
interface PaymentStrategy {
  validate(data: any): void;
  process(data: any, amount: number): Promise<void>;
  log(amount: number): void;
}

class CreditCardPayment implements PaymentStrategy {
  validate(data: any) {
    if (!data.cardNumber || !data.cvv) throw new Error('Invalid card');
  }
  async process(data: any, amount: number) {
    await stripeProcessor.charge(data.cardNumber, amount);
  }
  log(amount: number) {
    logger.log(`Credit card: ${amount}`);
  }
}

class OrderProcessor {
  async processOrder(order: Order, strategy: PaymentStrategy, data: any) {
    strategy.validate(data);
    await strategy.process(data, order.total);
    strategy.log(order.total);
  }
}
```

Now adding a new payment type is a single class. The pattern centralizes the variation. Volatility pressure justified the indirection.

## Pressure 2: Coupling

**Definition**: One component depends directly on another's implementation details, making them hard to test, reuse, or change independently.

**Why it matters**: Coupling pressure appears when you can't change or test one component without pulling in all its dependencies. Direct instantiation, concrete type references, and hardcoded configuration all create coupling.

### Worked example: Email service

```typescript
class UserService {
  async registerUser(email: string, password: string) {
    const user = await database.saveUser(email, hashPassword(password));
    
    // Send welcome email
    const transport = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      auth: { user: 'app@gmail.com', pass: process.env.SMTP_PASS }
    });
    await transport.sendMail({
      to: email,
      subject: 'Welcome!',
      text: 'Thanks for signing up'
    });
    
    return user;
  }
}
```

This service is tightly coupled to Nodemailer and Gmail. You can't test user registration without sending real emails. You can't switch email providers without changing this class. That's coupling pressure.

Dependency Injection absorbs this:

```typescript
interface EmailService {
  send(to: string, subject: string, body: string): Promise<void>;
}

class NodemailerEmailService implements EmailService {
  async send(to: string, subject: string, body: string) {
    const transport = nodemailer.createTransport({...});
    await transport.sendMail({to, subject, text: body});
  }
}

class MockEmailService implements EmailService {
  async send(to: string, subject: string, body: string) {
    console.log(`MOCK: ${subject} to ${to}`);
  }
}

class UserService {
  constructor(private emailService: EmailService) {}
  
  async registerUser(email: string, password: string) {
    const user = await database.saveUser(email, hashPassword(password));
    await this.emailService.send(email, 'Welcome!', 'Thanks for signing up');
    return user;
  }
}

// Testing
const userService = new UserService(new MockEmailService());

// Production
const userService = new UserService(new NodemailerEmailService());
```

Now testing is trivial. Switching providers is a one-line change. The pattern decoupled the components.

## Pressure 3: Runtime Variation

**Definition**: Behavior must change at runtime based on configuration, user input, or deployment environment — not at compile time.

**Why it matters**: If you hardcode behavior, you must recompile and redeploy to change it. Runtime variation pressure appears when different deployments, tenants, or user preferences require different behavior.

### Worked example: Feature flags

```typescript
class FeatureService {
  isEnabled(userId: string, feature: string): boolean {
    if (feature === 'new_ui') {
      // 10% rollout to user IDs ending in 0
      return userId.endsWith('0');
    } else if (feature === 'dark_mode') {
      // Check user preferences
      const prefs = database.getUserPreferences(userId);
      return prefs.darkMode === true;
    } else if (feature === 'analytics') {
      // Enabled in production only
      return process.env.NODE_ENV === 'production';
    }
    return false;
  }
}
```

Every new feature flag requires editing this method. This is volatility + runtime variation pressure combined. Strategy pattern + Plugin architecture:

```typescript
interface FeatureRule {
  isEnabled(userId: string, context: Context): boolean;
}

class PercentageRolloutRule implements FeatureRule {
  constructor(private percentage: number) {}
  isEnabled(userId: string, context: Context): boolean {
    const hash = hashCode(userId);
    return (hash % 100) < this.percentage;
  }
}

class UserPreferenceRule implements FeatureRule {
  constructor(private prefKey: string) {}
  isEnabled(userId: string, context: Context): boolean {
    return context.userPrefs[this.prefKey] === true;
  }
}

// Load from config at runtime
const featureRules = new Map<string, FeatureRule>();
featureRules.set('new_ui', new PercentageRolloutRule(10));
featureRules.set('dark_mode', new UserPreferenceRule('darkMode'));
```

Now feature flags are configured, not hardcoded. Behavior changes at runtime without redeployment.

## Pressure 4: Coordination

**Definition**: Multiple objects must collaborate across time (undo/redo, workflows), across subsystems (pub-sub notifications), or with explicit state transitions.

**Why it matters**: Coordination pressure appears when inline collaboration logic becomes too tangled to understand, test, or modify. Temporal coupling (A must happen before B) and callback hell are symptoms.

### Worked example: Text editor with undo

```typescript
class TextEditor {
  private content: string = '';
  private history: string[] = [];
  
  insertText(text: string, position: number) {
    this.history.push(this.content); // Save for undo
    this.content = this.content.slice(0, position) + text + this.content.slice(position);
  }
  
  deleteText(start: number, end: number) {
    this.history.push(this.content); // Save for undo
    this.content = this.content.slice(0, start) + this.content.slice(end);
  }
  
  undo() {
    if (this.history.length > 0) {
      this.content = this.history.pop()!;
    }
  }
}
```

This only supports undo, not redo. Adding redo requires rethinking the history structure. Adding command metadata (timestamps, user who made the change) requires changing every method. This is coordination pressure.

Command pattern makes the collaboration explicit:

```typescript
interface Command {
  execute(): void;
  undo(): void;
}

class InsertTextCommand implements Command {
  private oldContent: string;
  constructor(private editor: TextEditor, private text: string, private position: number) {
    this.oldContent = editor.getContent();
  }
  execute() {
    this.editor.setContent(
      this.oldContent.slice(0, this.position) + 
      this.text + 
      this.oldContent.slice(this.position)
    );
  }
  undo() {
    this.editor.setContent(this.oldContent);
  }
}

class CommandHistory {
  private history: Command[] = [];
  private current: number = -1;
  
  execute(command: Command) {
    command.execute();
    this.history = this.history.slice(0, this.current + 1);
    this.history.push(command);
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
}
```

Now undo/redo is explicit, extensible, and testable. Commands can carry metadata. The pattern absorbed coordination pressure.

## Pressure 5: Boundary Mismatch

**Definition**: Two subsystems must work together, but their interfaces or concerns don't align — legacy API vs modern API, domain model vs relational schema, third-party library with the wrong interface.

**Why it matters**: Boundary mismatch pressure appears when adapting between two systems duplicates logic or leaks concerns across layers. Every call site ends up with translation code.

### Worked example: Domain model vs database

```typescript
class OrderService {
  async saveOrder(order: Order) {
    // Flatten rich domain object to database rows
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
  }
}
```

Every method that saves an order must know how to flatten it to SQL. Domain logic (calculateTotal) is mixed with persistence logic. That's boundary mismatch pressure.

Data Mapper pattern isolates the translation:

```typescript
class OrderMapper {
  async save(order: Order) {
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
  }
  
  async load(orderId: string): Promise<Order> {
    const orderRow = await db.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    const itemRows = await db.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    
    // Reconstruct rich domain object
    const items = itemRows.map(row => new OrderItem(
      Product.findById(row.product_id),
      row.quantity,
      row.price
    ));
    
    return new Order(
      orderRow.id,
      Customer.findById(orderRow.customer_id),
      items,
      orderRow.status
    );
  }
}
```

Now domain code never touches SQL. Persistence code is centralized. The boundary is explicit.

## How to apply this

When designing or refactoring, ask yourself:

1. **Which of the five pressures am I feeling?**
2. **How strong is the pressure?** (Minor annoyance vs real productivity drain)
3. **Which patterns are designed to relieve that pressure?**
4. **Is the pressure strong enough to justify the pattern's cost?**

If you can't clearly name a pressure, keep the code simple. Patterns are responses to forces, not general-purpose "good structure."

## Key points

- Five design pressures: volatility, coupling, runtime variation, coordination, boundary mismatch
- Every pattern relieves one or more of these pressures; when none are present, patterns are premature
- Volatility = frequent changes rippling through many files
- Coupling = direct dependencies making testing and reuse difficult
- Runtime variation = behavior must change based on config/environment
- Coordination = objects collaborating across time or subsystems
- Boundary mismatch = incompatible interfaces or concerns between subsystems

## Go deeper

- [Claims C1](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/claims.md) — Full research on when patterns become useful
- [Narrative](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/narrative.md) — Coherent explanation of pressure-driven design

---

*← [Previous lesson](./L01-what-are-design-patterns-really.md)* · *[Next lesson](./L03-when-simple-code-starts-to-fail.md) →*
