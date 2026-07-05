# Strategy: Encapsulating Algorithms

**Module**: M04 · Behavioral Patterns: Coordinating Time, State, and Collaboration
**Type**: applied
**Estimated time**: 22 minutes
**Claim**: C4 from Strata synthesis

---

## The situation

You have a family of interchangeable algorithms — sorting strategies, compression techniques, validation rules, route-finding approaches — and the choice depends on runtime conditions, user preferences, or configuration. Without a pattern, you hardcode the algorithm logic directly into the context class, leading to rigid code full of sprawling conditionals (`if algorithm === "quicksort"`, `else if algorithm === "mergesort"`). Adding a new algorithm requires modifying the context class, violating the Open/Closed Principle. The algorithm logic becomes scattered, and testing individual algorithms in isolation becomes difficult.

## The approach

**Strategy** encapsulates each algorithm in a separate strategy object implementing a common interface. The context holds a reference to a strategy and delegates the algorithm implementation to it. Clients can configure the context with different strategies or swap strategies at runtime. This achieves algorithmic flexibility without modifying the context class.

The pattern consists of three key participants:
1. **Strategy interface** — declares the algorithm contract (e.g., `sort(data)`, `compress(file)`)
2. **Concrete strategies** — implement specific algorithms (QuickSort, MergeSort, BubbleSort)
3. **Context** — holds a reference to a strategy and delegates work to it; typically provides a `setStrategy()` method for runtime swapping

This separation means the context doesn't need to know which algorithm is currently active — it just calls the strategy interface. Adding a new algorithm is as simple as writing a new strategy class; no changes to the context are required.

```typescript
interface SortStrategy {
  sort(data: number[]): number[];
}

class QuickSort implements SortStrategy {
  sort(data: number[]): number[] {
    console.log('Using QuickSort');
    if (data.length <= 1) return data;
    
    const pivot = data[Math.floor(data.length / 2)];
    const left = data.filter(x => x < pivot);
    const middle = data.filter(x => x === pivot);
    const right = data.filter(x => x > pivot);
    
    return [...this.sort(left), ...middle, ...this.sort(right)];
  }
}

class MergeSort implements SortStrategy {
  sort(data: number[]): number[] {
    console.log('Using MergeSort');
    if (data.length <= 1) return data;
    
    const mid = Math.floor(data.length / 2);
    const left = this.sort(data.slice(0, mid));
    const right = this.sort(data.slice(mid));
    
    return this.merge(left, right);
  }
  
  private merge(left: number[], right: number[]): number[] {
    const result: number[] = [];
    let i = 0, j = 0;
    
    while (i < left.length && j < right.length) {
      if (left[i] < right[j]) {
        result.push(left[i++]);
      } else {
        result.push(right[j++]);
      }
    }
    
    return result.concat(left.slice(i)).concat(right.slice(j));
  }
}

class BubbleSort implements SortStrategy {
  sort(data: number[]): number[] {
    console.log('Using BubbleSort (for small datasets)');
    const arr = [...data];
    
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        }
      }
    }
    
    return arr;
  }
}

class Sorter {
  constructor(private strategy: SortStrategy) {}
  
  setStrategy(strategy: SortStrategy) {
    this.strategy = strategy;
  }
  
  sort(data: number[]): number[] {
    return this.strategy.sort(data);
  }
}

// Usage — client chooses strategy explicitly
const sorter = new Sorter(new QuickSort());
console.log(sorter.sort([3, 1, 4, 1, 5, 9, 2, 6])); 
// Uses QuickSort

sorter.setStrategy(new MergeSort());
console.log(sorter.sort([3, 1, 4, 1, 5, 9, 2, 6])); 
// Uses MergeSort without changing Sorter

// Choose strategy based on data size
const data = getDataFromUser();
const strategy = data.length < 10 
  ? new BubbleSort()   // Simple for small data
  : new QuickSort();   // Fast for large data
  
sorter.setStrategy(strategy);
sorter.sort(data);
```

## Worked example: Payment processing with validation and retry strategies

An e-commerce checkout system supports multiple payment methods (credit card, PayPal, cryptocurrency) and must handle validation and retry logic differently for each provider. We use Strategy to encapsulate not just the payment call, but also provider-specific validation and error recovery.

```typescript
interface PaymentStrategy {
  validate(): boolean;
  pay(amount: number): Promise<PaymentResult>;
  handleRetry(attempt: number): boolean;
}

interface PaymentResult {
  success: boolean;
  transactionId?: string;
  errorMessage?: string;
}

class CreditCardPayment implements PaymentStrategy {
  constructor(
    private cardNumber: string,
    private cvv: string,
    private expiryDate: string
  ) {}
  
  validate(): boolean {
    // Credit card specific validation
    if (this.cardNumber.length !== 16) {
      throw new Error('Invalid card number length');
    }
    if (this.cvv.length !== 3) {
      throw new Error('Invalid CVV');
    }
    // Check expiry date
    const [month, year] = this.expiryDate.split('/');
    const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
    if (expiry < new Date()) {
      throw new Error('Card expired');
    }
    return true;
  }
  
  async pay(amount: number): Promise<PaymentResult> {
    console.log(`Charging $${amount} to credit card ending in ${this.cardNumber.slice(-4)}`);
    
    // Simulate payment gateway call
    const success = Math.random() > 0.1; // 90% success rate
    
    return {
      success,
      transactionId: success ? `CC-${Date.now()}` : undefined,
      errorMessage: success ? undefined : 'Payment declined'
    };
  }
  
  handleRetry(attempt: number): boolean {
    // Credit cards: retry up to 2 times with exponential backoff
    return attempt < 3;
  }
}

class PayPalPayment implements PaymentStrategy {
  constructor(private email: string, private accessToken: string) {}
  
  validate(): boolean {
    // PayPal specific validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      throw new Error('Invalid PayPal email');
    }
    if (!this.accessToken) {
      throw new Error('PayPal access token required');
    }
    return true;
  }
  
  async pay(amount: number): Promise<PaymentResult> {
    console.log(`Charging $${amount} via PayPal to ${this.email}`);
    
    // Simulate PayPal API call
    const success = Math.random() > 0.05; // 95% success rate
    
    return {
      success,
      transactionId: success ? `PP-${Date.now()}` : undefined,
      errorMessage: success ? undefined : 'PayPal authorization failed'
    };
  }
  
  handleRetry(attempt: number): boolean {
    // PayPal: don't retry — user needs to re-authorize
    return false;
  }
}

class CryptoPayment implements PaymentStrategy {
  constructor(
    private walletAddress: string,
    private network: 'ethereum' | 'bitcoin'
  ) {}
  
  validate(): boolean {
    // Crypto specific validation
    if (this.network === 'ethereum' && !this.walletAddress.startsWith('0x')) {
      throw new Error('Invalid Ethereum address');
    }
    if (this.walletAddress.length < 26) {
      throw new Error('Invalid wallet address length');
    }
    return true;
  }
  
  async pay(amount: number): Promise<PaymentResult> {
    console.log(`Charging $${amount} to ${this.network} wallet ${this.walletAddress.slice(0, 10)}...`);
    
    // Simulate blockchain transaction
    const success = Math.random() > 0.15; // 85% success (network congestion)
    
    return {
      success,
      transactionId: success ? `${this.network.toUpperCase()}-${Date.now()}` : undefined,
      errorMessage: success ? undefined : 'Network congestion — transaction pending'
    };
  }
  
  handleRetry(attempt: number): boolean {
    // Crypto: retry many times — network congestion is transient
    return attempt < 10;
  }
}

class CheckoutService {
  private maxRetries = 3;
  
  constructor(private paymentStrategy: PaymentStrategy) {}
  
  setPaymentStrategy(strategy: PaymentStrategy) {
    this.paymentStrategy = strategy;
  }
  
  async processPayment(amount: number): Promise<PaymentResult> {
    try {
      // Validate before attempting payment
      this.paymentStrategy.validate();
    } catch (err: any) {
      return {
        success: false,
        errorMessage: `Validation failed: ${err.message}`
      };
    }
    
    // Retry logic — delegated to strategy
    let attempt = 0;
    let result: PaymentResult;
    
    do {
      attempt++;
      console.log(`Payment attempt ${attempt}`);
      result = await this.paymentStrategy.pay(amount);
      
      if (!result.success && this.paymentStrategy.handleRetry(attempt)) {
        console.log(`Retrying payment...`);
        await this.delay(Math.pow(2, attempt) * 1000); // Exponential backoff
      } else {
        break;
      }
    } while (attempt <= this.maxRetries);
    
    return result;
  }
  
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Usage — client chooses payment strategy
async function runCheckout() {
  const checkout = new CheckoutService(
    new CreditCardPayment('4532123456789012', '123', '12/25')
  );
  
  let result = await checkout.processPayment(99.99);
  console.log('Credit card result:', result);
  // Credit cards retry on failure
  
  checkout.setPaymentStrategy(
    new PayPalPayment('user@example.com', 'token-abc123')
  );
  
  result = await checkout.processPayment(49.99);
  console.log('PayPal result:', result);
  // PayPal doesn't retry — needs user re-auth
  
  checkout.setPaymentStrategy(
    new CryptoPayment('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb', 'ethereum')
  );
  
  result = await checkout.processPayment(199.99);
  console.log('Crypto result:', result);
  // Crypto retries up to 10 times due to network congestion
}
```

This example shows Strategy managing not just the core algorithm (payment processing), but also algorithm-specific concerns like validation rules and retry policies. Each strategy encapsulates its own behavior completely.

## Strategy vs State: The critical distinction

Strategy and State both delegate behavior to separate objects implementing a common interface, but their intent and usage patterns are fundamentally different.

| **Strategy** | **State** |
|--------------|-----------|
| **Intent:** Client chooses the algorithm explicitly | **Intent:** Context transitions states automatically based on behavior |
| **Variation:** Different algorithms for the same task | **Variation:** Different behaviors at different lifecycle stages |
| **Control:** Client configures the strategy | **Control:** Context controls state transitions |
| **Stability:** Strategies rarely change during execution | **Stability:** States change frequently as part of core logic |
| **Coupling:** Strategies are independent of each other | **Coupling:** States often know about transitions to other states |
| **Question answered:** "How should I do this?" | **Question answered:** "What should I do now based on where I am?" |

```typescript
// Strategy: client chooses explicitly based on external factors
const data = getUserData();
const sorter = new Sorter(
  data.length < 100 ? new BubbleSort() : new QuickSort()
);
sorter.sort(data);

// Later, client can swap explicitly
sorter.setStrategy(new MergeSort());

// State: context transitions automatically based on internal logic
const connection = new TCPConnection();
connection.open();  // Connection decides to transition to OpenState internally
connection.send();  // OpenState decides whether to accept this or transition to ErrorState
// Client doesn't choose states — the connection manages its own lifecycle
```

In Strategy, the client knows about all available strategies and chooses explicitly. In State, the context encapsulates state transitions as part of its internal logic — clients just call methods and the context decides which state should handle them.

## When to use it

Strategy justifies its cost when you have:

1. **A family of interchangeable algorithms** — sorting, compression, validation, pathfinding, pricing rules
2. **Runtime variation** — the choice depends on user input, configuration, data characteristics, or environment
3. **Growing conditional complexity** — if-else chains or switch statements selecting algorithms are spreading through the context class
4. **Need for testability** — you want to test algorithms in isolation without instantiating the full context

**Don't use it** when:
- There's only one algorithm and no reasonable expectation of variants (premature abstraction)
- The choice is static and known at compile time (just use a direct dependency)
- Simple conditionals are clearer than separate strategy objects (two branches don't justify Strategy)
- The "algorithm" is just a configuration value, not executable logic

### Common pitfalls

**Over-strategizing configuration:** Not every variation needs Strategy. If you're just choosing between two constant values, use a simple parameter.

```typescript
// Overkill — this is just configuration, not an algorithm
interface ThemeStrategy {
  getColor(): string;
}

class DarkTheme implements ThemeStrategy {
  getColor() { return '#000'; }
}

class LightTheme implements ThemeStrategy {
  getColor() { return '#FFF'; }
}

// Better — just pass the color as a parameter
class UI {
  constructor(private backgroundColor: string) {}
}
```

**Strategy explosion:** If you have dozens of tiny strategies, consider whether you're solving the right problem. Sometimes a configuration object or a rule engine is clearer than 50 strategy classes.

## Key points

- **Strategy encapsulates algorithms** in separate objects implementing a common interface, allowing the context to delegate without knowing which specific algorithm is active
- **Client chooses the strategy** explicitly based on runtime conditions, configuration, or user preferences — this is what distinguishes Strategy from State
- **Open/Closed Principle in action** — adding a new algorithm requires writing a new strategy class, not modifying the context
- **Essential when algorithms vary** and the choice is dynamic — multiple interchangeable approaches to the same task with runtime selection
- **Over-engineering when there's no real variation** — two constant values don't justify Strategy; neither does a compile-time-known algorithm choice
- **Strategies are independent** — unlike State, strategies typically don't know about or transition to each other; the client manages strategy selection
- **Test algorithms in isolation** — strategies can be instantiated and tested without the full context, improving unit test clarity and speed

The core trade-off: Strategy adds indirection and more classes in exchange for flexibility and adherence to SOLID principles. Use it when algorithm variation is real and runtime-determined, not for every conditional in your codebase.

## Go deeper

- [L24 State: Making Behavior Changes Explicit](./L24-state-making-behavior-changes-explicit.md) — Strategy vs State comparison
- [L26 Template Method: Defining Algorithm Skeletons](./L26-template-method-defining-algorithm-skeletons.md) — Alternative for fixed algorithm structure with varying steps

---

*← [L24 State: Making Behavior Changes Explicit](./L24-state-making-behavior-changes-explicit.md)* · *[L26 Template Method: Defining Algorithm Skeletons](./L26-template-method-defining-algorithm-skeletons.md) →*
