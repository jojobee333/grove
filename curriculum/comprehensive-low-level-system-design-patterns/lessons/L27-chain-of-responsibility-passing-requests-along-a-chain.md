# Chain of Responsibility: Passing Requests Along a Chain

**Module**: M04 · Behavioral Patterns: Coordinating Time, State, and Collaboration
**Type**: applied
**Estimated time**: 22 minutes
**Claim**: C4 from Strata synthesis

---

## The situation

A request may be handled by one of several handlers — event handlers, middleware layers, approval workflows, exception handlers, validation rules — but you don't know which one in advance, and the choice depends on runtime conditions (user role, request type, data characteristics, system state). Without a pattern, the sender must check each potential handler sequentially with sprawling if-else chains, or the sender must know about and directly couple to every possible handler.

This creates tight coupling: adding a new handler requires modifying the sender. Testing becomes difficult because you can't easily swap handlers. The order of checks matters but is buried in conditional logic rather than being explicit and configurable.

## The approach

**Chain of Responsibility** passes a request along a chain of handler objects. Each handler decides independently whether to process the request, pass it to the next handler, or both. The sender is decoupled from all handlers — it knows only about the first handler in the chain and doesn't care which handler ultimately processes the request.

The pattern consists of:
1. **Handler interface** — declares handle(request) and setNext(handler) methods
2. **Concrete handlers** — implement handle() with logic to process or pass the request
3. **Base handler (optional)** — implements setNext() and default pass-through behavior to reduce duplication
4. **Client** — builds the chain and sends requests to the first handler

Each handler follows a simple protocol: check if I can handle this request; if yes, handle it and optionally stop the chain; if no, pass to the next handler.

```typescript
interface Handler {
  setNext(handler: Handler): Handler;
  handle(request: string): string | null;
}

abstract class AbstractHandler implements Handler {
  private nextHandler: Handler | null = null;
  
  setNext(handler: Handler): Handler {
    this.nextHandler = handler;
    return handler; // Fluent interface: h1.setNext(h2).setNext(h3)
  }
  
  handle(request: string): string | null {
    // Default: pass to next handler if exists
    if (this.nextHandler) {
      return this.nextHandler.handle(request);
    }
    return null; // End of chain — no handler processed this
  }
}

class MonkeyHandler extends AbstractHandler {
  handle(request: string): string | null {
    if (request === 'Banana') {
      return `Monkey: I'll eat the ${request}`;
      // Handled — chain stops here
    }
    // Can't handle — pass to next
    return super.handle(request);
  }
}

class SquirrelHandler extends AbstractHandler {
  handle(request: string): string | null {
    if (request === 'Nut') {
      return `Squirrel: I'll eat the ${request}`;
    }
    return super.handle(request);
  }
}

class DogHandler extends AbstractHandler {
  handle(request: string): string | null {
    if (request === 'MeatBall') {
      return `Dog: I'll eat the ${request}`;
    }
    return super.handle(request);
  }
}

// Client builds the chain
const monkey = new MonkeyHandler();
const squirrel = new SquirrelHandler();
const dog = new DogHandler();

monkey.setNext(squirrel).setNext(dog);
// Chain: Monkey → Squirrel → Dog

// Usage: sender doesn't know which handler will process it
console.log(monkey.handle('Nut'));      // "Squirrel: I'll eat the Nut" (second handler)
console.log(monkey.handle('Banana'));   // "Monkey: I'll eat the Banana" (first handler)
console.log(monkey.handle('Coffee'));   // null (no handler matched)
```

The sender (`monkey.handle(...)`) doesn't know or care which handler processes the request. It just sends to the first handler. The chain structure and handler order are explicit and configurable.

## Worked example: HTTP middleware pipeline with logging, auth, rate limiting

A web server processes HTTP requests through a middleware pipeline. Each middleware can process the request, modify it, pass it to the next middleware, or short-circuit the chain by returning an error response.

```typescript
interface Request {
  url: string;
  method: string;
  headers: Map<string, string>;
  userId?: string;
  requestCount?: number;
}

interface Response {
  status: number;
  body: string;
}

interface Middleware {
  setNext(middleware: Middleware): Middleware;
  handle(req: Request): Response | null;
}

abstract class BaseMiddleware implements Middleware {
  private nextMiddleware: Middleware | null = null;
  
  setNext(middleware: Middleware): Middleware {
    this.nextMiddleware = middleware;
    return middleware;
  }
  
  handle(req: Request): Response | null {
    // Default: pass to next
    if (this.nextMiddleware) {
      return this.nextMiddleware.handle(req);
    }
    return null; // End of chain
  }
}

class LoggingMiddleware extends BaseMiddleware {
  handle(req: Request): Response | null {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    
    // Log but always pass to next (non-terminating)
    return super.handle(req);
  }
}

class AuthenticationMiddleware extends BaseMiddleware {
  handle(req: Request): Response | null {
    const authHeader = req.headers.get('Authorization');
    
    if (!authHeader) {
      console.log('Authentication failed: No auth header');
      // Terminate chain \u2014 return error response
      return {
        status: 401,
        body: 'Unauthorized: Missing authentication'
      };
    }
    
    // Extract user ID from token (simplified)
    req.userId = authHeader.split(' ')[1]; // Extract from "Bearer <token>"
    console.log(`Authenticated as user: ${req.userId}`);
    \n    // Pass to next middleware
    return super.handle(req);
  }
}

class RateLimitingMiddleware extends BaseMiddleware {
  private requestCounts: Map<string, number> = new Map();
  private readonly MAX_REQUESTS = 100;
  \n  handle(req: Request): Response | null {
    const userId = req.userId || 'anonymous';
    const count = this.requestCounts.get(userId) || 0;
    \n    if (count >= this.MAX_REQUESTS) {
      console.log(`Rate limit exceeded for user: ${userId}`);
      // Terminate chain \u2014 rate limit hit
      return {
        status: 429,
        body: 'Too Many Requests'
      };
    }
    \n    this.requestCounts.set(userId, count + 1);
    req.requestCount = count + 1;
    console.log(`Request count for ${userId}: ${count + 1}/${this.MAX_REQUESTS}`);
    \n    // Pass to next middleware
    return super.handle(req);
  }
}

class CorsMiddleware extends BaseMiddleware {
  private allowedOrigins = ['https://app.example.com', 'https://admin.example.com'];
  \n  handle(req: Request): Response | null {
    const origin = req.headers.get('Origin');
    \n    if (origin && !this.allowedOrigins.includes(origin)) {
      console.log(`CORS blocked: ${origin}`);
      // Terminate chain \u2014 CORS violation
      return {
        status: 403,
        body: 'Forbidden: CORS policy violation'
      };
    }
    \n    console.log(`CORS check passed for origin: ${origin || 'none'}`);
    return super.handle(req);
  }
}

class ApplicationHandler extends BaseMiddleware {
  handle(req: Request): Response | null {
    console.log('Application handler: Processing request');
    // This is the final handler \u2014 actually processes the request
    return {
      status: 200,
      body: JSON.stringify({ message: 'Success', userId: req.userId })
    };
  }
}

// Build the middleware chain
const logging = new LoggingMiddleware();
const auth = new AuthenticationMiddleware();
const rateLimit = new RateLimitingMiddleware();
const cors = new CorsMiddleware();
const app = new ApplicationHandler();

// Chain: Logging \u2192 Auth \u2192 RateLimit \u2192 CORS \u2192 App
logging.setNext(auth).setNext(rateLimit).setNext(cors).setNext(app);

// Usage examples
const req1: Request = {
  url: '/api/users',
  method: 'GET',
  headers: new Map([
    ['Authorization', 'Bearer user123'],
    ['Origin', 'https://app.example.com']
  ])
};

console.log('\\n=== Request 1: Valid request ===');
const response1 = logging.handle(req1);
console.log('Response:', response1);
// Logs, authenticates, rate limit check, CORS check, then processes

const req2: Request = {
  url: '/api/users',
  method: 'GET',
  headers: new Map() // No auth header
};

console.log('\\n=== Request 2: No auth ===');
const response2 = logging.handle(req2);
console.log('Response:', response2);
// Logs, then auth fails and chain terminates early with 401

const req3: Request = {
  url: '/api/users',
  method: 'GET',
  headers: new Map([
    ['Authorization', 'Bearer user123'],
    ['Origin', 'https://malicious.com']
  ])
};

console.log('\\n=== Request 3: CORS violation ===');
const response3 = logging.handle(req3);
console.log('Response:', response3);
// Logs, authenticates, passes rate limit, then CORS fails with 403
```

This example demonstrates Chain of Responsibility for HTTP middleware: requests flow through multiple handlers in order, each handler can process and/or pass the request, and any handler can terminate the chain early (e.g., auth failure, rate limit hit).

## Chain variations: Terminating vs non-terminating

**Terminating chain:** The first handler that processes the request stops the chain. No subsequent handlers are invoked. This is typical for validation, auth, or exception handling chains — once a handler matches and responds, we're done.

**Non-terminating chain (pass-through):** All handlers process the request, each doing its own work and then passing to the next. This is common for logging, metrics, tracing, or notification chains — every handler contributes, and all execute.

```typescript
// TERMINATING: First match wins, chain stops
class ValidationChain extends AbstractHandler {
  handle(request: Request): Response | null {
    if (this.canHandle(request)) {
      return this.processRequest(request);
      // STOP — don't call super.handle()
    }
    return super.handle(request); // Pass to next only if I can't handle
  }
}

// NON-TERMINATING: Always process AND pass to next
class LoggingChain extends AbstractHandler {
  handle(request: Request): Response | null {
    this.logRequest(request); // Do my work
    return super.handle(request); // Always pass to next
  }
}

class MetricsChain extends AbstractHandler {
  handle(request: Request): Response | null {
    this.recordMetric(request); // Do my work
    return super.handle(request); // Always pass to next
  }
}

class TracingChain extends AbstractHandler {
  handle(request: Request): Response | null {
    this.addTraceSpan(request); // Do my work
    return super.handle(request); // Always pass to next
  }
}

// Build non-terminating chain: all handlers execute
const logging = new LoggingChain();
const metrics = new MetricsChain();
const tracing = new TracingChain();

logging.setNext(metrics).setNext(tracing);
// Every handler runs: request is logged, metrics recorded, and traced
```

**Hybrid chains:** Some handlers are non-terminating (logging, metrics) while others can terminate early (auth failures, rate limits). Build the non-terminating handlers first, followed by the potentially terminating ones.

```typescript
// Hybrid: Logging and metrics always run; auth can terminate
const pipeline = new LoggingMiddleware();
pipeline
  .setNext(new MetricsMiddleware())   // Always runs
  .setNext(new AuthMiddleware())      // May terminate with 401
  .setNext(new RateLimitMiddleware()) // May terminate with 429
  .setNext(new ApplicationHandler()); // Final handler
```

## When to use it

Chain of Responsibility justifies its cost when:

1. **Multiple handlers may process a request, but which one is determined at runtime** — validation rules, approval workflows, exception handlers, middleware layers
2. **You want to decouple senders from receivers** — the sender doesn't know which handler will process the request, or even if any handler will
3. **The order of handlers matters** and may change — auth before rate limiting, logging before everything, etc.
4. **Handlers may be added or removed dynamically** — the chain structure is configurable, not hardcoded
5. **Each handler has a clear responsibility** — "I handle requests of type X; everything else, I pass on"

**Don't use it** when:
- **Only one handler exists** — just call the handler directly; no need for chain infrastructure
- **The handler is always known in advance** — if you know at compile time which handler to invoke, use direct invocation or Strategy
- **Debugging becomes too complex** — if tracing which handler processed a request is causing issues, the chain may be too long or the responsibilities too fuzzy
- **Performance is critical and the chain is deep** — every handler adds a function call; measure before optimizing, but consider alternatives if latency matters
- **Request propagation is unpredictable** — if handlers inconsistently decide whether to pass requests, behavior becomes hard to reason about

### Common pitfalls

**Unclear responsibilities:** If handlers have overlapping or fuzzy responsibilities, multiple handlers may partially process the same request, or no handler may take full ownership. Each handler should have a clear, narrow responsibility.

```typescript
// Anti-pattern: overlapping handlers
class GeneralValidator extends AbstractHandler {
  handle(req: Request): Response | null {
    if (req.data.length > 100) { /* ... */ }
    // Also checks some other things...
    return super.handle(req);
  }
}

class SpecificValidator extends AbstractHandler {
  handle(req: Request): Response | null {
    if (req.data.length > 50) { /* ... */ } // Overlaps with GeneralValidator!
    return super.handle(req);
  }
}
// Better: each handler has a distinct, non-overlapping responsibility
```

**Forgetting to call super.handle():** If a handler forgets to pass the request to the next handler when it can't process it, the chain is broken.

**Too-long chains:** If the chain has 10+ handlers, debugging and performance may suffer. Consider whether some handlers can be combined or whether the chain should be split into multiple smaller chains.

**No fallback:** If the chain reaches the end with no handler processing the request, what happens? Ensure there's a clear fallback (return error, throw exception, use a default handler at the end).

## Key points

- **Chain of Responsibility passes requests along a chain of handlers**, each deciding independently to process, pass, or both
- **Sender is decoupled from receivers** — sender knows only the first handler, not which handler will ultimately process the request or even how many handlers exist
- **Each handler decides**: "Can I handle this?" If yes, handle (and optionally stop); if no, pass to next
- **Order matters** — handlers execute in chain order; logging often goes first, auth before rate limiting, application handler last
- **Two main variants**: Terminating (first match stops) and non-terminating (all handlers process)
- **Essential when request handling is dynamic** — which handler processes the request is determined at runtime, not compile time
- **Over-engineering when the handler is static or known in advance** — if you always know which handler to call, just call it directly
- **Debugging can be harder** — tracing which handler processed a request requires following the chain; keep responsibilities clear to avoid confusion

The core trade-off: Chain of Responsibility adds flexibility and decoupling at the cost of indirection and potential debugging complexity. Use it when runtime handler selection and decoupling justify the overhead.

## Go deeper

- [L28 Mediator: Centralizing Complex Communications](./L28-mediator-centralizing-complex-communications.md) — Mediator vs Chain for managing communication
- [S012](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S012-pattern-language-recurring.md) — Patterns compose; Decorator and Chain are similar in structure

---

*← [L26 Template Method: Defining Algorithm Skeletons](./L26-template-method-defining-algorithm-skeletons.md)* · *[L28 Mediator: Centralizing Complex Communications](./L28-mediator-centralizing-complex-communications.md) →*
