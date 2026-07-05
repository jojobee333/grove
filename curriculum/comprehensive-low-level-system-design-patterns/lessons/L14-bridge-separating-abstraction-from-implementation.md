# Bridge: Separating Abstraction from Implementation

**Module**: M03 · Structural Patterns: Managing Interface Boundaries  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

You have two dimensions of variation in your system. For example:

- **Shapes** (Circle, Square, Triangle) that can be rendered using different **graphics APIs** (OpenGL, DirectX, Vulkan)
- **UI widgets** (Button, TextBox, Slider) that support different **platforms** (Windows, macOS, Linux)
- **Document formats** (PDF, Word, HTML) that can be exported to different **storage backends** (Local File, S3, Google Drive)

The naive approach is inheritance:

```typescript
// Inheritance-based approach - COMBINATORIAL EXPLOSION
class Circle { draw() {} }
class CircleOpenGL extends Circle { draw() { /* OpenGL */ } }
class CircleDirectX extends Circle { draw() { /* DirectX */ } }
class CircleVulkan extends Circle { draw() { /* Vulkan */ } }

class Square { draw() {} }
class SquareOpenGL extends Square { draw() { /* OpenGL */ } }
class SquareDirectX extends Square { draw() { /* DirectX */ } }
class SquareVulkan extends Square { draw() { /* Vulkan */ } }

class Triangle { draw() {} }
class TriangleOpenGL extends Triangle { draw() { /* OpenGL */ } }
class TriangleDirectX extends Triangle { draw() { /* DirectX */ } }
class TriangleVulkan extends Triangle { draw() { /* Vulkan */ } }
```

**Problem**: You have 3 shapes × 3 renderers = 9 classes. Add a new shape? 3 more classes. Add a new renderer? 3 more classes for each existing shape.

This is **combinatorial explosion**: when two orthogonal dimensions of variation are mixed via inheritance, the number of classes grows multiplicatively.

The inheritance hierarchy becomes:

```
Shape
├── Circle
│   ├── CircleOpenGL
│   ├── CircleDirectX
│   └── CircleVulkan
├── Square
│   ├── SquareOpenGL
│   ├── SquareDirectX
│   └── SquareVulkan
└── Triangle
    ├── TriangleOpenGL
    ├── TriangleDirectX
    └── TriangleVulkan
```

**The core problem**: Shapes and rendering APIs are two **independent dimensions** of variation. Inheritance forces them into a single hierarchy, creating a rigid, explosive structure.

## The approach

The **Bridge pattern** solves this by splitting the two dimensions into separate hierarchies:

1. **Abstraction hierarchy**: High-level concepts (Circle, Square, Triangle)
2. **Implementation hierarchy**: Low-level platform-specific details (OpenGL, DirectX, Vulkan)

The abstraction holds a reference (a "bridge") to an implementation object and delegates low-level operations to it.

### Pattern structure

```typescript
// Step 1: Define the implementation interface
interface Renderer {
  drawCircle(x: number, y: number, radius: number): void;
  drawSquare(x: number, y: number, size: number): void;
  drawLine(x1: number, y1: number, x2: number, y2: number): void;
}

// Step 2: Implement concrete renderers (implementation hierarchy)
class OpenGLRenderer implements Renderer {
  drawCircle(x: number, y: number, radius: number): void {
    console.log(`[OpenGL] Drawing circle at (${x}, ${y}) with radius ${radius}`);
    // Actual OpenGL rendering code
  }
  
  drawSquare(x: number, y: number, size: number): void {
    console.log(`[OpenGL] Drawing square at (${x}, ${y}) with size ${size}`);
  }
  
  drawLine(x1: number, y1: number, x2: number, y2: number): void {
    console.log(`[OpenGL] Drawing line from (${x1}, ${y1}) to (${x2}, ${y2})`);
  }
}

class VulkanRenderer implements Renderer {
  drawCircle(x: number, y: number, radius: number): void {
    console.log(`[Vulkan] Drawing circle at (${x}, ${y}) with radius ${radius}`);
    // Vulkan-specific API calls
  }
  
  drawSquare(x: number, y: number, size: number): void {
    console.log(`[Vulkan] Drawing square at (${x}, ${y}) with size ${size}`);
  }
  
  drawLine(x1: number, y1: number, x2: number, y2: number): void {
    console.log(`[Vulkan] Drawing line from (${x1}, ${y1}) to (${x2}, ${y2})`);
  }
}

// Step 3: Define the abstraction (shape hierarchy)
abstract class Shape {
  constructor(protected renderer: Renderer) {} // Bridge
  abstract draw(): void;
}

class Circle extends Shape {
  constructor(
    renderer: Renderer,
    private x: number,
    private y: number,
    private radius: number
  ) {
    super(renderer);
  }
  
  draw(): void {
    // Delegate to the renderer (crosses the bridge)
    this.renderer.drawCircle(this.x, this.y, this.radius);
  }
}

class Square extends Shape {
  constructor(
    renderer: Renderer,
    private x: number,
    private y: number,
    private size: number
  ) {
    super(renderer);
  }
  
  draw(): void {
    this.renderer.drawSquare(this.x, this.y, this.size);
  }
}

class Triangle extends Shape {
  constructor(
    renderer: Renderer,
    private x1: number,
    private y1: number,
    private x2: number,
    private y2: number,
    private x3: number,
    private y3: number
  ) {
    super(renderer);
  }
  
  draw(): void {
    // Draw triangle using three lines
    this.renderer.drawLine(this.x1, this.y1, this.x2, this.y2);
    this.renderer.drawLine(this.x2, this.y2, this.x3, this.y3);
    this.renderer.drawLine(this.x3, this.y3, this.x1, this.y1);
  }
}

// Step 4: Usage - mix and match shapes with renderers
const openGL = new OpenGLRenderer();
const vulkan = new VulkanRenderer();

const shapes: Shape[] = [
  new Circle(openGL, 10, 10, 5),
  new Square(vulkan, 20, 20, 10),
  new Triangle(openGL, 0, 0, 10, 0, 5, 10)
];

shapes.forEach(shape => shape.draw());

// Output:
// [OpenGL] Drawing circle at (10, 10) with radius 5
// [Vulkan] Drawing square at (20, 20) with size 10
// [OpenGL] Drawing line from (0, 0) to (10, 0)
// [OpenGL] Drawing line from (10, 0) to (5, 10)
// [OpenGL] Drawing line from (5, 10) to (0, 0)
```

**Result**: 
- **3 shapes + 2 renderers = 5 classes** (instead of 6 with inheritance)
- Adding a new shape: 1 class
- Adding a new renderer: 1 class
- **No combinatorial explosion**

**Key insight**: The bridge (`protected renderer: Renderer`) separates what (Circle, Square) from how (OpenGL, Vulkan).

## Worked example: Cross-platform UI framework

You're building a UI framework that supports multiple platforms (Windows, macOS, Linux) and multiple themes (Light, Dark, HighContrast). Without Bridge, you'd need:

```
WindowsLightButton, WindowsDarkButton, WindowsHighContrastButton
MacOSLightButton, MacOSDarkButton, MacOSHighContrastButton
LinuxLightButton, LinuxDarkButton, LinuxHighContrastButton
```

That's 9 classes just for buttons. Add TextBox and Slider, and you're at 27 classes.

**With Bridge**:

```typescript
// Implementation interface: platform-specific rendering
interface PlatformRenderer {
  renderButton(label: string, x: number, y: number, theme: ThemeColors): void;
  renderTextBox(value: string, x: number, y: number, theme: ThemeColors): void;
  renderSlider(value: number, min: number, max: number, x: number, y: number, theme: ThemeColors): void;
}

interface ThemeColors {
  background: string;
  foreground: string;
  border: string;
}

// Concrete implementations (platform dimension)
class WindowsRenderer implements PlatformRenderer {
  renderButton(label: string, x: number, y: number, theme: ThemeColors): void {
    console.log(`[Windows] Button "${label}" at (${x}, ${y})`, theme);
    // Windows-specific Win32 API calls
  }
  
  renderTextBox(value: string, x: number, y: number, theme: ThemeColors): void {
    console.log(`[Windows] TextBox "${value}" at (${x}, ${y})`, theme);
  }
  
  renderSlider(value: number, min: number, max: number, x: number, y: number, theme: ThemeColors): void {
    console.log(`[Windows] Slider ${value} (${min}-${max}) at (${x}, ${y})`, theme);
  }
}

class MacOSRenderer implements PlatformRenderer {
  renderButton(label: string, x: number, y: number, theme: ThemeColors): void {
    console.log(`[macOS] Button "${label}" at (${x}, ${y})`, theme);
    // Cocoa framework calls
  }
  
  renderTextBox(value: string, x: number, y: number, theme: ThemeColors): void {
    console.log(`[macOS] TextBox "${value}" at (${x}, ${y})`, theme);
  }
  
  renderSlider(value: number, min: number, max: number, x: number, y: number, theme: ThemeColors): void {
    console.log(`[macOS] Slider ${value} (${min}-${max}) at (${x}, ${y})`, theme);
  }
}

// Theme hierarchy (abstraction dimension)
abstract class Theme {
  abstract colors: ThemeColors;
}

class LightTheme extends Theme {
  colors = { background: '#FFFFFF', foreground: '#000000', border: '#CCCCCC' };
}

class DarkTheme extends Theme {
  colors = { background: '#1E1E1E', foreground: '#FFFFFF', border: '#444444' };
}

// Widget abstraction (bridges theme to platform)
abstract class Widget {
  constructor(
    protected platform: PlatformRenderer,
    protected theme: Theme
  ) {}
  
  abstract render(x: number, y: number): void;
}

class Button extends Widget {
  constructor(
    platform: PlatformRenderer,
    theme: Theme,
    private label: string
  ) {
    super(platform, theme);
  }
  
  render(x: number, y: number): void {
    this.platform.renderButton(this.label, x, y, this.theme.colors);
  }
}

class TextBox extends Widget {
  constructor(
    platform: PlatformRenderer,
    theme: Theme,
    private value: string
  ) {
    super(platform, theme);
  }
  
  render(x: number, y: number): void {
    this.platform.renderTextBox(this.value, x, y, this.theme.colors);
  }
}

class Slider extends Widget {
  constructor(
    platform: PlatformRenderer,
    theme: Theme,
    private value: number,
    private min: number,
    private max: number
  ) {
    super(platform, theme);
  }
  
  render(x: number, y: number): void {
    this.platform.renderSlider(this.value, this.min, this.max, x, y, this.theme.colors);
  }
}

// Usage: mix platforms and themes
const windowsPlatform = new WindowsRenderer();
const macosPlatform = new MacOSRenderer();
const lightTheme = new LightTheme();
const darkTheme = new DarkTheme();

const widgets: Widget[] = [
  new Button(windowsPlatform, lightTheme, 'Save'),
  new Button(macosPlatform, darkTheme, 'Cancel'),
  new TextBox(windowsPlatform, darkTheme, 'Username'),
  new Slider(macosPlatform, lightTheme, 50, 0, 100)
];

widgets.forEach((widget, index) => widget.render(10, 10 + index * 50));

// Output:
// [Windows] Button "Save" at (10, 10) { background: '#FFFFFF', foreground: '#000000', border: '#CCCCCC' }
// [macOS] Button "Cancel" at (10, 60) { background: '#1E1E1E', foreground: '#FFFFFF', border: '#444444' }
// [Windows] TextBox "Username" at (10, 110) { background: '#1E1E1E', foreground: '#FFFFFF', border: '#444444' }
// [macOS] Slider 50 (0-100) at (10, 160) { background: '#FFFFFF', foreground: '#000000', border: '#CCCCCC' }
```

**Result**:
- 3 widgets + 2 platforms + 2 themes = **7 classes** (instead of 12 with inheritance)
- Adding a new widget: 1 class
- Adding a new platform: 1 class
- Adding a new theme: 1 class

## Worked example: Database abstraction layer

You need to support multiple databases (PostgreSQL, MySQL, SQLite) with different query optimization strategies (SimpleQuery, PreparedStatement, BatchQuery).

Without Bridge: `PostgreSQLSimpleQuery`, `PostgreSQLPreparedStatement`, `PostgreSQLBatchQuery`, `MySQLSimpleQuery`, etc. — 9 classes.

**With Bridge**:

```typescript
// Implementation interface: database driver
interface DatabaseDriver {
  connect(connectionString: string): void;
  executeQuery(sql: string, params: any[]): Promise<any[]>;
  close(): void;
}

// Concrete drivers (implementation hierarchy)
class PostgreSQLDriver implements DatabaseDriver {
  connect(connectionString: string): void {
    console.log(`[PostgreSQL] Connecting to ${connectionString}`);
  }
  
  async executeQuery(sql: string, params: any[]): Promise<any[]> {
    console.log(`[PostgreSQL] Executing: ${sql}`, params);
    // pg library calls
    return [];
  }
  
  close(): void {
    console.log('[PostgreSQL] Connection closed');
  }
}

class MySQLDriver implements DatabaseDriver {
  connect(connectionString: string): void {
    console.log(`[MySQL] Connecting to ${connectionString}`);
  }
  
  async executeQuery(sql: string, params: any[]): Promise<any[]> {
    console.log(`[MySQL] Executing: ${sql}`, params);
    // mysql2 library calls
    return [];
  }
  
  close(): void {
    console.log('[MySQL] Connection closed');
  }
}

// Abstraction: query strategies
abstract class QueryStrategy {
  constructor(protected driver: DatabaseDriver) {}
  abstract execute(sql: string, params: any[]): Promise<any[]>;
}

class SimpleQuery extends QueryStrategy {
  async execute(sql: string, params: any[]): Promise<any[]> {
    // Execute immediately without preparation
    return this.driver.executeQuery(sql, params);
  }
}

class PreparedStatement extends QueryStrategy {
  private preparedStatements = new Map<string, string>();
  
  async execute(sql: string, params: any[]): Promise<any[]> {
    // Check if statement is already prepared
    if (!this.preparedStatements.has(sql)) {
      console.log('[Prepared] Preparing statement:', sql);
      this.preparedStatements.set(sql, sql); // Simplified
    } else {
      console.log('[Prepared] Using cached prepared statement');
    }
    
    return this.driver.executeQuery(sql, params);
  }
}

class BatchQuery extends QueryStrategy {
  private batch: Array<{ sql: string; params: any[] }> = [];
  
  async execute(sql: string, params: any[]): Promise<any[]> {
    this.batch.push({ sql, params });
    console.log(`[Batch] Queued query (batch size: ${this.batch.length})`);
    
    // Execute batch when it reaches size threshold
    if (this.batch.length >= 10) {
      return this.flush();
    }
    
    return [];
  }
  
  async flush(): Promise<any[]> {
    console.log(`[Batch] Flushing ${this.batch.length} queries`);
    const results = await Promise.all(
      this.batch.map(({ sql, params }) => this.driver.executeQuery(sql, params))
    );
    this.batch = [];
    return results.flat();
  }
}

// Usage
const postgresDriver = new PostgreSQLDriver();
postgresDriver.connect('postgresql://localhost:5432/mydb');

const mysqlDriver = new MySQLDriver();
mysqlDriver.connect('mysql://localhost:3306/mydb');

const simpleQuery = new SimpleQuery(postgresDriver);
await simpleQuery.execute('SELECT * FROM users WHERE id = $1', [123]);

const preparedQuery = new PreparedStatement(mysqlDriver);
await preparedQuery.execute('SELECT * FROM orders WHERE user_id = ?', [123]);
await preparedQuery.execute('SELECT * FROM orders WHERE user_id = ?', [456]); // Uses cached

const batchQuery = new BatchQuery(postgresDriver);
await batchQuery.execute('INSERT INTO logs (message) VALUES ($1)', ['Log 1']);
await batchQuery.execute('INSERT INTO logs (message) VALUES ($1)', ['Log 2']);
```

**Result**: 3 strategies × 2 drivers = **5 classes** (instead of 6). Clean separation between database drivers and query optimization strategies.

## When to use it

**Use Bridge when:**

1. **You have two independent dimensions of variation** (shapes × renderers, widgets × platforms, formats × storage)
2. **Inheritance would create combinatorial explosion** (N × M classes instead of N + M)
3. **You need runtime flexibility** to mix and match abstractions with implementations
4. **Implementations share a common interface** that can be extracted

**Red flags indicating you need Bridge:**

- You have classes like `CircleOpenGL`, `CircleDirectX`, `SquareOpenGL`, `SquareDirectX`
- Adding a new variant in one dimension requires adding classes for every variant in the other dimension
- You find yourself duplicating logic across subclasses that only differ in low-level implementation details

**Don't use Bridge if:**

- **Only one dimension varies**: Use simple inheritance or Strategy pattern
- **The two dimensions are not truly independent**: For example, if certain shapes only work with certain renderers, Bridge adds unnecessary complexity
- **The abstraction and implementation are tightly coupled**: Bridge assumes they can vary independently

**Costs of the pattern:**

- **Extra indirection**: Method calls go through the bridge
- **More upfront design**: You must identify and separate the two dimensions
- **Potential over-engineering**: If you only have 2-3 combinations, simple inheritance might be clearer

## Key points

- Bridge separates abstraction (high-level concepts) from implementation (platform-specific details) to prevent combinatorial class explosion
- Two hierarchies connected by composition: abstraction holds a reference to implementation and delegates to it
- Reduces N × M classes to N + M classes when two dimensions vary independently
- Essential for cross-platform code, multi-backend systems, and anywhere two orthogonal concerns intersect
- Don't use it when only one dimension varies—prefer simpler patterns like Strategy

## Go deeper

- **Gang of Four Design Patterns**: Bridge pattern (classic reference)
- **Strata claim C3**: Structural patterns manage boundaries by separating concerns
- **Adapter pattern** (L13): Translates incompatible interfaces (different goal than Bridge)
- **Strategy pattern** (L25): Varies algorithm behavior (similar technique, different intent)

---

*← [L13 Adapter: Making Incompatible Interfaces Work Together](./L13-adapter-making-incompatible-interfaces-work-together.md)* · *[L15 Facade: Simplifying Complex Subsystems](./L15-facade-simplifying-complex-subsystems.md) →*
