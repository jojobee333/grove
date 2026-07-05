# Abstract Factory: Families of Related Objects

**Module**: M02 · Creational Patterns: When Construction Becomes Complex  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C2 from Strata synthesis

---

## The core idea

You need to create **groups of related objects** that must work together coherently. Not just one object, but a family: a Windows button + Windows text field + Windows scrollbar. Or a macOS button + macOS text field + macOS scrollbar. The key pressure is that **mixing families breaks consistency** — a Windows button with a macOS text field creates visual and behavioral inconsistency.

If you create these objects independently with scattered `new WindowsButton()` calls throughout your codebase, you face two problems:

1. **No consistency guarantee**: Nothing prevents code from accidentally mixing `new WindowsButton()` with `new MacTextField()`.
2. **Platform coupling**: Client code must know about all concrete platform types, scattering platform-specific logic everywhere.

**Abstract Factory** solves this by providing an interface for creating entire families of related objects. Client code calls `factory.createButton()`, not `new WindowsButton()`. The factory implementation determines which platform's objects get created, and because all objects come from the same factory instance, they're guaranteed to be compatible.

This is **family consistency** — the pattern ensures all objects created through a single factory instance belong to the same conceptual family.

## Why it matters

Abstract Factory is often confused with Factory Method because both involve factories. The distinction:

- **Factory Method**: Defers type selection to subclasses. Use when you have one object to create, and the type varies by subclass.
- **Abstract Factory**: Creates families of related objects. Use when you have multiple objects that must be created consistently together.

The pressure Abstract Factory solves is **family coherence under variation**. Without it, you scatter platform/theme/variant selection logic, creating brittle code where adding a new variant (e.g., Linux UI components) requires hunting through the codebase to update every object creation callsite.

This matters because:

- **Cross-platform applications** (desktop, mobile, web) are common, and each platform requires consistent UI components.
- **Theme variations** (dark mode, accessibility modes) often require swapping entire sets of visual components.
- **Testing** benefits from family consistency — you can swap production families for test doubles without mixing real and mock objects.

For someone learning to teach design patterns, Abstract Factory is the canonical example of **variant consistency**. The diagnostic question: "Do I have multiple related objects that must stay consistent across variations?" If yes, Abstract Factory may be justified. If no, simpler factory patterns suffice.

## Example 1: Cross-platform UI toolkit

### Before Abstract Factory (scattered platform conditionals)

```typescript
class Application {
  constructor(private platform: string) {}
  
  createUI() {
    let button, textField, scrollbar;
    
    if (this.platform === 'windows') {
      button = new WindowsButton();
      textField = new WindowsTextField();
      scrollbar = new WindowsScrollbar();
    } else if (this.platform === 'macos') {
      button = new MacButton();
      textField = new MacTextField();
      scrollbar = new MacScrollbar();
    } else if (this.platform === 'linux') {
      button = new LinuxButton();
      textField = new LinuxTextField();
      scrollbar = new LinuxScrollbar();
    }
    
    this.renderUI(button, textField, scrollbar);
  }
  
  createDialog() {
    let button, label;
    
    if (this.platform === 'windows') {
      button = new WindowsButton();
      label = new WindowsLabel();
    } else if (this.platform === 'macos') {
      button = new MacButton();
      label = new MacLabel();
    } else if (this.platform === 'linux') {
      button = new LinuxButton();
      label = new LinuxLabel();
    }
    
    this.renderDialog(button, label);
  }
}
```

**Problems**:
- Platform selection logic duplicated in every method
- Adding a new platform (e.g., Android) requires editing every method
- Risk of inconsistent mixing (Windows button with Mac label)

### After Abstract Factory (family consistency guaranteed)

```typescript
interface Button {
  render(): void;
  click(): void;
}

interface TextField {
  render(): void;
  getValue(): string;
}

interface Scrollbar {
  render(): void;
  scroll(delta: number): void;
}

interface UIFactory {
  createButton(): Button;
  createTextField(): TextField;
  createScrollbar(): Scrollbar;
}

class WindowsUIFactory implements UIFactory {
  createButton(): Button {
    return new WindowsButton();
  }
  
  createTextField(): TextField {
    return new WindowsTextField();
  }
  
  createScrollbar(): Scrollbar {
    return new WindowsScrollbar();
  }
}

class MacOSUIFactory implements UIFactory {
  createButton(): Button {
    return new MacButton();
  }
  
  createTextField(): TextField {
    return new MacTextField();
  }
  
  createScrollbar(): Scrollbar {
    return new MacScrollbar();
  }
}

class LinuxUIFactory implements UIFactory {
  createButton(): Button {
    return new LinuxButton();
  }
  
  createTextField(): TextField {
    return new LinuxTextField();
  }
  
  createScrollbar(): Scrollbar {
    return new LinuxScrollbar();
  }
}

class Application {
  constructor(private uiFactory: UIFactory) {}
  
  createUI() {
    const button = this.uiFactory.createButton();
    const textField = this.uiFactory.createTextField();
    const scrollbar = this.uiFactory.createScrollbar();
    
    this.renderUI(button, textField, scrollbar);
  }
  
  createDialog() {
    const button = this.uiFactory.createButton();
    const label = this.uiFactory.createLabel();
    
    this.renderDialog(button, label);
  }
}

// Platform selection happens once at startup
const platform = detectPlatform();
let factory: UIFactory;

if (platform === 'windows') {
  factory = new WindowsUIFactory();
} else if (platform === 'macos') {
  factory = new MacOSUIFactory();
} else {
  factory = new LinuxUIFactory();
}

const app = new Application(factory);
app.createUI();
```

**Benefits**:
- Platform selection made once, enforced everywhere
- Adding a new platform = implementing one new factory, zero changes to Application
- Impossible to mix families (all objects come from the same factory instance)

## Example 2: Document export (format families)

### The pressure

You're building a document editor that exports to PDF, HTML, and Markdown. Each format requires consistent components: a renderer, a serializer, and a validator. Mixing PDF renderer with HTML serializer produces corruption.

### After Abstract Factory

```typescript
interface DocumentRenderer {
  render(doc: Document): string;
}

interface DocumentSerializer {
  serialize(content: string): Buffer;
}

interface DocumentValidator {
  validate(doc: Document): boolean;
}

interface DocumentExportFactory {
  createRenderer(): DocumentRenderer;
  createSerializer(): DocumentSerializer;
  createValidator(): DocumentValidator;
}

class PdfExportFactory implements DocumentExportFactory {
  createRenderer(): DocumentRenderer {
    return new PdfRenderer();
  }
  
  createSerializer(): DocumentSerializer {
    return new PdfSerializer();
  }
  
  createValidator(): DocumentValidator {
    return new PdfValidator();
  }
}

class HtmlExportFactory implements DocumentExportFactory {
  createRenderer(): DocumentRenderer {
    return new HtmlRenderer();
  }
  
  createSerializer(): DocumentSerializer {
    return new HtmlSerializer();
  }
  
  createValidator(): DocumentValidator {
    return new HtmlValidator();
  }
}

class MarkdownExportFactory implements DocumentExportFactory {
  createRenderer(): DocumentRenderer {
    return new MarkdownRenderer();
  }
  
  createSerializer(): DocumentSerializer {
    return new MarkdownSerializer();
  }
  
  createValidator(): DocumentValidator {
    return new MarkdownValidator();
  }
}

class DocumentExporter {
  constructor(private exportFactory: DocumentExportFactory) {}
  
  export(doc: Document): Buffer {
    const validator = this.exportFactory.createValidator();
    if (!validator.validate(doc)) {
      throw new Error('Invalid document');
    }
    
    const renderer = this.exportFactory.createRenderer();
    const content = renderer.render(doc);
    
    const serializer = this.exportFactory.createSerializer();
    return serializer.serialize(content);
  }
}

// Usage
const pdfExporter = new DocumentExporter(new PdfExportFactory());
const htmlExporter = new DocumentExporter(new HtmlExportFactory());

const doc = loadDocument('report.doc');
const pdfData = pdfExporter.export(doc);
const htmlData = htmlExporter.export(doc);
```

## Example 3: Database abstraction (SQL dialects)

### The pressure

You support PostgreSQL, MySQL, and SQLite. Each database has dialect-specific query builders, connection pools, and transaction managers. Mixing PostgreSQL query builder with MySQL transaction manager breaks correctness.

### After Abstract Factory

```typescript
interface QueryBuilder {
  select(columns: string[]): this;
  from(table: string): this;
  where(condition: string): this;
  build(): string;
}

interface ConnectionPool {
  acquire(): Connection;
  release(conn: Connection): void;
}

interface TransactionManager {
  beginTransaction(): Transaction;
  commit(tx: Transaction): void;
  rollback(tx: Transaction): void;
}

interface DatabaseFactory {
  createQueryBuilder(): QueryBuilder;
  createConnectionPool(): ConnectionPool;
  createTransactionManager(): TransactionManager;
}

class PostgresFactory implements DatabaseFactory {
  createQueryBuilder(): QueryBuilder {
    return new PostgresQueryBuilder();
  }
  
  createConnectionPool(): ConnectionPool {
    return new PostgresConnectionPool();
  }
  
  createTransactionManager(): TransactionManager {
    return new PostgresTransactionManager();
  }
}

class MySQLFactory implements DatabaseFactory {
  createQueryBuilder(): QueryBuilder {
    return new MySQLQueryBuilder();
  }
  
  createConnectionPool(): ConnectionPool {
    return new MySQLConnectionPool();
  }
  
  createTransactionManager(): TransactionManager {
    return new MySQLTransactionManager();
  }
}

class Repository {
  constructor(private dbFactory: DatabaseFactory) {}
  
  async findUsers(): Promise<User[]> {
    const pool = this.dbFactory.createConnectionPool();
    const conn = pool.acquire();
    
    const qb = this.dbFactory.createQueryBuilder();
    const query = qb.select(['id', 'name']).from('users').where('active = true').build();
    
    const results = await conn.query(query);
    pool.release(conn);
    
    return results.map(row => new User(row));
  }
  
  async saveUser(user: User): Promise<void> {
    const txManager = this.dbFactory.createTransactionManager();
    const tx = txManager.beginTransaction();
    
    try {
      // ... save logic
      txManager.commit(tx);
    } catch (error) {
      txManager.rollback(tx);
      throw error;
    }
  }
}

// Configuration at startup
const dbType = config.database.type;
let dbFactory: DatabaseFactory;

if (dbType === 'postgres') {
  dbFactory = new PostgresFactory();
} else if (dbType === 'mysql') {
  dbFactory = new MySQLFactory();
} else {
  dbFactory = new SQLiteFactory();
}

const userRepo = new Repository(dbFactory);
```

## When to use Abstract Factory

### Use it when:

1. **Multiple related objects must stay consistent**: You have families (button + textfield + scrollbar), not just single objects
2. **Variant selection is structural, not algorithmic**: Choosing Windows vs macOS is a platform decision, not a runtime algorithm
3. **Client code shouldn't know concrete types**: Application code works with interfaces, not concrete Windows/Mac classes
4. **Family coherence is a hard requirement**: Mixing families produces bugs (visual inconsistency, dialect incompatibility)

### Don't use it when:

1. **You only have one object to create**: Use Factory Method or simple factory function
2. **Objects don't need to stay consistent**: Independent type selection is simpler with config-driven lookup
3. **No natural families**: Forcing unrelated objects into a factory creates artificial coupling
4. **Over-engineering risk**: Adding three classes per variant (factory + 3 products) when two variants exist is 9 classes for what might be 10 lines of conditionals

## Abstract Factory vs other patterns

| Pattern | Use When |
|---------|----------|
| **Abstract Factory** | Multiple related objects must be created consistently together; family coherence required |
| **Factory Method** | Single object to create, type varies by subclass; no family constraint |
| **Builder** | Complex multi-step construction of a single object; not about families |
| **Prototype** | Cloning expensive-to-create objects; not about variant selection |
| **Dependency Injection** | Type varies by environment (test/prod), not by family; objects may be unrelated |

## Common mistakes

### Mistake 1: Using Abstract Factory when objects are unrelated

If your factory creates `Button`, `Database`, and `Logger`, those are not a family — they're independent concerns. Don't force them into a factory just because they vary by environment.

### Mistake 2: Creating factories with only one product

If your factory only has `createButton()`, you don't need Abstract Factory. Use Factory Method or a simple lookup.

## Key points

- **Abstract Factory** creates families of related objects that must stay consistent across variations
- Guarantees family coherence by ensuring all objects come from the same factory implementation
- Platform selection (Windows/Mac/Linux), theme variation (dark/light), or dialect variation (SQL dialects) are canonical use cases
- Use when: multiple related objects + family coherence required + variant selection structural
- Don't use when: single object, objects unrelated, or over-engineering for simple variation
- Combines well with Dependency Injection: inject the factory, not individual products

## Go deeper

- [Claims C2](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/claims.md) — Creational patterns solve construction coupling; Abstract Factory solves family consistency
- [Narrative](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/narrative.md) — Variant consistency: families that must change together

---

*← [Previous lesson](./L06-factory-method-deferring-concrete-type-selection.md)* · *[Next lesson](./L08-builder-separating-construction-from-representation.md) →*
