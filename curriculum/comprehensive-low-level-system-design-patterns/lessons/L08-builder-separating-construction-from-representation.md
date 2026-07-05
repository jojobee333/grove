# Builder: Separating Construction from Representation

**Module**: M02 · Creational Patterns: When Construction Becomes Complex
**Type**: applied
**Estimated time**: 60 minutes
**Claim**: C2 from Strata synthesis

---

## The situation

You need to create complex objects with many optional parameters. Using constructors leads to the **telescoping constructor** problem — you end up with multiple constructor overloads or one giant constructor with dozens of parameters, most of which are null or default values.

This problem appears frequently in real systems. HTTP clients need to configure methods, headers, timeouts, retry policies, authentication, caching, and more. Database connections require host, port, username, password, connection pooling settings, SSL configuration, and timeout values. UI components need styling, event handlers, validation rules, accessibility attributes, and data bindings. Each time you add a new optional parameter, you face a choice: add another constructor overload (leading to exponential growth) or add another parameter to the existing constructor (making every call site harder to read).

The telescoping constructor anti-pattern looks like this:

```typescript
// Telescoping constructor anti-pattern
class HttpRequest {
  constructor(
    url: string,
    method?: string,
    headers?: Map<string, string>,
    body?: string,
    timeout?: number,
    retryCount?: number,
    cachePolicy?: string,
    authentication?: Auth
  ) { /* ... */ }
}

// Caller must remember parameter order and pass null/undefined
const req = new HttpRequest(
  "https://api.example.com",
  "POST",
  undefined, // no headers
  '{"data": "value"}',
  5000,
  3,
  undefined, // no cache policy
  authToken
);
```

Notice how the caller must remember the exact parameter order, supply `undefined` placeholders for unused options, and mentally parse the positional arguments to understand what each value means. When a new developer reads this code six months later, they need to jump to the constructor definition to decode the parameter list. Adding a new optional parameter requires updating every call site or creating yet another constructor overload.

## The approach

**Builder** separates object construction into a step-by-step process. Instead of a single constructor call, you chain method calls to configure each piece, then call `build()` to get the final object.

### Basic fluent builder

The simplest builder form uses method chaining with `return this`:

```typescript
class HttpRequest {
  private url: string;
  private method = "GET";
  private headers = new Map<string, string>();
  private body?: string;
  private timeout = 30000;
  private retryCount = 0;
  
  constructor(url: string) {
    this.url = url;
  }
  
  withMethod(method: string): this {
    this.method = method;
    return this;
  }
  
  withHeader(key: string, value: string): this {
    this.headers.set(key, value);
    return this;
  }
  
  withBody(body: string): this {
    this.body = body;
    return this;
  }
  
  withTimeout(ms: number): this {
    this.timeout = ms;
    return this;
  }
  
  withRetries(count: number): this {
    this.retryCount = count;
    return this;
  }
  
  build(): Request {
    // Validate configuration before building
    if (this.method === "GET" && this.body) {
      throw new Error("GET requests cannot have a body");
    }
    if (this.timeout <= 0) {
      throw new Error("Timeout must be positive");
    }
    return new Request(this);
  }
}

// Caller configures only what they need
const req = new HttpRequest("https://api.example.com")
  .withMethod("POST")
  .withHeader("Content-Type", "application/json")
  .withBody('{"data": "value"}')
  .withTimeout(5000)
  .withRetries(3)
  .build();
```

Each method returns `this`, enabling method chaining. Callers specify only the configuration they care about; everything else uses sensible defaults. The `build()` method performs validation before constructing the final object, catching configuration errors early.

### Separate builder class

For more complex construction, separate the builder from the product:

```typescript
class EmailMessage {
  constructor(
    public readonly from: string,
    public readonly to: string[],
    public readonly subject: string,
    public readonly body: string,
    public readonly cc: string[],
    public readonly bcc: string[],
    public readonly attachments: Attachment[],
    public readonly priority: "low" | "normal" | "high"
  ) {}
}

class EmailBuilder {
  private to: string[] = [];
  private cc: string[] = [];
  private bcc: string[] = [];
  private attachments: Attachment[] = [];
  private subject = "";
  private body = "";
  private priority: "low" | "normal" | "high" = "normal";
  
  constructor(private from: string) {}
  
  addRecipient(email: string): this {
    this.to.push(email);
    return this;
  }
  
  addCC(email: string): this {
    this.cc.push(email);
    return this;
  }
  
  addBCC(email: string): this {
    this.bcc.push(email);
    return this;
  }
  
  withSubject(subject: string): this {
    this.subject = subject;
    return this;
  }
  
  withBody(body: string): this {
    this.body = body;
    return this;
  }
  
  attach(file: Attachment): this {
    this.attachments.push(file);
    return this;
  }
  
  withPriority(priority: "low" | "normal" | "high"): this {
    this.priority = priority;
    return this;
  }
  
  build(): EmailMessage {
    if (this.to.length === 0) {
      throw new Error("Email must have at least one recipient");
    }
    if (!this.subject) {
      throw new Error("Email must have a subject");
    }
    
    return new EmailMessage(
      this.from,
      [...this.to],
      this.subject,
      this.body,
      [...this.cc],
      [...this.bcc],
      [...this.attachments],
      this.priority
    );
  }
}

// Usage
const email = new EmailBuilder("sender@example.com")
  .addRecipient("recipient@example.com")
  .addCC("manager@example.com")
  .withSubject("Q4 Report")
  .withBody("Please review the attached report.")
  .attach(new PDFAttachment("report.pdf"))
  .withPriority("high")
  .build();
```

Separating the builder from the product keeps the product class immutable and focused on representing the final state, while the builder handles the messy configuration logic.

### Director pattern for complex sequences

When construction requires a specific sequence of steps, a Director coordinates the builder:

```typescript
interface ReportBuilder {
  setTitle(title: string): void;
  addSection(heading: string, content: string): void;
  addChart(data: ChartData): void;
  addTable(rows: TableRow[]): void;
  getResult(): Report;
}

class PDFReportBuilder implements ReportBuilder {
  private pdf = new PDFDocument();
  
  setTitle(title: string) {
    this.pdf.addTitle(title);
  }
  
  addSection(heading: string, content: string) {
    this.pdf.addHeading(heading);
    this.pdf.addParagraph(content);
  }
  
  addChart(data: ChartData) {
    this.pdf.addImage(renderChart(data));
  }
  
  addTable(rows: TableRow[]) {
    this.pdf.addTable(rows);
  }
  
  getResult(): Report {
    return new PDFReport(this.pdf.build());
  }
}

class HTMLReportBuilder implements ReportBuilder {
  private html = "<html><body>";
  
  setTitle(title: string) {
    this.html += `<h1>${title}</h1>`;
  }
  
  addSection(heading: string, content: string) {
    this.html += `<h2>${heading}</h2><p>${content}</p>`;
  }
  
  addChart(data: ChartData) {
    this.html += `<canvas data-chart='${JSON.stringify(data)}'></canvas>`;
  }
  
  addTable(rows: TableRow[]) {
    this.html += "<table>" + rows.map(r => `<tr><td>${r.cells.join("</td><td>")}</td></tr>`).join("") + "</table>";
  }
  
  getResult(): Report {
    return new HTMLReport(this.html + "</body></html>");
  }
}

class ReportDirector {
  constructSalesReport(builder: ReportBuilder, data: SalesData) {
    builder.setTitle("Monthly Sales Report");
    builder.addSection("Summary", data.summary);
    builder.addChart(data.revenueChart);
    builder.addTable(data.topProducts);
    builder.addSection("Regional Breakdown", data.regionalAnalysis);
  }
}

// Generate reports in different formats using the same construction logic
const director = new ReportDirector();

const pdfBuilder = new PDFReportBuilder();
director.constructSalesReport(pdfBuilder, salesData);
const pdfReport = pdfBuilder.getResult();

const htmlBuilder = new HTMLReportBuilder();
director.constructSalesReport(htmlBuilder, salesData);
const htmlReport = htmlBuilder.getResult();
```

The Director encodes the construction algorithm, while different builders produce different representations from the same steps.

## Worked example

A database query builder constructs complex SQL queries step by step, providing a type-safe, readable API for query construction:

```typescript
type WhereOperator = "=" | "!=" | ">" | "<" | ">=" | "<=" | "LIKE" | "IN";
type JoinType = "INNER" | "LEFT" | "RIGHT" | "FULL";

interface WhereCondition {
  column: string;
  operator: WhereOperator;
  value: string | number | boolean | Array<string | number>;
}

interface JoinClause {
  type: JoinType;
  table: string;
  on: string;
}

class QueryBuilder {
  private table: string = "";
  private columns: string[] = ["*"];
  private whereClauses: WhereCondition[] = [];
  private joins: JoinClause[] = [];
  private orderByClause?: string;
  private limitValue?: number;
  private offsetValue?: number;
  private groupByColumns: string[] = [];
  
  from(table: string): this {
    this.table = table;
    return this;
  }
  
  select(...columns: string[]): this {
    this.columns = columns;
    return this;
  }
  
  where(column: string, operator: WhereOperator, value: any): this {
    this.whereClauses.push({ column, operator, value });
    return this;
  }
  
  join(type: JoinType, table: string, on: string): this {
    this.joins.push({ type, table, on });
    return this;
  }
  
  innerJoin(table: string, on: string): this {
    return this.join("INNER", table, on);
  }
  
  leftJoin(table: string, on: string): this {
    return this.join("LEFT", table, on);
  }
  
  groupBy(...columns: string[]): this {
    this.groupByColumns = columns;
    return this;
  }
  
  orderBy(column: string, direction: "ASC" | "DESC" = "ASC"): this {
    this.orderByClause = `${column} ${direction}`;
    return this;
  }
  
  limit(count: number): this {
    this.limitValue = count;
    return this;
  }
  
  offset(count: number): this {
    this.offsetValue = count;
    return this;
  }
  
  private buildWhereClause(condition: WhereCondition): string {
    const { column, operator, value } = condition;
    
    if (operator === "IN" && Array.isArray(value)) {
      const values = value.map(v => typeof v === "string" ? `'${v}'` : v).join(", ");
      return `${column} IN (${values})`;
    }
    
    const formattedValue = typeof value === "string" ? `'${value}'` : value;
    return `${column} ${operator} ${formattedValue}`;
  }
  
  build(): string {
    if (!this.table) {
      throw new Error("Table name is required");
    }
    
    let query = `SELECT ${this.columns.join(", ")} FROM ${this.table}`;
    
    // Add JOINs
    if (this.joins.length > 0) {
      for (const join of this.joins) {
        query += ` ${join.type} JOIN ${join.table} ON ${join.on}`;
      }
    }
    
    // Add WHERE conditions
    if (this.whereClauses.length > 0) {
      const conditions = this.whereClauses.map(c => this.buildWhereClause(c)).join(" AND ");
      query += ` WHERE ${conditions}`;
    }
    
    // Add GROUP BY
    if (this.groupByColumns.length > 0) {
      query += ` GROUP BY ${this.groupByColumns.join(", ")}`;
    }
    
    // Add ORDER BY
    if (this.orderByClause) {
      query += ` ORDER BY ${this.orderByClause}`;
    }
    
    // Add LIMIT
    if (this.limitValue !== undefined) {
      query += ` LIMIT ${this.limitValue}`;
    }
    
    // Add OFFSET
    if (this.offsetValue !== undefined) {
      query += ` OFFSET ${this.offsetValue}`;
    }
    
    return query;
  }
  
  // Convenience method for pagination
  paginate(page: number, pageSize: number): this {
    return this.limit(pageSize).offset((page - 1) * pageSize);
  }
}

// Example: Complex query with joins, filters, and pagination
const userOrdersQuery = new QueryBuilder()
  .from("users")
  .select("users.id", "users.name", "users.email", "COUNT(orders.id) as order_count", "SUM(orders.total) as total_spent")
  .innerJoin("orders", "orders.user_id = users.id")
  .where("users.active", "=", true)
  .where("orders.status", "IN", ["completed", "shipped"])
  .groupBy("users.id", "users.name", "users.email")
  .orderBy("total_spent", "DESC")
  .paginate(1, 20)
  .build();

// Result:
// SELECT users.id, users.name, users.email, COUNT(orders.id) as order_count, SUM(orders.total) as total_spent
// FROM users
// INNER JOIN orders ON orders.user_id = users.id
// WHERE users.active = true AND orders.status IN ('completed', 'shipped')
// GROUP BY users.id, users.name, users.email
// ORDER BY total_spent DESC
// LIMIT 20 OFFSET 0
```

This builder provides several advantages over raw SQL strings:

1. **Type safety**: The builder methods enforce correct parameter types at compile time
2. **Composability**: You can extract common query fragments into helper functions
3. **Readability**: The method chain reads like natural language describing the query
4. **Maintainability**: Adding new clauses (HAVING, UNION, etc.) requires only new builder methods
5. **Validation**: The `build()` method can validate the query structure before generating SQL

```typescript
// Composable query fragments
function activeUsersFilter(builder: QueryBuilder): QueryBuilder {
  return builder.where("active", "=", true).where("deleted_at", "=", null);
}

function recentOrdersFilter(builder: QueryBuilder, days: number): QueryBuilder {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return builder.where("created_at", ">=", cutoff.toISOString());
}

// Reusable query construction
const recentActiveUserOrders = new QueryBuilder()
  .from("users")
  .select("users.id", "users.name", "orders.total")
  .innerJoin("orders", "orders.user_id = users.id")
  .apply(activeUsersFilter)      // Apply reusable filter
  .apply(b => recentOrdersFilter(b, 30))  // Apply parameterized filter
  .orderBy("orders.created_at", "DESC")
  .build();
```

The builder pattern transforms complex, error-prone SQL string concatenation into a type-safe, testable, composable API.

## When to use it

Builder justifies its cost when:

**Objects have many optional configuration parameters**: When you find yourself creating multiple constructor overloads or passing many `null`/`undefined` values, builder makes configuration explicit. HTTP clients, database connections, and UI components commonly hit this threshold around 5-7 optional parameters.

**Construction requires multiple steps in a specific order**: Query builders, document generators, and report builders need to enforce ordering constraints (e.g., SELECT before WHERE). The builder can validate step sequences and prevent invalid intermediate states.

**You want to enforce validation before object creation**: The `build()` method acts as a validation gate, checking that required fields are set and configuration is consistent. This catches errors at construction time rather than later during use.

**Immutability is important**: Separating the mutable builder from the immutable product keeps the product class simple and thread-safe. The builder handles all the messy state changes, then produces an immutable result.

### Anti-patterns and pitfalls

**Over-engineering simple objects**: If an object has 2-3 parameters, a direct constructor is clearer:

```typescript
// Overkill for simple cases
const point = new PointBuilder().x(10).y(20).build();

// Just use a constructor
const point = new Point(10, 20);
```

**Forgetting to call build()**: Developers might forget the final `build()` call and try to use the builder itself:

```typescript
const request = new HttpRequestBuilder("https://api.example.com")
  .withMethod("POST")
  .withBody(data);
  // Missing .build()!

await fetch(request); // Type error if builder ≠ product
```

Make the builder type distinct from the product type to catch this at compile time.

**Mutable builders causing aliasing bugs**: If you reuse a builder instance, mutations from one build can leak into the next:

```typescript
const baseRequest = new HttpRequestBuilder("https://api.example.com")
  .withTimeout(5000);

const req1 = baseRequest.withBody("data1").build();
const req2 = baseRequest.withBody("data2").build(); // req1 body is now "data2"!
```

Either create a new builder for each build or implement a `reset()` method.

**Builder methods with side effects**: Builder methods should be pure configuration setters. If they perform I/O, network calls, or expensive computation, you've violated the pattern's intent:

```typescript
// Bad: side effects during configuration
class BadBuilder {
  async withRemoteConfig(url: string): Promise<this> {
    const config = await fetch(url); // Side effect!
    this.config = await config.json();
    return this;
  }
}
```

Keep builders synchronous and side-effect-free. Defer expensive operations to `build()` or require pre-computed values.

**Unclear parameter dependencies**: When one parameter's validity depends on another, the builder should either validate in `build()` or prevent invalid configurations through the API design:

```typescript
// Bad: parameters have hidden dependencies
builder.withMethod("GET").withBody(data).build(); // Invalid!

// Better: validate in build()
if (this.method === "GET" && this.body) {
  throw new Error("GET requests cannot have a body");
}

// Best: type-safe API design
class GetRequestBuilder { /* no withBody method */ }
class PostRequestBuilder { /* has withBody method */ }
```

## Key points

- **Builder separates construction from representation**: The builder handles the messy configuration state, while the product class remains clean and focused on its core responsibility
- **Eliminates telescoping constructors**: Instead of multiple constructor overloads or one giant parameter list, callers configure objects through named methods with default values
- **Enables fluent, self-documenting APIs**: Method chaining with `return this` creates readable configuration code that clearly expresses intent without positional parameter confusion
- **Provides a validation gate**: The `build()` method validates configuration consistency before creating the product, catching errors at construction time
- **Supports immutability**: Mutable builder produces immutable product, keeping the product thread-safe and simple while allowing flexible construction
- **Scales to complex construction sequences**: Director pattern coordinates multi-step construction algorithms, while different builders produce different representations from the same steps
- **Trade-off: Added complexity**: Requires an extra class and methods for each configurable parameter; only justified when configuration complexity crosses a threshold (typically 5+ optional parameters)
- **Trade-off: Runtime cost**: Method chaining has slight overhead compared to direct construction; negligible in most cases but worth considering in tight loops
- **Risk: Mutable builder aliasing**: Reusing a builder instance across multiple builds can cause configuration from one build to leak into another; create fresh builders or implement `reset()`
- **Pattern variants**: Fluent builder (methods return `this`), separate builder class (builder ≠ product), Director (encodes construction algorithm), step builder (enforces construction sequence through type state)

## Go deeper

- [S002](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S002-patterns-matter-when-justified.md) — Apply patterns when complexity justifies abstraction cost
- [S014](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S014-yagni-speculative.md) — Abstractions should answer present needs, not hypothetical ones

---

*← [L07 Abstract Factory: Families of Related Objects](./L07-abstract-factory-families-of-related-objects.md)* · *[L09 Prototype: Cloning Stateful Variants](./L09-prototype-cloning-stateful-variants.md) →*
