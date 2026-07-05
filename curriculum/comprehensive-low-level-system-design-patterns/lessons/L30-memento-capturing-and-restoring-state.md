# Memento: Capturing and Restoring State

**Module**: M04 · Behavioral Patterns: Coordinating Time, State, and Collaboration
**Type**: applied
**Estimated time**: 16 minutes
**Claim**: C4 from Strata synthesis

---

## The situation

You need to save and restore an object's state for undo/redo, checkpoints, or snapshots. Exposing internal state directly violates encapsulation. Clients shouldn't know about an object's internal structure, yet they need the ability to capture and restore that state.

Consider a text editor with undo/redo functionality. The editor maintains complex state: text content, cursor position, selection range, syntax highlighting metadata, formatting information, and undo history depth. Users expect to undo their last 50 actions, restore the document to any previous checkpoint, and recover from crashes by loading the last auto-saved state.

Without memento, you face several bad options. You could expose all internal state through getters, letting clients manually save every field — but this violates encapsulation and creates brittle coupling. If you add a new field (say, a change timestamp), every client that saves state must be updated. You could let clients directly access private fields, but that's even worse for encapsulation. You could implement save/restore as serialization to JSON, but then state representation leaks into the serialization format, making it hard to evolve.

These approaches create several pain points: adding new state fields breaks existing save/restore code, clients must understand internal structure to preserve state correctly, versioning and migration become nightmares as state representation changes, and testing state capture separately from state restoration is difficult. The memento pattern solves these problems by encapsulating state capture and restoration in the originator while keeping the memento opaque to clients.

## The approach

**Memento** captures an object's state in an opaque memento object. The originator creates and restores from mementos. The caretaker stores mementos but doesn't inspect or modify them. This preserves encapsulation while enabling state rollback.

The core mechanics involve three roles:

1. **Memento**: An opaque object that stores a snapshot of the originator's state. Only the originator can extract state from a memento.
2. **Originator**: The object whose state needs to be saved. It creates mementos containing a snapshot of its current state and can restore itself from a memento.
3. **Caretaker**: Manages memento storage (undo history, save slots, checkpoints). It never inspects or modifies memento contents.

**Example 1: Text editor with undo/redo**

```typescript
interface TextEditorMemento {
  readonly timestamp: Date;
  // Internal state is opaque to caretakers
}

class TextEditorMementoImpl implements TextEditorMemento {
  readonly timestamp: Date;
  
  constructor(
    private content: string,
    private cursorPosition: number,
    private selectionStart: number,
    private selectionEnd: number
  ) {
    this.timestamp = new Date();
  }
  
  // Only TextEditor can access this
  getState() {
    return {
      content: this.content,
      cursorPosition: this.cursorPosition,
      selectionStart: this.selectionStart,
      selectionEnd: this.selectionEnd
    };
  }
}

class TextEditor {
  private content: string = '';
  private cursorPosition: number = 0;
  private selectionStart: number = 0;
  private selectionEnd: number = 0;
  
  type(text: string) {
    // Replace selection with typed text
    const before = this.content.substring(0, this.selectionStart);
    const after = this.content.substring(this.selectionEnd);
    this.content = before + text + after;
    this.cursorPosition = this.selectionStart + text.length;
    this.selectionStart = this.cursorPosition;
    this.selectionEnd = this.cursorPosition;
  }
  
  select(start: number, end: number) {
    this.selectionStart = Math.max(0, Math.min(start, this.content.length));
    this.selectionEnd = Math.max(0, Math.min(end, this.content.length));
    this.cursorPosition = this.selectionEnd;
  }
  
  getContent(): string {
    return this.content;
  }
  
  getCursor(): number {
    return this.cursorPosition;
  }
  
  getSelection(): { start: number; end: number } {
    return { start: this.selectionStart, end: this.selectionEnd };
  }
  
  save(): TextEditorMemento {
    return new TextEditorMementoImpl(
      this.content,
      this.cursorPosition,
      this.selectionStart,
      this.selectionEnd
    );
  }
  
  restore(memento: TextEditorMemento) {
    const impl = memento as TextEditorMementoImpl;
    const state = impl.getState();
    this.content = state.content;
    this.cursorPosition = state.cursorPosition;
    this.selectionStart = state.selectionStart;
    this.selectionEnd = state.selectionEnd;
  }
}

class UndoManager {
  private undoStack: TextEditorMemento[] = [];
  private redoStack: TextEditorMemento[] = [];
  private maxHistory: number = 50;
  
  saveState(memento: TextEditorMemento) {
    this.undoStack.push(memento);
    if (this.undoStack.length > this.maxHistory) {
      this.undoStack.shift(); // Remove oldest
    }
    this.redoStack = []; // Clear redo stack on new action
  }
  
  undo(): TextEditorMemento | null {
    if (this.undoStack.length === 0) return null;
    const memento = this.undoStack.pop()!;
    this.redoStack.push(memento);
    return this.undoStack[this.undoStack.length - 1] || null;
  }
  
  redo(): TextEditorMemento | null {
    if (this.redoStack.length === 0) return null;
    const memento = this.redoStack.pop()!;
    this.undoStack.push(memento);
    return memento;
  }
  
  canUndo(): boolean {
    return this.undoStack.length > 0;
  }
  
  canRedo(): boolean {
    return this.redoStack.length > 0;
  }
}

// Usage: full undo/redo support
const editor = new TextEditor();
const undoManager = new UndoManager();

undoManager.saveState(editor.save());
editor.type('Hello');

undoManager.saveState(editor.save());
editor.type(' World');

undoManager.saveState(editor.save());
editor.select(0, 5); // Select "Hello"
editor.type('Goodbye');

console.log(editor.getContent()); // "Goodbye World"

const undoMemento = undoManager.undo();
if (undoMemento) editor.restore(undoMemento);
console.log(editor.getContent()); // "Hello World"

const redoMemento = undoManager.redo();
if (redoMemento) editor.restore(redoMemento);
console.log(editor.getContent()); // "Goodbye World"
```

**Example 2: Transaction rollback with nested state**

```typescript
interface DatabaseTransactionMemento {
  readonly transactionId: string;
}

class DatabaseTransactionMementoImpl implements DatabaseTransactionMemento {
  readonly transactionId: string;
  
  constructor(
    transactionId: string,
    private snapshot: Map<string, any>
  ) {
    this.transactionId = transactionId;
  }
  
  getSnapshot(): Map<string, any> {
    return new Map(this.snapshot);
  }
}

class InMemoryDatabase {
  private data = new Map<string, any>();
  
  set(key: string, value: any) {
    this.data.set(key, value);
  }
  
  get(key: string): any {
    return this.data.get(key);
  }
  
  delete(key: string) {
    this.data.delete(key);
  }
  
  beginTransaction(): DatabaseTransactionMemento {
    const snapshot = new Map(this.data);
    return new DatabaseTransactionMementoImpl(
      `txn-${Date.now()}`,
      snapshot
    );
  }
  
  rollback(memento: DatabaseTransactionMemento) {
    const impl = memento as DatabaseTransactionMementoImpl;
    this.data = impl.getSnapshot();
  }
  
  commit() {
    // No-op for in-memory, but could flush to disk
  }
  
  getAll(): Map<string, any> {
    return new Map(this.data);
  }
}

// Usage: transactional operations with rollback
const db = new InMemoryDatabase();
db.set('user:1', { name: 'Alice', balance: 100 });
db.set('user:2', { name: 'Bob', balance: 50 });

const txn = db.beginTransaction();

// Transfer money from Alice to Bob
const alice = db.get('user:1');
const bob = db.get('user:2');
alice.balance -= 30;
bob.balance += 30;
db.set('user:1', alice);
db.set('user:2', bob);

console.log('After transfer:', Array.from(db.getAll().entries()));

// Oops, need to rollback
db.rollback(txn);
console.log('After rollback:', Array.from(db.getAll().entries()));
```

**Example 3: Configuration snapshots with versioning**

```typescript
interface ConfigMemento {
  readonly version: number;
  readonly timestamp: Date;
}

class ConfigMementoImpl implements ConfigMemento {
  readonly version: number;
  readonly timestamp: Date;
  
  constructor(
    version: number,
    private settings: Map<string, any>
  ) {
    this.version = version;
    this.timestamp = new Date();
  }
  
  getSettings(): Map<string, any> {
    return new Map(this.settings);
  }
}

class ApplicationConfig {
  private settings = new Map<string, any>();
  private version = 1;
  
  set(key: string, value: any) {
    this.settings.set(key, value);
    this.version++;
  }
  
  get(key: string): any {
    return this.settings.get(key);
  }
  
  createSnapshot(): ConfigMemento {
    return new ConfigMementoImpl(this.version, new Map(this.settings));
  }
  
  restoreSnapshot(memento: ConfigMemento) {
    const impl = memento as ConfigMementoImpl;
    this.settings = impl.getSettings();
    this.version = impl.version;
  }
  
  getVersion(): number {
    return this.version;
  }
}

class ConfigHistory {
  private snapshots = new Map<string, ConfigMemento>();
  
  save(name: string, memento: ConfigMemento) {
    this.snapshots.set(name, memento);
  }
  
  load(name: string): ConfigMemento | undefined {
    return this.snapshots.get(name);
  }
  
  list(): Array<{ name: string; version: number; timestamp: Date }> {
    return Array.from(this.snapshots.entries()).map(([name, memento]) => ({
      name,
      version: memento.version,
      timestamp: memento.timestamp
    }));
  }
}

// Usage: named configuration snapshots
const config = new ApplicationConfig();
const history = new ConfigHistory();

config.set('theme', 'dark');
config.set('fontSize', 14);
history.save('default', config.createSnapshot());

config.set('theme', 'light');
config.set('fontSize', 16);
history.save('light-theme', config.createSnapshot());

config.set('fontSize', 12);
console.log('Current:', config.get('theme'), config.get('fontSize'));

const defaultConfig = history.load('default');
if (defaultConfig) {
  config.restoreSnapshot(defaultConfig);
}
console.log('Restored:', config.get('theme'), config.get('fontSize'));

console.log('History:', history.list());
```

The memento pattern's power lies in its preservation of encapsulation. The originator controls what state is saved and how it's stored, while caretakers manage memento lifecycle without coupling to internal representation. This makes state management robust to evolution: adding new fields to the originator requires changing only `save()` and `restore()`, not every client that manages undo/redo.

## Worked example: Game save system

A game needs to save player state (position, health, inventory) for checkpoints and quick save/load.

```typescript
class PlayerMemento {
  constructor(
    private position: { x: number; y: number },
    private health: number,
    private inventory: string[]
  ) {}
  
  getPosition() { return this.position; }
  getHealth() { return this.health; }
  getInventory() { return this.inventory; }
}

class Player {
  private position = { x: 0, y: 0 };
  private health = 100;
  private inventory: string[] = [];
  
  move(x: number, y: number) {
    this.position = { x, y };
  }
  
  takeDamage(amount: number) {
    this.health -= amount;
  }
  
  addItem(item: string) {
    this.inventory.push(item);
  }
  
  save(): PlayerMemento {
    return new PlayerMemento(
      { ...this.position },
      this.health,
      [...this.inventory]
    );
  }
  
  restore(memento: PlayerMemento) {
    this.position = memento.getPosition();
    this.health = memento.getHealth();
    this.inventory = memento.getInventory();
  }
  
  getStatus() {
    return {
      position: this.position,
      health: this.health,
      inventory: this.inventory
    };
  }
}

class SaveManager {
  private saves = new Map<string, PlayerMemento>();
  
  saveGame(slot: string, memento: PlayerMemento) {
    this.saves.set(slot, memento);
  }
  
  loadGame(slot: string): PlayerMemento | undefined {
    return this.saves.get(slot);
  }
}

// Usage
const player = new Player();
const saveManager = new SaveManager();

player.move(10, 20);
player.addItem('Sword');
player.addItem('Shield');
saveManager.saveGame('checkpoint1', player.save());

player.move(50, 60);
player.takeDamage(30);
player.addItem('Potion');
console.log(player.getStatus()); // position: {50, 60}, health: 70, 3 items

const save = saveManager.loadGame('checkpoint1');
if (save) {
  player.restore(save);
}
console.log(player.getStatus()); // position: {10, 20}, health: 100, 2 items
```

## Memento and Command

Memento complements the Command pattern for undo. Command captures **operations**, Memento captures **state**.

```typescript
interface Command {
  execute(): void;
  undo(): void;
}

class MoveCommand implements Command {
  private memento: PlayerMemento;
  
  constructor(private player: Player, private x: number, private y: number) {
    this.memento = player.save(); // Save state before executing
  }
  
  execute() {
    this.player.move(this.x, this.y);
  }
  
  undo() {
    this.player.restore(this.memento); // Restore saved state
  }
}
```

## When to use it

Memento justifies its cost when you need to preserve encapsulation while enabling state rollback, checkpoints, or versioning. Use it when you observe these conditions:

**Clear use cases:**
- **Undo/redo functionality**: Text editors, drawing applications, form builders, and any interactive tool where users expect to reverse actions. Each user action saves a memento before executing, enabling undo by restoring the previous memento.
- **Transactional operations**: Database transactions, distributed systems with compensating actions, and workflows that need rollback on failure. Begin a transaction by saving a memento, perform operations, then either commit (discard memento) or rollback (restore memento).
- **Checkpointing and auto-save**: Long-running processes that need recovery points, games with save states, document editors with crash recovery. Periodically save mementos to disk so the application can restore to a recent state after unexpected termination.
- **Versioned configuration**: Application settings with named snapshots ("production", "staging", "development"), A/B testing configurations, and experimentation frameworks. Users switch between configurations by restoring different mementos.
- **Complex state with encapsulation**: When the originator has many private fields that shouldn't be exposed individually. If state includes derived values, caches, or invariants that must be maintained together, a memento preserves correctness by capturing everything atomically.

**Anti-patterns and common pitfalls:**

**Memory bloat from excessive snapshots**: The most common failure mode is creating too many mementos without pruning old ones. An undo stack with unlimited depth can consume gigabytes of memory. Solutions: limit stack depth (keep last N mementos), implement delta encoding (store only differences between states), or use persistent data structures (structural sharing between versions).

**Expensive deep copying**: If creating a memento requires deep-copying large object graphs, performance suffers. Profile snapshot creation. Consider: lazy copying (copy-on-write semantics), structural sharing (immutable data structures), or incremental snapshots (only changed fields). For very large state, mementos might store references rather than copies, accepting the risk that external mutation breaks rollback.

**Serialization coupling**: If mementos serialize state to JSON/XML for persistence, you couple state representation to serialization format. Evolving the originator's fields requires migration logic for old serialized mementos. Solutions: version mementos explicitly, use schema evolution strategies, or use opaque binary serialization that doesn't leak structure.

**Leaking encapsulation through mementos**: If caretakers can inspect or modify memento contents, encapsulation is violated. In TypeScript, enforce this with private constructors and friend-like patterns (returning an interface that hides implementation). In stricter languages, use nested classes or package-private access.

**Forgetting to save before destructive operations**: Memento only helps if you remember to save state before modifying it. Integrate memento creation into command execution: every command's `execute()` method saves state before acting, enabling automatic undo. Don't rely on clients to remember.

**State too large for in-memory snapshots**: If the originator manages gigabytes of data (video editor, CAD tool), full in-memory mementos are impractical. Solutions: external storage (write mementos to temp files), reference counting (track which mementos share resources), or hybrid approaches (checkpoint to disk periodically, use in-memory deltas for recent history).

**Thread safety concerns**: If multiple threads mutate the originator and save mementos, race conditions can corrupt state. Either synchronize memento creation and restoration, or ensure the originator is immutable (functional approach: each operation returns a new instance rather than mutating).

**Don't use memento when:**
- State is a single primitive value — just save the value directly
- The originator is immutable — store references to old instances instead of copying
- Clients need to inspect or modify state components individually — memento is opaque by design
- Memory constraints prohibit keeping multiple state copies
- Undo/redo can be implemented with inverse operations (Command pattern) more efficiently

## Key points

- **Memento preserves encapsulation** while enabling state rollback. The originator's private state remains private; only the originator can create and extract from mementos. Caretakers manage memento lifecycle without accessing contents.

- **Three roles with clear responsibilities**: The **originator** (the object whose state is saved) creates mementos in its `save()` method and restores from them in its `restore()` method. The **memento** (opaque state snapshot) stores state but doesn't expose it to caretakers. The **caretaker** (undo manager, history stack) stores mementos and decides when to restore but never inspects or modifies them.

- **Best for complex, encapsulated state** where exposing individual fields would violate encapsulation or create fragile coupling. When state includes many interrelated fields, derived values, or invariants, a memento captures everything atomically.

- **Complements Command pattern**: Command encapsulates operations (what to do), Memento encapsulates state (how things were). Together they enable undo: the command stores a memento before executing, then restores it during `undo()`. Many undo systems use both patterns.

- **Memory management is critical**: Each memento is a full state copy (or reference). Unlimited undo history can exhaust memory. Mitigate with: bounded stack depth, delta encoding (store only changes), structural sharing (immutable data structures), or periodic checkpoints with incremental deltas.

- **Versioning and evolution**: As the originator's state structure evolves, old serialized mementos may become incompatible. Handle migration explicitly: version mementos, include version in the memento, and provide migration logic in `restore()` to handle old versions.

- **Performance trade-offs**: Deep-copying large object graphs is expensive. For performance-critical applications, consider: lazy copying (copy-on-write), persistent data structures (O(1) "copy" via structural sharing), or differential snapshots (compute delta from previous state).

- **Not just for undo/redo**: Memento applies to checkpointing (long-running computations), transactional rollback (databases, distributed systems), configuration management (named snapshots), and temporal debugging (time-travel debugging captures state at each step).

- **Thread safety requires care**: If multiple threads save/restore state, use synchronization or immutability. An immutable originator sidesteps concurrency issues: each operation returns a new instance, and mementos are just references to old instances.

- **Differs from Prototype**: Prototype creates new objects by copying a prototype instance. Memento saves state for later restoration to the same instance. Prototype is about object creation; Memento is about state lifecycle.

- **Opaqueness is enforced by convention**: In TypeScript/JavaScript, truly hiding memento internals requires discipline (return an interface, keep implementation private). In stricter languages (Java, C++), use package-private access or friend declarations. The pattern's value comes from the discipline, not language enforcement.

## Go deeper

- [L22 Command: Encapsulating Requests as Objects](./L22-command-encapsulating-requests-as-objects.md) — Command and Memento work together for undo
- [S016](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S016-unit-of-work.md) — Unit of Work uses memento-like snapshots for transaction rollback

---

*← [L29 Iterator: Accessing Elements Sequentially](./L29-iterator-accessing-elements-sequentially.md)* · *[L31 Visitor: Separating Operations from Object Structure](./L31-visitor-separating-operations-from-object-structure.md) →*
