# Visitor: Separating Operations from Object Structure

**Module**: M04 · Behavioral Patterns: Coordinating Time, State, and Collaboration
**Type**: applied
**Estimated time**: 18 minutes
**Claim**: C4 from Strata synthesis

---

## The situation

You have a complex object structure—perhaps a tree representing an abstract syntax tree, a composite of UI elements, or a collection of heterogeneous domain objects—and you need to perform many different operations on it. The naive approach is to add each operation as a method to every class in the structure, but this quickly becomes unmaintainable. Every time you add a new operation, you must modify every class. The classes become bloated with unrelated functionality, violating the Single Responsibility Principle and making testing harder.

Furthermore, operations often span multiple concerns: rendering, serialization, validation, metric collection, code generation, and more. Mixing all of these into the element classes creates tight coupling between the data structure and its operations. If you want to add a new operation—say, exporting to a new file format—you have to crack open and modify every single class in the hierarchy. This violates the Open/Closed Principle and makes your system brittle and difficult to extend.

The Visitor pattern addresses this by inverting the relationship: instead of objects knowing how to perform operations on themselves, they know how to accept an operation. The operation is externalized into a visitor object that traverses the structure and performs its work. This separation enables you to add new operations without modifying the object structure, while still preserving type safety and polymorphic dispatch.

## The approach

**Visitor** separates operations from the object structure by externalizing each operation into its own visitor class. Element classes in the structure implement a single `accept(visitor)` method that enables **double dispatch**: the concrete element type determines which visitor method is invoked, and the visitor type determines which operation is performed. This two-level polymorphic dispatch is the key mechanism that allows Visitor to cleanly separate concerns while maintaining type safety.

### Core structure

The pattern consists of two hierarchies:

1. **Element hierarchy**: The object structure (Circle, Rectangle, Triangle, etc.) Each element implements `accept(visitor: Visitor)`.
2. **Visitor hierarchy**: The operations (AreaCalculator, PerimeterCalculator, Renderer, etc.) Each visitor implements methods for every concrete element type (`visitCircle`, `visitRectangle`, etc.).

When an element accepts a visitor, it calls the visitor method corresponding to its own type, passing itself as an argument. This is double dispatch in action: the first dispatch is polymorphic (which `accept` method?), the second is also polymorphic (which `visitXYZ` method?).

This first example demonstrates the fundamental structure. We have a shape hierarchy and two operations: calculating area and calculating perimeter. Notice how adding a third operation (say, rendering to SVG) requires zero changes to the shape classes—only a new visitor.

```typescript
// Element interface: objects that accept visitors
interface Shape {
  accept(visitor: ShapeVisitor): void;
}

class Circle implements Shape {
  constructor(public radius: number) {}
  
  accept(visitor: ShapeVisitor) {
    visitor.visitCircle(this);
  }
}

class Rectangle implements Shape {
  constructor(public width: number, public height: number) {}
  
  accept(visitor: ShapeVisitor) {
    visitor.visitRectangle(this);
  }
}

// Visitor interface: operations on elements
interface ShapeVisitor {
  visitCircle(circle: Circle): void;
  visitRectangle(rectangle: Rectangle): void;
}

class AreaCalculator implements ShapeVisitor {
  private totalArea = 0;
  
  visitCircle(circle: Circle) {
    this.totalArea += Math.PI * circle.radius ** 2;
  }
  
  visitRectangle(rectangle: Rectangle) {
    this.totalArea += rectangle.width * rectangle.height;
  }
  
  getTotal(): number {
    return this.totalArea;
  }
}

class PerimeterCalculator implements ShapeVisitor {
  private totalPerimeter = 0;
  
  visitCircle(circle: Circle) {
    this.totalPerimeter += 2 * Math.PI * circle.radius;
  }
  
  visitRectangle(rectangle: Rectangle) {
    this.totalPerimeter += 2 * (rectangle.width + rectangle.height);
  }
  
  getTotal(): number {
    return this.totalPerimeter;
  }
}

// Usage
const shapes: Shape[] = [
  new Circle(5),
  new Rectangle(10, 20),
  new Circle(3)
];

const areaCalc = new AreaCalculator();
const perimCalc = new PerimeterCalculator();

shapes.forEach(shape => {
  shape.accept(areaCalc);
  shape.accept(perimCalc);
});

console.log(`Total area: ${areaCalc.getTotal()}`);
console.log(`Total perimeter: ${perimCalc.getTotal()}`);
```

The key insight here is that each shape knows how to "plug itself in" to a visitor by calling the visitor's appropriate method. The Circle doesn't know how to calculate its own area—it just knows how to tell an AreaCalculator visitor to handle it as a circle. This separation of concerns is what makes the pattern powerful.

### Example 2: Adding operations without modifying elements

Let's add a new operation—SVG rendering—to demonstrate the extensibility advantage. Notice we don't touch the shape classes at all.

```typescript
class SVGRenderer implements ShapeVisitor {
  private svg = '';
  
  visitCircle(circle: Circle) {
    this.svg += `<circle cx="0" cy="0" r="${circle.radius}" />\n`;
  }
  
  visitRectangle(rectangle: Rectangle) {
    this.svg += `<rect x="0" y="0" width="${rectangle.width}" height="${rectangle.height}" />\n`;
  }
  
  getSVG(): string {
    return `<svg>\n${this.svg}</svg>`;
  }
}

// Usage with the same shapes array from Example 1
const renderer = new SVGRenderer();
shapes.forEach(shape => shape.accept(renderer));
console.log(renderer.getSVG());
```

We've added an entire new capability—SVG export—without modifying Circle or Rectangle. This is the Open/Closed Principle in action: the element hierarchy is closed for modification but open for extension via new visitors.

### Example 3: Visitors with state and context

Visitors often need to accumulate state or carry context. Here's a validator that checks business rules and collects violations.

```typescript
interface ValidationRule {
  code: string;
  message: string;
}

class ShapeValidator implements ShapeVisitor {
  private violations: ValidationRule[] = [];
  
  visitCircle(circle: Circle) {
    if (circle.radius <= 0) {
      this.violations.push({
        code: 'INVALID_RADIUS',
        message: `Circle radius must be positive, got ${circle.radius}`
      });
    }
    if (circle.radius > 1000) {
      this.violations.push({
        code: 'RADIUS_TOO_LARGE',
        message: `Circle radius exceeds maximum of 1000`
      });
    }
  }
  
  visitRectangle(rectangle: Rectangle) {
    if (rectangle.width <= 0 || rectangle.height <= 0) {
      this.violations.push({
        code: 'INVALID_DIMENSIONS',
        message: `Rectangle dimensions must be positive`
      });
    }
    const aspectRatio = rectangle.width / rectangle.height;
    if (aspectRatio > 10 || aspectRatio < 0.1) {
      this.violations.push({
        code: 'EXTREME_ASPECT_RATIO',
        message: `Rectangle aspect ratio is extreme: ${aspectRatio.toFixed(2)}`
      });
    }
  }
  
  getViolations(): ValidationRule[] {
    return this.violations;
  }
  
  isValid(): boolean {
    return this.violations.length === 0;
  }
}

// Usage
const validator = new ShapeValidator();
shapes.forEach(shape => shape.accept(validator));

if (!validator.isValid()) {
  console.error('Validation failed:', validator.getViolations());
}
```

This example shows how visitors can build up complex state as they traverse a structure. Each visit method inspects the element and adds to the violation list if needed. The visitor encapsulates all validation logic, keeping it separate from the shape classes themselves.

## Worked example: Abstract Syntax Tree (AST) operations

A compiler parses source code into an Abstract Syntax Tree (AST), a hierarchical representation of the program's structure. Different compiler phases—evaluation, type checking, optimization, code generation, pretty-printing—all operate on the same AST structure. The Visitor pattern is ideal here because the AST structure is stable (the grammar doesn't change often), but we frequently add new operations (new compiler passes, debugging tools, analysis phases).

Let's build a simple expression AST that supports numbers, variables, and binary operations. We'll implement three different visitors: an evaluator that computes values, a pretty-printer that formats expressions, and a type checker that validates operations.

### AST structure with three concrete node types

```typescript
interface ASTNode {
  accept<T>(visitor: ASTVisitor<T>): T;
}

class NumberNode implements ASTNode {
  constructor(public value: number) {}
  
  accept<T>(visitor: ASTVisitor<T>): T {
    return visitor.visitNumber(this);
  }
}

class VariableNode implements ASTNode {
  constructor(public name: string) {}
  
  accept<T>(visitor: ASTVisitor<T>): T {
    return visitor.visitVariable(this);
  }
}

class BinaryOpNode implements ASTNode {
  constructor(
    public left: ASTNode,
    public operator: '+' | '-' | '*' | '/',
    public right: ASTNode
  ) {}
  
  accept<T>(visitor: ASTVisitor<T>): T {
    return visitor.visitBinaryOp(this);
  }
}

interface ASTVisitor<T> {
  visitNumber(node: NumberNode): T;
  visitVariable(node: VariableNode): T;
  visitBinaryOp(node: BinaryOpNode): T;
}
```

Notice we've made the visitor generic (`ASTVisitor<T>`) so different visitors can return different types: the evaluator returns numbers, the pretty-printer returns strings, the type checker returns booleans.

### Visitor 1: Evaluator

```typescript
class Evaluator implements ASTVisitor<number> {
  constructor(private context: Map<string, number> = new Map()) {}
  
  visitNumber(node: NumberNode): number {
    return node.value;
  }
  
  visitVariable(node: VariableNode): number {
    if (!this.context.has(node.name)) {
      throw new Error(`Undefined variable: ${node.name}`);
    }
    return this.context.get(node.name)!;
  }
  
  visitBinaryOp(node: BinaryOpNode): number {
    const left = node.left.accept(this);
    const right = node.right.accept(this);
    
    switch (node.operator) {
      case '+': return left + right;
      case '-': return left - right;
      case '*': return left * right;
      case '/': 
        if (right === 0) throw new Error('Division by zero');
        return left / right;
    }
  }
}
```

### Visitor 2: Pretty-printer

```typescript
class PrettyPrinter implements ASTVisitor<string> {
  visitNumber(node: NumberNode): string {
    return node.value.toString();
  }
  
  visitVariable(node: VariableNode): string {
    return node.name;
  }
  
  visitBinaryOp(node: BinaryOpNode): string {
    const left = node.left.accept(this);
    const right = node.right.accept(this);
    
    // Add parentheses for clarity
    return `(${left} ${node.operator} ${right})`;
  }
}
```

### Visitor 3: Type checker (validates numeric operations)

```typescript
class TypeChecker implements ASTVisitor<boolean> {
  private errors: string[] = [];
  
  visitNumber(node: NumberNode): boolean {
    return true; // Literals are always valid
  }
  
  visitVariable(node: VariableNode): boolean {
    // In a real type checker, we'd check if the variable is declared
    // For this example, we assume all variables are valid
    return true;
  }
  
  visitBinaryOp(node: BinaryOpNode): boolean {
    const leftValid = node.left.accept(this);
    const rightValid = node.right.accept(this);
    
    if (!leftValid || !rightValid) {
      this.errors.push(`Invalid operands for ${node.operator}`);
      return false;
    }
    
    // Additional validation: check for division by literal zero
    if (node.operator === '/' && 
        node.right instanceof NumberNode && 
        node.right.value === 0) {
      this.errors.push('Division by zero detected at compile time');
      return false;
    }
    
    return true;
  }
  
  getErrors(): string[] {
    return this.errors;
  }
}
```

### Putting it all together

```typescript
// Build AST for: (x + 10) * (y - 5)
const ast = new BinaryOpNode(
  new BinaryOpNode(
    new VariableNode('x'),
    '+',
    new NumberNode(10)
  ),
  '*',
  new BinaryOpNode(
    new VariableNode('y'),
    '-',
    new NumberNode(5)
  )
);

// Type check the expression
const typeChecker = new TypeChecker();
const isValid = ast.accept(typeChecker);
console.log('Type valid:', isValid);
console.log('Errors:', typeChecker.getErrors());

// Pretty-print the expression
const printer = new PrettyPrinter();
const formatted = ast.accept(printer);
console.log('Expression:', formatted); // "((x + 10) * (y - 5))"

// Evaluate with x=5, y=20
const context = new Map([['x', 5], ['y', 20]]);
const evaluator = new Evaluator(context);
const result = ast.accept(evaluator);
console.log('Result:', result); // (5 + 10) * (20 - 5) = 225
```

### Why Visitor wins here

This example demonstrates Visitor's core strength: the AST node classes (NumberNode, VariableNode, BinaryOpNode) are **stable**—we don't add new node types frequently. But we **do** add new operations frequently: optimization passes, different code generators (x86, ARM, LLVM IR), debugging tools, profiling instrumentation, etc.

Without Visitor, we'd have to add `evaluate()`, `prettyPrint()`, `typeCheck()`, `generateX86()`, `generateARM()`, `optimize()`, `instrument()`, etc. methods to every single AST node class. With Visitor, we just write new visitor classes. The AST nodes remain simple and focused: they only know their data and how to accept a visitor.

## Double dispatch

Visitor uses **double dispatch**: the element type determines which visitor method is called, and the visitor type determines which operation is performed.

```
shape.accept(visitor)
  → circle.accept(visitor)
    → visitor.visitCircle(circle)
```

The first dispatch is based on the runtime type of `shape` (polymorphic call to `accept`). The second dispatch is based on the compile-time type known inside `Circle.accept()` (calling `visitCircle` with `this`).

This technique sidesteps languages like TypeScript/Java that don't support multi-methods (polymorphic dispatch on multiple arguments). It achieves the same effect through two single-dispatch calls.

## When to use it

Visitor is a powerful pattern, but it comes with trade-offs. Use it when the conditions are right, and avoid it when they're not.

### Ideal conditions for Visitor

1. **Stable element hierarchy, volatile operations**: You have a fixed (or slowly-changing) set of element types, but you frequently add new operations. Adding a new shape type means updating every visitor, but adding a new operation (like SVG export) means just writing one new visitor class.

2. **Operations span multiple element types**: If an operation needs to treat different elements differently (e.g., area calculation for Circle vs. Rectangle), Visitor enables type-safe dispatch without ugly `instanceof` checks or type casts.

3. **Operations are unrelated to element data**: If the operations don't conceptually belong to the elements—like exporting, serializing, or metrics collection—it's better to keep them separate. A Circle shouldn't need to know how to render itself as SVG, generate SQL DDL, or log analytics events.

4. **You control both hierarchies**: Visitor works best when you own the element classes and can add the `accept` method. If you're working with a third-party class hierarchy you can't modify, Visitor won't work without wrapping.

### Anti-patterns and pitfalls

**Don't use Visitor when:**

- **Element hierarchy changes frequently**: Every new element type requires updating *every* visitor. If you add a Triangle shape, you must add `visitTriangle()` to AreaCalculator, PerimeterCalculator, SVGRenderer, Validator, etc. This violates the Open/Closed Principle for the visitor hierarchy.

- **Operations are few and stable**: If you only have one or two operations and they rarely change, just add methods to the element classes. Don't over-engineer with Visitor for simple cases.

- **You don't control the element classes**: If you're working with a library's class hierarchy and can't add an `accept` method, Visitor won't work without wrapping every element in an adapter.

- **Operations don't need element internals**: If your operations only use public methods and don't need access to private fields, a simple function or utility class may be cleaner than Visitor.

**Common mistakes:**

- **Forgetting to update all visitors when adding an element type**: TypeScript's type system will catch this if you use `interface` for the visitor (missing method error), but be aware that adding new elements is the hard direction for Visitor.

- **Mixing responsibilities in visitors**: Each visitor should represent one cohesive operation. Don't create a `MiscellaneousVisitor` that does ten unrelated things.

- **Over-using Visitor for simple hierarchies**: If you have three shapes and two operations, Visitor is overkill. Just add two methods to each shape. Visitor pays off when you have many operations or anticipate adding many more.

- **Ignoring return types**: The original Gang of Four Visitor used `void` return types and relied on visitors accumulating state. Modern implementations often use generic return types (`ASTVisitor<T>`) for cleaner, more functional code. Choose the style that fits your use case.

### Performance considerations

Visitor adds a level of indirection (two polymorphic calls instead of one), which may matter in tight loops. For most applications, this cost is negligible compared to the maintainability benefits. If profiling shows Visitor is a bottleneck, consider caching visitor results or switching to a different pattern.

## Key points

- **Visitor separates operations from object structure** using double dispatch: elements call visitor methods, visitors operate on elements. This enables adding new operations without modifying element classes.
  
- **Double dispatch mechanism**: `element.accept(visitor)` → `visitor.visitConcreteElement(element)` achieves type-safe polymorphic dispatch on both element type and visitor type, working around the lack of multi-methods in TypeScript/Java.

- **Ideal when operations are volatile, elements are stable**: Adding a new operation is easy (one new visitor class). Adding a new element type is hard (update every visitor). Choose Visitor when you expect many operations over a stable structure.

- **Common use cases**: Compilers (AST operations), UI frameworks (rendering, hit testing, layout), domain models (export formats, validation), file systems (traversal operations), and any scenario where one structure needs many unrelated operations.

- **Trade-offs to consider**: Visitor couples the visitor hierarchy to the element hierarchy (visitor must know about every element type). It breaks encapsulation slightly (visitors often need access to element internals). It adds indirection (performance cost in tight loops). Despite these costs, Visitor is invaluable when operations outnumber elements and you need clean separation of concerns.

- **Modern variations**: Generic return types (`Visitor<T>`) enable functional-style visitors. Visitors can be stateful (accumulating results) or stateless (pure functions). Some implementations use the visitor pattern with the Composite pattern for tree traversal.

## Go deeper

- [S012](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S012-pattern-language-recurring.md) — Patterns compose; Visitor often works with Composite for tree traversal
- [L17 Composite: Treating Part-Whole Hierarchies Uniformly](./L17-composite-treating-part-whole-hierarchies-uniformly.md) — Visitor + Composite is a common combination

---

*← [L30 Memento: Capturing and Restoring State](./L30-memento-capturing-and-restoring-state.md)* · *[L32 Interpreter: Building Domain-Specific Languages](./L32-interpreter-building-domain-specific-languages.md) →*
