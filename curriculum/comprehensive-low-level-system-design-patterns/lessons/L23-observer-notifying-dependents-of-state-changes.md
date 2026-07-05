# Observer: Notifying Dependents of State Changes

**Module**: M04 · Behavioral Patterns  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C4 — Behavioral patterns make coordination explicit and testable by reifying time and collaboration

---

## The situation

You're building a stock trading dashboard. The dashboard displays:
- Current stock price in a chart
- A table of recent trades
- Portfolio value calculated from holdings

All three components need to update when the stock price changes. How do you coordinate them?

**Approach 1: Polling**  
Each component checks the stock price every second. Wasteful — 99% of checks find no change. Also creates inconsistency — components might poll at slightly different times and see stale data.

**Approach 2: Tight coupling**  
The stock price service directly calls `chart.update()`, `table.update()`, and `portfolio.update()`. This works until you add a fourth component — now you have to modify the stock service. The service knows too much about its consumers.

**Approach 3: Observer pattern**  
The stock service maintains a list of subscribers. When the price changes, it notifies all subscribers. Subscribers decide how to react. The service doesn't know or care who's listening.

This is the Observer pattern: **define a one-to-many dependency so that when one object changes state, all its dependents are notified automatically**.

The pattern shows up everywhere:
- **UI frameworks**: React, Vue, Angular all use observer-like mechanisms for reactive updates
- **Event systems**: DOM events, Node.js EventEmitter, browser custom events
- **Model-View-Controller (MVC)**: the model notifies views when data changes
- **Pub/sub messaging**: Kafka, Rabbit MQ, Redis pub/sub
- **Reactive programming**: RxJS Observables, signals in Solid.js

The tradeoff: you're decoupling producers from consumers, but you're adding indirection. You lose static guarantees — the compiler can't tell you if a subscriber is still listening or if it's leaking memory. You need discipline to manage subscriptions.

Let's work through it.

---

## The approach

The Observer pattern has four parts:

1. **Subject**: the object being observed (e.g., stock price service)
2. **Observer interface**: `update()` or `notify()` method
3. **Concrete observers**: classes that implement the observer interface (e.g., chart, table, portfolio)
4. **Subscription mechanism**: `attach()` and `detach()` methods on the subject

Here's a minimal TypeScript example for the stock dashboard:

```typescript
interface Observer {
  update(data: any): void;
}

class Subject {
  private observers: Observer[] = [];
  
  subscribe(observer: Observer) {
    this.observers.push(observer);
  }
  
  unsubscribe(observer: Observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
  }
  
  notify(data: any) {
    this.observers.forEach(observer => observer.update(data));
  }
}

// Example: Stock price subject
class Stock extends Subject {
  private price: number = 0;
  
  setPrice(price: number) {
    this.price = price;
    this.notify({ symbol: 'AAPL', price }); // Notify all observers
  }
}

class PriceDisplay implements Observer {
  update(data: { symbol: string; price: number }) {
    console.log(`Displaying: ${data.symbol} = $${data.price}`);
  }
}

class PriceAlert implements Observer {
  constructor(private threshold: number) {}
  
  update(data: { symbol: string; price: number }) {
    if (data.price > this.threshold) {
      console.log(`ALERT: ${data.symbol} exceeded ${this.threshold}`);
    }
  }
}

// Usage
const stock = new Stock();
const display = new PriceDisplay();
const alert = new PriceAlert(150);

stock.subscribe(display);
stock.subscribe(alert);

stock.setPrice(145); // Display updates
stock.setPrice(155); // Display updates, alert fires
```

## Worked example

Let's build a **model-view-controller (MVC) system** for a todo list app. The model stores todos. Multiple views render them (a list view and a count badge). When the model changes, all views update automatically.

```typescript
// Observer interface for views
interface TodoView {
  render(todos: Todo[]): void;
}

// Model: manages todo state and notifies views
interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

class TodoModel {
  private todos: Todo[] = [];
  private views: Set<TodoView> = new Set();

  subscribe(view: TodoView): () => void {
    this.views.add(view);
    view.render(this.todos); // Render immediately on subscribe
    
    // Return unsubscribe function
    return () => {
      this.views.delete(view);
    };
  }

  addTodo(text: string): void {
    const todo: Todo = {
      id: crypto.randomUUID(),
      text,
      completed: false,
    };
    this.todos.push(todo);
    this.notifyViews();
  }

  toggleTodo(id: string): void {
    const todo = this.todos.find((t) => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.notifyViews();
    }
  }

  removeTodo(id: string): void {
    this.todos = this.todos.filter((t) => t.id !== id);
    this.notifyViews();
  }

  private notifyViews(): void {
    for (const view of this.views) {
      view.render(this.todos);
    }
  }
}

// Concrete view: list renderer
class TodoListView implements TodoView {
  constructor(private container: HTMLElement) {}

  render(todos: Todo[]): void {
    this.container.innerHTML = "";
    
    if (todos.length === 0) {
      this.container.innerHTML = "<p>No todos yet</p>";
      return;
    }

    const ul = document.createElement("ul");
    for (const todo of todos) {
      const li = document.createElement("li");
      li.textContent = todo.text;
      li.style.textDecoration = todo.completed ? "line-through" : "none";
      ul.appendChild(li);
    }
    this.container.appendChild(ul);
  }
}

// Concrete view: count badge
class TodoCountBadge implements TodoView {
  constructor(private badge: HTMLElement) {}

  render(todos: Todo[]): void {
    const remaining = todos.filter((t) => !t.completed).length;
    this.badge.textContent = `${remaining} remaining`;
    this.badge.style.display = remaining > 0 ? "block" : "none";
  }
}

// Concrete view: logger (for debugging)
class TodoLogger implements TodoView {
  render(todos: Todo[]): void {
    console.log("Todo state changed:", {
      total: todos.length,
      completed: todos.filter((t) => t.completed).length,
      remaining: todos.filter((t) => !t.completed).length,
    });
  }
}
```

Usage:

```typescript
const model = new TodoModel();

const listContainer = document.getElementById("todo-list")!;
const badgeElement = document.getElementById("todo-badge")!;

const listView = new TodoListView(listContainer);
const badgeView = new TodoCountBadge(badgeElement);
const logger = new TodoLogger();

const unsubList = model.subscribe(listView);
const unsubBadge = model.subscribe(badgeView);
const unsubLogger = model.subscribe(logger);

model.addTodo("Buy milk");
// All three views update automatically

model.addTodo("Walk the dog");
// All three views update again

model.toggleTodo(/* first todo id */);
// Views update to show completed state

// Later: clean up logger when no longer needed
unsubLogger();

model.addTodo("Write documentation");
// Only list and badge update (logger is unsubscribed)
```

Notice the **unsubscribe pattern**: `subscribe()` returns a cleanup function. This prevents memory leaks — when a view is destroyed, call the unsubscribe function to remove it from the model's listener set.

**Push vs. Pull observers:**

The examples above use **push**: the subject sends the new data to observers (`update(price)`, `render(todos)`). An alternative is **pull**: the subject just notifies observers that something changed, and observers query the subject for current state.

```typescript
// Pull-style observer
interface Observer {
  notify(): void; // No data passed
}

class StockPriceService {
  private observers: Set<Observer> = new Set();
  private currentPrice: number = 0;

  attach(observer: Observer): void {
    this.observers.add(observer);
  }

  setPrice(newPrice: number): void {
    this.currentPrice = newPrice;
    this.notifyAll();
  }

  private notifyAll(): void {
    for (const observer of this.observers) {
      observer.notify(); // Just notify, no data
    }
  }

  getPrice(): number {
    return this.currentPrice; // Observers pull data
  }
}

class PriceChart implements Observer {
  constructor(private service: StockPriceService) {}

  notify(): void {
    const price = this.service.getPrice(); // Pull
    console.log(`Chart updated: ${price}`);
  }
}
```

**When to use push vs. pull:**
- **Push**: simpler, observers get exactly what they need
- **Pull**: more flexible, observers decide what data to query, subject can be lazier about computing updates

---

## When to use it

**Use Observer when:**
- You have a **one-to-many relationship** between objects where changes in one should trigger updates in many
- You want to **decouple** the subject from its dependents (subject doesn't know observer types)
- Observers need to **attach and detach dynamically** at runtime
- You're building **reactive UIs**, **event systems**, or **pub/sub messaging**

**Skip Observer when:**
- You have a simple **one-to-one** relationship (just call the dependent directly)
- The relationship is **static** and known at compile time (no need for runtime attach/detach)
- You need **guaranteed delivery** or **ordered processing** (Observer doesn't provide these — consider a message queue)

**Common gotchas:**
- **Memory leaks**: forgetting to detach observers
- **Update storms**: one change triggers cascading updates across many observers, causing performance issues
- **Ordering**: if observer order matters, you need to manage it explicitly (the pattern doesn't specify order)
- **Error handling**: if one observer throws, do you continue notifying others? The pattern doesn't say.

**Common variations:**
- **EventEmitter** (Node.js): supports multiple event types, observers subscribe to specific events
- **Signals** (Solid.js, Angular): fine-grained reactivity with automatic dependency tracking
- **RxJS Observables**: adds operators for filtering, mapping, throttling, and composing event streams

---

## Key points

- Observer **defines a one-to-many dependency** so that when one object changes, all dependents are notified
- Decouples the **subject** (data source) from **observers** (consumers) — the subject doesn't know observer types
- Enables **reactive UIs**, **event-driven systems**, and **MVC architectures**
- The cost is **memory leak risk** if observers aren't properly detached
- **Push** observers receive data in the notification; **pull** observers query the subject after being notified

---

## Go deeper

- [Gang of Four: Observer pattern](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/gang-of-four-design-patterns.md)
- [Fowler: Event-Driven Architecture](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/martin-fowler-event-driven.md)
- [MDN: EventTarget and addEventListener](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/mdn-eventtarget.md) (Observer in the browser)

---

*← [L22: Command](L22-command-encapsulating-requests-as-objects.md) · [L24: State](L24-state-making-behavior-changes-explicit.md) →*
