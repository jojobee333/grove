# Prototype: Cloning Stateful Variants

**Module**: M02 · Creational Patterns: When Construction Becomes Complex
**Type**: applied
**Estimated time**: 18 minutes
**Claim**: C2 from Strata synthesis

---

## The situation

You need to create new objects that are similar to existing ones, but constructing them from scratch is expensive or complex. Each object has significant state (configuration, internal data, computed values), and rebuilding that state for each new instance wastes time or code.

This appears in several contexts. Game engines spawn enemy variants that share base stats, AI behavior trees, and asset references but differ in position, health, or equipment — cloning a template is faster than reconstructing all shared state. Document editors offer templates (resume, cover letter, report) where each template has complex formatting, styles, placeholder sections, and metadata — users clone a template and fill in their content rather than configuring everything from scratch. Configuration management systems maintain environment presets (development, staging, production) where each preset has dozens of settings — cloning a preset and tweaking a few values is simpler than rebuilding the entire configuration.

The cost of construction-from-scratch varies. Sometimes it's raw performance: initializing a neural network requires loading megabytes of weights, compiling compute graphs, and allocating GPU memory. Sometimes it's code complexity: a UI component might require 30 method calls to configure layout, styling, event handlers, validation rules, and accessibility attributes. Sometimes it's correctness: a database connection pool needs intricate internal state (available connections, active transactions, health checks) that's hard to reproduce manually without errors.

When you find yourself repeatedly building nearly-identical objects from scratch, or when object initialization crosses a complexity or performance threshold, Prototype offers an alternative: **clone an existing instance** instead of calling a constructor.

## The approach

**Prototype** creates new objects by cloning existing instances instead of calling constructors. You keep a prototypical instance (the "template") and copy it when you need a new one, then modify the copy as needed.

### Basic shallow clone

The simplest prototype form performs a shallow copy:

```typescript
interface Cloneable<T> {
  clone(): T;
}

class Configuration implements Cloneable<Configuration> {
  constructor(
    public host: string,
    public port: number,
    public timeout: number,
    public retries: number,
    public headers: Map<string, string>
  ) {}
  
  clone(): Configuration {
    // Shallow copy: primitives copied, objects referenced
    return new Configuration(
      this.host,
      this.port,
      this.timeout,
      this.retries,
      this.headers  // Shared reference - dangerous!
    );
  }
}

const baseConfig = new Configuration(
  "api.example.com",
  443,
  5000,
  3,
  new Map([["User-Agent", "MyApp/1.0"]])
);

const devConfig = baseConfig.clone();
devConfig.host = "dev.example.com";
devConfig.headers.set("X-Debug", "true");

// BUG: baseConfig.headers now also has X-Debug header!
```

Shallow cloning copies primitive values but shares object references. Mutating a shared object affects both the original and the clone. This is rarely what you want.

### Deep clone

Deep cloning recursively copies all nested objects:

```typescript
class GameCharacter implements Cloneable<GameCharacter> {
  constructor(
    public name: string,
    public stats: Map<string, number>,
    public inventory: Item[],
    public position: Vector3,
    public equipment: Equipment
  ) {}
  
  clone(): GameCharacter {
    return new GameCharacter(
      this.name,
      new Map(this.stats),  // New map with copied entries
      this.inventory.map(item => item.clone()),  // Deep copy each item
      this.position.clone(),  // Clone position vector
      this.equipment.clone()  // Clone equipment
    );
  }
}

class Item implements Cloneable<Item> {
  constructor(
    public id: string,
    public name: string,
    public weight: number,
    public durability: number
  ) {}
  
  clone(): Item {
    return new Item(this.id, this.name, this.weight, this.durability);
  }
}

class Vector3 implements Cloneable<Vector3> {
  constructor(public x: number, public y: number, public z: number) {}
  
  clone(): Vector3 {
    return new Vector3(this.x, this.y, this.z);
  }
}

class Equipment implements Cloneable<Equipment> {
  constructor(
    public weapon?: Item,
    public armor?: Item,
    public accessory?: Item
  ) {}
  
  clone(): Equipment {
    return new Equipment(
      this.weapon?.clone(),
      this.armor?.clone(),
      this.accessory?.clone()
    );
  }
}

// Create a warrior template
const warriorTemplate = new GameCharacter(
  "Warrior",
  new Map([["strength", 15], ["agility", 10], ["intelligence", 5]]),
  [new Item("1", "Health Potion", 0.5, 1)],
  new Vector3(0, 0, 0),
  new Equipment(
    new Item("2", "Iron Sword", 3, 100),
    new Item("3", "Chain Mail", 15, 150)
  )
);

// Clone and customize
const player1 = warriorTemplate.clone();
player1.name = "Aragorn";
player1.position = new Vector3(10, 0, 5);
player1.stats.set("strength", 18);

const player2 = warriorTemplate.clone();
player2.name = "Boromir";
player2.position = new Vector3(-5, 0, 8);

// player1 and player2 are independent; changes don't affect each other or the template
```

Deep cloning ensures complete independence between instances but requires careful implementation of the `clone()` method for every nested type.

### Prototype registry

For systems with many templates, a registry manages prototypes by name:

```typescript
class PrototypeRegistry<T extends Cloneable<T>> {
  private prototypes = new Map<string, T>();
  
  register(name: string, prototype: T): void {
    this.prototypes.set(name, prototype);
  }
  
  create(name: string): T {
    const prototype = this.prototypes.get(name);
    if (!prototype) {
      throw new Error(`Prototype '${name}' not found`);
    }
    return prototype.clone();
  }
  
  list(): string[] {
    return Array.from(this.prototypes.keys());
  }
}

// Initialize registry with character templates
const characterRegistry = new PrototypeRegistry<GameCharacter>();

characterRegistry.register("warrior", new GameCharacter(
  "Warrior",
  new Map([["strength", 15], ["agility", 10], ["intelligence", 5]]),
  [new Item("potion", "Health Potion", 0.5, 1)],
  new Vector3(0, 0, 0),
  new Equipment(new Item("sword", "Iron Sword", 3, 100))
));

characterRegistry.register("mage", new GameCharacter(
  "Mage",
  new Map([["strength", 5], ["agility", 8], ["intelligence", 20]]),
  [new Item("scroll", "Fireball Scroll", 0.1, 1)],
  new Vector3(0, 0, 0),
  new Equipment(new Item("staff", "Oak Staff", 2, 80))
));

// Create instances from registry
const warrior1 = characterRegistry.create("warrior");
const warrior2 = characterRegistry.create("warrior");
const mage1 = characterRegistry.create("mage");

console.log(characterRegistry.list()); // ["warrior", "mage"]
```

The registry decouples client code from prototype creation logic and enables runtime configuration of available templates.

## Worked example

A document editor supports multiple templates (resume, cover letter, technical report). Each template has complex formatting, placeholder text, styles, and metadata. Creating one from scratch requires dozens of configuration calls. Instead, we define prototypes and clone them:

```typescript
interface Cloneable<T> {
  clone(): T;
}

class StyleSheet implements Cloneable<StyleSheet> {
  constructor(
    public font: string,
    public fontSize: number,
    public headingSize: number,
    public lineHeight: number,
    public margins: { top: number; right: number; bottom: number; left: number },
    public colors: { primary: string; secondary: string; text: string }
  ) {}
  
  clone(): StyleSheet {
    return new StyleSheet(
      this.font,
      this.fontSize,
      this.headingSize,
      this.lineHeight,
      { ...this.margins },
      { ...this.colors }
    );
  }
}

class Section implements Cloneable<Section> {
  constructor(
    public title: string,
    public content: string,
    public style: "heading" | "body" | "bullet" = "body"
  ) {}
  
  clone(): Section {
    return new Section(this.title, this.content, this.style);
  }
}

class Metadata implements Cloneable<Metadata> {
  constructor(
    public type: string,
    public version: string,
    public author?: string,
    public created?: Date,
    public tags: string[] = []
  ) {}
  
  clone(): Metadata {
    return new Metadata(
      this.type,
      this.version,
      this.author,
      this.created ? new Date(this.created) : undefined,
      [...this.tags]
    );
  }
}

class Document implements Cloneable<Document> {
  constructor(
    public styles: StyleSheet,
    public sections: Section[],
    public metadata: Metadata
  ) {}
  
  clone(): Document {
    return new Document(
      this.styles.clone(),
      this.sections.map(s => s.clone()),
      this.metadata.clone()
    );
  }
  
  addSection(title: string, content: string, style?: "heading" | "body" | "bullet"): void {
    this.sections.push(new Section(title, content, style));
  }
  
  setSectionContent(index: number, content: string): void {
    if (index >= 0 && index < this.sections.length) {
      this.sections[index].content = content;
    }
  }
  
  render(): string {
    let output = `Document: ${this.metadata.type}\n`;
    output += `Author: ${this.metadata.author || "Unknown"}\n\n`;
    
    for (const section of this.sections) {
      if (section.style === "heading") {
        output += `\n## ${section.title}\n`;
      } else {
        output += `\n${section.title}\n${section.content}\n`;
      }
    }
    
    return output;
  }
}

// Define template prototypes
const resumePrototype = new Document(
  new StyleSheet(
    "Arial",
    11,
    18,
    1.5,
    { top: 72, right: 72, bottom: 72, left: 72 },
    { primary: "#000000", secondary: "#333333", text: "#000000" }
  ),
  [
    new Section("Contact Information", "[Your contact details here]", "heading"),
    new Section("Professional Summary", "[Your summary here]", "body"),
    new Section("Experience", "[Your work experience here]", "heading"),
    new Section("Education", "[Your education here]", "heading"),
    new Section("Skills", "[Your skills here]", "bullet")
  ],
  new Metadata("resume", "1.0", undefined, undefined, ["professional", "standard"])
);

const coverLetterPrototype = new Document(
  new StyleSheet(
    "Times New Roman",
    12,
    14,
    1.8,
    { top: 72, right: 90, bottom: 72, left: 90 },
    { primary: "#000000", secondary: "#000000", text: "#000000" }
  ),
  [
    new Section("Header", "[Your name and contact]", "heading"),
    new Section("Date", "[Current date]", "body"),
    new Section("Recipient", "[Hiring manager name and address]", "body"),
    new Section("Salutation", "Dear [Hiring Manager],", "body"),
    new Section("Introduction", "[Opening paragraph]", "body"),
    new Section("Body", "[Main content]", "body"),
    new Section("Conclusion", "[Closing paragraph]", "body"),
    new Section("Signature", "Sincerely,\n[Your name]", "body")
  ],
  new Metadata("cover_letter", "1.0", undefined, undefined, ["business", "formal"])
);

// Factory function to create new documents from templates
function createResumeFor(name: string, email: string): Document {
  const doc = resumePrototype.clone();
  doc.metadata.author = name;
  doc.metadata.created = new Date();
  doc.setSectionContent(0, `${name}\n${email}`);
  return doc;
}

function createCoverLetterFor(name: string, company: string): Document {
  const doc = coverLetterPrototype.clone();
  doc.metadata.author = name;
  doc.metadata.created = new Date();
  doc.setSectionContent(0, `${name}\n[Your Contact Info]`);
  doc.setSectionContent(2, `Hiring Manager\n${company}`);
  doc.setSectionContent(3, `Dear Hiring Manager at ${company},`);
  return doc;
}

// Create personalized documents
const johnResume = createResumeFor("John Doe", "john@example.com");
johnResume.setSectionContent(1, "Experienced software engineer with 8 years in full-stack development.");
johnResume.setSectionContent(2, "Senior Developer at TechCorp (2018-2024)\nBuilt scalable microservices...");

const janeCoverLetter = createCoverLetterFor("Jane Smith", "Acme Corp");
janeCoverLetter.setSectionContent(4, "I am excited to apply for the Senior Engineer position at Acme Corp.");

console.log(johnResume.render());
console.log(janeCoverLetter.render());
```

This example demonstrates several prototype benefits:

1. **Expensive initialization avoided**: Each template's complex style configuration happens once
2. **Consistent defaults**: All resumes share the same formatting and section structure
3. **Easy customization**: Clone then modify only the fields that vary (author, content)
4. **Type safety**: TypeScript ensures clone returns the correct type
5. **Independence**: Changes to one document don't affect others or the prototype

## When to use it

Prototype justifies its cost when:

**Creating new instances from scratch is expensive**: Performance matters when object initialization is slow. Loading a machine learning model, deserializing a large data structure, or initializing a connection pool can take milliseconds to seconds. If you need many similar instances, cloning a pre-initialized prototype amortizes the startup cost across all clones.

**Objects have stateful variants that share most configuration**: When you have a "family" of objects that differ only in a few fields, prototypes eliminate duplication. Game character classes (warrior, mage, rogue) share base stats and abilities but differ in specific values. Environment configurations (dev, staging, prod) share structure but differ in endpoints and credentials. UI themes share layout and component structure but differ in colors and fonts.

**You need a registry of template objects**: When users select from predefined templates, a prototype registry provides a clean interface. Document templates, email templates, and game level templates all benefit from registry-based selection and cloning.

**Construction requires external resources**: If object initialization requires file I/O, database queries, or network calls to fetch configuration, cloning a cached prototype avoids repeated resource access.

### Anti-patterns and pitfalls

**Shallow vs. deep copy confusion**: The most common prototype bug is shallow copying when deep copying is needed:

```typescript
class BadClone implements Cloneable<BadClone> {
  constructor(public config: Map<string, string>) {}
  
  clone(): BadClone {
    return new BadClone(this.config); // Shallow copy!
  }
}

const original = new BadClone(new Map([["key", "value"]]));
const copy = original.clone();
copy.config.set("key", "modified");

console.log(original.config.get("key")); // "modified" - BUG!
```

Always deep copy mutable nested objects. Use `new Map(this.map)` for maps, `[...this.array]` for primitive arrays, and recursive `clone()` calls for object arrays.

**Circular reference explosions**: Deep cloning fails when object graphs have cycles:

```typescript
class Node implements Cloneable<Node> {
  public next?: Node;
  
  constructor(public value: number) {}
  
  clone(): Node {
    const cloned = new Node(this.value);
    if (this.next) {
      cloned.next = this.next.clone(); // Infinite recursion if circular!
    }
    return cloned;
  }
}

const a = new Node(1);
const b = new Node(2);
a.next = b;
b.next = a; // Circular reference

a.clone(); // Stack overflow!
```

For graphs with potential cycles, track visited nodes during cloning:

```typescript
clone(visited = new Map<Node, Node>()): Node {
  if (visited.has(this)) return visited.get(this)!;
  
  const cloned = new Node(this.value);
  visited.set(this, cloned);
  
  if (this.next) {
    cloned.next = this.next.clone(visited);
  }
  
  return cloned;
}
```

**Cloning non-cloneable objects**: Some objects should never be cloned: database connections, file handles, network sockets, timers, threads. Attempting to deep clone these resources causes errors or resource leaks:

```typescript
class BadPrototype implements Cloneable<BadPrototype> {
  constructor(public db: DatabaseConnection) {}
  
  clone(): BadPrototype {
    return new BadPrototype(this.db.clone()); // Can't clone connections!
  }
}
```

For objects containing non-cloneable resources, either share the resource (shallow copy that field) or create a new resource:

```typescript
class GoodPrototype implements Cloneable<GoodPrototype> {
  constructor(
    public config: Config,
    private db: DatabaseConnection
  ) {}
  
  clone(): GoodPrototype {
    return new GoodPrototype(
      this.config.clone(),
      this.db // Share connection (resource pooling handles lifecycle)
    );
  }
}
```

**Over-engineering simple construction**: If object construction is cheap (a few primitive fields, no nested objects), prototype adds complexity without benefit:

```typescript
// Overkill
class Point implements Cloneable<Point> {
  constructor(public x: number, public y: number) {}
  clone(): Point { return new Point(this.x, this.y); }
}

// Just use the constructor
const p2 = new Point(p1.x, p1.y);
```

Use direct construction for simple objects. Reserve prototype for objects with expensive initialization or complex state.

## Key points

- **Prototype creates objects by cloning instead of constructing**: Duplicates an existing instance's state rather than rebuilding it from scratch through constructor calls
- **Useful when initialization is expensive**: Amortizes costly setup (resource loading, computation, I/O) across many instances by doing it once for the prototype
- **Supports stateful variants**: Objects that differ in a few fields but share most configuration benefit from clone-and-modify over full reconstruction
- **Requires implementing clone methods**: Every cloneable type must implement a `clone()` method that correctly duplicates its state
- **Deep vs. shallow copying is critical**: Shallow copying shares object references (causing aliasing bugs), while deep copying recursively duplicates nested objects (required for independence)
- **Prototype registry pattern**: Centralized registry maps names to prototypes, enabling runtime template selection and decoupling clients from prototype creation
- **Trade-off: Clone implementation complexity**: Correctly implementing deep cloning for complex object graphs (especially with circular references) requires careful design
- **Trade-off: Not all objects are cloneable**: Resources like database connections, file handles, and threads cannot be cloned; must be shared or recreated
- **Risk: Shared mutable state**: Forgetting to deep copy a mutable nested object causes subtle aliasing bugs where changes to one clone affect others
- **Risk: Circular reference explosions**: Naive deep cloning fails on cyclic object graphs; requires visited-node tracking to prevent infinite recursion
- **Best for**: Game entity spawning, document templates, configuration presets, test fixture creation, object pooling with configurable prototypes

## Go deeper

- [S011](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S011-prototype-cloning.md) — Prototype helps when stateful variants are costly to rebuild
- [S014](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S014-yagni-speculative.md) — Apply patterns to present pressure, not hypothetical future flexibility

---

*← [L08 Builder: Separating Construction from Representation](./L08-builder-separating-construction-from-representation.md)* · *[L10 Singleton and Dependency Injection](./L10-singleton-and-dependency-injection.md) →*
