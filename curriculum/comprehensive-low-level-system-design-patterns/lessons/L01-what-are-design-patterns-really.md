# What Are Design Patterns Really?

**Module**: M01 · Patterns as Pressure-Responses  
**Type**: core  
**Estimated time**: 60 minutes  
**Claim**: C1 from Strata synthesis

---

## The core idea

Design patterns are not templates you copy from a catalog. They are not class diagrams you memorize. They are recurring solutions to recurring design pressures — specific forces that make simple, direct code too costly to change, coordinate, or extend.

Think of a pattern as a named conversation between a problem and a solution. The problem is a **design pressure**: a force in your code that makes it hard to maintain, test, or evolve. These pressures have names: volatility, coupling, runtime variation, coordination needs, or boundary mismatch. The solution is a structure that absorbs that pressure — a way of organizing code that makes the pressure manageable. The pattern is the stable connection between the two: *"When this pressure appears, this structure relieves it."*

This pressure-response model changes everything about how you learn and apply patterns. Instead of asking "Which pattern should I use?", you ask "What pressure am I feeling right now?" Instead of treating patterns as best practices to apply early, you treat them as justified responses to forces that have already appeared and become expensive.

A pattern earns its name when a solution proves useful enough times, in enough different contexts, that the software community gives it a permanent place in the vocabulary of design. But that usefulness is always conditional. Every pattern trades directness for flexibility. That trade must be justified by the pressure you're facing right now, not by the possibility that pressure might appear someday.

A **design pressure** is any force that makes your code harder to change, understand, test, or extend. When you need to add a new feature and must edit five different files, that's volatility pressure. When you can't write a unit test without booting an entire database, that's coupling pressure. When different deployments need different behavior and you're stuck with hardcoded conditionals, that's runtime variation pressure. These are real, measurable phenomena — not theoretical concerns.

## Why it matters

If you treat patterns as a catalog of clever solutions to memorize, you will over-apply them. You'll add factories when direct object construction works fine. You'll introduce observers when a simple callback would do. You'll create strategy objects when a switch statement is clearer. This creates **abstraction debt**: code that's harder to read, harder to change, and harder to reason about — not easier.

The cost of a pattern is always immediate and certain. You pay it in extra classes, indirection layers, and conceptual overhead. The benefit is conditional and future-oriented. You get it only if the pressure actually materializes and becomes expensive enough that the pattern's structure reduces your total cost.

When you adopt a pressure-first mindset, pattern knowledge becomes design judgment. You stop asking "Am I using enough patterns?" and start asking "Is this indirection paying rent?" You learn to distinguish between patterns that are solving a real problem and patterns that are decoration.

This matters because most software starts simple and grows complex. Early in a project, direct code is usually the right choice. Patterns earn their place when pressures grow strong enough to justify their cost. Learning to recognize those **tipping points** — the moments when naive directness stops scaling — is the real skill.

Consider the alternative: if you treat patterns as always-good practices, you'll apply them prematurely. A three-type system gets a factory. A two-state workflow gets a full state machine. A simple config object gets builder and prototype patterns. Each abstraction makes sense in isolation, but together they create a codebase where you need to navigate five files to understand one behavior. That's not better design — that's premature optimization of flexibility you might never need.

## Concrete example 1: Game enemy construction

Imagine you're building a 2D game. Early on, you create enemies like this:

```typescript
// Level 1 setup
const goblin1 = new Goblin(100, 200);
const goblin2 = new Goblin(300, 200);
const orc = new Orc(200, 400);
```

This is simple. Direct. Zero indirection. There's no factory, no registry, no configuration system. You hardcode enemy placement in the level setup function. This works perfectly when you have three enemy types and levels are defined in code.

Now imagine your game grows. You add 15 enemy types. Designers want to create levels in a JSON file without touching code:

```json
{
  "level": 5,
  "enemies": [
    {"type": "goblin", "x": 100, "y": 200, "patrol": "left-right"},
    {"type": "dragon", "x": 500, "y": 400, "flying": true},
    {"type": "skeleton", "x": 300, "y": 150}
  ]
}
```

Your level loader must read `"type": "goblin"` and construct the right enemy class. If you keep using direct construction, your loader becomes:

```typescript
function loadEnemies(data: LevelData): Enemy[] {
  return data.enemies.map(e => {
    if (e.type === 'goblin') {
      const goblin = new Goblin(e.x, e.y);
      if (e.patrol) goblin.setPatrolPattern(e.patrol);
      return goblin;
    }
    if (e.type === 'orc') {
      const orc = new Orc(e.x, e.y);
      orc.setAggression(e.aggression || 'medium');
      return orc;
    }
    if (e.type === 'dragon') {
      const dragon = new Dragon(e.x, e.y);
      dragon.setFlying(e.flying || false);
      return dragon;
    }
    if (e.type === 'skeleton') return new Skeleton(e.x, e.y);
    // ... 11 more types
    throw new Error(`Unknown enemy: ${e.type}`);
  });
}
```

This couples your level loader to every enemy class. Adding a new enemy requires changing the loader. The loader's purpose is to parse JSON and create objects; now it also knows the entire enemy type catalog and how to configure each one. That's **construction coupling** — a design pressure.

A Factory Method pattern absorbs this pressure:

```typescript
interface EnemyFactory {
  createEnemy(config: EnemyConfig): Enemy;
}

class GoblinFactory implements EnemyFactory {
  createEnemy(config: EnemyConfig): Enemy {
    const goblin = new Goblin(config.x, config.y);
    if (config.patrol) goblin.setPatrolPattern(config.patrol);
    return goblin;
  }
}

class DragonFactory implements EnemyFactory {
  createEnemy(config: EnemyConfig): Enemy {
    const dragon = new Dragon(config.x, config.y);
    dragon.setFlying(config.flying || false);
    return dragon;
  }
}

// Registration happens once, at startup
const enemyFactories = new Map<string, EnemyFactory>();
enemyFactories.set('goblin', new GoblinFactory());
enemyFactories.set('dragon', new DragonFactory());
enemyFactories.set('skeleton', new SkeletonFactory());

// Level loader stays simple forever
function loadEnemies(data: LevelData): Enemy[] {
  return data.enemies.map(e => {
    const factory = enemyFactories.get(e.type);
    if (!factory) throw new Error(`Unknown enemy: ${e.type}`);
    return factory.createEnemy(e);
  });
}
```

Now adding a new enemy type is a one-line registration. The loader never changes. Each factory class knows how to construct and configure its specific enemy type. The pattern didn't become useful because factories are sophisticated. It became useful because construction coupling was now expensive enough to justify the cost of the factory layer.

**When the pattern is overkill**: If your game stabilizes at 3-4 enemy types and levels are still defined in code, the factory is premature. The direct construction approach — three if statements — is simpler and perfectly adequate. Patterns pay rent by solving real problems, not by making code look professional.

## Concrete example 2: Configuration changes

Consider a web application that sends emails. Early version:

```typescript
function sendWelcomeEmail(userEmail: string) {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    auth: { user: 'app@gmail.com', pass: 'secret' }
  });
  transporter.sendMail({
    to: userEmail,
    subject: 'Welcome!',
    text: 'Thanks for signing up'
  });
}
```

Direct. Simple. Hardcoded configuration. This works fine when you have one email provider and configuration never changes.

Now imagine you need to:
- Use SendGrid in production, Mailgun for testing, and a mock provider in automated tests
- Change providers without redeploying the application
- Support per-customer provider configuration (multi-tenant SaaS)

Suddenly you have **runtime variation pressure**. Direct construction couples every email-sending call to a specific provider. If the provider is hardcoded, you must redeploy to change it. If it's chosen by conditionals scattered across the codebase, those conditionals duplicate the selection logic.

A Dependency Injection pattern absorbs this:

```typescript
interface EmailService {
  send(to: string, subject: string, body: string): Promise<void>;
}

class GmailEmailService implements EmailService {
  constructor(private config: GmailConfig) {}
  
  async send(to: string, subject: string, body: string) {
    const transport = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      auth: { user: this.config.user, pass: this.config.password }
    });
    await transport.sendMail({ to, subject, text: body });
  }
}

class SendGridEmailService implements EmailService {
  constructor(private apiKey: string) {}
  
  async send(to: string, subject: string, body: string) {
    await sendgridClient.send({
      to,
      subject,
      text: body,
      from: 'noreply@app.com'
    }, this.apiKey);
  }
}

class MockEmailService implements EmailService {
  async send(to: string, subject: string, body: string) {
    console.log(`MOCK: Email to ${to} - ${subject}`);
  }
}

// Inject the dependency — caller doesn't know which implementation
class UserService {
  constructor(private emailService: EmailService) {}
  
  async registerUser(email: string, password: string) {
    // ... save user to database ...
    await this.emailService.send(email, 'Welcome!', 'Thanks for signing up');
  }
}

// Configuration happens once, at app startup
const emailService = 
  process.env.NODE_ENV === 'production' ? new SendGridEmailService(process.env.SENDGRID_KEY) :
  process.env.NODE_ENV === 'test' ? new MockEmailService() :
  new GmailEmailService({ user: 'app@gmail.com', password: process.env.GMAIL_PASS });

const userService = new UserService(emailService);
```

The pattern didn't become useful because dependency injection is modern. It became useful because runtime variation pressure was real: changing providers, testing, and multi-tenancy all became easier than the cost of the abstraction layer.

**Testing benefit**: With dependency injection, testing `UserService` requires no network, no SMTP server, no credentials:

```typescript
const mockEmail = new MockEmailService();
const service = new UserService(mockEmail);
await service.registerUser('test@example.com', 'password123');
// Test completes in milliseconds, no external dependencies
```

Without it, every test must either hit real email servers (slow, flaky, expensive) or use elaborate mocking frameworks to intercept the hardcoded construction.

## Concrete example 3: When patterns are premature

Not every pressure justifies a pattern. Consider a simple blogging platform. Early version has three post types: text, image, video. You might be tempted to add a Factory:

```typescript
interface PostFactory {
  createPost(data: PostData): Post;
}

class TextPostFactory implements PostFactory {
  createPost(data: PostData): Post {
    return new TextPost(data.content);
  }
}

class ImagePostFactory implements PostFactory {
  createPost(data: PostData): Post {
    return new ImagePost(data.imageUrl, data.caption);
  }
}

class VideoPostFactory implements PostFactory {
  createPost(data: PostData): Post {
    return new VideoPost(data.videoUrl);
  }
}

const factories = new Map<string, PostFactory>();
factories.set('text', new TextPostFactory());
factories.set('image', new ImagePostFactory());
factories.set('video', new VideoPostFactory());
```

But if post types are stable (they haven't changed in months) and construction is trivial (no complex configuration logic), this is premature abstraction. The simpler solution works fine:

```typescript
function createPost(data: PostData): Post {
  if (data.type === 'text') return new TextPost(data.content);
  if (data.type === 'image') return new ImagePost(data.imageUrl, data.caption);
  if (data.type === 'video') return new VideoPost(data.videoUrl);
  throw new Error('Unknown post type');
}
```

Three types, stable requirements, simple construction. The factory costs more than it saves. You've added three factory classes, a registration step, and a map lookup — complexity that delivers no value. The pressure isn't real yet. Keep it simple until it isn't.

**Volatility test**: Are you adding new post types weekly? Then the factory might be justified. Are new types added once per year? Then the `if` chain is fine.

**Construction complexity test**: Does creating a post require 10+ lines of setup, configuration, and validation? Then factorizing that logic might help. Is it a single `new` call? Then skip the factory.

## When to use this approach

Design patterns become useful when one or more of these five pressures appears:

1. **Volatility pressure**: A part of your code changes frequently, and each change ripples through many files. Example: Adding a new payment method requires editing validation, processing, and logging code in separate modules.

2. **Coupling pressure**: Direct dependencies make testing, reuse, or replacement difficult. Example: Your service classes directly instantiate database clients, making unit tests require a running database.

3. **Runtime variation pressure**: Behavior must change based on configuration, user input, or deployment context. Example: Different customer tiers get different feature sets, but the selection logic is scattered across 20 files.

4. **Coordination pressure**: Multiple components must collaborate across time (undo/redo), across subsystems (event notifications), or with explicit state transitions. Example: Your editor needs undo/redo, and you're tracking state manually in every edit method.

5. **Boundary mismatch pressure**: External systems, databases, or third-party code have interfaces that don't match your domain model. Example: Your domain uses rich objects with behavior, but your database wants flat rows, and the translation logic is duplicated everywhere.

If none of these pressures are present, direct code is usually better. Patterns pay rent by solving real problems, not by making code look sophisticated.

**Cost awareness matters**: Every pattern has a cost. More classes to navigate. More concepts to hold in working memory. More places for bugs to hide. Those costs are always immediate and certain. The benefit — reduced change cost, easier testing, flexible behavior — is conditional and future-oriented. You only get the benefit if the pressure continues. If requirements stabilize after you add the pattern, you paid the cost for no return.

## Key points

- Patterns are recurring solutions to recurring design pressures, not templates to copy
- Every pattern trades directness for flexibility — that trade must be justified by present pressure
- The five main pressures are: volatility, coupling, runtime variation, coordination, and boundary mismatch
- Patterns become useful at the tipping point where naive directness stops scaling
- Learning patterns means learning to recognize *when* they're worth applying, not just *how* to implement them
- Premature abstraction creates complexity without corresponding value — wait until the pressure is real

## Go deeper

- [Claims C1, C5](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/claims.md) — Full research synthesis on when patterns become useful and credible criticisms of pattern overuse
- [Narrative](../../../vault/research/design-patterns-under-pressure-low-level-system-design/03-synthesis/narrative.md) — Coherent explanation of the pressure-response model and why it matters

---

*[Next lesson: The Five Design Pressures](./L02-the-five-design-pressures.md) →*
