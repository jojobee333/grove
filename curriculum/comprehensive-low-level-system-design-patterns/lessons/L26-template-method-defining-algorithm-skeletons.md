# Template Method: Defining Algorithm Skeletons

**Module**: M04 · Behavioral Patterns: Coordinating Time, State, and Collaboration
**Type**: applied
**Estimated time**: 22 minutes
**Claim**: C4 from Strata synthesis

---

## The situation

You have an algorithm with a fixed, multi-step structure — data processing pipelines, game AI update loops, report generation workflows, document rendering sequences — but the implementation of individual steps varies across different contexts. Different subclasses need to customize specific steps (reading data from CSV vs JSON, rendering headers differently, choosing different AI behaviors) without altering the overall flow or step order.

Without a pattern, this leads to scattered duplication: each subclass reimplements the entire algorithm, copying the structure and step order. The algorithm's invariant structure becomes implicit rather than explicit. When you need to add a new step to the workflow (like adding logging between validate and transform), you must hunt through every subclass and insert it manually. The algorithm structure is fragile and hard to enforce.

## The approach

**Template Method** defines the algorithm skeleton in a base class with abstract or overridable steps. Subclasses override specific steps while the structure remains fixed.

```typescript
abstract class DataProcessor {
  // Template method: defines the algorithm structure
  process() {
    this.readData();
    this.validateData();
    this.transformData();
    this.saveData();
  }
  
  protected abstract readData(): void;
  protected abstract saveData(): void;
  
  protected validateData() {
    // Default validation (can be overridden)
    console.log('Validating data');
  }
  
  protected transformData() {
    // Default transformation (can be overridden)
    console.log('Transforming data');
  }
}

class CSVProcessor extends DataProcessor {
  private data: string[] = [];
  
  protected readData() {
    console.log('Reading CSV file from disk...');
    this.data = ['row1,col1,col2', 'row2,col1,col2'];
  }
  
  protected saveData() {
    console.log('Saving processed CSV back to disk');
  }
}

class JSONProcessor extends DataProcessor {
  private data: any = {};
  
  protected readData() {
    console.log('Parsing JSON from API response...');
    this.data = { users: [{ id: 1, name: 'Alice' }] };
  }
  
  protected saveData() {
    console.log('Posting processed JSON back to API');
  }
  
  // Override default transformation with JSON-specific logic
  protected transformData() {
    console.log('Applying JSON-specific transformations (e.g., field mapping)');
  }
}

class DatabaseProcessor extends DataProcessor {
  protected readData() {
    console.log('Querying database with SQL...');
  }
  
  protected saveData() {
    console.log('Committing transaction to database');
  }
  
  // Override validation with DB-specific constraints
  protected validateData() {
    console.log('Validating against database schema and constraints');
  }
}

// Usage — structure enforced, steps customized
const csvProcessor = new CSVProcessor();
csvProcessor.process(); 
// Fixed flow: read (CSV) → validate (default) → transform (default) → save (CSV)

const jsonProcessor = new JSONProcessor();
jsonProcessor.process(); 
// Fixed flow: read (JSON) → validate (default) → transform (JSON-specific) → save (JSON)

const dbProcessor = new DatabaseProcessor();
dbProcessor.process();
// Fixed flow: read (SQL) → validate (DB-specific) → transform (default) → save (commit)
```

The template method (`process()`) defines the invariant structure. Subclasses cannot reorder steps or skip steps — they can only customize the implementation of each step. This makes the algorithm's structure explicit and enforceable.

## Worked example: HTTP request handler with logging and caching

A web framework processes HTTP requests with a consistent flow: authenticate → check cache → fetch data → serialize → send response. Different endpoints customize data fetching and serialization, but the overall flow remains fixed.

```typescript
abstract class HTTPRequestHandler {
  // Template method enforces the request handling flow
  async handleRequest(req: Request): Promise<Response> {
    try {
      this.logRequest(req);
      
      if (!this.authenticate(req)) {
        return this.unauthorizedResponse();
      }
      
      const cacheKey = this.getCacheKey(req);
      const cached = this.checkCache(cacheKey);
      
      if (cached) {
        this.logCacheHit(cacheKey);
        return cached;
      }
      
      const data = await this.fetchData(req);
      const serialized = this.serialize(data);
      const response = this.buildResponse(serialized);
      
      this.saveToCache(cacheKey, response);
      return response;
    } catch (error) {
      return this.handleError(error);
    }
  }
  
  // Abstract methods: must be overridden
  protected abstract fetchData(req: Request): Promise<any>;
  protected abstract serialize(data: any): string;
  
  // Concrete methods with default implementation
  protected authenticate(req: Request): boolean {
    console.log('Authenticating request...');
    return req.headers.get('Authorization') !== null;
  }
  
  protected getCacheKey(req: Request): string {
    return `${req.method}:${req.url}`;
  }
  
  protected checkCache(key: string): Response | null {
    console.log(`Checking cache for key: ${key}`);
    return null; // Default: no caching
  }
  
  protected saveToCache(key: string, response: Response): void {
    console.log(`Saving response to cache: ${key}`);
    // Default: no-op
  }
  
  protected buildResponse(body: string): Response {
    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  protected logRequest(req: Request): void {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  
  protected logCacheHit(key: string): void {
    console.log(`Cache hit for ${key}`);
  }
  
  protected unauthorizedResponse(): Response {
    return new Response('Unauthorized', { status: 401 });
  }
  
  protected handleError(error: any): Response {
    console.error('Request handling error:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}

class UserAPIHandler extends HTTPRequestHandler {
  protected async fetchData(req: Request): Promise<any> {
    console.log('Fetching user data from database...');
    // Simulate DB query
    return { id: 1, name: 'Alice', email: 'alice@example.com' };
  }
  
  protected serialize(data: any): string {
    console.log('Serializing user data to JSON');
    return JSON.stringify(data);
  }
  
  // Override authentication to add role checking
  protected authenticate(req: Request): boolean {
    const basicAuth = super.authenticate(req);
    if (!basicAuth) return false;
    
    const role = req.headers.get('X-User-Role');
    console.log(`Checking role: ${role}`);
    return role === 'admin' || role === 'user';
  }
}

class ReportAPIHandler extends HTTPRequestHandler {
  private cache: Map<string, Response> = new Map();
  
  protected async fetchData(req: Request): Promise<any> {
    console.log('Generating complex report...');
    // Simulate expensive report generation
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      reportId: 'R123',
      generatedAt: new Date(),
      rows: 10000
    };
  }
  
  protected serialize(data: any): string {
    console.log('Serializing report to CSV');
    return `Report ID,Generated At,Rows\\n${data.reportId},${data.generatedAt},${data.rows}`;
  }
  
  // Override caching methods for reports (expensive to generate)
  protected checkCache(key: string): Response | null {
    return this.cache.get(key) || null;
  }
  
  protected saveToCache(key: string, response: Response): void {
    console.log(`Caching report response for ${key}`);
    this.cache.set(key, response);
  }
  
  protected buildResponse(body: string): Response {
    return new Response(body, {
      status: 200,
      headers: { 'Content-Type': 'text/csv' }
    });
  }
}

class ProxyAPIHandler extends HTTPRequestHandler {
  protected async fetchData(req: Request): Promise<any> {
    console.log('Proxying request to external API...');
    const response = await fetch('https://api.external.com/data');
    return response.json();
  }
  
  protected serialize(data: any): string {
    console.log('Passing through external API response as-is');
    return JSON.stringify(data);
  }
  
  // Proxy endpoints don't require authentication
  protected authenticate(req: Request): boolean {
    console.log('Skipping authentication for proxy endpoint');
    return true;
  }
}

// Usage
const userHandler = new UserAPIHandler();
const reportHandler = new ReportAPIHandler();
const proxyHandler = new ProxyAPIHandler();

// All follow the same flow, but customize critical steps
// authenticate → check cache → fetch → serialize → respond
```

This example shows Template Method enforcing a complex multi-step workflow while allowing targeted customization. Each handler shares the same structure (logging, auth, caching, error handling) but provides its own data fetching and serialization logic.

## Hook methods: Optional customization points

**Hook methods** are methods with default implementations (often empty or minimal) that subclasses *can* override if needed, but are not required to. They provide optional extension points without forcing every subclass to implement them.

```typescript
abstract class DocumentRenderer {
  // Template method
  render() {
    this.openDocument();
    this.beforeHeader();  // Hook
    this.renderHeader();  // Hook
    this.afterHeader();   // Hook
    this.renderBody();    // Abstract — must override
    this.beforeFooter();  // Hook
    this.renderFooter();  // Hook
    this.afterFooter();   // Hook
    this.closeDocument();
  }
  
  // Required step: must be implemented
  protected abstract renderBody(): void;
  
  // Concrete required steps
  protected openDocument() {
    console.log('Opening document stream');
  }
  
  protected closeDocument() {
    console.log('Flushing and closing document');
  }
  
  // Hook methods: optional, have default (often no-op) implementations
  protected beforeHeader() { }
  protected afterHeader() { }
  protected beforeFooter() { }
  protected afterFooter() { }
  
  protected renderHeader() {
    // Default header: just a timestamp
    console.log(`Generated at: ${new Date().toISOString()}`);
  }
  
  protected renderFooter() {
    // Default footer: page number
    console.log('Page 1');
  }
}

class BrandedReportRenderer extends DocumentRenderer {
  protected renderBody() {
    console.log('Rendering quarterly sales report table');
  }
  
  // Override header hook to add branding
  protected renderHeader() {
    console.log('=== ACME Corporation ===');
    console.log('Quarterly Sales Report');
    console.log('========================');
    super.renderHeader(); // Still include timestamp
  }
  
  // Override footer hook to add legal disclaimer
  protected renderFooter() {
    super.renderFooter(); // Include page number
    console.log('Confidential — Internal Use Only');
  }
  
  // Don't need to override before/after hooks if not needed
}

class MinimalInvoiceRenderer extends DocumentRenderer {
  protected renderBody() {
    console.log('Rendering invoice line items');
  }
  
  // Don't override any hooks — just use defaults
  // Still get timestamp header and page number footer automatically
}

class CustomReportRenderer extends DocumentRenderer {
  protected renderBody() {
    console.log('Rendering custom dataset visualization');
  }
  
  // Use before/after hooks for setup and teardown
  protected beforeHeader() {
    console.log('<!-- Starting HTML header section -->');
  }
  
  protected afterHeader() {
    console.log('<!-- Header complete -->');
  }
  
  protected renderHeader() {
    console.log('<header><h1>Custom Report</h1></header>');
  }
}
```

Hook methods make Template Method more flexible: subclasses can opt in to customization without being forced to implement every possible step.

## Template Method vs Strategy: Choosing the right pattern

| **Template Method** | **Strategy** |
|---------------------|--------------|  
| **Mechanism:** Inheritance-based — subclass extends base class | **Mechanism:** Composition-based — context holds a strategy object |
| **Variation scope:** Fixed algorithm structure; individual steps vary | **Variation scope:** Entire algorithm is replaceable |
| **Customization:** Subclasses override specific methods | **Customization:** Client injects different strategy objects |
| **Timing:** Structure enforced at compile time via inheritance | **Timing:** Strategy chosen or swapped at runtime |
| **Flexibility:** Less flexible — subclass is committed to the structure | **Flexibility:** More flexible — strategies can be swapped dynamically |
| **Coupling:** Tighter coupling through inheritance | **Coupling:** Looser coupling through interface |

**Use Template Method** when:
- The algorithm **structure** is invariant (always the same steps in the same order)
- Only the **implementation of specific steps** varies
- You want to enforce the workflow centrally and prevent subclasses from changing step order

**Use Strategy** when:
- The **entire algorithm** is swappable as a unit
- Algorithm choice happens at runtime based on conditions or user preferences
- You want to avoid inheritance coupling

```typescript
// Template Method: Structure is fixed, steps customized via inheritance
abstract class DataProcessor {
  process() {
    this.readData();    // Step 1 — always happens
    this.validateData(); // Step 2 — always happens
    this.transformData();// Step 3 — always happens
    this.saveData();     // Step 4 — always happens
  }
  // Subclasses cannot change the order or skip steps
  protected abstract readData(): void;
  protected abstract saveData(): void;
}

// Strategy: Entire algorithm replaceable via composition
interface SortStrategy {
  sort(data: number[]): number[];
}
class Sorter {
  constructor(private strategy: SortStrategy) {}
  setStrategy(s: SortStrategy) { this.strategy = s; }
  sort(data: number[]) { return this.strategy.sort(data); }
}
// Client can swap the entire algorithm at runtime
sorter.setStrategy(new QuickSort());
sorter.setStrategy(new MergeSort());
```

The key distinction: **Template Method controls the what and when** (which steps happen in which order); **Strategy controls the how** (which algorithm to use).

## When to use it

Template Method justifies its cost when:

1. **An algorithm's structure is fixed across variations** — all subclasses follow the same step sequence (read → validate → transform → save)
2. **Subclasses override specific steps without changing the flow** — each variation implements readData() and saveData() differently but the overall flow is invariant
3. **You want to enforce a consistent workflow** — the base class guarantees that validation always happens before transformation, for example
4. **Duplication is spreading** — multiple classes are copying the same algorithm structure; Template Method centralizes it

**Don't use it** when:
- **The algorithm structure itself varies** — if different cases need different step orders or optional steps, use Strategy or a more flexible pattern
- **Inheritance is more trouble than it's worth** — if the inheritance hierarchy becomes deep or tangled, composition (Strategy) may be clearer
- **The workflow is too simple** — if there are only two steps and no real structure to enforce, Template Method is overkill
- **You need runtime flexibility** — if the algorithm needs to be swapped at runtime frequently, Strategy is a better fit

### Common pitfalls

**Rigid step order when flexibility is needed:** Template Method locks in the step order at compile time. If you need to conditionally skip steps or reorder them, you end up with complex conditional logic inside the template method, defeating its purpose.

```typescript
// Anti-pattern: conditionals inside the template method
process() {
  this.readData();
  if (this.needsValidation()) { this.validateData(); }
  this.transformData();
  if (this.needsCaching()) { this.cache(); }
  this.saveData();
}
// Better: use Strategy if the flow itself varies
```

**Deep inheritance hierarchies:** Template Method encourages inheritance. If you find yourself with 4+ levels of inheritance just to vary one method, the hierarchy is likely too complex. Consider flattening with composition.

**Mixing required and optional steps without clarity:** Distinguish abstract methods (must override) from hook methods (can override) clearly. If everything is optional, the template method provides no real structure enforcement.

## Key points

- **Template Method defines an algorithm skeleton** in a base class, with abstract or overridable methods representing individual steps
- **Subclasses customize specific steps** while the overall structure and step order remain fixed and enforced by the base class
- **Use abstract methods** for required steps that must be customized, and **hook methods** for optional steps with default implementations
- **Essential for enforcing consistent workflows** — when you need to guarantee that step A always happens before step B across all variations
- **Inheritance-based coupling** — subclasses are committed to the structure defined by the base class; less flexible than composition-based patterns like Strategy
- **Over-engineering when the algorithm structure is variable** or when inheritance adds more complexity than value
- **Combines invariant and variant behavior** — the template method itself is invariant (doesn't change), but the steps it calls can vary across subclasses

The core trade-off: Template Method centralizes control and enforces structure through inheritance, making workflows consistent but less flexible. Use it when structure enforcement is more valuable than runtime flexibility.

## Go deeper

- [L25 Strategy: Encapsulating Algorithms](./L25-strategy-encapsulating-algorithms.md) — Strategy vs Template Method comparison
- [S012](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S012-pattern-language-recurring.md) — Patterns address different pressures; Template Method enforces structure

---

*← [L25 Strategy: Encapsulating Algorithms](./L25-strategy-encapsulating-algorithms.md)* · *[L27 Chain of Responsibility: Passing Requests Along a Chain](./L27-chain-of-responsibility-passing-requests-along-a-chain.md) →*
