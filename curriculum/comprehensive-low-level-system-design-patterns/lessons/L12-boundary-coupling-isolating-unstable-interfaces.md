# Boundary Coupling: Isolating Unstable Interfaces

**Module**: M03 · Structural Patterns: Managing Interface Boundaries  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

Your application depends on an external API, third-party library, or remote service. Everything works fine until:

- **The external API changes its schema**: A payment provider updates their webhook payload structure, breaking your integration
- **The library releases a breaking version**: Upgrading from v2 to v3 requires changing 40 call sites scattered across your codebase
- **The service becomes unreliable**: A cloud provider has downtime, and your entire application crashes because you call their API directly from business logic
- **You need to swap providers**: Switching from Stripe to PayPal requires rewriting payment logic throughout the application

The problem is **boundary coupling**: your internal code is tightly coupled to the structure and behavior of something you don't control. When the external boundary changes, the impact ripples through your entire codebase.

Consider a typical external API integration:

```typescript
// Direct coupling to external API - FRAGILE
class OrderService {
  async createOrder(items: CartItem[]) {
    // Business logic directly calls external API
    const payment = await fetch('https://payments.example/api/v1/charge', {
      method: 'POST',
      body: JSON.stringify({
        amount: items.reduce((sum, item) => sum + item.price, 0),
        currency: 'USD',
        source: 'tok_visa', // Stripe-specific token format
        metadata: {
          order_id: this.generateOrderId(),
          items: items.map(i => i.sku)
        }
      })
    });
    
    if (!payment.ok) {
      throw new Error('Payment failed');
    }
    
    const result = await payment.json();
    
    // Store order with Stripe-specific charge ID
    return this.database.orders.insert({
      id: this.generateOrderId(),
      stripe_charge_id: result.id, // Stripe-specific field
      amount: result.amount,
      status: result.status === 'succeeded' ? 'paid' : 'pending'
    });
  }
}
```

**What's wrong here?**

1. **Stripe schema is embedded in business logic**: The `createOrder` method knows about Stripe's `source`, `metadata`, and `status` fields
2. **No abstraction boundary**: Swapping to PayPal requires rewriting the entire method
3. **Tight coupling to HTTP details**: Business logic contains `fetch()` calls and JSON parsing
4. **Provider-specific data model**: The database schema contains `stripe_charge_id`

When Stripe updates their API (and they will), you have to:
- Find every place you call Stripe
- Update each call site to match the new schema
- Test the entire application to ensure nothing broke
- Repeat this process for every API version bump

**The core principle**: Never let external interfaces leak into your application's internal domain model. Build a boundary layer that translates between the external world and your internal world.

## The approach

**Boundary coupling** is solved by introducing an **Anti-Corruption Layer** (ACL): a translation layer that isolates your application from external dependencies. The ACL:

1. **Defines a stable internal interface** that matches your domain model
2. **Translates external data structures** into internal representations
3. **Absorbs breaking changes** from external APIs
4. **Makes swapping providers possible** without touching business logic

### Pattern structure

```typescript
// Step 1: Define your domain interface (stable, controlled by you)
interface PaymentGateway {
  processPayment(request: PaymentRequest): Promise<PaymentResult>;
  refundPayment(paymentId: string, amount: number): Promise<RefundResult>;
  getPaymentStatus(paymentId: string): Promise<PaymentStatus>;
}

interface PaymentRequest {
  amount: number;
  currency: string;
  customerToken: string;
  orderId: string;
}

interface PaymentResult {
  success: boolean;
  transactionId: string;
  timestamp: Date;
  errorMessage?: string;
}

// Step 2: Implement adapter for external API (unstable, controlled by vendor)
class StripeGatewayAdapter implements PaymentGateway {
  private stripe: StripeClient;
  
  constructor(apiKey: string) {
    this.stripe = new StripeClient(apiKey);
  }
  
  async processPayment(request: PaymentRequest): Promise<PaymentResult> {
    try {
      // Translate your domain model to Stripe's schema
      const charge = await this.stripe.charges.create({
        amount: request.amount * 100, // Stripe uses cents
        currency: request.currency.toLowerCase(),
        source: request.customerToken,
        metadata: {
          order_id: request.orderId
        }
      });
      
      // Translate Stripe's response to your domain model
      return {
        success: charge.status === 'succeeded',
        transactionId: charge.id,
        timestamp: new Date(charge.created * 1000),
        errorMessage: charge.failure_message || undefined
      };
    } catch (error) {
      // Convert Stripe errors to domain errors
      return {
        success: false,
        transactionId: '',
        timestamp: new Date(),
        errorMessage: error.message
      };
    }
  }
  
  async refundPayment(paymentId: string, amount: number): Promise<RefundResult> {
    const refund = await this.stripe.refunds.create({
      charge: paymentId,
      amount: amount * 100
    });
    
    return {
      success: refund.status === 'succeeded',
      refundId: refund.id,
      amount: refund.amount / 100
    };
  }
  
  async getPaymentStatus(paymentId: string): Promise<PaymentStatus> {
    const charge = await this.stripe.charges.retrieve(paymentId);
    return {
      status: this.translateStatus(charge.status),
      amount: charge.amount / 100,
      refunded: charge.refunded
    };
  }
  
  private translateStatus(stripeStatus: string): 'pending' | 'succeeded' | 'failed' {
    switch (stripeStatus) {
      case 'succeeded': return 'succeeded';
      case 'pending': return 'pending';
      default: return 'failed';
    }
  }
}

// Step 3: Business logic depends on your domain interface, not Stripe
class OrderService {
  constructor(private paymentGateway: PaymentGateway) {}
  
  async createOrder(items: CartItem[], customerToken: string) {
    const orderId = this.generateOrderId();
    const amount = items.reduce((sum, item) => sum + item.price, 0);
    
    // Call your domain interface (stable)
    const payment = await this.paymentGateway.processPayment({
      amount,
      currency: 'USD',
      customerToken,
      orderId
    });
    
    if (!payment.success) {
      throw new Error(`Payment failed: ${payment.errorMessage}`);
    }
    
    // Store domain model (provider-agnostic)
    return this.database.orders.insert({
      id: orderId,
      payment_transaction_id: payment.transactionId, // Generic field name
      amount,
      status: 'paid',
      created_at: payment.timestamp
    });
  }
}
```

**Key insight**: The business logic (`OrderService`) has **zero knowledge** of Stripe. It only knows about `PaymentGateway`, which is defined by your domain. Stripe could disappear tomorrow, and you'd only need to write a new adapter—business logic remains untouched.

## Worked example: Third-party library isolation

You're building a document editor that uses a third-party Markdown parsing library. The library's API is complex and frequently releases breaking changes.

**Problem**: Direct usage couples your code to the library's interface:

```typescript
// Direct coupling - FRAGILE
import { MarkdownParser, ParseOptions, ASTNode } from 'markdown-lib-v2';

class DocumentRenderer {
  private parser: MarkdownParser;
  
  constructor() {
    this.parser = new MarkdownParser({
      enableGFM: true,
      enableTables: true,
      sanitizeHTML: true
    });
  }
  
  render(markdown: string): string {
    // Directly coupled to markdown-lib-v2 API
    const ast: ASTNode = this.parser.parse(markdown, {
      sourceType: 'markdown',
      preserveWhitespace: false
    });
    
    // Directly coupled to markdown-lib-v2 AST structure
    return this.convertASTToHTML(ast);
  }
  
  private convertASTToHTML(node: ASTNode): string {
    // 200 lines of code that understand markdown-lib-v2's AST structure
    if (node.type === 'heading') {
      return `<h${node.depth}>${node.children.map(c => this.convertASTToHTML(c)).join('')}</h${node.depth}>`;
    }
    // ... 50 more node types
  }
}
```

When `markdown-lib-v3` is released and changes the AST structure, you have to rewrite `convertASTToHTML`.

**Solution**: Define your own document model and isolate the library behind an adapter:

```typescript
// Step 1: Define your domain model
interface DocumentNode {
  type: 'paragraph' | 'heading' | 'list' | 'code' | 'text';
  level?: number; // for headings
  content?: string; // for text nodes
  children?: DocumentNode[];
}

interface MarkdownParser {
  parse(markdown: string): DocumentNode;
}

// Step 2: Adapter for markdown-lib-v2
import { MarkdownParser as V2Parser, ASTNode as V2Node } from 'markdown-lib-v2';

class MarkdownLibV2Adapter implements MarkdownParser {
  private parser: V2Parser;
  
  constructor() {
    this.parser = new V2Parser({
      enableGFM: true,
      enableTables: true,
      sanitizeHTML: true
    });
  }
  
  parse(markdown: string): DocumentNode {
    const v2AST = this.parser.parse(markdown, {
      sourceType: 'markdown',
      preserveWhitespace: false
    });
    
    // Translate markdown-lib-v2 AST to your domain model
    return this.translateNode(v2AST);
  }
  
  private translateNode(v2Node: V2Node): DocumentNode {
    switch (v2Node.type) {
      case 'heading':
        return {
          type: 'heading',
          level: v2Node.depth,
          children: v2Node.children.map(c => this.translateNode(c))
        };
      case 'paragraph':
        return {
          type: 'paragraph',
          children: v2Node.children.map(c => this.translateNode(c))
        };
      case 'text':
        return {
          type: 'text',
          content: v2Node.value
        };
      // ... other mappings
      default:
        throw new Error(`Unknown node type: ${v2Node.type}`);
    }
  }
}

// Step 3: Business logic depends on your interface
class DocumentRenderer {
  constructor(private parser: MarkdownParser) {}
  
  render(markdown: string): string {
    const document = this.parser.parse(markdown); // Your domain model
    return this.convertToHTML(document);
  }
  
  private convertToHTML(node: DocumentNode): string {
    // Works with your stable domain model
    switch (node.type) {
      case 'heading':
        return `<h${node.level}>${node.children!.map(c => this.convertToHTML(c)).join('')}</h${node.level}>`;
      case 'paragraph':
        return `<p>${node.children!.map(c => this.convertToHTML(c)).join('')}</p>`;
      case 'text':
        return node.content!;
      default:
        return '';
    }
  }
}

// Usage
const parser = new MarkdownLibV2Adapter();
const renderer = new DocumentRenderer(parser);
const html = renderer.render('# Hello\n\nWorld');
```

**When markdown-lib-v3 is released**, you:
1. Write a new adapter: `MarkdownLibV3Adapter implements MarkdownParser`
2. Update the dependency injection to use the new adapter
3. `DocumentRenderer` requires **zero changes**—it only knows about `DocumentNode`, not the library's internals

## Worked example: External API resilience

You're integrating with a weather API that's known for downtime and schema changes.

```typescript
// Step 1: Define your domain model
interface WeatherData {
  location: string;
  temperatureCelsius: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
  windSpeedKmh: number;
  timestamp: Date;
}

interface WeatherService {
  getCurrentWeather(city: string): Promise<WeatherData>;
}

// Step 2: Adapter with resilience and translation
class OpenWeatherMapAdapter implements WeatherService {
  private baseURL = 'https://api.openweathermap.org/data/2.5';
  private apiKey: string;
  
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }
  
  async getCurrentWeather(city: string): Promise<WeatherData> {
    try {
      const response = await fetch(
        `${this.baseURL}/weather?q=${city}&appid=${this.apiKey}&units=metric`,
        { signal: AbortSignal.timeout(5000) } // 5s timeout
      );
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
      }
      
      const data = await response.json();
      
      // Translate OpenWeatherMap schema to your domain model
      return {
        location: data.name,
        temperatureCelsius: data.main.temp,
        condition: this.translateCondition(data.weather[0].main),
        windSpeedKmh: data.wind.speed * 3.6, // Convert m/s to km/h
        timestamp: new Date(data.dt * 1000)
      };
    } catch (error) {
      // Fallback or throw domain exception
      throw new WeatherServiceUnavailableError(
        `Could not fetch weather for ${city}: ${error.message}`
      );
    }
  }
  
  private translateCondition(owmCondition: string): WeatherData['condition'] {
    const map: Record<string, WeatherData['condition']> = {
      'Clear': 'sunny',
      'Clouds': 'cloudy',
      'Rain': 'rainy',
      'Drizzle': 'rainy',
      'Snow': 'snowy'
    };
    return map[owmCondition] || 'cloudy';
  }
}

// Step 3: Add caching and circuit breaker for resilience
class ResilientWeatherService implements WeatherService {
  private cache = new Map<string, { data: WeatherData; expiresAt: number }>();
  private failureCount = 0;
  private circuitOpen = false;
  private lastFailureTime = 0;
  
  constructor(
    private upstreamService: WeatherService,
    private cacheTTL = 600000 // 10 minutes
  ) {}
  
  async getCurrentWeather(city: string): Promise<WeatherData> {
    // Check cache first
    const cached = this.cache.get(city);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }
    
    // Circuit breaker: if service has failed recently, return cached data or throw
    if (this.circuitOpen) {
      if (Date.now() - this.lastFailureTime < 60000) { // 1 minute cooldown
        if (cached) return cached.data; // Return stale data
        throw new WeatherServiceUnavailableError('Circuit breaker is open');
      }
      this.circuitOpen = false; // Try again after cooldown
    }
    
    try {
      const data = await this.upstreamService.getCurrentWeather(city);
      
      // Success: cache and reset failure count
      this.cache.set(city, { data, expiresAt: Date.now() + this.cacheTTL });
      this.failureCount = 0;
      
      return data;
    } catch (error) {
      this.failureCount++;
      this.lastFailureTime = Date.now();
      
      // Open circuit after 3 failures
      if (this.failureCount >= 3) {
        this.circuitOpen = true;
      }
      
      // Return stale cached data if available
      if (cached) {
        return cached.data;
      }
      
      throw error;
    }
  }
}

// Usage
const apiAdapter = new OpenWeatherMapAdapter(process.env.OWM_API_KEY);
const weatherService = new ResilientWeatherService(apiAdapter);

// Business logic only knows about WeatherData
class WeatherDisplay {
  constructor(private weatherService: WeatherService) {}
  
  async showWeather(city: string) {
    const weather = await this.weatherService.getCurrentWeather(city);
    console.log(`${weather.location}: ${weather.temperatureCelsius}°C, ${weather.condition}`);
  }
}
```

**Result**: Your application is insulated from:
- OpenWeatherMap API changes (update only the adapter)
- API downtime (circuit breaker + cache)
- Schema variations (translation layer normalizes data)

## When to use it

**Use boundary coupling isolation when:**

1. **You depend on external APIs or services** you don't control (payment gateways, weather APIs, cloud services)
2. **You use third-party libraries** with unstable APIs or frequent breaking changes
3. **You need to swap providers** (multi-cloud, A/B testing different services)
4. **External data models leak into your business logic** (Stripe IDs in your database schema, AWS-specific error codes in user-facing messages)

**Red flags that you need an anti-corruption layer:**

- You import external library types into your business logic: `import { StripeCharge } from 'stripe'` in `OrderService`
- Database schema contains provider-specific fields: `stripe_customer_id`, `aws_s3_bucket`
- External API downtime crashes your application
- Upgrading a dependency requires changes in 20+ files

**Costs of the pattern:**

- **Extra code**: You write translation layers and adapters
- **Indirection**: One more layer between business logic and external world
- **Maintenance**: Adapters need updating when external APIs change (but business logic doesn't)

**A simple heuristic**: If an external dependency's types appear in your domain model or business logic, you have boundary coupling. Introduce an adapter.

## Key points

- Boundary coupling occurs when your code directly depends on external APIs, libraries, or services you don't control
- Anti-Corruption Layer (ACL) isolates your application by defining a stable internal interface and translating between external and internal representations
- The adapter pattern is the primary tool: `YourInterface` ← `ExternalAPIAdapter implements YourInterface` ← External API
- Benefits: easy provider swapping, localized impact of external changes, resilience to external downtime
- Use it whenever you depend on something volatile or outside your control

## Go deeper

- **Domain-Driven Design** by Eric Evans (Chapter on Anti-Corruption Layer)
- **Strata claim C3**: Structural patterns solve interface mismatch by introducing translation layers
- **Hexagonal Architecture** (Ports and Adapters): boundary coupling is the motivation for the entire pattern
- **Adapter pattern** (L13): the implementation technique for building ACLs

---

*← [L11 Plugin Architecture: Runtime Extensibility](./L11-plugin-architecture-runtime-extensibility.md)* · *[L13 Adapter: Making Incompatible Interfaces Work Together](./L13-adapter-making-incompatible-interfaces-work-together.md) →*
