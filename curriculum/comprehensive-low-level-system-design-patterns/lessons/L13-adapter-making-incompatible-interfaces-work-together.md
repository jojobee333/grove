# Adapter: Making Incompatible Interfaces Work Together

**Module**: M03 · Structural Patterns: Managing Interface Boundaries  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

You need to use an existing class or library, but its interface doesn't match what your code expects. The scenarios where this happens:

- **Integrating legacy systems**: Your modern application needs to work with a 10-year-old inventory system that uses XML-RPC instead of REST
- **Third-party library mismatches**: A logging library you want to use has `writeLog(level, msg)` but your codebase expects `log(msg, level)`
- **Provider swapping**: You're replacing SendGrid with Mailgun for email, but they have completely different APIs and you don't want to rewrite every email-sending call site
- **API versioning**: You're migrating from v1 to v2 of an external API, and you want to contain the migration to one place

**The core problem**: You have two incompatible interfaces, and you can't change one or both of them. Changing the external interface is impossible (third-party code). Changing your internal interface would require rewriting hundreds of call sites scattered throughout your codebase.

Consider what happens without an adapter:

```typescript
// Your application expects this interface
interface Logger {
  log(message: string, level: 'info' | 'warn' | 'error'): void;
}

// But you want to use Winston, which has a different API
import * as winston from 'winston';

// Option 1: Change all 200 call sites to use Winston directly (BAD)
class UserService {
  constructor(private logger: winston.Logger) {}
  
  createUser(data: UserData) {
    // Every file now imports winston and knows its API
    this.logger.info('Creating user', { userId: data.id }); // Winston API
  }
}

// Option 2: Scatter conversion logic everywhere (ALSO BAD)
class OrderService {
  constructor(private logger: winston.Logger) {}
  
  placeOrder(order: Order) {
    // Inline conversion logic duplicated across files
    const level = 'info';
    this.logger[level](`Order placed`, { orderId: order.id });
  }
}
```

**Problems with this approach:**

1. **Coupling**: Every file that logs now imports Winston and knows its specific API
2. **Migration pain**: Switching to a different logger requires changes in every file
3. **Duplication**: Conversion logic is scattered and duplicated
4. **Testing**: Mocking Winston is harder than mocking your own `Logger` interface

**The adapter principle**: Create a thin translation layer that implements your expected interface and delegates to the incompatible implementation.

## The approach

The **Adapter pattern** solves interface mismatches by wrapping the incompatible class (the "adaptee") inside a new class (the "adapter") that implements the expected interface (the "target").

### Pattern structure

```typescript
// Step 1: Define the target interface (what your code expects)
interface Logger {
  log(message: string, level: 'info' | 'warn' | 'error'): void;
}

// Step 2: You have an adaptee (the incompatible class)
import * as winston from 'winston';

// Step 3: Create an adapter that implements the target interface
class WinstonLoggerAdapter implements Logger {
  private winstonLogger: winston.Logger;
  
  constructor() {
    this.winstonLogger = winston.createLogger({
      transports: [new winston.transports.Console()]
    });
  }
  
  log(message: string, level: 'info' | 'warn' | 'error'): void {
    // Translate your interface to Winston's interface
    switch (level) {
      case 'info':
        this.winstonLogger.info(message);
        break;
      case 'warn':
        this.winstonLogger.warn(message);
        break;
      case 'error':
        this.winstonLogger.error(message);
        break;
    }
  }
}

// Step 4: Your application code depends only on Logger
class UserService {
  constructor(private logger: Logger) {} // Target interface
  
  createUser(data: UserData) {
    this.logger.log('Creating user', 'info'); // Your interface
  }
}

// Step 5: Inject the adapter
const logger: Logger = new WinstonLoggerAdapter();
const userService = new UserService(logger);
```

**Key insight**: `UserService` has **zero knowledge** of Winston. It only knows about `Logger`. You can swap Winston for Pino, Bunyan, or a custom logger by writing a different adapter—no changes to business logic.

### Object adapter vs. class adapter

There are two ways to implement an adapter:

**Object adapter** (composition): The adapter holds an instance of the adaptee

```typescript
class WinstonLoggerAdapter implements Logger {
  constructor(private winston: winston.Logger) {} // Composition
  
  log(message: string, level: 'info' | 'warn' | 'error'): void {
    this.winston[level](message);
  }
}
```

**Class adapter** (inheritance): The adapter extends the adaptee (requires multiple inheritance, rarely used in TypeScript)

```typescript
// Not idiomatic in TypeScript - shown for completeness
class WinstonLoggerAdapter extends winston.Logger implements Logger {
  log(message: string, level: 'info' | 'warn' | 'error'): void {
    this[level](message);
  }
}
```

**Use object adapter** (composition) in TypeScript. It's more flexible and doesn't require multiple inheritance.

## Worked example: Legacy system integration

You're building a modern e-commerce platform that needs to integrate with a legacy inventory management system. The legacy system uses SOAP (XML over HTTP) with a deeply nested XML structure. Your application expects a clean REST-like interface with JSON.

**Legacy system** (SOAP API):

```typescript
// Legacy SOAP client (generated from WSDL)
interface LegacyInventorySOAPClient {
  checkStockAvailability(request: {
    CheckStockRequest: {
      ProductIdentifier: {
        SKU: string;
        Warehouse: {
          Code: string;
          Region: string;
        };
      };
      RequestMetadata: {
        Timestamp: string;
        RequestId: string;
      };
    };
  }): Promise<{
    CheckStockResponse: {
      AvailabilityInfo: {
        InStock: boolean;
        Quantity: number;
        Location: {
          Aisle: string;
          Shelf: string;
        };
      };
      StatusCode: number;
      StatusMessage: string;
    };
  }>;
}
```

**Your application expects** a clean interface:

```typescript
interface InventoryService {
  checkStock(sku: string, warehouseCode: string): Promise<StockInfo>;
}

interface StockInfo {
  available: boolean;
  quantity: number;
  location?: string;
}
```

**Solution**: Create an adapter that translates between the two:

```typescript
class LegacyInventoryAdapter implements InventoryService {
  constructor(private soapClient: LegacyInventorySOAPClient) {}
  
  async checkStock(sku: string, warehouseCode: string): Promise<StockInfo> {
    // Translate your clean request to legacy SOAP format
    const soapRequest = {
      CheckStockRequest: {
        ProductIdentifier: {
          SKU: sku,
          Warehouse: {
            Code: warehouseCode,
            Region: 'US' // Default region
          }
        },
        RequestMetadata: {
          Timestamp: new Date().toISOString(),
          RequestId: this.generateRequestId()
        }
      }
    };
    
    try {
      // Call the legacy system
      const soapResponse = await this.soapClient.checkStockAvailability(soapRequest);
      
      // Translate legacy SOAP response to your clean format
      const availability = soapResponse.CheckStockResponse.AvailabilityInfo;
      
      return {
        available: availability.InStock,
        quantity: availability.Quantity,
        location: availability.Location 
          ? `${availability.Location.Aisle}-${availability.Location.Shelf}`
          : undefined
      };
    } catch (error) {
      // Convert SOAP faults to your domain exceptions
      throw new InventoryServiceError(`Stock check failed for SKU ${sku}: ${error.message}`);
    }
  }
  
  private generateRequestId(): string {
    return `REQ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Usage in your modern application
class CheckoutService {
  constructor(private inventory: InventoryService) {} // Clean interface
  
  async validateOrder(items: OrderItem[]) {
    for (const item of items) {
      const stock = await this.inventory.checkStock(item.sku, 'WH-001');
      
      if (!stock.available || stock.quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${item.sku}`);
      }
    }
  }
}

// Dependency injection with adapter
const soapClient = new LegacyInventorySOAPClient(/* WSDL config */);
const inventory = new LegacyInventoryAdapter(soapClient);
const checkoutService = new CheckoutService(inventory);
```

**Result**: Your `CheckoutService` has no knowledge of SOAP, XML, or the legacy system's nested structure. It only knows about `InventoryService`. When you eventually replace the legacy system with a modern REST API, you write a new adapter and business logic stays unchanged.

## Worked example: Third-party library wrapper

You're using an open-source Markdown parser library, but its API is verbose and doesn't match your domain model.

**Third-party library** (`markdown-parser-lib`):

```typescript
// External library you want to use
class MarkdownProcessor {
  constructor(options: {
    enableExtensions: string[];
    strictMode: boolean;
    sanitizationLevel: number;
  }) {}
  
  processMarkdown(input: {
    source: string;
    sourceType: 'markdown' | 'commonmark' | 'gfm';
    parsingOptions: {
      preserveWhitespace: boolean;
      allowHTML: boolean;
    };
  }): {
    html: string;
    metadata: {
      headingCount: number;
      linkCount: number;
      imageCount: number;
    };
    warnings: Array<{ line: number; message: string }>;
  } {
    // Library implementation
  }
}
```

**Your application expects** a simpler interface:

```typescript
interface MarkdownRenderer {
  render(markdown: string): string;
  renderWithMetadata(markdown: string): RenderResult;
}

interface RenderResult {
  html: string;
  stats: {
    headings: number;
    links: number;
  };
}
```

**Solution**: Wrap the library in an adapter:

```typescript
class MarkdownLibAdapter implements MarkdownRenderer {
  private processor: MarkdownProcessor;
  
  constructor() {
    // Configure the library once in the adapter
    this.processor = new MarkdownProcessor({
      enableExtensions: ['tables', 'strikethrough', 'autolink'],
      strictMode: false,
      sanitizationLevel: 2
    });
  }
  
  render(markdown: string): string {
    const result = this.processor.processMarkdown({
      source: markdown,
      sourceType: 'gfm',
      parsingOptions: {
        preserveWhitespace: false,
        allowHTML: true
      }
    });
    
    // Extract only what we need
    return result.html;
  }
  
  renderWithMetadata(markdown: string): RenderResult {
    const result = this.processor.processMarkdown({
      source: markdown,
      sourceType: 'gfm',
      parsingOptions: {
        preserveWhitespace: false,
        allowHTML: true
      }
    });
    
    // Translate to our simpler format
    return {
      html: result.html,
      stats: {
        headings: result.metadata.headingCount,
        links: result.metadata.linkCount
      }
    };
  }
}

// Usage in your application
class DocumentEditor {
  constructor(private renderer: MarkdownRenderer) {}
  
  preview(markdown: string): string {
    return this.renderer.render(markdown); // Simple API
  }
  
  generateWithStats(markdown: string): RenderResult {
    return this.renderer.renderWithMetadata(markdown);
  }
}

// Dependency injection
const renderer = new MarkdownLibAdapter();
const editor = new DocumentEditor(renderer);
```

**Benefits:**

1. **Simpler API**: Your application uses `render(markdown)` instead of the verbose library API
2. **Isolation**: Library configuration is centralized in the adapter
3. **Swappability**: If you switch to a different Markdown library, you write a new adapter
4. **Testing**: You can mock `MarkdownRenderer` instead of the complex `MarkdownProcessor`

## Worked example: API versioning

You're migrating from GitHub API v3 to v4 (GraphQL), but you want to do it incrementally without rewriting all GitHub integration code at once.

**Your application** expects this interface:

```typescript
interface GitHubService {
  getRepository(owner: string, name: string): Promise<Repository>;
  listPullRequests(owner: string, repo: string): Promise<PullRequest[]>;
}

interface Repository {
  name: string;
  stars: number;
  language: string;
}

interface PullRequest {
  number: number;
  title: string;
  author: string;
  status: 'open' | 'closed' | 'merged';
}
```

**Adapter for GitHub API v3** (REST):

```typescript
class GitHubV3Adapter implements GitHubService {
  constructor(private token: string) {}
  
  async getRepository(owner: string, name: string): Promise<Repository> {
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${name}`,
      { headers: { Authorization: `token ${this.token}` } }
    );
    
    const data = await response.json();
    
    // Translate GitHub API v3 response to our domain model
    return {
      name: data.name,
      stars: data.stargazers_count, // v3 field name
      language: data.language || 'Unknown'
    };
  }
  
  async listPullRequests(owner: string, repo: string): Promise<PullRequest[]> {
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/pulls`,
      { headers: { Authorization: `token ${this.token}` } }
    );
    
    const data = await response.json();
    
    return data.map((pr: any) => ({
      number: pr.number,
      title: pr.title,
      author: pr.user.login,
      status: pr.merged_at ? 'merged' : pr.state
    }));
  }
}
```

**Adapter for GitHub API v4** (GraphQL):

```typescript
class GitHubV4Adapter implements GitHubService {
  constructor(private token: string) {}
  
  async getRepository(owner: string, name: string): Promise<Repository> {
    const query = `
      query($owner: String!, $name: String!) {
        repository(owner: $owner, name: $name) {
          name
          stargazerCount
          primaryLanguage {
            name
          }
        }
      }
    `;
    
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `bearer ${this.token}` },
      body: JSON.stringify({ query, variables: { owner, name } })
    });
    
    const { data } = await response.json();
    const repo = data.repository;
    
    // Translate GraphQL response to our domain model
    return {
      name: repo.name,
      stars: repo.stargazerCount, // v4 field name
      language: repo.primaryLanguage?.name || 'Unknown'
    };
  }
  
  async listPullRequests(owner: string, repo: string): Promise<PullRequest[]> {
    const query = `
      query($owner: String!, $repo: String!) {
        repository(owner: $owner, name: $repo) {
          pullRequests(first: 100) {
            nodes {
              number
              title
              author {
                login
              }
              merged
              closed
            }
          }
        }
      }
    `;
    
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: { Authorization: `bearer ${this.token}` },
      body: JSON.stringify({ query, variables: { owner, repo } })
    });
    
    const { data } = await response.json();
    
    return data.repository.pullRequests.nodes.map((pr: any) => ({
      number: pr.number,
      title: pr.title,
      author: pr.author.login,
      status: pr.merged ? 'merged' : (pr.closed ? 'closed' : 'open')
    }));
  }
}
```

**Usage**:

```typescript
// Start with v3
const github: GitHubService = new GitHubV3Adapter(process.env.GITHUB_TOKEN);

// Migrate to v4 by swapping the adapter (zero business logic changes)
const github: GitHubService = new GitHubV4Adapter(process.env.GITHUB_TOKEN);

// Application code never changes
class RepositoryAnalyzer {
  constructor(private github: GitHubService) {}
  
  async analyze(owner: string, repo: string) {
    const repository = await this.github.getRepository(owner, repo);
    const prs = await this.github.listPullRequests(owner, repo);
    
    console.log(`${repository.name}: ${repository.stars} stars, ${prs.length} PRs`);
  }
}
```

**Migration strategy**: You can even run both adapters side-by-side for testing:

```typescript
class DualGitHubAdapter implements GitHubService {
  constructor(
    private v3: GitHubV3Adapter,
    private v4: GitHubV4Adapter
  ) {}
  
  async getRepository(owner: string, name: string): Promise<Repository> {
    // Call both, compare results, log discrepancies
    const [v3Result, v4Result] = await Promise.all([
      this.v3.getRepository(owner, name),
      this.v4.getRepository(owner, name)
    ]);
    
    if (v3Result.stars !== v4Result.stars) {
      console.warn('Star count mismatch:', { v3: v3Result.stars, v4: v4Result.stars });
    }
    
    return v4Result; // Use v4 as source of truth
  }
  
  // ... similar for other methods
}
```

## When to use it

**Use Adapter when:**

1. **You must integrate with code you can't modify** (third-party libraries, legacy systems, external APIs)
2. **The interface mismatch is significant** (not just renaming one method)
3. **You want to isolate your codebase** from external changes
4. **You need to support multiple implementations** (multiple payment providers, multiple cloud storage backends)

**Red flags indicating you need an adapter:**

- External library types leak into your business logic
- Changing providers requires editing 20+ files
- You have duplicated conversion logic scattered throughout the codebase
- External API changes break multiple parts of your application

**Don't use Adapter if:**

- **You control both interfaces**: Just refactor them to match
- **The mismatch is trivial**: A method that just renames a parameter doesn't need a full adapter
- **The external interface is perfect for your needs**: Direct usage is simpler

**Costs of the pattern:**

- **One extra layer of indirection**: Adds a class and method calls
- **Maintenance burden**: Adapters need updating when the adaptee changes
- **Potential performance overhead**: For high-frequency calls, the translation layer adds cost

## Key points

- Adapter makes incompatible interfaces work together by wrapping the adaptee and implementing the target interface
- Essential for integrating legacy systems, third-party libraries, and external APIs without coupling your code to their specifics
- Two forms: object adapter (composition, preferred) and class adapter (inheritance, rare)
- Benefits include provider swapping, isolated migration, and centralized conversion logic
- Don't over-engineer—use it when the interface mismatch is significant and you can't change both sides

## Go deeper

- **Gang of Four Design Patterns**: Adapter pattern (classic reference)
- **Strata claim C3**: Structural patterns manage interface boundaries
- **Facade pattern** (L15): Similar but focused on simplifying complex subsystems rather than translating interfaces
- **Bridge pattern** (L14): Separates abstraction from implementation to avoid combinatorial explosion

---

*← [L12 Boundary Coupling: Isolating Unstable Interfaces](./L12-boundary-coupling-isolating-unstable-interfaces.md)* · *[L14 Bridge: Separating Abstraction from Implementation](./L14-bridge-separating-abstraction-from-implementation.md) →*
