# Factory Method: Deferring Concrete Type Selection

**Module**: M02 · Creational Patterns: When Construction Becomes Complex  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C2 from Strata synthesis

---

## The core idea

You have a class that orchestrates a workflow — loading a document, processing a request, rendering a UI component — but the exact type of object it needs to create varies depending on context. Different subclasses, configurations, or deployment environments need different concrete implementations.

If you hardcode `new ConcreteClassName()` inside the parent class's workflow method, every new type forces you to modify the parent. If you scatter type-selection conditionals (`if type === 'pdf' then new PdfParser()`) throughout the workflow logic, you duplicate decision logic and tightly couple the parent to all possible concrete types.

**Factory Method** solves this by **deferring the construction decision to subclasses**. The parent class defines an abstract `createObject()` method that subclasses override to return their specific concrete type. The parent's workflow calls `this.createObject()` without knowing which concrete class will be returned.

This is **creation delegation**: the parent knows **when** to create an object (during the workflow), but not **which** concrete type. Subclasses know **which** type, but not **when** it's needed. The separation of concerns makes the parent extensible without modification.

## Why it matters

Factory Method is often the first creational pattern developers encounter, and it's frequently misunderstood in two ways:

1. **Over-applied**: Used when a simple config-driven lookup or Dependency Injection would suffice, creating unnecessary inheritance hierarchies.

2. **Under-applied**: Direct instantiation scattered through parent classes that logically should be extensible, making adding new types require editing core workflow logic.

The key to using Factory Method correctly is recognizing **when construction coupling exists within an inheritance hierarchy**. If your parent class contains workflow logic that shouldn't change but needs different concrete types in different contexts, Factory Method is justified. If you don't have an inheritance hierarchy or the type decision doesn't vary by subclass, simpler patterns (config lookup, DI) are better.

This matters because:

- **Inheritance is the costliest form of coupling** in OOP. Factory Method can reduce that coupling (by deferring type decisions) or increase it (by creating unnecessary subclass proliferation).
- **Most object creation doesn't require Factory Method**. Learning when NOT to use it is more valuable than learning the pattern itself.
- **The pattern emerges from pressure**, not from anticipation. You rarely design Factory Method upfront; you refactor into it when construction coupling in a parent class becomes expensive.

For someone learning to teach design patterns, Factory Method is the canonical example of **extension without modification** (Open/Closed Principle applied to object creation). Understanding its pressure-response model — construction coupling within inheritance — teaches the diagnostic skill: "Does this parent class need different objects in different subcontexts?"

## Example 1: Document loader (file format variation)

### Before Factory Method (construction coupling in parent)

```typescript
class DocumentEditor {
  loadFile(path: string, format: string): Document {
    let parser;
    
    if (format === 'pdf') {
      parser = new PdfParser();
    } else if (format === 'markdown') {
      parser = new MarkdownParser();
    } else if (format === 'docx') {
      parser = new DocxParser();
    } else {
      throw new Error('Unsupported format');
    }
    
    const rawData = fs.readFileSync(path);
    return parser.parse(rawData);
  }
  
  saveFile(doc: Document, path: string, format: string) {
    let serializer;
    
    if (format === 'pdf') {
      serializer = new PdfSerializer();
    } else if (format === 'markdown') {
      serializer = new MarkdownSerializer();
    } else if (format === 'docx') {
      serializer = new DocxSerializer();
    } else {
      throw new Error('Unsupported format');
    }
    
    const data = serializer.serialize(doc);
    fs.writeFileSync(path, data);
  }
}
```

**Problems**:
- Format-selection logic duplicated in `loadFile` and `saveFile`
- Adding a new format (e.g., HTML) requires editing both methods
- Parent class knows about all possible concrete parser/serializer types

### After Factory Method (construction delegated to subclasses)

```typescript
interface FileParser {
  parse(data: Buffer): Document;
}

interface FileSerializer {
  serialize(doc: Document): Buffer;
}

abstract class DocumentEditor {
  // Factory methods: subclasses provide concrete implementations
  abstract createParser(): FileParser;
  abstract createSerializer(): FileSerializer;
  
  // Template method: parent defines workflow, delegates construction
  loadFile(path: string): Document {
    const parser = this.createParser();
    const rawData = fs.readFileSync(path);
    return parser.parse(rawData);
  }
  
  saveFile(doc: Document, path: string) {
    const serializer = this.createSerializer();
    const data = serializer.serialize(doc);
    fs.writeFileSync(path, data);
  }
}

class PdfDocumentEditor extends DocumentEditor {
  createParser(): FileParser {
    return new PdfParser();
  }
  
  createSerializer(): FileSerializer {
    return new PdfSerializer();
  }
}

class MarkdownDocumentEditor extends DocumentEditor {
  createParser(): FileParser {
    return new MarkdownParser();
  }
  
  createSerializer(): FileSerializer {
    return new MarkdownSerializer();
  }
}

class DocxDocumentEditor extends DocumentEditor {
  createParser(): FileParser {
    return new DocxParser();
  }
  
  createSerializer(): FileSerializer {
    return new DocxSerializer();
  }
}
```

**Benefits**:
- Parent class (`DocumentEditor`) defines workflow logic once
- Adding a new format (e.g., `HtmlDocumentEditor`) requires zero changes to parent
- No conditionals in parent — format decision is structural, not procedural
- Each subclass encapsulates format-specific construction

### Usage

```typescript
const pdfEditor = new PdfDocumentEditor();
const doc = pdfEditor.loadFile('report.pdf');
pdfEditor.saveFile(doc, 'report-copy.pdf');

const mdEditor = new MarkdownDocumentEditor();
const readme = mdEditor.loadFile('README.md');
mdEditor.saveFile(readme, 'README-backup.md');
```

## Example 2: UI component rendering (platform variation)

### Before Factory Method (platform conditionals scattered)

```typescript
class Dialog {
  constructor(private platform: string) {}
  
  render() {
    let button;
    let textField;
    
    if (this.platform === 'windows') {
      button = new WindowsButton();
      textField = new WindowsTextField();
    } else if (this.platform === 'macos') {
      button = new MacButton();
      textField = new MacTextField();
    } else if (this.platform === 'linux') {
      button = new LinuxButton();
      textField = new LinuxTextField();
    }
    
    button.render();
    textField.render();
  }
}
```

**Problems**:
- Platform logic duplicated for every UI element
- Adding a new platform requires editing every render method
- Parent class tightly coupled to all platform-specific classes

### After Factory Method (platform selection delegated)

```typescript
interface Button {
  render(): void;
}

interface TextField {
  render(): void;
}

abstract class Dialog {
  abstract createButton(): Button;
  abstract createTextField(): TextField;
  
  render() {
    const button = this.createButton();
    const textField = this.createTextField();
    
    button.render();
    textField.render();
  }
}

class WindowsDialog extends Dialog {
  createButton(): Button {
    return new WindowsButton();
  }
  
  createTextField(): TextField {
    return new WindowsTextField();
  }
}

class MacDialog extends Dialog {
  createButton(): Button {
    return new MacButton();
  }
  
  createTextField(): TextField {
    return new MacTextField();
  }
}

class LinuxDialog extends Dialog {
  createButton(): Button {
    return new LinuxButton();
  }
  
  createTextField(): TextField {
    return new LinuxTextField();
  }
}
```

**Benefits**:
- Adding a new platform (e.g., `AndroidDialog`) requires zero parent changes
- Platform selection is structural (choose subclass at startup) not procedural (conditionals everywhere)
- Each platform subclass encapsulates all platform-specific construction

### Usage

```typescript
const platform = detectPlatform();

let dialog: Dialog;
if (platform === 'windows') {
  dialog = new WindowsDialog();
} else if (platform === 'macos') {
  dialog = new MacDialog();
} else {
  dialog = new LinuxDialog();
}

dialog.render(); // Platform-specific UI, no conditionals in Dialog
```

## Example 3: Payment processing (gateway variation)

### Before Factory Method

```typescript
class CheckoutService {
  processPayment(amount: number, method: string) {
    let gateway;
    
    if (method === 'credit_card') {
      gateway = new StripeGateway();
    } else if (method === 'paypal') {
      gateway = new PayPalGateway();
    } else if (method === 'crypto') {
      gateway = new CoinbaseGateway();
    }
    
    gateway.charge(amount);
  }
}
```

### After Factory Method

```typescript
interface PaymentGateway {
  charge(amount: number): void;
  refund(transactionId: string): void;
}

abstract class CheckoutService {
  abstract createGateway(): PaymentGateway;
  
  processPayment(amount: number) {
    const gateway = this.createGateway();
    gateway.charge(amount);
  }
  
  processRefund(transactionId: string) {
    const gateway = this.createGateway();
    gateway.refund(transactionId);
  }
}

class CreditCardCheckoutService extends CheckoutService {
  createGateway(): PaymentGateway {
    return new StripeGateway();
  }
}

class PayPalCheckoutService extends CheckoutService {
  createGateway(): PaymentGateway {
    return new PayPalGateway();
  }
}

class CryptoCheckoutService extends CheckoutService {
  createGateway(): PaymentGateway {
    return new CoinbaseGateway();
  }
}
```

## When to use Factory Method

### Use it when:

1. **Construction varies by subclass**: Different subclasses need different concrete types, but share workflow logic
2. **Parent shouldn't know concrete types**: The parent orchestrates behavior, but construction details belong to subclasses
3. **Open/Closed Principle matters**: You expect to add new types without modifying the parent
4. **Template Method pattern emerges**: The parent defines a skeleton algorithm with construction as a hook point

### Don't use it when:

1. **You only have one concrete type**: Direct instantiation is simpler
2. **Type selection is config-driven**: Use a Registry or simple lookup table instead
3. **You don't have natural subclasses**: Creating subclasses just for construction is over-engineering
4. **Dependency Injection fits better**: If type varies by deployment (test vs prod), DI is cleaner

## Factory Method vs other patterns

| Pattern | Use When |
|---------|----------|
| **Factory Method** | Type selection varies by subclass; parent defines workflow, subclass provides concrete type |
| **Simple Factory** (function) | Type selection is a simple lookup; no need for inheritance |
| **Abstract Factory** | Multiple related types must stay consistent (families) |
| **Dependency Injection** | Type varies by environment (test/prod), not by subclass |
| **Builder** | Construction is complex (many steps), not just type selection |

## Common mistakes

### Mistake 1: Using Factory Method when config lookup suffices

```typescript
// Don't do this
abstract class ReportGenerator {
  abstract createFormatter(): Formatter;
}

class PdfReportGenerator extends ReportGenerator {
  createFormatter() { return new PdfFormatter(); }
}

class CsvReportGenerator extends ReportGenerator {
  createFormatter() { return new CsvFormatter(); }
}

// Do this instead
class ReportGenerator {
  constructor(private formatter: Formatter) {}
}

const formatters = new Map([
  ['pdf', new PdfFormatter()],
  ['csv', new CsvFormatter()],
]);

const generator = new ReportGenerator(formatters.get(format));
```

### Mistake 2: Creating subclasses that only differ in construction

If the subclasses have no other behavioral differences, Factory Method is overkill. Use DI or a factory function instead.

## Key points

- **Factory Method** defers object construction to subclasses via an abstract method that subclasses override
- The parent class defines **when** to create (workflow logic); subclasses define **which** type to create
- Use it when construction coupling exists within an inheritance hierarchy and type selection varies by subclass
- Don't use it for simple config-driven type selection or when you don't have natural subclasses
- Combines well with Template Method: parent defines algorithm skeleton, Factory Method is a construction hook point
- Primary benefit: Open/Closed Principle — add new types by adding subclasses, not editing parent

## Go deeper

- [Claims C2](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/claims.md) — Creational patterns absorb construction coupling
- [Narrative](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/narrative.md) — Extension without modification: Open/Closed Principle

---

*← [Previous lesson](./L05-construction-coupling-the-core-problem.md)* · *[Next lesson](./L07-abstract-factory-families-of-related-objects.md) →*
