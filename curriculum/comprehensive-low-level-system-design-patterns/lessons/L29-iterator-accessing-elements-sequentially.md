# Iterator: Accessing Elements Sequentially

**Module**: M04 · Behavioral Patterns: Coordinating Time, State, and Collaboration
**Type**: applied
**Estimated time**: 16 minutes
**Claim**: C4 from Strata synthesis

---

## The situation

You have a collection (array, tree, graph, linked list) and want clients to traverse its elements without exposing the underlying structure. Different collections may have different traversal mechanisms, but clients shouldn't care about implementation details.

Consider a file system browser. Files are organized in a tree: directories contain files and subdirectories. You want to traverse all files, but the client shouldn't know whether the collection is stored as a tree, a flat array with path strings, or a graph with symbolic links. The traversal order might be depth-first, breadth-first, or sorted alphabetically. These are implementation details that should be hidden behind a uniform interface.

Without an iterator, clients must understand the internal structure. To traverse a tree, they need to know it's a tree and implement recursive traversal logic. If you later optimize storage by switching from a tree to a hash table with parent pointers, every client that traverses the collection breaks. If you add a new traversal order (files modified in the last week), clients must understand and implement that filter logic.

This coupling manifests in several pain points: traversal logic is duplicated across every client that needs to iterate, changing the collection's internal structure breaks all clients, adding new traversal strategies requires updating client code, and concurrent iteration can corrupt collection state if clients directly manipulate internal pointers. The iterator pattern solves these problems by encapsulating traversal in a separate object that provides a uniform interface regardless of the collection's structure.

## The approach

**Iterator** provides a standard interface for accessing elements sequentially. The iterator encapsulates the traversal logic, and the collection provides a way to get an iterator. This decouples traversal algorithms from the collection's structure.

The core mechanics involve three roles:

1. **Iterator interface**: defines `hasNext()` and `next()` methods for sequential access
2. **Concrete iterator**: implements traversal logic for a specific collection type
3. **Aggregate/Collection interface**: defines `createIterator()` to produce iterators

**Example 1: Basic array iteration**

```typescript
interface Iterator<T> {
  hasNext(): boolean;
  next(): T;
  reset(): void; // Optional: restart from beginning
}

interface IterableCollection<T> {
  createIterator(): Iterator<T>;
}

class ArrayIterator<T> implements Iterator<T> {
  private index = 0;
  
  constructor(private items: T[]) {}
  
  hasNext(): boolean {
    return this.index < this.items.length;
  }
  
  next(): T {
    if (!this.hasNext()) {
      throw new Error('No more elements');
    }
    return this.items[this.index++];
  }
  
  reset() {
    this.index = 0;
  }
}

class NumberCollection implements IterableCollection<number> {
  constructor(private items: number[]) {}
  
  createIterator(): Iterator<number> {
    return new ArrayIterator(this.items);
  }
  
  // Collection can offer multiple iterator types
  createReverseIterator(): Iterator<number> {
    return new ArrayIterator([...this.items].reverse());
  }
  
  createFilteredIterator(predicate: (n: number) => boolean): Iterator<number> {
    return new ArrayIterator(this.items.filter(predicate));
  }
}

// Usage: same interface, different traversal strategies
const collection = new NumberCollection([1, 2, 3, 4, 5]);

const iterator = collection.createIterator();
while (iterator.hasNext()) {
  console.log(iterator.next()); // 1, 2, 3, 4, 5
}

const reverseIter = collection.createReverseIterator();
while (reverseIter.hasNext()) {
  console.log(reverseIter.next()); // 5, 4, 3, 2, 1
}

const evenIter = collection.createFilteredIterator(n => n % 2 === 0);
while (evenIter.hasNext()) {
  console.log(evenIter.next()); // 2, 4
}
```

**Example 2: Linked list traversal**

```typescript
class ListNode<T> {
  constructor(
    public value: T,
    public next: ListNode<T> | null = null
  ) {}
}

class LinkedListIterator<T> implements Iterator<T> {
  private current: ListNode<T> | null;
  
  constructor(private head: ListNode<T> | null) {
    this.current = head;
  }
  
  hasNext(): boolean {
    return this.current !== null;
  }
  
  next(): T {
    if (!this.hasNext()) {
      throw new Error('No more elements');
    }
    const value = this.current!.value;
    this.current = this.current!.next;
    return value;
  }
  
  reset() {
    this.current = this.head;
  }
}

class LinkedList<T> implements IterableCollection<T> {
  private head: ListNode<T> | null = null;
  
  add(value: T) {
    const newNode = new ListNode(value);
    if (!this.head) {
      this.head = newNode;
    } else {
      let current = this.head;
      while (current.next) {
        current = current.next;
      }
      current.next = newNode;
    }
  }
  
  createIterator(): Iterator<T> {
    return new LinkedListIterator(this.head);
  }
}

// Usage: client code identical to array example
const list = new LinkedList<string>();
list.add('first');
list.add('second');
list.add('third');

const listIter = list.createIterator();
while (listIter.hasNext()) {
  console.log(listIter.next()); // first, second, third
}
```

**Example 3: Composite structure with recursive iteration**

```typescript
interface FileSystemNode {
  getName(): string;
  isDirectory(): boolean;
}

class File implements FileSystemNode {
  constructor(private name: string, private size: number) {}
  getName() { return this.name; }
  isDirectory() { return false; }
  getSize() { return this.size; }
}

class Directory implements FileSystemNode, IterableCollection<FileSystemNode> {
  private children: FileSystemNode[] = [];
  
  constructor(private name: string) {}
  
  getName() { return this.name; }
  isDirectory() { return true; }
  
  add(node: FileSystemNode) {
    this.children.push(node);
  }
  
  createIterator(): Iterator<FileSystemNode> {
    return new DepthFirstIterator(this);
  }
  
  getChildren() {
    return [...this.children];
  }
}

class DepthFirstIterator implements Iterator<FileSystemNode> {
  private stack: FileSystemNode[] = [];
  
  constructor(root: Directory) {
    this.stack.push(root);
  }
  
  hasNext(): boolean {
    return this.stack.length > 0;
  }
  
  next(): FileSystemNode {
    if (!this.hasNext()) {
      throw new Error('No more elements');
    }
    
    const node = this.stack.pop()!;
    
    // If directory, add children to stack (in reverse for correct order)
    if (node.isDirectory()) {
      const children = (node as Directory).getChildren();
      for (let i = children.length - 1; i >= 0; i--) {
        this.stack.push(children[i]);
      }
    }
    
    return node;
  }
  
  reset() {
    throw new Error('Reset not supported for depth-first iterator');
  }
}

// Usage: traverse nested directory structure
const root = new Directory('root');
const src = new Directory('src');
const test = new Directory('test');

src.add(new File('index.ts', 1024));
src.add(new File('utils.ts', 512));
test.add(new File('index.test.ts', 256));

root.add(src);
root.add(test);
root.add(new File('README.md', 128));

const iter = root.createIterator();
while (iter.hasNext()) {
  const node = iter.next();
  console.log(`${node.isDirectory() ? '[DIR]' : '[FILE]'} ${node.getName()}`);
}
// Output (depth-first):
// [DIR] root
// [DIR] src
// [FILE] index.ts
// [FILE] utils.ts
// [DIR] test
// [FILE] index.test.ts
// [FILE] README.md
```

The iterator pattern's power lies in its flexibility. You can implement multiple iterator types for the same collection (depth-first vs. breadth-first, forward vs. reverse, filtered vs. unfiltered) without changing the collection's interface. Clients depend only on the `Iterator<T>` interface, making them resilient to changes in both collection structure and traversal algorithms.

## Worked example: Binary search tree with multiple traversal strategies

A binary search tree supports multiple traversal orders (in-order, pre-order, post-order, level-order). Each order serves different purposes: in-order produces sorted output, pre-order is useful for tree serialization, post-order for cleanup operations, and level-order for breadth-first search. Iterators hide this complexity from clients while allowing them to choose the appropriate strategy.

```typescript
class TreeNode<T> {
  constructor(
    public value: T,
    public left: TreeNode<T> | null = null,
    public right: TreeNode<T> | null = null
  ) {}
}

// In-order: left → root → right (produces sorted sequence for BST)
class InOrderIterator<T> implements Iterator<T> {
  private stack: TreeNode<T>[] = [];
  
  constructor(root: TreeNode<T> | null) {
    this.pushLeft(root);
  }
  
  private pushLeft(node: TreeNode<T> | null) {
    while (node) {
      this.stack.push(node);
      node = node.left;
    }
  }
  
  hasNext(): boolean {
    return this.stack.length > 0;
  }
  
  next(): T {
    if (!this.hasNext()) {
      throw new Error('No more elements');
    }
    const node = this.stack.pop()!;
    this.pushLeft(node.right);
    return node.value;
  }
  
  reset() {
    throw new Error('Reset not supported');
  }
}

// Pre-order: root → left → right (useful for tree copying/serialization)
class PreOrderIterator<T> implements Iterator<T> {
  private stack: TreeNode<T>[] = [];
  
  constructor(root: TreeNode<T> | null) {
    if (root) this.stack.push(root);
  }
  
  hasNext(): boolean {
    return this.stack.length > 0;
  }
  
  next(): T {
    if (!this.hasNext()) {
      throw new Error('No more elements');
    }
    
    const node = this.stack.pop()!;
    
    // Push right first, then left (so left is processed first)
    if (node.right) this.stack.push(node.right);
    if (node.left) this.stack.push(node.left);
    
    return node.value;
  }
  
  reset() {
    throw new Error('Reset not supported');
  }
}

// Post-order: left → right → root (useful for cleanup/deletion)
class PostOrderIterator<T> implements Iterator<T> {
  private stack: Array<{ node: TreeNode<T>, visited: boolean }> = [];
  
  constructor(root: TreeNode<T> | null) {
    if (root) this.stack.push({ node: root, visited: false });
  }
  
  hasNext(): boolean {
    return this.stack.length > 0;
  }
  
  next(): T {
    if (!this.hasNext()) {
      throw new Error('No more elements');
    }
    
    while (true) {
      const top = this.stack[this.stack.length - 1];
      
      if (top.visited) {
        this.stack.pop();
        return top.node.value;
      }
      
      top.visited = true;
      
      // Push right, then left (so left is processed first)
      if (top.node.right) {
        this.stack.push({ node: top.node.right, visited: false });
      }
      if (top.node.left) {
        this.stack.push({ node: top.node.left, visited: false });
      }
    }
  }
  
  reset() {
    throw new Error('Reset not supported');
  }
}

// Level-order (breadth-first): process nodes level by level
class LevelOrderIterator<T> implements Iterator<T> {
  private queue: TreeNode<T>[] = [];
  
  constructor(root: TreeNode<T> | null) {
    if (root) this.queue.push(root);
  }
  
  hasNext(): boolean {
    return this.queue.length > 0;
  }
  
  next(): T {
    if (!this.hasNext()) {
      throw new Error('No more elements');
    }
    
    const node = this.queue.shift()!;
    
    if (node.left) this.queue.push(node.left);
    if (node.right) this.queue.push(node.right);
    
    return node.value;
  }
  
  reset() {
    throw new Error('Reset not supported');
  }
}

type TraversalType = 'in-order' | 'pre-order' | 'post-order' | 'level-order';

class BinarySearchTree implements IterableCollection<number> {
  private root: TreeNode<number> | null = null;
  
  insert(value: number) {
    this.root = this.insertNode(this.root, value);
  }
  
  private insertNode(node: TreeNode<number> | null, value: number): TreeNode<number> {
    if (!node) return new TreeNode(value);
    
    if (value < node.value) {
      node.left = this.insertNode(node.left, value);
    } else if (value > node.value) {
      node.right = this.insertNode(node.right, value);
    }
    
    return node;
  }
  
  createIterator(): Iterator<number> {
    return new InOrderIterator(this.root);
  }
  
  createIteratorByType(type: TraversalType): Iterator<number> {
    switch (type) {
      case 'in-order':
        return new InOrderIterator(this.root);
      case 'pre-order':
        return new PreOrderIterator(this.root);
      case 'post-order':
        return new PostOrderIterator(this.root);
      case 'level-order':
        return new LevelOrderIterator(this.root);
    }
  }
  
  // Utility: collect iterator results into array
  toArray(type: TraversalType = 'in-order'): number[] {
    const result: number[] = [];
    const iter = this.createIteratorByType(type);
    while (iter.hasNext()) {
      result.push(iter.next());
    }
    return result;
  }
}

// Usage: demonstrate different traversal strategies
const bst = new BinarySearchTree();
[50, 30, 70, 20, 40, 60, 80].forEach(val => bst.insert(val));

console.log('In-order (sorted):', bst.toArray('in-order'));
// [20, 30, 40, 50, 60, 70, 80]

console.log('Pre-order:', bst.toArray('pre-order'));
// [50, 30, 20, 40, 70, 60, 80]

console.log('Post-order:', bst.toArray('post-order'));
// [20, 40, 30, 60, 80, 70, 50]

console.log('Level-order:', bst.toArray('level-order'));
// [50, 30, 70, 20, 40, 60, 80]

// Demonstrate manual iteration with custom logic
const iter = bst.createIteratorByType('in-order');
const evens: number[] = [];
while (iter.hasNext()) {
  const value = iter.next();
  if (value % 2 === 0) {
    evens.push(value);
  }
}
console.log('Even values (in-order):', evens);
// [20, 30, 40, 50, 60, 70, 80]
```

This example illustrates several key iterator benefits:

1. **Traversal algorithms are encapsulated**: Clients don't need to understand stack-based in-order traversal or queue-based breadth-first traversal — they just call `hasNext()` and `next()`.

2. **Multiple concurrent iterators**: You can create multiple iterators over the same tree, each maintaining independent traversal state. One iterator could traverse in-order while another traverses level-order simultaneously.

3. **Uniform interface**: The client code for iterating (the `while (iter.hasNext())` loop) is identical regardless of traversal strategy. Switching from in-order to pre-order requires changing only the iterator creation line.

4. **Lazy evaluation**: Iterators compute the next element on demand rather than building the entire traversal upfront. For large trees, this saves memory and allows early termination.

5. **Testability**: You can test each iterator implementation independently with known tree structures and expected output sequences.

Without the iterator pattern, clients would need to implement these traversal algorithms themselves, leading to duplicated code and tight coupling to the tree's internal structure. Adding a new traversal order (say, Morris traversal for O(1) space) would require updating all client code rather than just adding a new iterator class.

## External vs Internal Iterators

**External iterator** (shown above): Client controls iteration with `hasNext()` and `next()`.

**Internal iterator** (forEach): Collection controls iteration, client provides a callback.

```typescript
class NumberCollection {
  constructor(private items: number[]) {}
  
  forEach(callback: (item: number) => void) {
    for (const item of this.items) {
      callback(item);
    }
  }
}

// Usage
const collection = new NumberCollection([1, 2, 3]);
collection.forEach(item => console.log(item));
```

External iterators give clients more control (pause, resume, multiple concurrent iterators). Internal iterators are simpler but less flexible.

## Modern language support

Most modern languages have built-in iterator support:

**JavaScript/TypeScript:**
```typescript
class Range implements Iterable<number> {
  constructor(private start: number, private end: number) {}
  
  *[Symbol.iterator]() {
    for (let i = this.start; i <= this.end; i++) {
      yield i;
    }
  }
}

// Usage: for...of loop uses the iterator
for (const num of new Range(1, 5)) {
  console.log(num); // 1, 2, 3, 4, 5
}
```

**Python:**
```python
class Range:
    def __init__(self, start, end):
        self.start = start
        self.end = end
    
    def __iter__(self):
        current = self.start
        while current <= self.end:
            yield current
            current += 1

# Usage
for num in Range(1, 5):
    print(num)  # 1, 2, 3, 4, 5
```

## When to use it

Iterator justifies its cost when you need to decouple traversal logic from collection structure or support multiple traversal strategies. Use it when you observe these conditions:

**Clear use cases:**
- **Complex data structures**: Trees, graphs, composite structures, and custom collections that aren't linear arrays. When the internal structure is non-trivial (nested, recursive, or distributed), an iterator hides that complexity behind a simple sequential interface.
- **Multiple traversal strategies**: When the same collection can be traversed in different orders (depth-first vs. breadth-first, forward vs. reverse, filtered vs. unfiltered). Each strategy becomes a separate iterator class implementing the same interface.
- **Encapsulation of traversal state**: When iteration requires maintaining complex state (stack for depth-first, queue for breadth-first, visited set for graphs). The iterator owns this state, keeping the collection simple and allowing multiple concurrent iterations.
- **Uniform client code**: When you want clients to iterate over different collection types using identical code. A client that processes `Iterator<T>` works with arrays, trees, linked lists, or any custom structure without change.

**Anti-patterns and common pitfalls:**

**Over-engineering simple collections**: If your collection is a native array and you only need forward iteration, don't create a custom iterator — use the language's built-in iteration (`for...of` in JavaScript/TypeScript, `for item in collection` in Python). Creating a custom iterator for a simple array adds ceremony without benefit.

**Concurrent modification issues**: Iterators become invalid if the collection is modified during iteration. Adding or removing elements while iterating can cause skipped elements, duplicates, or crashes. Solutions include: fail-fast iterators that throw if the collection is modified, snapshot iterators that iterate over a copy, or weakly-consistent iterators that make a best-effort attempt. Document your iterator's modification semantics clearly.

**Stateful iterators vs. stateless generators**: In languages with generator support (JavaScript `function*`, Python `yield`), generators are often simpler than hand-coded iterators. A generator function is a more concise way to implement iteration logic. Use explicit iterator classes when you need fine-grained control over state or when the language doesn't support generators.

**Iterator lifetime and resource management**: If iteration involves resources (file handles, database cursors, network connections), who closes them? The iterator should typically close resources when exhausted or when a `close()` method is called. Make it clear whether iterators are disposable or reusable.

**Performance considerations**: Iterators add a layer of indirection. For hot loops processing millions of elements, the virtual method calls to `hasNext()` and `next()` can add measurable overhead compared to direct array indexing. Profile before optimizing, but be aware that the pattern trades performance for flexibility.

**External vs. internal iteration**: External iterators (with `hasNext()` and `next()`) give the client full control but require more boilerplate. Internal iterators (like `forEach` with a callback) are simpler but less flexible — you can't pause, resume, or run multiple iterations in lockstep. Choose based on client needs.

**Don't use iterator when:**
- The collection is a simple array and you only need one traversal order — use native iteration
- The language provides built-in iteration protocols that are simpler and idiomatic
- Clients need random access rather than sequential traversal — provide an index-based interface instead
- The overhead of creating iterator objects is prohibitive for performance-critical code
- The collection is immutable and small enough to return a copy without concern

## Key points

- Iterator provides a standard interface for sequential access to collection elements
- Hides collection internal structure and traversal complexity
- Essential for complex collections with multiple traversal strategies
- Over-engineering for simple arrays or single traversal order

## Go deeper

- [S012](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S012-pattern-language-recurring.md) — Patterns compose; Composite + Iterator is common for tree traversal
- [L17 Composite: Treating Part-Whole Hierarchies Uniformly](./L17-composite-treating-part-whole-hierarchies-uniformly.md) — Composite and Iterator often work together

---

*← [L28 Mediator: Centralizing Complex Communications](./L28-mediator-centralizing-complex-communications.md)* · *[L30 Memento: Capturing and Restoring State](./L30-memento-capturing-and-restoring-state.md) →*
