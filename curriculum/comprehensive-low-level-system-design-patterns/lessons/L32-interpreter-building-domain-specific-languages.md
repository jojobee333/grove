# Interpreter: Building Domain-Specific Languages

**Module**: M04 · Behavioral Patterns: Coordinating Time, State, and Collaboration
**Type**: frontier
**Estimated time**: 16 minutes
**Claim**: C4 from Strata synthesis

---

## The situation

You need to evaluate or execute expressions in a domain-specific language (DSL)—perhaps a configuration language for your application, a query language for filtering data, a rule engine for business logic, or a simple expression parser for user-defined formulas. The naive approach is to hardcode the evaluation logic with a tangle of string parsing, conditionals, and evaluation functions. As the language grows—new operators, new expression types, nested structures—this monolithic code becomes unmaintainable.

Consider a scenario where users can define filtering rules: `price > 100 AND category = "Electronics"`. You could parse this with regex and evaluate it directly, but what happens when you need to support `OR`, `NOT`, nested parentheses, custom functions, or different data types? The hardcoded approach quickly collapses under its own weight. Every new feature requires modifying the core parsing and evaluation logic, risking bugs in existing functionality.

The Interpreter pattern addresses this by mapping each grammar rule to a class. Terminals (literals, variables) and non-terminals (operators, control structures) each have their own class that knows how to interpret itself. The result is a compositional system where complex expressions are built from simple ones, and evaluation happens recursively via a clean `interpret()` method on each node. This makes the grammar explicit, testable, and extensible.

## The approach

**Interpreter** represents each grammar rule as a class in a syntax tree. Terminal expressions (numbers, variables, strings) are leaf nodes. Non-terminal expressions (operators, functions) are composite nodes that hold child expressions. Each class implements an `interpret(context)` method that recursively evaluates the expression given a context (variable bindings, state, etc.).

The pattern leverages the Composite pattern: composite expressions contain child expressions, and evaluating the composite means evaluating its children and combining the results. This creates a clean separation between parsing (building the tree) and evaluation (traversing the tree).

### Core structure

1. **Expression interface**: Common `interpret(context)` method for all expression types.
2. **Terminal expressions**: Leaf nodes (NumberExpression, VariableExpression, StringLiteral).
3. **Non-terminal expressions**: Composite nodes (AddExpression, MultiplyExpression, AndExpression).
4. **Context**: Carries variable bindings and state needed during interpretation.

### Example 1: Arithmetic expression evaluator

This first example demonstrates the fundamental structure. We can build and evaluate arithmetic expressions like `(x + 5) * 2`.

```typescript
interface Expression {
  interpret(context: Map<string, number>): number;
}

class NumberExpression implements Expression {
  constructor(private value: number) {}
  
  interpret(context: Map<string, number>): number {
    return this.value;
  }
}

class VariableExpression implements Expression {
  constructor(private name: string) {}
  
  interpret(context: Map<string, number>): number {
    const value = context.get(this.name);
    if (value === undefined) {
      throw new Error(`Undefined variable: ${this.name}`);
    }
    return value;
  }
}

class AddExpression implements Expression {
  constructor(
    private left: Expression,
    private right: Expression
  ) {}
  
  interpret(context: Map<string, number>): number {
    return this.left.interpret(context) + this.right.interpret(context);
  }
}

class MultiplyExpression implements Expression {
  constructor(
    private left: Expression,
    private right: Expression
  ) {}
  
  interpret(context: Map<string, number>): number {
    return this.left.interpret(context) * this.right.interpret(context);
  }
}

// Usage: (x + 5) * 2
const context = new Map<string, number>();
context.set('x', 10);

const expression = new MultiplyExpression(
  new AddExpression(
    new VariableExpression('x'),
    new NumberExpression(5)
  ),
  new NumberExpression(2)
);

console.log(expression.interpret(context)); // (10 + 5) * 2 = 30
```

Notice the clean compositionality: AddExpression doesn't care what its children are, just that they implement `interpret()`. This means we can nest expressions arbitrarily deep.

### Example 2: Boolean logic DSL

Let's extend the pattern to handle boolean expressions with AND, OR, NOT. This is useful for building filter logic or business rules.

```typescript
interface BooleanExpression {
  evaluate(context: Map<string, boolean>): boolean;
}

class BooleanLiteral implements BooleanExpression {
  constructor(private value: boolean) {}
  
  evaluate(context: Map<string, boolean>): boolean {
    return this.value;
  }
}

class BooleanVariable implements BooleanExpression {
  constructor(private name: string) {}
  
  evaluate(context: Map<string, boolean>): boolean {
    const value = context.get(this.name);
    if (value === undefined) {
      throw new Error(`Undefined variable: ${this.name}`);
    }
    return value;
  }
}

class AndExpression implements BooleanExpression {
  constructor(
    private left: BooleanExpression,
    private right: BooleanExpression
  ) {}
  
  evaluate(context: Map<string, boolean>): boolean {
    return this.left.evaluate(context) && this.right.evaluate(context);
  }
}

class OrExpression implements BooleanExpression {
  constructor(
    private left: BooleanExpression,
    private right: BooleanExpression
  ) {}
  
  evaluate(context: Map<string, boolean>): boolean {
    return this.left.evaluate(context) || this.right.evaluate(context);
  }
}

class NotExpression implements BooleanExpression {
  constructor(private operand: BooleanExpression) {}
  
  evaluate(context: Map<string, boolean>): boolean {
    return !this.operand.evaluate(context);
  }
}

// Usage: (isAdmin OR isModerator) AND isActive
const ctx = new Map([
  ['isAdmin', false],
  ['isModerator', true],
  ['isActive', true]
]);

const rule = new AndExpression(
  new OrExpression(
    new BooleanVariable('isAdmin'),
    new BooleanVariable('isModerator')
  ),
  new BooleanVariable('isActive')
);

console.log(rule.evaluate(ctx)); // (false OR true) AND true = true
```

### Example 3: Type-safe multi-type expressions

Real DSLs often handle multiple data types. Here's how to build a type-safe interpreter that supports numbers, strings, and booleans.

```typescript
interface Context {
  getNumber(name: string): number;
  getString(name: string): string;
  getBoolean(name: string): boolean;
}

class EvaluationContext implements Context {
  private numbers = new Map<string, number>();
  private strings = new Map<string, string>();
  private booleans = new Map<string, boolean>();
  
  setNumber(name: string, value: number) { this.numbers.set(name, value); }
  setString(name: string, value: string) { this.strings.set(name, value); }
  setBoolean(name: string, value: boolean) { this.booleans.set(name, value); }
  
  getNumber(name: string): number {
    if (!this.numbers.has(name)) throw new Error(`Undefined number: ${name}`);
    return this.numbers.get(name)!;
  }
  
  getString(name: string): string {
    if (!this.strings.has(name)) throw new Error(`Undefined string: ${name}`);
    return this.strings.get(name)!;
  }
  
  getBoolean(name: string): boolean {
    if (!this.booleans.has(name)) throw new Error(`Undefined boolean: ${name}`);
    return this.booleans.get(name)!;
  }
}

interface TypedExpression<T> {
  interpret(context: Context): T;
}

class NumericVariable implements TypedExpression<number> {
  constructor(private name: string) {}
  
  interpret(context: Context): number {
    return context.getNumber(this.name);
  }
}

class StringLiteral implements TypedExpression<string> {
  constructor(private value: string) {}
  
  interpret(context: Context): string {
    return this.value;
  }
}

class StringVariable implements TypedExpression<string> {
  constructor(private name: string) {}
  
  interpret(context: Context): string {
    return context.getString(this.name);
  }
}

class StringConcat implements TypedExpression<string> {
  constructor(
    private left: TypedExpression<string>,
    private right: TypedExpression<string>
  ) {}
  
  interpret(context: Context): string {
    return this.left.interpret(context) + this.right.interpret(context);
  }
}

// Usage
const ctx = new EvaluationContext();
ctx.setString('firstName', 'Alice');
ctx.setString('lastName', 'Smith');

const fullName = new StringConcat(
  new StringConcat(
    new StringVariable('firstName'),
    new StringLiteral(' ')
  ),
  new StringVariable('lastName')
);

console.log(fullName.interpret(ctx)); // "Alice Smith"
```

This typed approach ensures type safety at compile time. You can't accidentally concat a number and a string—the type system prevents it.

## Worked example: Product filtering rule engine

A business rule engine evaluates filtering rules like `price > 100 AND category = "Electronics" OR (inStock = true AND discount > 0.1)`. Users define these rules in a simple query language, and the system evaluates them against product data. This is a realistic use case for Interpreter: the grammar is relatively simple and stable, but users create many different rules.

### Domain model

```typescript
class Product {
  constructor(
    public name: string,
    public price: number,
    public category: string,
    public inStock: boolean,
    public discount: number
  ) {}
}
```

### Predicate expression hierarchy

We'll build a predicate DSL that evaluates to boolean. Each predicate knows how to check itself against a Product.

```typescript
interface Predicate {
  evaluate(item: Product): boolean;
}

// Terminal expressions: comparisons

class GreaterThanPredicate implements Predicate {
  constructor(
    private field: keyof Product,
    private value: number
  ) {}
  
  evaluate(item: Product): boolean {
    const fieldValue = item[this.field];
    if (typeof fieldValue !== 'number') {
      throw new Error(`Field ${this.field} is not a number`);
    }
    return fieldValue > this.value;
  }
}

class LessThanPredicate implements Predicate {
  constructor(
    private field: keyof Product,
    private value: number
  ) {}
  
  evaluate(item: Product): boolean {
    const fieldValue = item[this.field];
    if (typeof fieldValue !== 'number') {
      throw new Error(`Field ${this.field} is not a number`);
    }
    return fieldValue < this.value;
  }
}

class EqualsPredicate implements Predicate {
  constructor(
    private field: keyof Product,
    private value: string | boolean
  ) {}
  
  evaluate(item: Product): boolean {
    const fieldValue = item[this.field];
    return fieldValue === this.value;
  }
}

// Non-terminal expressions: logical operators

class AndPredicate implements Predicate {
  constructor(
    private left: Predicate,
    private right: Predicate
  ) {}
  
  evaluate(item: Product): boolean {
    // Short-circuit evaluation
    return this.left.evaluate(item) && this.right.evaluate(item);
  }
}

class OrPredicate implements Predicate {
  constructor(
    private left: Predicate,
    private right: Predicate
  ) {}
  
  evaluate(item: Product): boolean {
    // Short-circuit evaluation
    return this.left.evaluate(item) || this.right.evaluate(item);
  }
}

class NotPredicate implements Predicate {
  constructor(private operand: Predicate) {}
  
  evaluate(item: Product): boolean {
    return !this.operand.evaluate(item);
  }
}
```

### Building and evaluating rules

```typescript
// Rule: price > 100 AND category = "Electronics"
const rule1 = new AndPredicate(
  new GreaterThanPredicate('price', 100),
  new EqualsPredicate('category', 'Electronics')
);

// Rule: (price > 100 AND category = "Electronics") OR (inStock = true AND discount > 0.1)
const rule2 = new OrPredicate(
  new AndPredicate(
    new GreaterThanPredicate('price', 100),
    new EqualsPredicate('category', 'Electronics')
  ),
  new AndPredicate(
    new EqualsPredicate('inStock', true),
    new GreaterThanPredicate('discount', 0.1)
  )
);

// Sample data
const products = [
  new Product('Laptop', 1200, 'Electronics', true, 0.0),
  new Product('Mouse', 25, 'Electronics', true, 0.15),
  new Product('Desk', 300, 'Furniture', false, 0.0),
  new Product('Monitor', 400, 'Electronics', true, 0.2)
];

// Filter with rule1
const matches1 = products.filter(p => rule1.evaluate(p));
console.log('Rule 1 matches:', matches1.map(p => p.name));
// Output: ['Laptop', 'Monitor'] (price > 100 AND category = Electronics)

// Filter with rule2
const matches2 = products.filter(p => rule2.evaluate(p));
console.log('Rule 2 matches:', matches2.map(p => p.name));
// Output: ['Laptop', 'Mouse', 'Monitor']
// Laptop: matches left side (price > 100 AND Electronics)
// Mouse: matches right side (inStock AND discount > 0.1)
// Monitor: matches both sides
```

### Adding a rule optimizer

One advantage of representing rules as objects is we can traverse and transform them. Here's a simple optimizer that eliminates double negation.

```typescript
class RuleOptimizer {
  optimize(predicate: Predicate): Predicate {
    if (predicate instanceof NotPredicate) {
      const inner = (predicate as any).operand;
      
      // Double negation: NOT (NOT x) => x
      if (inner instanceof NotPredicate) {
        const doubleInner = (inner as any).operand;
        return this.optimize(doubleInner);
      }
      
      // Recursively optimize the operand
      return new NotPredicate(this.optimize(inner));
    }
    
    if (predicate instanceof AndPredicate || predicate instanceof OrPredicate) {
      const left = (predicate as any).left;
      const right = (predicate as any).right;
      
      if (predicate instanceof AndPredicate) {
        return new AndPredicate(this.optimize(left), this.optimize(right));
      } else {
        return new OrPredicate(this.optimize(left), this.optimize(right));
      }
    }
    
    // Terminal predicates can't be optimized
    return predicate;
  }
}

// Usage: NOT (NOT (price > 100)) => price > 100
const unoptimized = new NotPredicate(
  new NotPredicate(
    new GreaterThanPredicate('price', 100)
  )
);

const optimizer = new RuleOptimizer();
const optimized = optimizer.optimize(unoptimized);

const product = new Product('Test', 150, 'Test', true, 0);
console.log(unoptimized.evaluate(product)); // true
console.log(optimized.evaluate(product)); // true (same result, simpler tree)
```

### Why Interpreter wins here

This example demonstrates Interpreter's sweet spot:

1. **Simple, stable grammar**: Comparisons and boolean operators don't change. We're not adding new language features frequently.

2. **Many different expressions**: Users create thousands of unique rules, but they're all built from the same small set of primitives.

3. **Need for runtime evaluation**: Rules are user-defined at runtime, so we can't compile them ahead of time.

4. **Compositionality**: Complex rules are built from simple ones. The tree structure makes this natural.

5. **Extensibility**: We can add new operations (like optimization, pretty-printing, static analysis) by traversing the tree without modifying the predicate classes.

An alternative approach—parsing rule strings and evaluating them directly—would be more error-prone and harder to extend. With Interpreter, the syntax tree is a first-class data structure we can inspect, optimize, serialize, and evaluate.

## When Interpreter is NOT the answer

For complex grammars, hand-written interpreters become unmaintainable. Use parser generators (ANTLR, PEG.js, Nearley) or embed existing languages (JavaScript eval, Lua, Python).

**Interpreter is best for:**
- Simple, fixed grammars (boolean logic, arithmetic, configuration rules)
- DSLs where you need full control over evaluation semantics
- Educational purposes or small internal tools where simplicity matters
- When you want to manipulate the syntax tree (optimization, static analysis)

**Use parser generators for:**
- Complex grammars (programming languages, SQL, markup languages)
- Syntax that evolves frequently or has many language constructs
- Performance-critical parsing (generated parsers are often faster)
- When you want automatic error recovery, syntax highlighting, and tooling support

## When to use it

Interpreter justifies its cost when you meet these criteria:

### Ideal conditions

1. **Simple, stable grammar**: The language has a small, fixed set of constructs. You're not adding new operators or expression types frequently. If the grammar fits on one page and hasn't changed in six months, Interpreter is a good fit.

2. **Need full control over evaluation**: You need custom semantics—perhaps lazy evaluation, short-circuit logic, custom type coercion, or special handling of certain constructs. Embedding JavaScript's `eval()` won't give you this control.

3. **Composable expressions**: The language is built from composable pieces. Arithmetic expressions, boolean logic, and query filters are naturally compositional. Domain rules like "if X then Y else Z" compose well. Linear scripts with complex control flow don't.

4. **User-defined expressions at runtime**: Users create expressions at runtime (business rules, query filters, formulas). You can't compile them ahead of time, so you need an interpreted representation.

5. **Static analysis or transformation**: You want to inspect, optimize, or transform expressions before (or instead of) evaluating them. With Interpreter, the syntax tree is a first-class data structure you can traverse and manipulate.

### Anti-patterns and pitfalls

**Don't use Interpreter when:**

- **The grammar is complex**: More than 10-15 expression types means you're writing a lot of boilerplate. Each new operator requires a new class, and the pattern doesn't scale well beyond simple grammars. Use a parser generator instead.

- **Performance matters**: Interpreter creates many small objects and makes many virtual function calls. For performance-critical code (real-time systems, tight loops processing millions of items), consider compiling to bytecode or native code.

- **You can use an existing language**: If JavaScript's `Function()` constructor, Lua embedding, or Python's `eval()` meets your needs, use it. Don't reinvent the wheel unless you need custom semantics.

- **The grammar changes frequently**: Every new expression type means creating a new class. If you're adding new constructs weekly, the pattern becomes a maintenance burden. A table-driven interpreter or parser generator scales better.

**Common mistakes:**

- **Mixing parsing and interpretation**: Interpreter assumes you've already built the syntax tree. Don't mix parsing logic into your expression classes. Use a separate parser (hand-written or generated) to build the tree, then interpret it.

- **Forgetting error handling**: Terminal expressions (VariableExpression, FieldAccess) can fail if variables are undefined or fields don't exist. Handle errors gracefully with clear messages, or you'll spend hours debugging cryptic runtime failures.

- **Over-complicating the context**: The context object carries state during interpretation. Keep it simple—a map of variables, usually. Don't make it a god object that knows about your entire application.

- **Not considering immutability**: Stateless expression objects can be reused and shared. Stateful expressions (accumulators, side effects) are harder to reason about and test. Prefer immutable expressions that return values rather than mutating state.

### Performance considerations

Interpreter trades performance for flexibility. Each `interpret()` call is a virtual function call, and deeply nested expressions create many allocations. For most business applications, this cost is negligible. If profiling shows Interpreter is a bottleneck:

- **Cache results**: If the same expression is evaluated repeatedly with the same context, memoize results.
- **Compile to bytecode**: Build an interpreter that executes bytecode instead of traversing objects.
- **JIT compilation**: For frequently-used rules, generate JavaScript functions dynamically and cache them.
- **Switch to a generated parser**: Tools like ANTLR generate faster parsers and can produce bytecode or compiled output.

## When to use it

Interpreter justifies its cost when:
- You have a simple, stable grammar to evaluate
- You need full control over expression evaluation
- The grammar is small enough that hand-written classes are maintainable

**Don't use it** if:
- The grammar is complex (use a parser generator)
- Performance matters (interpreting AST nodes is slow)
- You can embed an existing language (JavaScript eval, Lua, etc.)

## Key points

- **Interpreter represents grammar rules as classes**; expressions form a syntax tree where each node knows how to `interpret()` itself recursively.

- **Leverages the Composite pattern**: Non-terminal expressions (operators, functions) contain child expressions. Evaluation is recursive: evaluate children, combine results.

- **Essential for small, stable DSLs** where you control evaluation semantics. Common use cases: business rule engines, query filters, formula evaluators, configuration languages, simple scripting.

- **Trade-offs to consider**: Simple grammars only (10-15 constructs max). Slower than compiled approaches. Requires building a syntax tree (use a parser to construct it from strings). Not suitable for complex languages or performance-critical code.

- **Separation of concerns**: Parsing (string → syntax tree) is separate from interpretation (tree → result). Use a hand-written recursive descent parser for simple grammars, or a parser generator (PEG.js, ANTLR) for complex ones.

- **Enables static analysis**: Because expressions are first-class objects, you can traverse and transform the tree before evaluation—optimization, type checking, pretty-printing, serialization, etc.

## Go deeper

- [L31 Visitor: Separating Operations from Object Structure](./L31-visitor-separating-operations-from-object-structure.md) — Visitor can traverse and operate on the same syntax trees
- [L17 Composite: Treating Part-Whole Hierarchies Uniformly](./L17-composite-treating-part-whole-hierarchies-uniformly.md) — Interpreter uses Composite to build expression trees

---

*← [L31 Visitor: Separating Operations from Object Structure](./L31-visitor-separating-operations-from-object-structure.md)* · *[L33 Domain Logic Organization: Service vs Domain](./L33-domain-logic-organization-service-vs-domain.md) →*
