# Command: Encapsulating Requests as Objects

**Module**: M04 · Behavioral Patterns  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C4 — Behavioral patterns make coordination explicit and testable by reifying time and collaboration

---

## The situation

You're building a text editor. Users can type, delete, format text, insert images — dozens of operations. The product manager walks in: "We need undo and redo. Users should be able to undo the last 50 actions."

Your first instinct: track state snapshots. Save a copy of the entire document after every change. But documents can be large — saving 50 copies of a 10MB document means 500MB of memory per editor instance. That won't scale.

You need a different approach. Instead of saving the results of actions, what if you saved the actions themselves? Each action knows how to execute and how to reverse itself. You could replay them forward (redo) or backward (undo).

This is the Command pattern: **turn requests into objects**.

Instead of calling `editor.insertText("hello")` directly, you create an `InsertTextCommand` object that knows how to insert text and how to remove it. You execute it, and you store it in a history stack. When the user hits undo, you call `command.undo()`.

The pattern shows up everywhere:
- **Text editors**: undo/redo systems
- **Task queues**: background job processing
- **Macro recording**: automating repetitive actions
- **Transactional systems**: operations that can be rolled back
- **UI frameworks**: action objects for testability

But it's not free. You're trading simplicity for flexibility. Every operation becomes a class. Your codebase grows. The question is: does the flexibility justify the cost?

Let's work through it.

---

## The approach

The Command pattern has four parts:

1. **Command interface**: `execute()` and optionally `undo()`
2. **Concrete commands**: classes that implement the interface for specific operations
3. **Invoker**: the object that stores and executes commands (like an undo stack)
4. **Receiver**: the object that actually does the work (like the document)

Here's a minimal TypeScript example for a text editor:

```typescript
// Command interface
interface Command {
  execute(): void;
  undo(): void;
}

// Receiver: the actual document
class Document {
  private content: string = "";

  insert(text: string, position: number): void {
    this.content = 
      this.content.slice(0, position) + 
      text + 
      this.content.slice(position);
  }

  delete(start: number, length: number): string {
    const deleted = this.content.slice(start, start + length);
    this.content = 
      this.content.slice(0, start) + 
      this.content.slice(start + length);
    return deleted;
  }

  getContent(): string {
    return this.content;
  }
}

// Concrete command: insert text
class InsertTextCommand implements Command {
  constructor(
    private doc: Document,
    private text: string,
    private position: number
  ) {}

  execute(): void {
    this.doc.insert(this.text, this.position);
  }

  undo(): void {
    this.doc.delete(this.position, this.text.length);
  }
}

// Concrete command: delete text
class DeleteTextCommand implements Command {
  private deletedText: string = "";

  constructor(
    private doc: Document,
    private start: number,
    private length: number
  ) {}

  execute(): void {
    this.deletedText = this.doc.delete(this.start, this.length);
  }

  undo(): void {
    this.doc.insert(this.deletedText, this.start);
  }
}

// Invoker: manages command history
class CommandHistory {
  private history: Command[] = [];
  private current: number = -1;

  execute(command: Command): void {
    // Discard any commands after current position
    this.history = this.history.slice(0, this.current + 1);
    
    command.execute();
    this.history.push(command);
    this.current++;
  }

  undo(): void {
    if (this.current >= 0) {
      this.history[this.current].undo();
      this.current--;
    }
  }

  redo(): void {
    if (this.current < this.history.length - 1) {
      this.current++;
      this.history[this.current].execute();
    }
  }
}
```

Usage:

```typescript
const doc = new Document();
const history = new CommandHistory();

history.execute(new InsertTextCommand(doc, "Hello", 0));
history.execute(new InsertTextCommand(doc, " world", 5));
console.log(doc.getContent()); // "Hello world"

history.undo();
console.log(doc.getContent()); // "Hello"

history.redo();
console.log(doc.getContent()); // "Hello world"

history.execute(new DeleteTextCommand(doc, 0, 6));
console.log(doc.getContent()); // "world"

history.undo();
console.log(doc.getContent()); // "Hello world"
```

Notice what this buys you:
- **Undo/redo** works for any command type
- **Commands are testable** — each command is a standalone object you can instantiate and test in isolation
- **Commands can be serialized** — you could save the history to disk and replay it later
- **Commands can be queued** — delay execution, batch operations, or run them on background threads

The tradeoff: you've added a layer of indirection. Instead of calling `doc.insert()` directly, you create a command object, pass it to the history, and let the history execute it. For simple cases (no undo, no logging, no replay), this is overkill.

---

## Worked example

Let's build a **task queue system** for a web application. Users submit background jobs (send email, process image, generate report). You need to:
- Queue tasks
- Execute them asynchronously
- Retry failed tasks
- Log execution

Without Command, you might use callbacks:

```typescript
// Callback approach (before Command)
queue.add(() => sendEmail(user, template));
queue.add(() => processImage(imageId));
```

This works until you need to:
- Serialize the queue to survive server restarts
- Inspect pending tasks
- Retry specific failed tasks
- Log what each task did

The Command pattern solves all of these:

```typescript
interface Task {
  execute(): Promise<void>;
  getName(): string;
  getMetadata(): Record<string, unknown>;
}

class SendEmailTask implements Task {
  constructor(
    private userId: string,
    private templateId: string
  ) {}

  async execute(): Promise<void> {
    const user = await fetchUser(this.userId);
    const template = await fetchTemplate(this.templateId);
    await sendEmail(user, template);
  }

  getName(): string {
    return "SendEmail";
  }

  getMetadata(): Record<string, unknown> {
    return {
      userId: this.userId,
      templateId: this.templateId,
    };
  }
}

class ProcessImageTask implements Task {
  constructor(private imageId: string) {}

  async execute(): Promise<void> {
    const image = await fetchImage(this.imageId);
    const processed = await applyFilters(image);
    await saveImage(processed);
  }

  getName(): string {
    return "ProcessImage";
  }

  getMetadata(): Record<string, unknown> {
    return { imageId: this.imageId };
  }
}

class TaskQueue {
  private pending: Task[] = [];
  private executing: Set<Task> = new Set();
  private maxConcurrent: number = 5;

  add(task: Task): void {
    this.pending.push(task);
    this.log(`Queued: ${task.getName()}`, task.getMetadata());
    this.processNext();
  }

  private async processNext(): Promise<void> {
    if (this.executing.size >= this.maxConcurrent) return;
    if (this.pending.length === 0) return;

    const task = this.pending.shift()!;
    this.executing.add(task);

    try {
      this.log(`Executing: ${task.getName()}`, task.getMetadata());
      await task.execute();
      this.log(`Completed: ${task.getName()}`, task.getMetadata());
    } catch (error) {
      this.log(`Failed: ${task.getName()}`, {
        ...task.getMetadata(),
        error: String(error),
      });
      // Retry logic could go here
      this.pending.push(task); // Re-queue for retry
    } finally {
      this.executing.delete(task);
      this.processNext();
    }
  }

  private log(message: string, metadata: Record<string, unknown>): void {
    console.log(message, metadata);
    // In production: write to logging service
  }

  // Serialize pending tasks to survive restarts
  serialize(): string {
    return JSON.stringify(
      this.pending.map((task) => ({
        name: task.getName(),
        metadata: task.getMetadata(),
      }))
    );
  }

  // Restore tasks from serialized state
  static deserialize(data: string): TaskQueue {
    const queue = new TaskQueue();
    const tasks = JSON.parse(data);
    
    for (const taskData of tasks) {
      // Factory pattern to reconstruct task objects
      const task = taskFactory(taskData.name, taskData.metadata);
      queue.pending.push(task);
    }
    
    return queue;
  }
}

// Factory to reconstruct tasks from metadata
function taskFactory(name: string, metadata: Record<string, unknown>): Task {
  switch (name) {
    case "SendEmail":
      return new SendEmailTask(
        metadata.userId as string,
        metadata.templateId as string
      );
    case "ProcessImage":
      return new ProcessImageTask(metadata.imageId as string);
    default:
      throw new Error(`Unknown task type: ${name}`);
  }
}

// Helper stubs
async function fetchUser(id: string): Promise<any> { return {}; }
async function fetchTemplate(id: string): Promise<any> { return {}; }
async function sendEmail(user: any, template: any): Promise<void> {}
async function fetchImage(id: string): Promise<any> { return {}; }
async function applyFilters(image: any): Promise<any> { return image; }
async function saveImage(image: any): Promise<void> {}
```

Usage:

```typescript
const queue = new TaskQueue();

queue.add(new SendEmailTask("user-123", "welcome-email"));
queue.add(new ProcessImageTask("img-456"));

// On server shutdown:
const state = queue.serialize();
saveToDatabase(state);

// On server restart:
const restoredQueue = TaskQueue.deserialize(loadFromDatabase());
```

This design gives you:
- **Persistence**: tasks survive server restarts
- **Observability**: you can inspect pending tasks by name and metadata
- **Retry logic**: failed tasks can be re-queued
- **Testability**: each task type is a class you can unit test

The cost: every task type is now a class. For a system with 50 background job types, you have 50 command classes. Whether that's worth it depends on whether you need the flexibility.

---

## When to use it

**Use Command when:**
- You need **undo/redo** (text editors, graphic editors, CAD tools)
- You need to **queue operations** for later execution (background jobs, macro recording)
- You need to **log or audit** operations (compliance systems, event sourcing)
- You need to **serialize operations** to survive restarts or for replay
- You want to **parameterize objects** with operations (buttons in a UI framework where each button executes a different command)

**Skip Command when:**
- Operations are simple and never need to be undone, logged, or queued
- You don't need to inspect or serialize operations
- The overhead of creating a class per operation type outweighs the benefits

**Common variations:**
- **Macro commands**: composite commands that execute multiple sub-commands (e.g., "format paragraph" = set font + set alignment + set spacing)
- **Transactional commands**: commands that can be rolled back as a group (database transactions, distributed sagas)
- **Queued commands**: commands that wait in a queue until resources are available (thread pools, rate limiters)

---

## Key points

- Command **turns requests into objects** so you can store, queue, log, and undo them
- Every command knows how to **execute** and optionally how to **undo**
- The pattern enables **undo/redo**, **task queues**, **macro recording**, and **transactional systems**
- The cost is **boilerplate** — every operation becomes a class
- Use it when you need **flexibility in how operations are managed**, skip it when direct calls suffice

---

## Go deeper

- [Gang of Four: Command pattern](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/gang-of-four-design-patterns.md)
- [Fowler: Event Sourcing](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/martin-fowler-event-sourcing.md) (Command pattern at scale)
- [Uncle Bob: SOLID and Command](https://vault/research/design-patterns-under-pressure-low-level-system-design/02-sources/robert-martin-solid-principles.md)

---

*← [L21: Coordination Pressure](L21-coordination-pressure-making-time-and-collaboration-explicit.md) · [L23: Observer](L23-observer-notifying-dependents-of-state-changes.md) →*
