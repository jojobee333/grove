# Pattern Languages vs Pattern Catalogs

**Module**: M01 · Patterns as Pressure-Responses  
**Type**: core  
**Estimated time**: 60 minutes  
**Claim**: C1 from Strata synthesis

---

## The core idea

There are two fundamentally different ways to think about design patterns:

**Pattern catalog thinking** treats each pattern as an isolated entry in a reference book. Singleton lives on page 127. Observer lives on page 293. Factory lives on page 107. Each pattern is a separate fact to memorize. You learn what each one is, then try to remember which one to use when.

**Pattern language thinking** treats patterns as elements in a composable vocabulary. Patterns link together. One pattern naturally suggests another. They form coherent sentences: "This layer orchestrates (Service Layer), calls rich business logic (Domain Model), queries through an abstraction (Repository), translates models (Data Mapper), and batches writes (Unit of Work)."

The difference matters profoundly because real systems almost never use just one pattern. They use combinations. And those combinations either compose coherently — each pattern solving a distinct pressure — or compete incoherently — several patterns all attacking the same problem from different angles, creating layered complexity instead of layered clarity.

A catalog view makes you pattern-aware. A language view makes you pattern-fluent. Fluency means knowing not just *what* each pattern is, but *how they fit together*, *when they complement each other*, and *when they're redundant*.

## Why it matters

If you learn patterns as a catalog of isolated solutions, you'll make three kinds of mistakes:

1. **Pattern stacking**: Adding multiple patterns that all solve the same pressure, creating unnecessary indirection. Example: Using Factory + Builder + Prototype all for object construction when one would suffice.

2. **Pattern mismatch**: Choosing a pattern based on surface similarity or name recognition rather than pressure fit. Example: Using Strategy when you actually have a State problem (behavioral changes over time vs. interchangeable algorithms).

3. **Missing composition opportunities**: Failing to see that combining two patterns at different layers solves a complex problem elegantly. Example: Not realizing that Service Layer + Repository + Unit of Work form a coherent transaction boundary.

If you learn patterns as a language — as composable elements that each address a specific design force — you'll develop design fluency. You'll see natural combinations. You'll recognize when two patterns are fighting for the same job. You'll compose systems that read like well-structured sentences rather than random word salad.

This matters because:

- Most non-trivial systems require multiple patterns working together
- Good composition comes from assigning each pattern to a different pressure
- Bad composition comes from stacking patterns without understanding their distinct roles
- Pattern languages emerged precisely because Christopher Alexander (the original pattern theorist) saw that isolated patterns are weak; connected patterns are powerful

## What pattern catalog thinking looks like (anti-pattern)

**Symptom**: Treating patterns as a checklist or reference manual.

### Catalog thinking example 1: Pattern stacking

Developer thinks: *"I'm building an object creation system. Let me see which creational patterns I know: Factory Method, Abstract Factory, Builder, Prototype, Singleton. I should use all of them to make it really robust."*

Result:

```typescript
// Abstract Factory produces Builder instances
class ReportBuilderFactory {
  createBuilder(type: string): ReportBuilder {
    if (type === 'pdf') return new PDFReportBuilder();
    if (type === 'csv') return new CSVReportBuilder();
    throw new Error('Unknown type');
  }
}

// Builder constructs Report using cloned Prototype
class PDFReportBuilder {
  private prototype: PDFReport = PDFReport.getPrototype();
  
  build(): PDFReport {
    const report = this.prototype.clone(); // Prototype pattern
    report.setData(this.data);
    return report;
  }
}

// Singleton ensures one factory instance
class ReportSystem {
  private static factory: ReportBuilderFactory;
  
  static getFactory(): ReportBuilderFactory {
    if (!ReportSystem.factory) {
      ReportSystem.factory = new ReportBuilderFactory();
    }
    return ReportSystem.factory;
  }
}
```

This uses five patterns (Factory Method, Abstract Factory, Builder, Prototype, Singleton) to solve one problem: creating report objects. Each pattern adds indirection without solving a distinct pressure. This is pattern stacking — complexity without corresponding value.

### Catalog thinking example 2: Pattern mismatch

Developer thinks: *"I need to choose between multiple algorithms. That sounds like Strategy pattern."*

But the actual requirement is: *"The text editor has Insert Mode and Command Mode. Keystrokes do different things depending on mode."*

That's not interchangeable algorithms (Strategy). That's behavior changing based on state over time (State pattern). Using Strategy here would require manually switching strategies every time the mode changes, duplicating the state-tracking logic that State pattern encapsulates.

Wrong pattern chosen because the developer matched by surface similarity ("choose between behaviors") rather than pressure fit ("behavior changes when state changes").

## What pattern language thinking looks like (correct approach)

**Symptom**: Treating patterns as composable elements, each solving a distinct force.

### Language thinking example 1: Enterprise transaction boundary

**Pressures identified**:
1. Orchestration pressure: Use cases span multiple domain operations
2. Persistence coupling: Domain model shouldn't know about SQL
3. Query abstraction: Different data sources (SQL, NoSQL, cache)
4. Translation pressure: Domain objects ≠ database rows
5. Transaction consistency: Multiple writes must succeed or fail together

**Pattern composition**:

```typescript
// Service Layer: orchestration pressure
class OrderService {
  constructor(
    private orderRepo: OrderRepository,    // Repository: query abstraction
    private customerRepo: CustomerRepository,
    private unitOfWork: UnitOfWork          // Unit of Work: transaction coordination
  ) {}
  
  async placeOrder(customerId: string, items: CartItem[]): Promise<Order> {
    // Orchestrate use case
    const customer = await this.customerRepo.findById(customerId);
    const order = Order.create(customer, items); // Domain Model: business logic
    
    this.orderRepo.add(order);
    await this.unitOfWork.commit(); // Batch all writes in one transaction
    
    return order;
  }
}

// Repository: query abstraction, hides persistence
class OrderRepository {
  constructor(private mapper: OrderMapper) {} // Data Mapper: translation pressure
  
  async findById(id: string): Promise<Order> {
    const row = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    return this.mapper.toDomain(row); // Translate DB row → Domain object
  }
  
  add(order: Order) {
    this.mapper.toDatabase(order); // Translate Domain object → DB row
    // Actual write deferred to Unit of Work
  }
}

// Data Mapper: boundary mismatch (object vs relational model)
class OrderMapper {
  toDomain(row: any): Order {
    return new Order(row.id, row.total, row.status);
  }
  
  toDatabase(order: Order): any {
    return {
      id: order.id,
      total: order.calculateTotal(), // Domain logic
      status: order.status
    };
  }
}

// Unit of Work: coordination pressure (transactional writes)
class UnitOfWork {
  private newEntities: any[] = [];
  
  register(entity: any) {
    this.newEntities.push(entity);
  }
  
  async commit() {
    await db.transaction(async tx => {
      for (const entity of this.newEntities) {
        await tx.insert(entity);
      }
    });
    this.newEntities = [];
  }
}
```

**Why this composes coherently**:

- **Service Layer** solves orchestration pressure (coordinating multi-step use cases)
- **Repository** solves query abstraction (hiding where/how data is stored)
- **Data Mapper** solves boundary mismatch (object model ≠ relational model)
- **Unit of Work** solves transaction coordination (multiple writes must be atomic)
- **Domain Model** solves business logic centralization (rich behavior, not anemic DTOs)

Each pattern has a **distinct job**. None are redundant. They form a coherent sentence: *"The service orchestrates, the repository queries, the mapper translates, the unit of work batches, the domain model owns logic."*

### Language thinking example 2: Event-driven editor

**Pressures identified**:
1. Undo/redo pressure: Every edit must be reversible
2. Notification pressure: Multiple UI panels must update when the document changes
3. State-dependent behavior: Insert mode vs command mode change what keys do

**Pattern composition**:

```typescript
// Command: undo/redo pressure
interface Command {
  execute(): void;
  undo(): void;
}

class InsertTextCommand implements Command {
  constructor(private doc: Document, private text: string, private pos: number) {}
  private oldContent: string = '';
  
  execute() {
    this.oldContent = this.doc.getContent();
    this.doc.insert(this.text, this.pos);
    this.doc.notifyObservers(); // Trigger Observer
  }
  
  undo() {
    this.doc.setContent(this.oldContent);
    this.doc.notifyObservers();
  }
}

// Observer: notification pressure
interface DocumentObserver {
  update(doc: Document): void;
}

class LineNumberPanel implements DocumentObserver {
  update(doc: Document) {
    this.render(doc.getLineCount());
  }
}

class MinimapPanel implements DocumentObserver {
  update(doc: Document) {
    this.renderMinimap(doc.getContent());
  }
}

class Document {
  private observers: DocumentObserver[] = [];
  private content: string = '';
  
  addObserver(observer: DocumentObserver) {
    this.observers.push(observer);
  }
  
  notifyObservers() {
    for (const obs of this.observers) {
      obs.update(this);
    }
  }
  
  insert(text: string, pos: number) {
    this.content = this.content.slice(0, pos) + text + this.content.slice(pos);
  }
  
  getContent(): string {
    return this.content;
  }
  
  getLineCount(): number {
    return this.content.split('\n').length;
  }
}

// State: state-dependent behavior pressure
interface EditorState {
  handleKeypress(key: string, editor: Editor): void;
}

class InsertMode implements EditorState {
  handleKeypress(key: string, editor: Editor) {
    if (key === 'Esc') {
      editor.setState(new CommandMode());
    } else {
      const cmd = new InsertTextCommand(editor.getDocument(), key, editor.getCursorPos());
      editor.executeCommand(cmd); // Uses Command pattern
    }
  }
}

class CommandMode implements EditorState {
  handleKeypress(key: string, editor: Editor) {
    if (key === 'i') {
      editor.setState(new InsertMode());
    } else if (key === 'u') {
      editor.undo(); // Uses Command history
    }
  }
}

class Editor {
  private state: EditorState = new InsertMode();
  private commandHistory: Command[] = [];
  private document: Document = new Document();
  
  setState(state: EditorState) {
    this.state = state;
  }
  
  handleKeypress(key: string) {
    this.state.handleKeypress(key, this);
  }
  
  executeCommand(cmd: Command) {
    cmd.execute();
    this.commandHistory.push(cmd);
  }
  
  undo() {
    const cmd = this.commandHistory.pop();
    if (cmd) cmd.undo();
  }
  
  getDocument(): Document {
    return this.document;
  }
  
  getCursorPos(): number {
    return 0; // Simplified
  }
}
```

**Why this composes coherently**:

- **Command** solves undo/redo (temporal coordination)
- **Observer** solves notification (cross-subsystem coordination)
- **State** solves mode-dependent behavior (explicit state transitions)

Each pattern addresses a **different collaboration pressure**. They link naturally: State determines which Commands to create, Commands trigger Observers, Observers update views. This is a pattern language: the patterns speak to each other.

### Language thinking example 3: Plugin architecture

**Pressures identified**:
1. Runtime extensibility: Users install plugins without recompiling
2. Type-variant construction: Different plugin types (linters, formatters, analyzers)
3. Behavior selection: Choose which plugins to run based on file type

**Pattern composition**:

```typescript
// Plugin interface: runtime extensibility pressure
interface Plugin {
  name: string;
  run(file: File): void;
}

// Factory Method: type-variant construction
interface PluginFactory {
  createPlugin(config: any): Plugin;
}

class LinterFactory implements PluginFactory {
  createPlugin(config: any): Plugin {
    return new ESLintPlugin(config.rules);
  }
}

class FormatterFactory implements PluginFactory {
  createPlugin(config: any): Plugin {
    return new PrettierPlugin(config.tabWidth);
  }
}

// Strategy: behavior selection based on context
interface PluginSelectionStrategy {
  selectPlugins(file: File, available: Plugin[]): Plugin[];
}

class FileTypeStrategy implements PluginSelectionStrategy {
  selectPlugins(file: File, available: Plugin[]): Plugin[] {
    return available.filter(p => p.supportsFileType(file.extension));
  }
}

// Service Locator: ambient plugin access
class PluginRegistry {
  private static factories = new Map<string, PluginFactory>();
  private static instances = new Map<string, Plugin>();
  
  static registerFactory(type: string, factory: PluginFactory) {
    this.factories.set(type, factory);
  }
  
  static getPlugin(type: string, config: any): Plugin {
    if (!this.instances.has(type)) {
      const factory = this.factories.get(type);
      if (!factory) throw new Error(`Unknown plugin type: ${type}`);
      this.instances.set(type, factory.createPlugin(config));
    }
    return this.instances.get(type)!;
  }
}

// Load from config at startup
const config = loadConfig('plugins.json');
for (const pluginDef of config.plugins) {
  const factory = /* load factory class */;
  PluginRegistry.registerFactory(pluginDef.type, factory);
}
```

**Why this composes coherently**:

- **Plugin interface** solves runtime extensibility
- **Factory Method** solves type-variant construction
- **Strategy** solves context-dependent plugin selection
- **Service Locator** solves ambient plugin access (central registry)

Each pattern has a **clear, non-overlapping role**. The language reads: "Plugins are loaded from config (Plugin), constructed by type (Factory), selected by strategy (Strategy), and accessed globally (Service Locator)."

## How patterns link in real systems

Common pattern chains that compose well:

| Pattern Chain | Composition Logic |
|---------------|-------------------|
| **Abstract Factory → Factory Method → Prototype** | Abstract Factory creates families of factories. Factory Method defers type selection to subclasses. Prototype clones expensive-to-create instances. |
| **Facade → Adapter → Decorator** | Facade simplifies a complex subsystem. Adapter wraps incompatible third-party components. Decorator extends facade behavior dynamically. |
| **Command → Observer → Memento** | Command encapsulates requests. Observer notifies when commands execute. Memento captures state for undo. |
| **Service Layer → Repository → Data Mapper → Unit of Work** | Service Layer orchestrates. Repository queries. Data Mapper translates. Unit of Work batches writes. |
| **Strategy → Template Method → Factory Method** | Strategy selects algorithm family. Template Method defines skeleton with hook points. Factory Method creates strategy-specific components. |

The key: each pattern in the chain solves a **different** pressure. They're not redundant; they're complementary.

## Warning signs of bad composition (anti-patterns)

### Anti-pattern 1: Pattern competition

Multiple patterns all trying to solve the same pressure.

**Example**: Using both Factory Method and Builder for simple object construction. Both are creational patterns. If construction is simple, pick one. If construction is complex AND you need type variability, compose them (Factory creates Builders), but don't use both to solve the same problem.

### Anti-pattern 2: Abstraction stack

Layering patterns without corresponding pressure increases.

**Example**: Repository → DAO → Mapper → Adapter all for basic CRUD. Each layer adds indirection. Unless each layer is solving a distinct pressure (e.g., query abstraction vs translation vs third-party integration), this is over-engineering.

### Anti-pattern 3: Pattern by name

Choosing a pattern because its name sounds related, not because it fits the pressure.

**Example**: Using Facade to "simplify" a simple two-class subsystem. Facade makes sense when a subsystem has 10+ classes and a complex API. For two classes, Facade adds ceremony without simplifying anything.

## How to practice pattern language thinking

1. **Name the pressure first**: Before choosing a pattern, identify which of the five design pressures you're feeling.

2. **One pattern per pressure**: If two patterns both solve the same pressure in your context, pick the simpler one. Don't stack them.

3. **Compose by distinct roles**: When using multiple patterns, make sure each has a different job. Write it out: "This pattern orchestrates, this one translates, this one queries."

4. **Read real systems**: Study open-source projects that use multiple patterns well. Look for how patterns link together, not just which patterns appear.

5. **Refactor in small steps**: Don't redesign everything at once. Add one pattern to solve one pressure. See how it composes with existing structure. Repeat.

## Key points

- A **catalog** treats patterns as isolated facts; a **language** treats them as composable elements
- Real systems use multiple patterns; good composition assigns each pattern to a different pressure
- Pattern stacking (multiple patterns solving the same problem) creates complexity without value
- Pattern languages emerged because connected patterns are more powerful than isolated patterns
- Coherent composition: Service Layer + Repository + Data Mapper + Unit of Work (each has a distinct role)
- Incoherent composition: Factory + Builder + Prototype + Singleton all for simple construction (overlapping roles)

## Go deeper

- [Claims C6](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/claims.md) — Coherent composition comes from assigning different patterns to different pressures
- [Narrative](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/narrative.md) — Pattern fluency vs pattern awareness

---

*← [Previous lesson](./L03-when-simple-code-starts-to-fail.md)* · *[Next lesson](./L05-construction-coupling-the-core-problem.md) →*
