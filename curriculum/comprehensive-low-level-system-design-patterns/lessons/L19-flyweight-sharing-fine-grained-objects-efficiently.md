# Flyweight: Sharing Fine-Grained Objects Efficiently

**Module**: M03 · Structural Patterns: Managing Boundaries and Coupling  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

You are building a forest simulation for a game. The forest contains 100,000 trees. Each tree has:

- **Type**: Oak, Pine, Birch (species name)
- **Texture**: A 2MB image file for rendering
- **Color**: RGB color scheme
- **Mesh**: 3D model data (1MB)
- **Position**: (x, y, z) coordinates in the world
- **Age**: Years since planting
- **Health**: Current health percentage

If you create 100,000 separate tree objects, each storing its own texture and mesh, you'll consume **300GB of memory** (100,000 × 3MB per tree). Your game runs out of RAM before rendering a single frame.

The key insight: **most trees share the same texture and mesh**. There are only 3 tree types (Oak, Pine, Birch), but 100,000 individual positions. You don't need 100,000 copies of the Oak texture — you need **one Oak texture shared by all oak trees**.

The solution is **Flyweight**: separate **intrinsic state** (shared among many instances) from **extrinsic state** (unique to each instance), and share the intrinsic state via flyweight objects.

## The approach

**Flyweight** splits object state into two categories:

1. **Intrinsic state**: Shared, immutable data that many instances have in common (texture, mesh, color)
2. **Extrinsic state**: Unique, mutable data specific to each instance (position, age, health)

The flyweight stores only intrinsic state and is **shared** across all instances with the same intrinsic values. Extrinsic state is stored in a lightweight context object and passed to the flyweight when needed.

### Core structure

```typescript
// Flyweight: stores intrinsic state (shared)
class TreeType {
  constructor(
    public name: string,      // Shared
    public color: string,      // Shared
    public texture: Texture,   // Shared (2MB)
    public mesh: Mesh          // Shared (1MB)
  ) {}
  
  // Operates on both intrinsic state (this) and extrinsic state (parameters)
  draw(canvas: Canvas, x: number, y: number, age: number, health: number) {
    // Use intrinsic state: this.texture, this.mesh, this.color
    // Use extrinsic state: x, y, age, health
    canvas.drawMesh(this.mesh, this.texture, x, y, this.getColorWithHealth(health));
  }
  
  private getColorWithHealth(health: number): Color {
    // Adjust color based on health (extrinsic state)
    return this.color.withAlpha(health / 100);
  }
}

// Flyweight Factory: ensures only one instance per unique intrinsic state
class TreeFactory {
  private static types = new Map<string, TreeType>();
  
  static getTreeType(name: string, color: string, texture: Texture, mesh: Mesh): TreeType {
    const key = `${name}-${color}`;
    if (!this.types.has(key)) {
      console.log(`Creating new TreeType flyweight: ${name}`);
      this.types.set(key, new TreeType(name, color, texture, mesh));
    }
    return this.types.get(key)!;
  }
  
  static getTypeCount(): number {
    return this.types.size;
  }
}

// Context: stores extrinsic state (unique to each instance)
class Tree {
  constructor(
    public x: number,         // Extrinsic: unique position
    public y: number,         // Extrinsic
    public age: number,       // Extrinsic: unique age
    public health: number,    // Extrinsic: unique health
    private type: TreeType    // Intrinsic: shared flyweight reference
  ) {}
  
  draw(canvas: Canvas) {
    // Pass extrinsic state to the flyweight
    this.type.draw(canvas, this.x, this.y, this.age, this.health);
  }
}

// Usage: 100,000 trees, but only 3 TreeType flyweights
const oakTexture = loadTexture('oak.png');    // 2MB
const pineTexture = loadTexture('pine.png');  // 2MB
const birchTexture = loadTexture('birch.png'); // 2MB

const oakMesh = loadMesh('oak.obj');      // 1MB
const pineMesh = loadMesh('pine.obj');    // 1MB
const birchMesh = loadMesh('birch.obj');  // 1MB

const oakType = TreeFactory.getTreeType('Oak', 'green', oakTexture, oakMesh);
const pineType = TreeFactory.getTreeType('Pine', 'darkgreen', pineTexture, pineMesh);
const birchType = TreeFactory.getTreeType('Birch', 'lightgreen', birchTexture, birchMesh);

const forest: Tree[] = [];
for (let i = 0; i < 100000; i++) {
  const type = Math.random() < 0.5 ? oakType : (Math.random() < 0.5 ? pineType : birchType);
  forest.push(new Tree(
    Math.random() * 1000, // x
    Math.random() * 1000, // y
    Math.random() * 100,  // age
    Math.random() * 100,  // health
    type                  // Shared flyweight
  ));
}

console.log(`Forest has ${forest.length} trees`);
console.log(`Using ${TreeFactory.getTypeCount()} shared TreeType flyweights`);
// Output: "Forest has 100000 trees"
//         "Using 3 shared TreeType flyweights"

// Memory savings calculation:
// Without Flyweight: 100,000 trees × 3MB (texture + mesh) = 300GB
// With Flyweight:    3 flyweights × 3MB + 100,000 contexts × 32 bytes ≈ 9MB + 3.2MB = 12.2MB
// Reduction: 300GB → 12MB (24,000x smaller!)
```

**What just happened?**

- `TreeType` is the flyweight — it stores intrinsic state (texture, mesh, color) shared by many trees
- `TreeFactory` ensures only one `TreeType` per unique combination of intrinsic state
- `Tree` is the context — it stores extrinsic state (position, age, health) and holds a **reference** to a shared flyweight
- 100,000 trees share only 3 flyweight instances, reducing memory from 300GB to 12MB

## Worked example: Text editor character formatting

You are building a text editor. A document with 1 million characters needs formatting (font, size, color) for each character. Without Flyweight, each character stores its own formatting object — consuming massive memory.

```typescript
// Flyweight: intrinsic state (shared formatting)
class CharacterStyle {
  constructor(
    public font: string,
    public size: number,
    public color: string,
    public bold: boolean,
    public italic: boolean
  ) {}
  
  // Calculate memory footprint (for demonstration)
  getMemoryFootprint(): number {
    // Assume each string/number/boolean takes a few bytes
    return 100; // bytes (simplified)
  }
}

// Flyweight Factory
class StyleFactory {
  private static styles = new Map<string, CharacterStyle>();
  
  static getStyle(
    font: string,
    size: number,
    color: string,
    bold: boolean = false,
    italic: boolean = false
  ): CharacterStyle {
    const key = `${font}-${size}-${color}-${bold}-${italic}`;
    
    if (!this.styles.has(key)) {
      console.log(`[StyleFactory] Creating new style: ${key}`);
      this.styles.set(key, new CharacterStyle(font, size, color, bold, italic));
    }
    
    return this.styles.get(key)!;
  }
  
  static getStyleCount(): number {
    return this.styles.size;
  }
  
  static getTotalMemory(): number {
    let total = 0;
    for (const style of this.styles.values()) {
      total += style.getMemoryFootprint();
    }
    return total;
  }
}

// Context: extrinsic state (character and position)
class Character {
  constructor(
    public char: string,       // Extrinsic: the actual character
    public position: number,   // Extrinsic: position in document
    private style: CharacterStyle // Intrinsic: shared flyweight
  ) {}
  
  render(line: number, column: number) {
    console.log(
      `Rendering '${this.char}' at line ${line}, col ${column} ` +
      `in ${this.style.font}, ${this.style.size}pt, ${this.style.color}` +
      `${this.style.bold ? ', bold' : ''}${this.style.italic ? ', italic' : ''}`
    );
  }
  
  getMemoryFootprint(): number {
    // Each Character object: char (2 bytes) + position (8 bytes) + style reference (8 bytes)
    return 18;
  }
}

// Document: collection of characters
class Document {
  private characters: Character[] = [];
  
  insertCharacter(char: string, position: number, style: CharacterStyle) {
    this.characters.push(new Character(char, position, style));
  }
  
  getMemoryFootprint(): number {
    const characterMemory = this.characters.reduce((sum, c) => sum + c.getMemoryFootprint(), 0);
    const styleMemory = StyleFactory.getTotalMemory();
    return characterMemory + styleMemory;
  }
  
  render() {
    this.characters.forEach(char => {
      const line = Math.floor(char.position / 80);
      const column = char.position % 80;
      char.render(line, column);
    });
  }
}

// Usage: typing a document
const doc = new Document();

// Define styles
const arial12Black = StyleFactory.getStyle('Arial', 12, 'black');
const arial14Red = StyleFactory.getStyle('Arial', 14, 'red', true); // bold
const times12Black = StyleFactory.getStyle('Times New Roman', 12, 'black');

// Insert 1 million characters (simulate a large document)
for (let i = 0; i < 1000000; i++) {
  const char = String.fromCharCode(65 + (i % 26)); // A-Z
  const style = i % 3 === 0 ? arial12Black : (i % 3 === 1 ? arial14Red : times12Black);
  doc.insertCharacter(char, i, style);
}

console.log(`\nMemory analysis:`);
console.log(`Total characters: 1,000,000`);
console.log(`Unique styles: ${StyleFactory.getStyleCount()}`);
console.log(`Total memory: ${doc.getMemoryFootprint()} bytes (~${(doc.getMemoryFootprint() / 1024 / 1024).toFixed(2)} MB)`);

// Memory comparison:
// Without Flyweight: 1M characters × 100 bytes (each with full style object) = 100MB
// With Flyweight:    1M characters × 18 bytes + 3 styles × 100 bytes = 18MB + 300 bytes ≈ 18MB
// Reduction: 100MB → 18MB (5.5x smaller)
```

**Key insight**: The document has only **3 unique styles** but 1 million characters. Sharing styles via flyweights reduces memory by 5.5x.

## Worked example: Game particle system

You are building a particle system for explosions. Each explosion spawns 10,000 particles. Each particle has a texture (sprite image), color, and size (intrinsic state), but unique position, velocity, and lifespan (extrinsic state).

```typescript
// Flyweight: intrinsic state (particle appearance)
class ParticleType {
  constructor(
    public sprite: Texture,   // 512KB texture
    public baseColor: Color,
    public size: number
  ) {}
  
  render(ctx: RenderContext, x: number, y: number, alpha: number) {
    // Use intrinsic state (sprite, baseColor, size) + extrinsic state (x, y, alpha)
    ctx.drawSprite(this.sprite, x, y, this.size, this.baseColor.withAlpha(alpha));
  }
}

// Flyweight Factory
class ParticleFactory {
  private static types = new Map<string, ParticleType>();
  
  static getParticleType(sprite: Texture, color: Color, size: number): ParticleType {
    const key = `${sprite.id}-${color.hex}-${size}`;
    if (!this.types.has(key)) {
      this.types.set(key, new ParticleType(sprite, color, size));
    }
    return this.types.get(key)!;
  }
}

// Context: extrinsic state (particle dynamics)
class Particle {
  constructor(
    public x: number,          // Position
    public y: number,
    public velocityX: number,  // Movement
    public velocityY: number,
    public lifespan: number,   // Time to live (ms)
    public age: number,        // Current age (ms)
    private type: ParticleType // Shared flyweight
  ) {}
  
  update(deltaTime: number) {
    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;
    this.age += deltaTime;
  }
  
  render(ctx: RenderContext) {
    const alpha = 1 - (this.age / this.lifespan); // Fade out over time
    this.type.render(ctx, this.x, this.y, alpha);
  }
  
  isAlive(): boolean {
    return this.age < this.lifespan;
  }
}

// Particle system: manages many particles
class ParticleSystem {
  private particles: Particle[] = [];
  
  createExplosion(x: number, y: number, particleCount: number) {
    const fireTexture = loadTexture('fire.png');
    const smokeTexture = loadTexture('smoke.png');
    
    const fireType = ParticleFactory.getParticleType(fireTexture, Color.RED, 16);
    const smokeType = ParticleFactory.getParticleType(smokeTexture, Color.GRAY, 32);
    
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 100;
      const type = Math.random() < 0.7 ? fireType : smokeType;
      
      this.particles.push(new Particle(
        x, y,
        Math.cos(angle) * speed,  // velocityX
        Math.sin(angle) * speed,  // velocityY
        1000 + Math.random() * 2000, // lifespan
        0,  // age
        type
      ));
    }
  }
  
  update(deltaTime: number) {
    this.particles = this.particles.filter(p => {
      p.update(deltaTime);
      return p.isAlive();
    });
  }
  
  render(ctx: RenderContext) {
    this.particles.forEach(p => p.render(ctx));
  }
}

// Usage: create an explosion with 10,000 particles
const system = new ParticleSystem();
system.createExplosion(400, 300, 10000);

// Memory analysis:
// Without Flyweight: 10,000 particles × 512KB (texture per particle) = 5GB
// With Flyweight:    10,000 particles × 48 bytes + 2 textures × 512KB = 480KB + 1MB ≈ 1.5MB
// Reduction: 5GB → 1.5MB (3,400x smaller!)
```

**Key insight**: 10,000 particles share only **2 textures** (fire and smoke). The Flyweight pattern makes the particle system feasible on consumer hardware.

## Intrinsic vs. Extrinsic: How to decide

**Intrinsic state:**
- **Shared** across many instances
- **Immutable** (doesn't change after creation)
- **Context-independent** (same value regardless of where it's used)
- Examples: texture, color scheme, font name, 3D mesh

**Extrinsic state:**
- **Unique** to each instance
- **Mutable** (can change over time)
- **Context-dependent** (depends on where/how the object is used)
- Examples: position, velocity, age, health, selected state

**Decision rule**: If removing the state from the object would make all instances identical, it's extrinsic. If many instances share the same value, it's intrinsic.

## When to use it

Flyweight justifies its cost when:

- You have **many fine-grained objects** (thousands to millions) with **shared state**
- **Memory consumption is a measurable problem** (profiled, not assumed)
- The **cost of managing extrinsic state** is less than the memory savings from sharing intrinsic state
- Objects are **immutable enough** to be safely shared

**Use Flyweight when:**

- Building simulations with many similar entities (particles, trees, NPCs)
- Rendering large text documents with formatted characters
- Managing graphical elements with shared assets (sprites, textures, meshes)
- Storing large datasets where many records share common attributes

**Red flags that Flyweight is overkill:**

- You have **few objects** (hundreds, not thousands) — memory savings don't justify complexity
- **Memory isn't a bottleneck** (premature optimization)
- **Extrinsic state is hard to separate** or must be passed through many layers
- Objects are **already small** — flyweight overhead exceeds savings
- **Thread safety concerns**: shared flyweights must be immutable or carefully synchronized

**A simple heuristic**: If you can reduce 1,000 objects to 10 flyweights + 1,000 lightweight contexts, and memory is a real problem, use Flyweight.

## Memory savings calculation

Without Flyweight (100,000 trees):
- Each tree stores: texture (2MB) + mesh (1MB) + name, color, position, age, health
- Total: 100,000 × 3MB = **300GB**

With Flyweight (100,000 trees):
- 3 flyweights: texture (2MB) + mesh (1MB) + name + color = 3 × 3MB = **9MB**
- 100,000 contexts: position (24 bytes) + age (8 bytes) + health (8 bytes) + flyweight reference (8 bytes) = 48 bytes
- Total contexts: 100,000 × 48 bytes = **4.8MB**
- Grand total: 9MB + 4.8MB = **13.8MB**

**Reduction: 300GB → 13.8MB (21,700x smaller!)**

This is the power of Flyweight: separating what's shared from what's unique.

## Key points

- Flyweight separates **intrinsic state** (shared, immutable) from **extrinsic state** (unique, mutable)
- Intrinsic state is stored in flyweight objects shared across many instances via a factory
- Extrinsic state is stored in lightweight context objects and passed to flyweights when needed
- Enables systems with millions of objects by sharing expensive resources (textures, meshes, fonts)
- Essential when memory footprint of many similar objects is prohibitive (measured, not assumed)
- Over-engineering when you have few objects, memory isn't a problem, or state separation is too complex
- Classic use cases: game particle systems, text editor character formatting, simulation entities

## Go deeper

- [S014](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S014-yagni-speculative.md) — Only optimize when you have evidence of real pressure
- [S018](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S018-identity-map.md) — Identity Map is related: shares object instances by identity to avoid duplicate loads

---

*← [L18 Proxy: Controlling Access and Deferring Work](./L18-proxy-controlling-access-and-deferring-work.md)* · *[L20 Service Locator: Ambient Service Access](./L20-service-locator-ambient-service-access.md) →*
