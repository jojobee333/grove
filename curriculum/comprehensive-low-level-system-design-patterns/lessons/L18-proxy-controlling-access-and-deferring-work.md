# Proxy: Controlling Access and Deferring Work

**Module**: M03 · Structural Patterns: Managing Boundaries and Coupling  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

You are building a photo gallery application. Users browse thumbnails, but high-resolution images are stored on disk — each one is 10MB. You face three problems:

1. **Expensive creation**: Loading all images eagerly when the gallery opens would consume gigabytes of memory and take minutes
2. **Access control**: Some images are private; only authenticated users should view them
3. **Remote resources**: Images might be fetched from a CDN or cloud storage via HTTP

You don't want client code to deal with lazy loading logic, permission checks, or network calls directly. You need an intermediary that stands in for the real image and controls access, defers loading, or handles remote communication **transparently**.

The solution is **Proxy**: a surrogate object that implements the same interface as the real object but adds control logic before delegating to it.

## The approach

**Proxy** provides a stand-in object that **controls access** to another object. The proxy implements the same interface as the real subject, so clients use it identically. Behind the scenes, the proxy can:

- **Defer creation** until the object is actually needed (virtual proxy)
- **Enforce access control** based on permissions or context (protection proxy)
- **Handle remote communication** transparently (remote proxy)
- **Add cross-cutting concerns** like caching, logging, or instrumentation (smart proxy)

### Core structure

```typescript
// Subject interface: what both proxy and real object implement
interface Subject {
  request(): void;
}

// Real Subject: the actual object with real behavior
class RealSubject implements Subject {
  request() {
    console.log('RealSubject: Handling request');
  }
}

// Proxy: controls access to RealSubject
class Proxy implements Subject {
  private realSubject: RealSubject | null = null;
  
  request() {
    // Add control logic before delegating
    if (!this.realSubject) {
      console.log('Proxy: Lazy-loading RealSubject');
      this.realSubject = new RealSubject();
    }
    
    console.log('Proxy: Delegating to RealSubject');
    this.realSubject.request();
  }
}

// Client code: works with the interface, doesn't know if it's a proxy
const subject: Subject = new Proxy();
subject.request(); // Proxy controls when RealSubject is created
```

**What just happened?**

- `Subject` defines the interface both proxy and real subject implement
- `Proxy` controls access to `RealSubject` — in this case, lazy-loading it
- Client code uses `Subject` interface — it doesn't know (and doesn't care) if it's talking to a proxy or the real object
- The proxy can add logic (lazy loading, caching, logging) **without changing the client**

## Virtual Proxy: Lazy-loading expensive resources

You are building an image viewer. High-resolution images consume significant memory. A virtual proxy defers loading the real image until it's actually displayed.

```typescript
interface Image {
  display(): void;
  getMetadata(): { width: number; height: number };
}

// Real object: expensive to create
class HighResolutionImage implements Image {
  private pixelData: Uint8Array;
  
  constructor(private filename: string) {
    console.log(`[HighResolutionImage] Loading ${filename} from disk...`);
    this.pixelData = this.loadFromDisk(); // Expensive I/O
    console.log(`[HighResolutionImage] Loaded ${this.pixelData.length} bytes`);
  }
  
  private loadFromDisk(): Uint8Array {
    // Simulate expensive disk I/O (10MB image)
    return new Uint8Array(10 * 1024 * 1024);
  }
  
  display() {
    console.log(`[HighResolutionImage] Displaying ${this.filename}`);
    // Render pixel data to screen
  }
  
  getMetadata() {
    return { width: 1920, height: 1080 };
  }
}

// Virtual Proxy: delays expensive creation until needed
class LazyImageProxy implements Image {
  private realImage: HighResolutionImage | null = null;
  private cachedMetadata = { width: 1920, height: 1080 }; // Cheap metadata
  
  constructor(private filename: string) {
    console.log(`[LazyImageProxy] Created proxy for ${filename} (not loaded yet)`);
  }
  
  display() {
    if (!this.realImage) {
      console.log('[LazyImageProxy] First display() call — loading real image now');
      this.realImage = new HighResolutionImage(this.filename);
    }
    this.realImage.display();
  }
  
  getMetadata() {
    // Return metadata without loading the full image
    return this.cachedMetadata;
  }
}

// Usage: gallery creates proxies eagerly, loads images lazily
const images: Image[] = [
  new LazyImageProxy('photo1.jpg'),
  new LazyImageProxy('photo2.jpg'),
  new LazyImageProxy('photo3.jpg'),
];

console.log('Gallery created with 3 images (not loaded yet)');

// User clicks on photo2
images[1].display(); 
// Output: "[LazyImageProxy] First display() call — loading real image now"
//         "[HighResolutionImage] Loading photo2.jpg from disk..."
//         "[HighResolutionImage] Loaded 10485760 bytes"
//         "[HighResolutionImage] Displaying photo2.jpg"

// Subsequent displays are instant (real image already loaded)
images[1].display();
// Output: "[HighResolutionImage] Displaying photo2.jpg"
```

**Key insight**: The proxy defers the expensive operation until it's **actually needed**. The gallery can create thousands of proxies instantly without memory overhead. Only viewed images are loaded.

## Protection Proxy: Access control wrapper

You are building a file-sharing service. Some documents are restricted to authorized users. A protection proxy enforces access rules before delegating to the real document.

```typescript
interface Document {
  read(): string;
  write(content: string): void;
  delete(): void;
}

class RealDocument implements Document {
  constructor(private content: string = '') {}
  
  read() {
    return this.content;
  }
  
  write(content: string) {
    this.content = content;
    console.log(`[RealDocument] Content updated`);
  }
  
  delete() {
    this.content = '';
    console.log(`[RealDocument] Document deleted`);
  }
}

// Protection Proxy: enforces role-based access control
class ProtectedDocumentProxy implements Document {
  constructor(
    private document: Document,
    private userRole: 'owner' | 'editor' | 'viewer'
  ) {}
  
  read() {
    // Everyone can read
    console.log(`[ProtectedProxy] Read access granted for ${this.userRole}`);
    return this.document.read();
  }
  
  write(content: string) {
    if (this.userRole === 'viewer') {
      throw new Error('[ProtectedProxy] Access denied: viewers cannot write');
    }
    console.log(`[ProtectedProxy] Write access granted for ${this.userRole}`);
    this.document.write(content);
  }
  
  delete() {
    if (this.userRole !== 'owner') {
      throw new Error('[ProtectedProxy] Access denied: only owner can delete');
    }
    console.log(`[ProtectedProxy] Delete access granted for ${this.userRole}`);
    this.document.delete();
  }
}

// Usage: same interface, different access levels
const doc = new RealDocument('Initial content');

const ownerView: Document = new ProtectedDocumentProxy(doc, 'owner');
ownerView.write('Updated by owner'); // Allowed
ownerView.delete(); // Allowed

const editorView: Document = new ProtectedDocumentProxy(doc, 'editor');
editorView.write('Updated by editor'); // Allowed
editorView.delete(); // Throws "Access denied: only owner can delete"

const viewerView: Document = new ProtectedDocumentProxy(doc, 'viewer');
viewerView.read(); // Allowed
viewerView.write('Attempt by viewer'); // Throws "Access denied: viewers cannot write"
```

**Key insight**: The proxy enforces **access rules** at the object level. Client code doesn't implement permission checks — the proxy centralizes this logic.

## Remote Proxy: Representing distributed objects

You are building a distributed system where documents are stored on a remote server. A remote proxy handles network communication transparently.

```typescript
interface Document {
  getContent(): Promise<string>;
  save(content: string): Promise<void>;
  getMetadata(): Promise<{ author: string; created: Date }>;
}

// Remote Proxy: handles HTTP requests to the server
class RemoteDocumentProxy implements Document {
  constructor(
    private docId: string,
    private serverUrl: string
  ) {}
  
  async getContent(): Promise<string> {
    console.log(`[RemoteProxy] Fetching content for doc ${this.docId}`);
    const response = await fetch(`${this.serverUrl}/documents/${this.docId}`);
    const data = await response.json();
    return data.content;
  }
  
  async save(content: string): Promise<void> {
    console.log(`[RemoteProxy] Saving content for doc ${this.docId}`);
    await fetch(`${this.serverUrl}/documents/${this.docId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });
    console.log(`[RemoteProxy] Save complete`);
  }
  
  async getMetadata(): Promise<{ author: string; created: Date }> {
    console.log(`[RemoteProxy] Fetching metadata for doc ${this.docId}`);
    const response = await fetch(`${this.serverUrl}/documents/${this.docId}/metadata`);
    const data = await response.json();
    return { author: data.author, created: new Date(data.created) };
  }
}

// Usage: client code doesn't know the document is remote
const doc: Document = new RemoteDocumentProxy('doc-123', 'https://api.example.com');

const content = await doc.getContent(); // Network request hidden behind interface
console.log(content);

await doc.save('Updated content'); // Network request hidden
```

**Key insight**: The proxy makes **remote calls look local**. Client code doesn't deal with HTTP, serialization, or error handling — the proxy encapsulates distribution.

## Caching Proxy: Smart proxy with added behavior

You are building an API client. Many requests repeat the same data. A caching proxy intercepts requests and returns cached results when possible.

```typescript
interface DataService {
  fetchUser(id: string): Promise<User>;
  fetchPosts(userId: string): Promise<Post[]>;
}

class RealDataService implements DataService {
  async fetchUser(id: string): Promise<User> {
    console.log(`[RealDataService] Fetching user ${id} from API`);
    const response = await fetch(`/api/users/${id}`);
    return response.json();
  }
  
  async fetchPosts(userId: string): Promise<Post[]> {
    console.log(`[RealDataService] Fetching posts for user ${userId} from API`);
    const response = await fetch(`/api/posts?userId=${userId}`);
    return response.json();
  }
}

// Caching Proxy: adds caching layer
class CachingDataServiceProxy implements DataService {
  private userCache = new Map<string, User>();
  private postsCache = new Map<string, Post[]>();
  
  constructor(private realService: DataService) {}
  
  async fetchUser(id: string): Promise<User> {
    if (this.userCache.has(id)) {
      console.log(`[CachingProxy] Cache hit for user ${id}`);
      return this.userCache.get(id)!;
    }
    
    console.log(`[CachingProxy] Cache miss for user ${id} — delegating to real service`);
    const user = await this.realService.fetchUser(id);
    this.userCache.set(id, user);
    return user;
  }
  
  async fetchPosts(userId: string): Promise<Post[]> {
    if (this.postsCache.has(userId)) {
      console.log(`[CachingProxy] Cache hit for posts of user ${userId}`);
      return this.postsCache.get(userId)!;
    }
    
    console.log(`[CachingProxy] Cache miss for posts of user ${userId} — delegating`);
    const posts = await this.realService.fetchPosts(userId);
    this.postsCache.set(userId, posts);
    return posts;
  }
}

// Usage: caching is transparent to client
const service: DataService = new CachingDataServiceProxy(new RealDataService());

await service.fetchUser('123'); // Cache miss — fetches from API
await service.fetchUser('123'); // Cache hit — no API call
await service.fetchPosts('123'); // Cache miss
await service.fetchPosts('123'); // Cache hit
```

**Key insight**: The proxy adds **caching behavior** without changing the interface or the real service. This is a "smart proxy" — it adds intelligence while remaining transparent.

## Proxy vs. Decorator: What's the difference?

Both Proxy and Decorator wrap objects and implement the same interface. The distinction is **intent**:

- **Proxy** controls **access** to the object (lazy loading, protection, remote calls)
- **Decorator** adds **behavior** to the object (logging, encryption, compression)

```typescript
interface Coffee {
  cost(): number;
  description(): string;
}

class SimpleCoffee implements Coffee {
  cost() { return 5; }
  description() { return 'Simple coffee'; }
}

// Decorator: adds behavior (milk, sugar)
class MilkDecorator implements Coffee {
  constructor(private coffee: Coffee) {}
  cost() { return this.coffee.cost() + 2; }
  description() { return this.coffee.description() + ', milk'; }
}

// Proxy: controls access (e.g., lazy loading expensive coffee beans)
class LazyCoffeeProxy implements Coffee {
  private realCoffee: Coffee | null = null;
  
  constructor(private coffeeFactory: () => Coffee) {}
  
  cost() {
    if (!this.realCoffee) {
      this.realCoffee = this.coffeeFactory(); // Lazy creation
    }
    return this.realCoffee.cost();
  }
  
  description() {
    if (!this.realCoffee) {
      return 'Coffee (not brewed yet)';
    }
    return this.realCoffee.description();
  }
}
```

**Heuristic**: If the wrapper **changes what the object is** (adds features), it's a Decorator. If it **controls how/when you access** the object, it's a Proxy.

## When to use it

Proxy justifies its cost when:

- **Object creation is expensive** and should be deferred until needed (virtual proxy for images, database connections, large datasets)
- **You need access control** at the object level (protection proxy for sensitive resources)
- **The real object is remote** and you want to hide distribution complexity (remote proxy for RPC, microservices)
- **You want to add cross-cutting concerns** transparently (caching, logging, instrumentation)

**Use Proxy when:**

- Loading all objects eagerly is prohibitively expensive
- Access rules are object-specific and can't be enforced at a higher layer
- You want client code to work identically with local and remote objects
- Adding behavior (caching, logging) shouldn't change the client code

**Red flags that Proxy is overkill:**

- The object is **cheap to create** and always needed — lazy loading adds complexity without benefit
- Access control is better handled by **middleware or a security layer** — object-level proxies obscure where authorization happens
- **Direct access is simpler** — proxies add indirection that may not justify the benefit
- You're using a proxy to **hide structural problems** (e.g., slow database queries that should be optimized)

**A simple heuristic**: If you find yourself passing around objects that aren't created yet, need permission checks before use, or represent remote resources, consider a proxy.

## Key points

- Proxy provides a surrogate that controls access to another object with the same interface
- Virtual proxy defers expensive object creation until actually needed (lazy loading)
- Protection proxy enforces access control rules before delegating to the real object
- Remote proxy hides distribution and makes remote calls look local
- Caching proxy (smart proxy) adds cross-cutting behavior like caching or logging
- Proxy vs. Decorator: Proxy controls **access**, Decorator adds **behavior**
- Use it when deferring creation, enforcing access rules, or hiding remote communication justifies the indirection
- Over-engineering when the object is cheap, always needed, or direct access is simpler

## Go deeper

- [S015](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S015-service-layer.md) — Service Layer can act as a protection proxy over application use cases
- [S019](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S019-lazy-load.md) — Lazy Load is the virtual proxy pattern applied to deferred data retrieval

---

*← [L17 Composite: Treating Part-Whole Hierarchies Uniformly](./L17-composite-treating-part-whole-hierarchies-uniformly.md)* · *[L19 Flyweight: Sharing Fine-Grained Objects Efficiently](./L19-flyweight-sharing-fine-grained-objects-efficiently.md) →*
