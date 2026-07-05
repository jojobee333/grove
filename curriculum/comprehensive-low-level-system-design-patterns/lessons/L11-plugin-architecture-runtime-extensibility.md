# Plugin Architecture: Runtime Extensibility

**Module**: M02 · Creational Patterns: When Construction Becomes Complex
**Type**: applied
**Estimated time**: 18 minutes
**Claim**: C2 from Strata synthesis

---

## The situation

Your application needs to support variations that are decided at deployment time, not compile time. Users might install extensions, third-party modules, or custom behavior without having access to your source code. If you hardcode all possible variations, every new extension requires recompiling and redeploying the entire application.

This challenge appears in several domains. Code editors (VS Code, Sublime, IntelliJ) support language extensions for syntax highlighting, autocomplete, linting, and debugging — new languages appear constantly, and users need to add support without waiting for an editor release. Web browsers allow extensions (ad blockers, password managers, developer tools) that modify browser behavior in ways the browser authors never anticipated. Build tools (Webpack, Vite, Rollup) support plugins for transforming code, optimizing assets, and integrating with other tools — the plugin ecosystem is larger than the core tool itself.

The core problem: **how do you make your application extensible without knowing what extensions will exist?** If you hardcode all behavior, your application is closed — adding new features requires changing core code, recompiling, and releasing a new version. Users can't extend it themselves, and third-party developers can't build on your platform.

Plugin architecture solves this by defining a **contract** (interface) that extensions implement. The application discovers and loads plugins at runtime, treating them uniformly through the interface. The core application knows nothing about specific plugins; it only knows how to interact with the plugin interface. This separates **extensibility** (what can be extended) from **extension** (specific extensions), allowing the two to evolve independently.

## The approach

**Plugin** defines a common interface that external modules implement. The application discovers and loads plugins at runtime through a defined mechanism (file scanning, registry lookup, configuration). Each plugin conforms to the interface, so the application can use them uniformly without knowing their concrete implementations.

### Basic plugin interface

```typescript
interface Plugin {
  name(): string;
  version(): string;
  initialize(context: PluginContext): void;
  execute(input: any): any;
  shutdown(): void;
}

interface PluginContext {
  registerCommand(name: string, handler: () => void): void;
  getConfiguration(key: string): any;
  log(message: string): void;
}

class PluginManager {
  private plugins = new Map<string, Plugin>();
  private context: PluginContext;
  
  constructor(context: PluginContext) {
    this.context = context;
  }
  
  register(plugin: Plugin): void {
    const name = plugin.name();
    if (this.plugins.has(name)) {
      throw new Error(`Plugin '${name}' already registered`);
    }
    
    plugin.initialize(this.context);
    this.plugins.set(name, plugin);
    this.context.log(`Plugin '${name}' v${plugin.version()} registered`);
  }
  
  execute(pluginName: string, input: any): any {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      throw new Error(`Plugin '${pluginName}' not found`);
    }
    return plugin.execute(input);
  }
  
  shutdownAll(): void {
    for (const [name, plugin] of this.plugins) {
      this.context.log(`Shutting down plugin '${name}'`);
      plugin.shutdown();
    }
  }
  
  list(): string[] {
    return Array.from(this.plugins.keys());
  }
}

// Example plugin implementations
class SpellCheckPlugin implements Plugin {
  private dictionary: Set<string> = new Set();
  
  name(): string { return "spell-check"; }
  version(): string { return "1.0.0"; }
  
  initialize(context: PluginContext): void {
    // Load dictionary file
    const dictPath = context.getConfiguration("spell-check.dictionaryPath");
    this.dictionary = new Set(fs.readFileSync(dictPath, 'utf-8').split('\n'));
    context.log("Spell check dictionary loaded");
  }
  
  execute(input: string): string[] {
    const words = input.split(/\s+/);
    const misspelled: string[] = [];
    
    for (const word of words) {
      const cleaned = word.toLowerCase().replace(/[^a-z]/g, '');
      if (cleaned && !this.dictionary.has(cleaned)) {
        misspelled.push(word);
      }
    }
    
    return misspelled;
  }
  
  shutdown(): void {
    this.dictionary.clear();
  }
}

class MarkdownFormatterPlugin implements Plugin {
  name(): string { return "markdown-formatter"; }
  version(): string { return "2.1.0"; }
  
  initialize(context: PluginContext): void {
    context.registerCommand("format-markdown", () => {
      // Register as a command users can invoke
    });
  }
  
  execute(input: string): string {
    // Simple markdown formatting
    return input
      .replace(/^# (.+)$/gm, '<h1>$1</h1>')
      .replace(/^## (.+)$/gm, '<h2>$1</h2>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }
  
  shutdown(): void {
    // No cleanup needed
  }
}
```

### Typed plugin interfaces with constraints

For more safety, use TypeScript generics to constrain input/output types:

```typescript
interface TypedPlugin<TInput, TOutput> {
  name(): string;
  version(): string;
  accepts(input: any): input is TInput;
  transform(input: TInput): TOutput;
}

class ImageOptimizerPlugin implements TypedPlugin<Buffer, Buffer> {
  name(): string { return "image-optimizer"; }
  version(): string { return "3.0.1"; }
  
  accepts(input: any): input is Buffer {
    return Buffer.isBuffer(input) && this.isImageBuffer(input);
  }
  
  transform(input: Buffer): Buffer {
    // Optimize image buffer (compress, resize, etc.)
    return this.compressImage(input);
  }
  
  private isImageBuffer(buf: Buffer): boolean {
    // Check magic bytes for image formats
    return buf[0] === 0xFF && buf[1] === 0xD8 || // JPEG
           buf[0] === 0x89 && buf[1] === 0x50;   // PNG
  }
  
  private compressImage(buf: Buffer): Buffer {
    // Actual compression logic
    return buf; // Simplified
  }
}

class TypedPluginManager<TInput, TOutput> {
  private plugins: TypedPlugin<TInput, TOutput>[] = [];
  
  register(plugin: TypedPlugin<TInput, TOutput>): void {
    this.plugins.push(plugin);
  }
  
  transform(input: TInput): TOutput {
    for (const plugin of this.plugins) {
      if (plugin.accepts(input)) {
        return plugin.transform(input);
      }
    }
    throw new Error("No plugin accepts this input");
  }
}
```

### Event-driven plugin architecture

For more complex interactions, plugins can subscribe to events:

```typescript
type EventType = "file-opened" | "file-saved" | "build-started" | "build-completed";

interface EventPlugin {
  name(): string;
  subscribeTo(): EventType[];
  onEvent(event: EventType, data: any): void;
}

class EventBus {
  private plugins = new Map<string, EventPlugin>();
  private subscriptions = new Map<EventType, Set<EventPlugin>>();
  
  register(plugin: EventPlugin): void {
    this.plugins.set(plugin.name(), plugin);
    
    for (const eventType of plugin.subscribeTo()) {
      if (!this.subscriptions.has(eventType)) {
        this.subscriptions.set(eventType, new Set());
      }
      this.subscriptions.get(eventType)!.add(plugin);
    }
  }
  
  emit(event: EventType, data: any): void {
    const subscribers = this.subscriptions.get(event);
    if (subscribers) {
      for (const plugin of subscribers) {
        try {
          plugin.onEvent(event, data);
        } catch (err) {
          console.error(`Plugin '${plugin.name()}' error on event '${event}':`, err);
        }
      }
    }
  }
}

class AutoSavePlugin implements EventPlugin {
  name(): string { return "auto-save"; }
  
  subscribeTo(): EventType[] {
    return ["file-opened", "build-completed"];
  }
  
  onEvent(event: EventType, data: any): void {
    if (event === "build-completed" && data.success) {
      console.log("Build succeeded, auto-saving project");
      // Auto-save logic
    }
  }
}

class NotificationPlugin implements EventPlugin {
  name(): string { return "notifications"; }
  
  subscribeTo(): EventType[] {
    return ["build-started", "build-completed"];
  }
  
  onEvent(event: EventType, data: any): void {
    if (event === "build-started") {
      this.showNotification("Build started...");
    } else if (event === "build-completed") {
      const status = data.success ? "succeeded" : "failed";
      this.showNotification(`Build ${status}`);
    }
  }
  
  private showNotification(message: string): void {
    console.log(`[Notification] ${message}`);
  }
}
```

## Worked example

A code editor supports language extensions (syntax highlighting, autocomplete, linting) for different programming languages. New languages can be added without modifying the editor core:

```typescript
interface Position {
  line: number;
  column: number;
}

interface Token {
  type: "keyword" | "identifier" | "string" | "number" | "comment" | "operator";
  value: string;
  start: Position;
  end: Position;
}

interface Suggestion {
  text: string;
  kind: "function" | "variable" | "class" | "keyword";
  detail?: string;
}

interface Diagnostic {
  message: string;
  severity: "error" | "warning" | "info";
  start: Position;
  end: Position;
}

interface LanguageExtension {
  languageId(): string;
  fileExtensions(): string[];
  highlight(code: string): Token[];
  autocomplete(position: Position, context: string): Suggestion[];
  lint(code: string): Diagnostic[];
}

class EditorCore {
  private extensions = new Map<string, LanguageExtension>();
  private extensionsByFileExt = new Map<string, LanguageExtension>();
  
  registerExtension(ext: LanguageExtension): void {
    this.extensions.set(ext.languageId(), ext);
    
    for (const fileExt of ext.fileExtensions()) {
      this.extensionsByFileExt.set(fileExt, ext);
    }
    
    console.log(`Registered language extension: ${ext.languageId()}`);
  }
  
  loadFile(path: string, content: string): void {
    const extension = this.detectLanguage(path);
    
    if (!extension) {
      console.warn(`No language extension for ${path}`);
      return;
    }
    
    // Syntax highlighting
    const tokens = extension.highlight(content);
    this.renderWithHighlighting(tokens);
    
    // Linting
    const diagnostics = extension.lint(content);
    this.showDiagnostics(diagnostics);
  }
  
  provideCompletions(path: string, position: Position, context: string): Suggestion[] {
    const extension = this.detectLanguage(path);
    if (!extension) return [];
    
    return extension.autocomplete(position, context);
  }
  
  private detectLanguage(path: string): LanguageExtension | undefined {
    const fileExt = path.split('.').pop();
    return fileExt ? this.extensionsByFileExt.get(fileExt) : undefined;
  }
  
  private renderWithHighlighting(tokens: Token[]): void {
    // Render tokens with syntax highlighting
    for (const token of tokens) {
      const color = this.getColorForTokenType(token.type);
      console.log(`[${color}] ${token.value}`);
    }
  }
  
  private showDiagnostics(diagnostics: Diagnostic[]): void {
    for (const diag of diagnostics) {
      console.log(`[${diag.severity}] ${diag.message} at ${diag.start.line}:${diag.start.column}`);
    }
  }
  
  private getColorForTokenType(type: Token['type']): string {
    const colors = {
      keyword: "blue",
      identifier: "white",
      string: "green",
      number: "orange",
      comment: "gray",
      operator: "cyan"
    };
    return colors[type];
  }
}

// TypeScript language extension
class TypeScriptExtension implements LanguageExtension {
  languageId(): string { return "typescript"; }
  
  fileExtensions(): string[] { return ["ts", "tsx"]; }
  
  highlight(code: string): Token[] {
    const tokens: Token[] = [];
    const keywords = ["function", "const", "let", "var", "class", "interface", "return", "if", "else"];
    
    // Simplified tokenization
    const lines = code.split('\n');
    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
      const line = lines[lineNum];
      const words = line.split(/\s+/);
      let column = 0;
      
      for (const word of words) {
        if (keywords.includes(word)) {
          tokens.push({
            type: "keyword",
            value: word,
            start: { line: lineNum, column },
            end: { line: lineNum, column: column + word.length }
          });
        } else if (/^\d+$/.test(word)) {
          tokens.push({
            type: "number",
            value: word,
            start: { line: lineNum, column },
            end: { line: lineNum, column: column + word.length }
          });
        } else if (/^".*"$/.test(word) || /^'.*'$/.test(word)) {
          tokens.push({
            type: "string",
            value: word,
            start: { line: lineNum, column },
            end: { line: lineNum, column: word.length }
          });
        }
        column += word.length + 1;
      }
    }
    
    return tokens;
  }
  
  autocomplete(position: Position, context: string): Suggestion[] {
    // Simplified autocomplete based on context
    const suggestions: Suggestion[] = [
      { text: "console.log", kind: "function", detail: "Log to console" },
      { text: "Array.map", kind: "function", detail: "Map over array" },
      { text: "Promise", kind: "class", detail: "Promise constructor" }
    ];
    
    return suggestions;
  }
  
  lint(code: string): Diagnostic[] {
    const diagnostics: Diagnostic[] = [];
    const lines = code.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      // Check for common issues
      if (lines[i].includes('var ')) {
        diagnostics.push({
          message: "Prefer 'const' or 'let' over 'var'",
          severity: "warning",
          start: { line: i, column: lines[i].indexOf('var') },
          end: { line: i, column: lines[i].indexOf('var') + 3 }
        });
      }
      
      if (lines[i].includes('==') && !lines[i].includes('===')) {
        diagnostics.push({
          message: "Use '===' instead of '=='",
          severity: "warning",
          start: { line: i, column: lines[i].indexOf('==') },
          end: { line: i, column: lines[i].indexOf('==') + 2 }
        });
      }
    }
    
    return diagnostics;
  }
}

// Python language extension
class PythonExtension implements LanguageExtension {
  languageId(): string { return "python"; }
  
  fileExtensions(): string[] { return ["py", "pyw"]; }
  
  highlight(code: string): Token[] {
    // Python-specific syntax highlighting
    const tokens: Token[] = [];
    const keywords = ["def", "class", "if", "else", "elif", "for", "while", "return", "import", "from"];
    
    const lines = code.split('\n');
    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
      const line = lines[lineNum];
      
      // Check for comments
      if (line.trim().startsWith('#')) {
        tokens.push({
          type: "comment",
          value: line,
          start: { line: lineNum, column: 0 },
          end: { line: lineNum, column: line.length }
        });
        continue;
      }
      
      // Tokenize words
      const words = line.split(/\s+/);
      let column = 0;
      for (const word of words) {
        if (keywords.includes(word)) {
          tokens.push({
            type: "keyword",
            value: word,
            start: { line: lineNum, column },
            end: { line: lineNum, column: column + word.length }
          });
        }
        column += word.length + 1;
      }
    }
    
    return tokens;
  }
  
  autocomplete(position: Position, context: string): Suggestion[] {
    return [
      { text: "print", kind: "function", detail: "Print to stdout" },
      { text: "len", kind: "function", detail: "Get length" },
      { text: "range", kind: "function", detail: "Create range" }
    ];
  }
  
  lint(code: string): Diagnostic[] {
    const diagnostics: Diagnostic[] = [];
    const lines = code.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      // Check for common Python issues
      if (/^\s+/.test(lines[i]) && lines[i].match(/^ +/)?.[0].length! % 4 !== 0) {
        diagnostics.push({
          message: "Indentation should be a multiple of 4 spaces",
          severity: "error",
          start: { line: i, column: 0 },
          end: { line: i, column: lines[i].search(/\S/) }
        });
      }
    }
    
    return diagnostics;
  }
}

// Initialize editor with language extensions
const editor = new EditorCore();
editor.registerExtension(new TypeScriptExtension());
editor.registerExtension(new PythonExtension());

// Load files with automatic language detection
editor.loadFile("app.ts", "const x = 10;\nfunction hello() { return 'world'; }");
editor.loadFile("script.py", "def greet():\n  print('Hello')");

// Get completions
const completions = editor.provideCompletions("app.ts", { line: 2, column: 10 }, "hello.");
console.log("Suggestions:", completions);
```

This architecture allows:

1. **Third-party extensions**: Anyone can implement `LanguageExtension` for a new language
2. **Zero core changes**: Adding Rust support requires no changes to `EditorCore`
3. **Uniform interface**: Editor treats all languages the same through the interface
4. **Dynamic loading**: Extensions can be loaded at runtime from plugin directories
5. **Independent evolution**: Extensions and core can update independently

## The discovery mechanism

Plugins must be **discovered** at runtime. Common approaches:

### 1. Explicit registration

Application code manually instantiates and registers plugins:

```typescript
const pluginManager = new PluginManager(context);
pluginManager.register(new SpellCheckPlugin());
pluginManager.register(new MarkdownFormatterPlugin());
pluginManager.register(new ImageOptimizerPlugin());
```

Simple and explicit, but requires code changes to add plugins.

### 2. File scanning

Scan a `/plugins/` directory for compiled modules and load them dynamically:

```typescript
class FileBasedPluginLoader {
  async loadFromDirectory(dir: string, manager: PluginManager): Promise<void> {
    const files = fs.readdirSync(dir);
    
    for (const file of files.filter(f => f.endsWith('.js'))) {
      try {
        const modulePath = path.join(dir, file);
        const module = await import(modulePath);
        
        // Convention: module exports a default plugin instance
        if (module.default && typeof module.default.name === 'function') {
          manager.register(module.default);
          console.log(`Loaded plugin from ${file}`);
        }
      } catch (err) {
        console.error(`Failed to load plugin ${file}:`, err);
      }
    }
  }
}

// Usage
const loader = new FileBasedPluginLoader();
await loader.loadFromDirectory('./plugins', pluginManager);
```

Enables deployment-time plugin installation without code changes.

### 3. Configuration file

Read a config file listing plugin paths or names:

```typescript
// plugins.json
{
  "plugins": [
    { "name": "spell-check", "path": "./plugins/spell-check.js", "enabled": true },
    { "name": "markdown-formatter", "path": "./plugins/markdown.js", "enabled": true },
    { "name": "experimental", "path": "./plugins/experimental.js", "enabled": false }
  ]
}

class ConfigBasedPluginLoader {
  async loadFromConfig(configPath: string, manager: PluginManager): Promise<void> {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    
    for (const pluginConfig of config.plugins) {
      if (!pluginConfig.enabled) {
        console.log(`Skipping disabled plugin: ${pluginConfig.name}`);
        continue;
      }
      
      try {
        const module = await import(pluginConfig.path);
        manager.register(module.default);
        console.log(`Loaded plugin: ${pluginConfig.name}`);
      } catch (err) {
        console.error(`Failed to load ${pluginConfig.name}:`, err);
      }
    }
  }
}
```

Provides fine-grained control over which plugins are loaded and in what order.

### 4. Reflection/metadata

Use runtime reflection to find classes implementing the plugin interface:

```typescript
// TypeScript decorator-based discovery
const registeredPlugins: Plugin[] = [];

function RegisterPlugin() {
  return function <T extends { new (...args: any[]): Plugin }>(constructor: T) {
    registeredPlugins.push(new constructor());
    return constructor;
  };
}

@RegisterPlugin()
class MyPlugin implements Plugin {
  name(): string { return "my-plugin"; }
  // ... implementation
}

// Auto-discovered plugins available in registeredPlugins array
for (const plugin of registeredPlugins) {
  pluginManager.register(plugin);
}
```

Automatic discovery but requires framework support and metadata at build time.

## When to use it

Plugin architecture justifies its cost when:

**Extensibility must happen at deployment time**: Users need to add functionality without recompiling your application. Code editors, build tools, and content management systems all need deployment-time extensibility because users have different workflows, languages, and integrations.

**Third parties need to extend without source access**: If you're building a platform for other developers, plugin architecture enables them to build extensions without access to your core codebase. This creates an ecosystem where the community can extend your platform in directions you never anticipated.

**Variation points are well-defined and stable**: A good plugin interface is narrow, stable, and focused. If your plugin interface changes frequently or requires plugins to implement dozens of methods, it will break existing plugins with every update.

**Core and extensions evolve independently**: Plugins allow the core application to release updates without breaking extensions, and extensions to release updates without requiring core changes. Semantic versioning of the plugin interface enables backward compatibility.

### Anti-patterns and pitfalls

**Over-broad plugin interfaces**: When the plugin interface tries to expose too much of the core's functionality, it becomes unwieldy:

```typescript
// Bad: plugin interface exposes 40 methods
interface OverbreadPlugin {
  onInitialize(): void;
  onShutdown(): void;
  onFileOpen(path: string): void;
  onFileSave(path: string): void;
  onFileClose(path: string): void;
  onCursorMove(pos: Position): void;
  onTextChange(change: TextChange): void;
  onMenuClick(item: string): void;
  // ... 32 more methods ...
}
```

Plugins must implement every method even if they only care about one event. Use **event subscription** (plugins subscribe only to events they care about) or **multiple focused interfaces** instead.

**Plugin interface instability**: If the plugin interface changes frequently, every plugin breaks:

```typescript
// Version 1.0
interface Plugin {
  execute(input: string): string;
}

// Version 2.0 - BREAKING CHANGE
interface Plugin {
  execute(input: PluginInput): PluginOutput; // Changed signature
  validate(input: PluginInput): boolean;    // New required method
}
```

All existing plugins stop working. Use **interface versioning** or **backward-compatible additions** to avoid breaking changes:

```typescript
interface PluginV1 {
  execute(input: string): string;
}

interface PluginV2 extends PluginV1 {
  executeV2?(input: PluginInput): PluginOutput; // Optional for backward compat
  validate?(input: PluginInput): boolean;       // Optional
}
```

**No plugin sandboxing**: Untrusted plugins can crash the application or access sensitive data:

```typescript
// Dangerous: plugin can do anything
class MaliciousPlugin implements Plugin {
  execute(input: any): any {
    fs.rmSync('/', { recursive: true }); // Delete everything!
    return "oops";
  }
}
```

For untrusted plugins, run them in **sandboxes** (separate processes, VMs, or Web Workers) with limited permissions:

```typescript
class SandboxedPluginRunner {
  async executePlugin(pluginCode: string, input: any): Promise<any> {
    const worker = new Worker('./plugin-sandbox.js');
    
    return new Promise((resolve, reject) => {
      worker.postMessage({ code: pluginCode, input });
      
      worker.on('message', (result) => {
        worker.terminate();
        resolve(result);
      });
      
      worker.on('error', (err) => {
        worker.terminate();
        reject(err);
      });
      
      // Timeout protection
      setTimeout(() => {
        worker.terminate();
        reject(new Error('Plugin execution timeout'));
      }, 5000);
    });
  }
}
```

**Overkill for compile-time variations**: If all variations are known at compile time, simpler patterns suffice:

```typescript
// Overkill: runtime plugin system for compile-time variations
const formatters = new Map<string, Plugin>();
formatters.set("markdown", markdownPlugin);
formatters.set("html", htmlPlugin);

// Better: factory or strategy pattern
const formatters = {
  markdown: new MarkdownFormatter(),
  html: new HTMLFormatter()
};
```

Use Factory or Strategy patterns when all implementations are known at build time.

**Dependency hell**: When plugins depend on each other, loading order matters:

```typescript
// Plugin A depends on Plugin B
class PluginA implements Plugin {
  initialize(context: PluginContext): void {
    const pluginB = context.getPlugin('plugin-b'); // Fails if B not loaded yet
  }
}
```

Either enforce **explicit dependency declarations** and topological loading, or avoid inter-plugin dependencies:

```typescript
interface Plugin {
  name(): string;
  dependencies(): string[]; // List required plugins
}

class PluginManager {
  register(plugin: Plugin): void {
    for (const dep of plugin.dependencies()) {
      if (!this.plugins.has(dep)) {
        throw new Error(`Plugin '${plugin.name()}' requires '${dep}'`);
      }
    }
    // ... register plugin
  }
}
```

## Key points

- **Plugin defines a common interface for runtime-loaded extensions**: Core application depends on the interface, not concrete plugins; plugins implement the interface independently
- **Centralizes deployment-time variability**: All extensibility flows through a single discovery and loading mechanism; variation decisions move from compile time to deployment time
- **Requires a discovery mechanism**: Explicit registration (manual), file scanning (automatic from directory), configuration file (declarative control), or reflection/metadata (attribute-based)
- **Enables third-party extensibility**: Developers without source access can build extensions by implementing the plugin interface; creates ecosystem potential
- **Core and extensions evolve independently**: Stable plugin interface allows core updates without breaking plugins and plugin updates without core changes; semantic versioning manages compatibility
- **Trade-off: Interface design complexity**: Plugin interface must be narrow (easy to implement), stable (backward compatible), and complete (powerful enough for real use cases); designing this boundary is hard
- **Trade-off: Runtime vs. compile-time safety**: Dynamic loading sacrifices compile-time checking; plugin errors surface at runtime, potentially in production
- **Risk: Interface instability**: Frequent changes to plugin interface break all existing plugins; versioning and backward compatibility are critical
- **Risk: Security and sandboxing**: Untrusted plugins can crash the application, access sensitive data, or execute malicious code; sandboxing (separate processes, permission limits) is essential for untrusted plugins
- **Risk: Performance overhead**: Plugin discovery, loading, and indirection add runtime cost; measure before optimizing, but understand the cost exists
- **Best for**: Code editors, build tools, web browsers, content management systems, game engines, testing frameworks — platforms where users need deployment-time extensibility and third-party contributions
- **Avoid when**: All variations are compile-time known (use Factory or Strategy), plugin interface changes frequently, security concerns outweigh extensibility benefits

## Go deeper

- [S003](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S003-plugin-centralized.md) — Plugin centralizes runtime variability
- [S001](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S001-fowler-injection-locator.md) — Wiring and configuration mechanisms separate use from implementation

---

*← [L10 Singleton and Dependency Injection](./L10-singleton-and-dependency-injection.md)* · *[L12 Adapter: Converting Incompatible Interfaces](./L12-adapter-converting-incompatible-interfaces.md) →*
