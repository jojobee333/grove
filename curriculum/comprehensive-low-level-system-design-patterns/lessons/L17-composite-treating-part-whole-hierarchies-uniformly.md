# Composite: Treating Part-Whole Hierarchies Uniformly

**Module**: M03 · Structural Patterns: Managing Interface Boundaries  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

You're building a system with part-whole hierarchies—trees, file systems, UI components, organizational charts, menu systems, expression trees. Clients need to work with both **individual objects** (leaves) and **collections of objects** (composites).

Common scenarios:

- **File system**: A directory contains files and other directories. Calculating total size, searching for files, or displaying the tree should work the same way regardless of depth.
- **UI component tree**: A panel contains buttons, text fields, and other panels. Rendering, event handling, and layout should traverse the entire hierarchy uniformly.
- **Expression tree**: An arithmetic expression like `(2 + 3) * 4` is a tree of operators and operands. Evaluating the expression should work recursively without type-checking each node.

**The problem without Composite**:

```typescript
// Without Composite: type-checking everywhere
class File {
  constructor(public name: string, public size: number) {}
}

class Directory {
  constructor(public name: string, public children: (File | Directory)[]) {}
}

// Client code is cluttered with type checks
function getSize(node: File | Directory): number {
  if (node instanceof File) {
    return node.size; // Leaf case
  } else {
    // Composite case: manually iterate and recurse
    let total = 0;
    for (const child of node.children) {
      total += getSize(child); // Recursive call
    }
    return total;
  }
}

function display(node: File | Directory, indent: string = ''): void {
  if (node instanceof File) {
    console.log(`${indent}${node.name} (${node.size} bytes)`);
  } else {
    console.log(`${indent}${node.name}/`);
    for (const child of node.children) {
      display(child, indent + '  ');
    }
  }
}

// Every operation requires type-checking logic scattered across the codebase!
```

**Problems**:
1. **Type-checking clutter**: Every operation (size, display, search) must check whether the node is a leaf or composite
2. **Duplication**: Recursive logic is duplicated in every function
3. **Fragility**: Adding a new node type (e.g., symbolic link) requires updating every function
4. **Client complexity**: Clients must understand the difference between leaves and composites

**The composite principle**: Define a common interface for both leaves and composites. Composites delegate operations to their children, enabling uniform treatment.

## The approach

**Composite** treats individual objects (leaves) and compositions of objects (branches) uniformly through a shared interface. Clients operate on the interface without knowing whether they're working with a leaf or a composite.

### Pattern structure

```typescript
// Step 1: Define a common interface for both leaves and composites
interface FileSystemNode {
  getName(): string;
  getSize(): number;
  display(indent: string): void;
  search(query: string): FileSystemNode[];
}

// Step 2: Implement leaves (individual objects)
class File implements FileSystemNode {
  constructor(private name: string, private size: number) {}
  
  getName(): string {
    return this.name;
  }
  
  getSize(): number {
    return this.size;
  }
  
  display(indent: string): void {
    console.log(`${indent}${this.name} (${this.size} bytes)`);
  }
  
  search(query: string): FileSystemNode[] {
    return this.name.includes(query) ? [this] : [];
  }
}

// Step 3: Implement composites (collections of objects)
class Directory implements FileSystemNode {
  private children: FileSystemNode[] = [];
  
  constructor(private name: string) {}
  
  add(node: FileSystemNode): void {
    this.children.push(node);
  }
  
  remove(node: FileSystemNode): void {
    const index = this.children.indexOf(node);
    if (index > -1) {
      this.children.splice(index, 1);
    }
  }
  
  getName(): string {
    return this.name;
  }
  
  // Composite operations delegate to children
  getSize(): number {
    return this.children.reduce((sum, child) => sum + child.getSize(), 0);
  }
  
  display(indent: string): void {
    console.log(`${indent}${this.name}/`);
    this.children.forEach(child => child.display(indent + '  '));
  }
  
  search(query: string): FileSystemNode[] {
    const results: FileSystemNode[] = [];
    
    // Check if directory name matches
    if (this.name.includes(query)) {
      results.push(this);
    }
    
    // Recursively search children
    for (const child of this.children) {
      results.push(...child.search(query));
    }
    
    return results;
  }
}

// Step 4: Clients treat leaves and composites uniformly
const root = new Directory('root');
const docs = new Directory('docs');
const images = new Directory('images');

docs.add(new File('readme.md', 1024));
docs.add(new File('guide.pdf', 8192));
images.add(new File('logo.png', 2048));
images.add(new File('banner.jpg', 4096));

root.add(docs);
root.add(images);
root.add(new File('index.html', 512));

// Uniform operations (no type-checking needed!)
root.display(''); 
// root/
//   docs/
//     readme.md (1024 bytes)
//     guide.pdf (8192 bytes)
//   images/
//     logo.png (2048 bytes)
//     banner.jpg (4096 bytes)
//   index.html (512 bytes)

console.log(`Total size: ${root.getSize()} bytes`); // 15872

const results = root.search('guide');
results.forEach(node => console.log(node.getName())); // guide.pdf
```

**Key insight**: Composites implement the same interface as leaves but delegate operations to their children. Clients don't need to know whether they're working with a leaf or composite—the structure is transparent.

## Worked example: UI component hierarchy

A UI framework renders components: buttons, text inputs, panels, and forms. Panels and forms contain other components. Rendering, event handling, and layout must traverse the hierarchy without type-checking.

```typescript
// Step 1: Common interface
interface UIComponent {
  render(): string;
  setVisible(visible: boolean): void;
  isVisible(): boolean;
  findById(id: string): UIComponent | null;
}

// Step 2: Leaf components
class Button implements UIComponent {
  private visible = true;
  
  constructor(private id: string, private label: string) {}
  
  render(): string {
    return this.visible ? `<button id="${this.id}">${this.label}</button>` : '';
  }
  
  setVisible(visible: boolean): void {
    this.visible = visible;
  }
  
  isVisible(): boolean {
    return this.visible;
  }
  
  findById(id: string): UIComponent | null {
    return this.id === id ? this : null;
  }
}

class TextInput implements UIComponent {
  private visible = true;
  
  constructor(private id: string, private placeholder: string) {}
  
  render(): string {
    return this.visible 
      ? `<input id="${this.id}" type="text" placeholder="${this.placeholder}" />`
      : '';
  }
  
  setVisible(visible: boolean): void {
    this.visible = visible;
  }
  
  isVisible(): boolean {
    return this.visible;
  }
  
  findById(id: string): UIComponent | null {
    return this.id === id ? this : null;
  }
}

class Label implements UIComponent {
  private visible = true;
  
  constructor(private id: string, private text: string) {}
  
  render(): string {
    return this.visible ? `<label id="${this.id}">${this.text}</label>` : '';
  }
  
  setVisible(visible: boolean): void {
    this.visible = visible;
  }
  
  isVisible(): boolean {
    return this.visible;
  }
  
  findById(id: string): UIComponent | null {
    return this.id === id ? this : null;
  }
}

// Step 3: Composite components
class Panel implements UIComponent {
  private children: UIComponent[] = [];
  private visible = true;
  
  constructor(private id: string, private title: string) {}
  
  add(component: UIComponent): void {
    this.children.push(component);
  }
  
  remove(component: UIComponent): void {
    const index = this.children.indexOf(component);
    if (index > -1) {
      this.children.splice(index, 1);
    }
  }
  
  render(): string {
    if (!this.visible) return '';
    
    const childrenHtml = this.children
      .map(child => child.render())
      .join('\n  ');
    
    return `<div id="${this.id}" class="panel">
  <h3>${this.title}</h3>
  ${childrenHtml}
</div>`;
  }
  
  setVisible(visible: boolean): void {
    this.visible = visible;
    // Propagate to children
    this.children.forEach(child => child.setVisible(visible));
  }
  
  isVisible(): boolean {
    return this.visible;
  }
  
  findById(id: string): UIComponent | null {
    if (this.id === id) return this;
    
    // Recursively search children
    for (const child of this.children) {
      const found = child.findById(id);
      if (found) return found;
    }
    
    return null;
  }
}

class Form implements UIComponent {
  private children: UIComponent[] = [];
  private visible = true;
  
  constructor(private id: string) {}
  
  add(component: UIComponent): void {
    this.children.push(component);
  }
  
  render(): string {
    if (!this.visible) return '';
    
    const childrenHtml = this.children
      .map(child => child.render())
      .join('\n  ');
    
    return `<form id="${this.id}">
  ${childrenHtml}
</form>`;
  }
  
  setVisible(visible: boolean): void {
    this.visible = visible;
    this.children.forEach(child => child.setVisible(visible));
  }
  
  isVisible(): boolean {
    return this.visible;
  }
  
  findById(id: string): UIComponent | null {
    if (this.id === id) return this;
    
    for (const child of this.children) {
      const found = child.findById(id);
      if (found) return found;
    }
    
    return null;
  }
}

// Step 4: Build and render a complex UI
const form = new Form('registration-form');

const personalPanel = new Panel('personal-info', 'Personal Information');
personalPanel.add(new Label('name-label', 'Name:'));
personalPanel.add(new TextInput('name-input', 'Enter your name'));
personalPanel.add(new Label('email-label', 'Email:'));
personalPanel.add(new TextInput('email-input', 'Enter your email'));

const addressPanel = new Panel('address-info', 'Address');
addressPanel.add(new Label('street-label', 'Street:'));
addressPanel.add(new TextInput('street-input', 'Street address'));
addressPanel.add(new Label('city-label', 'City:'));
addressPanel.add(new TextInput('city-input', 'City'));

form.add(personalPanel);
form.add(addressPanel);
form.add(new Button('submit-btn', 'Submit'));

// Render the entire form (recursively renders all children)
console.log(form.render());

// Hide the address panel (recursively hides all children)
addressPanel.setVisible(false);
console.log(form.render()); // Address panel is gone

// Find a specific component by ID (recursively searches the tree)
const emailInput = form.findById('email-input');
console.log(emailInput ? 'Found email input' : 'Not found');
```

**Result**: Clients call `render()`, `setVisible()`, and `findById()` on **any** component without knowing whether it's a button or a panel. The composite structure is transparent.

## Worked example: Expression tree with recursive evaluation

An arithmetic expression parser builds a tree of operators and operands. Evaluating the expression should work recursively without type-checking each node.

```typescript
// Step 1: Common interface
interface Expression {
  evaluate(): number;
  toString(): string;
}

// Step 2: Leaf expressions (operands)
class NumberExpression implements Expression {
  constructor(private value: number) {}
  
  evaluate(): number {
    return this.value;
  }
  
  toString(): string {
    return this.value.toString();
  }
}

class VariableExpression implements Expression {
  constructor(private name: string, private context: Map<string, number>) {}
  
  evaluate(): number {
    const value = this.context.get(this.name);
    if (value === undefined) {
      throw new Error(`Undefined variable: ${this.name}`);
    }
    return value;
  }
  
  toString(): string {
    return this.name;
  }
}

// Step 3: Composite expressions (operators)
class AddExpression implements Expression {
  constructor(private left: Expression, private right: Expression) {}
  
  evaluate(): number {
    return this.left.evaluate() + this.right.evaluate();
  }
  
  toString(): string {
    return `(${this.left.toString()} + ${this.right.toString()})`;
  }
}

class SubtractExpression implements Expression {
  constructor(private left: Expression, private right: Expression) {}
  
  evaluate(): number {
    return this.left.evaluate() - this.right.evaluate();
  }
  
  toString(): string {
    return `(${this.left.toString()} - ${this.right.toString()})`;
  }
}

class MultiplyExpression implements Expression {
  constructor(private left: Expression, private right: Expression) {}
  
  evaluate(): number {
    return this.left.evaluate() * this.right.evaluate();
  }
  
  toString(): string {
    return `(${this.left.toString()} * ${this.right.toString()})`;
  }
}

class DivideExpression implements Expression {
  constructor(private left: Expression, private right: Expression) {}
  
  evaluate(): number {
    const divisor = this.right.evaluate();
    if (divisor === 0) {
      throw new Error('Division by zero');
    }
    return this.left.evaluate() / divisor;
  }
  
  toString(): string {
    return `(${this.left.toString()} / ${this.right.toString()})`;
  }
}

// Step 4: Build and evaluate expressions
const context = new Map<string, number>([
  ['x', 10],
  ['y', 5],
  ['z', 2]
]);

// Expression: ((x + y) * z) - 3
// Tree structure:
//       -
//      / \
//     *   3
//    / \
//   +   z
//  / \
// x   y

const expr = new SubtractExpression(
  new MultiplyExpression(
    new AddExpression(
      new VariableExpression('x', context),
      new VariableExpression('y', context)
    ),
    new VariableExpression('z', context)
  ),
  new NumberExpression(3)
);

console.log(expr.toString()); // "((x + y) * z) - 3"
console.log(expr.evaluate()); // ((10 + 5) * 2) - 3 = 27

// Change variable values
context.set('x', 20);
console.log(expr.evaluate()); // ((20 + 5) * 2) - 3 = 47

// Complex nested expression: (10 + (5 * 2)) / (3 - 1)
const expr2 = new DivideExpression(
  new AddExpression(
    new NumberExpression(10),
    new MultiplyExpression(
      new NumberExpression(5),
      new NumberExpression(2)
    )
  ),
  new SubtractExpression(
    new NumberExpression(3),
    new NumberExpression(1)
  )
);

console.log(expr2.toString()); // "((10 + (5 * 2)) / (3 - 1))"
console.log(expr2.evaluate()); // (10 + 10) / 2 = 10
```

**Result**: Evaluating arbitrarily complex expressions is a single call to `evaluate()`. The recursive structure handles nested operations automatically.

## When to use it

**Use Composite when:**

1. **You have part-whole hierarchies** (trees, file systems, UI components, organizational charts)
2. **Clients need to treat leaves and composites uniformly** (no type-checking clutter)
3. **Operations apply recursively** (size, render, evaluate, search)
4. **The hierarchy can be arbitrarily deep** (files in folders in folders...)

**Red flags indicating you need Composite:**

- You find yourself writing `if (node instanceof Leaf)` everywhere
- Recursive traversal logic is duplicated across multiple functions
- Adding a new node type requires updating every operation
- Clients must understand the difference between leaves and composites

**Don't use Composite if:**

- **Leaves and composites have fundamentally different operations** (breaks the uniform interface)
- **The hierarchy is flat** (just a list—use an array instead)
- **Type safety is critical** (you need compile-time guarantees that a node is a leaf, not a composite)
- **Performance matters** and the recursion overhead is significant

**When Composite becomes an anti-pattern:**

- **Forced uniformity**: Leaves and composites have different operations, but you force them into the same interface (bloated interface with unsupported methods)
- **Type safety loss**: You lose compile-time type checks and must handle unsupported operations at runtime
- **Deep recursion**: The hierarchy is so deep that stack overflow becomes a risk

**Composite vs. other patterns:**

- **Decorator**: Adds responsibilities to individual objects (wraps one object)
- **Composite**: Treats collections of objects uniformly (wraps many objects)
- **Chain of Responsibility**: Passes requests along a chain until handled (linear structure)
- **Composite**: Operates on tree structures (hierarchical)

## Key points

- Composite lets clients treat individual objects and compositions uniformly through a shared interface
- Composites delegate operations to their children, enabling recursive traversal
- Eliminates type-checking clutter and simplifies client code
- Essential for tree structures (file systems, UI components, expression trees)
- Becomes an anti-pattern when leaves and composites have fundamentally different operations or type safety is critical

## Go deeper

- **Gang of Four Design Patterns**: Composite pattern (classic reference)
- **Strata claim C3**: Structural patterns manage boundaries by treating parts and wholes uniformly
- **Visitor pattern**: Separates operations from the composite structure (useful when operations are unstable but the structure is stable)
- **Interpreter pattern**: Uses Composite to represent grammar rules as a tree

---

*← [L16 Decorator: Extending Behavior Without Modification](./L16-decorator-extending-behavior-without-modification.md)* · *[L18 Proxy: Controlling Access and Deferring Work](./L18-proxy-controlling-access-and-deferring-work.md) →*
