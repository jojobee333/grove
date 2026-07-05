# Mediator: Centralizing Complex Communications

**Module**: M04 · Behavioral Patterns: Coordinating Time, State, and Collaboration
**Type**: applied
**Estimated time**: 18 minutes
**Claim**: C4 from Strata synthesis

---

## The situation

Many objects communicate in complex ways. Without a pattern, each object references every other object it communicates with — a tangled web of dependencies that becomes unmaintainable as the system grows.

Consider a UI dialog with multiple components: text fields, buttons, checkboxes, dropdown menus, and labels. Each component may need to react to changes in others. When a checkbox is toggled, several text fields might become enabled or disabled. When a dropdown selection changes, validation rules for text inputs might shift. When a button is clicked, the state of all components must be collected and validated.

Without a mediator, each component would hold direct references to every other component it interacts with. A five-component dialog requires up to 20 bidirectional references if every component potentially affects every other. Adding a sixth component means touching multiple existing components to wire in new interactions. Testing becomes nightmarish because you can't test any component in isolation — every test requires instantiating a web of collaborators.

This coupling manifests in several pain points: components become brittle and difficult to reuse in different contexts, changing interaction logic requires hunting through scattered code across multiple classes, circular dependencies emerge as components reference each other bidirectionally, and unit testing requires extensive mocking of collaborating components. The mediator pattern eliminates these problems by centralizing the coordination logic in a single, testable object.

## The approach

**Mediator** centralizes complex communication through a mediator object. Objects send messages to the mediator, which coordinates responses. Objects no longer reference each other directly. This transforms many-to-many relationships into many-to-one-to-many, dramatically reducing coupling.

The core mechanics involve three roles:

1. **Mediator interface**: defines how components communicate with the mediator
2. **Concrete mediator**: implements coordination logic and holds references to components
3. **Colleague components**: hold a reference to the mediator and notify it of state changes

**Example 1: Basic form coordination**

```typescript
interface Mediator {
  notify(sender: Component, event: string): void;
}

abstract class Component {
  constructor(protected mediator: Mediator) {}
}

class Button extends Component {
  private enabled: boolean = true;
  
  click() {
    if (this.enabled) {
      console.log('Button clicked');
      this.mediator.notify(this, 'click');
    }
  }
  
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    console.log(`Button ${enabled ? 'enabled' : 'disabled'}`);
  }
}

class TextBox extends Component {
  private text: string = '';
  
  setText(text: string) {
    this.text = text;
    this.mediator.notify(this, 'textChanged');
  }
  
  getText() {
    return this.text;
  }
  
  clear() {
    this.text = '';
  }
}

class Checkbox extends Component {
  private checked: boolean = false;
  
  toggle() {
    this.checked = !this.checked;
    this.mediator.notify(this, 'checkChanged');
  }
  
  isChecked() {
    return this.checked;
  }
}

class DialogMediator implements Mediator {
  constructor(
    private button: Button,
    private textBox: TextBox,
    private checkbox: Checkbox
  ) {}
  
  notify(sender: Component, event: string) {
    if (event === 'textChanged') {
      // Enable submit button only if text is non-empty
      const hasText = this.textBox.getText().trim().length > 0;
      this.button.setEnabled(hasText);
    }
    
    if (event === 'click') {
      console.log(`Submitting: ${this.textBox.getText()}`);
      console.log(`Remember me: ${this.checkbox.isChecked()}`);
      this.textBox.clear();
      this.button.setEnabled(false);
    }
    
    if (event === 'checkChanged') {
      console.log(`Remember preference changed: ${this.checkbox.isChecked()}`);
    }
  }
}

// Usage: mediator coordinates all component interactions
const button = new Button(null as any);
const textBox = new TextBox(null as any);
const checkbox = new Checkbox(null as any);

const mediator = new DialogMediator(button, textBox, checkbox);
// In practice, set mediator reference after construction to avoid circular dependency
(button as any).mediator = mediator;
(textBox as any).mediator = mediator;
(checkbox as any).mediator = mediator;

textBox.setText('Hello'); // Button becomes enabled
checkbox.toggle();         // Preference logged
button.click();            // Form submitted, text cleared, button disabled
```

**Example 2: Chat room with multiple participants**

```typescript
interface ChatMediator {
  sendMessage(message: string, sender: User): void;
  addUser(user: User): void;
}

class User {
  constructor(
    private name: string,
    private mediator: ChatMediator
  ) {
    this.mediator.addUser(this);
  }
  
  send(message: string) {
    console.log(`${this.name} sends: ${message}`);
    this.mediator.sendMessage(message, this);
  }
  
  receive(message: string, from: string) {
    console.log(`${this.name} received from ${from}: ${message}`);
  }
  
  getName() {
    return this.name;
  }
}

class ChatRoom implements ChatMediator {
  private users: User[] = [];
  
  addUser(user: User) {
    this.users.push(user);
  }
  
  sendMessage(message: string, sender: User) {
    // Broadcast to all users except sender
    for (const user of this.users) {
      if (user !== sender) {
        user.receive(message, sender.getName());
      }
    }
  }
}

// Usage: users communicate through the chat room mediator
const chatRoom = new ChatRoom();
const alice = new User('Alice', chatRoom);
const bob = new User('Bob', chatRoom);
const charlie = new User('Charlie', chatRoom);

alice.send('Hello everyone!'); // Bob and Charlie receive the message
bob.send('Hi Alice!');         // Alice and Charlie receive
```

**Example 3: Event-driven mediator with typed events**

```typescript
type EventType = 'userLogin' | 'userLogout' | 'messagePosted' | 'userTyping';

interface Event {
  type: EventType;
  payload: any;
  timestamp: Date;
}

interface EventMediator {
  publish(event: Event): void;
  subscribe(eventType: EventType, handler: (event: Event) => void): void;
}

class ApplicationMediator implements EventMediator {
  private subscribers = new Map<EventType, Array<(event: Event) => void>>();
  
  subscribe(eventType: EventType, handler: (event: Event) => void) {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, []);
    }
    this.subscribers.get(eventType)!.push(handler);
  }
  
  publish(event: Event) {
    const handlers = this.subscribers.get(event.type) || [];
    handlers.forEach(handler => handler(event));
  }
}

class AuthenticationService {
  constructor(private mediator: EventMediator) {
    this.mediator.subscribe('userLogin', this.handleLogin.bind(this));
  }
  
  private handleLogin(event: Event) {
    console.log(`Auth: User ${event.payload.username} logged in`);
  }
  
  login(username: string) {
    // Perform authentication
    this.mediator.publish({
      type: 'userLogin',
      payload: { username },
      timestamp: new Date()
    });
  }
}

class NotificationService {
  constructor(private mediator: EventMediator) {
    this.mediator.subscribe('userLogin', this.handleLogin.bind(this));
    this.mediator.subscribe('messagePosted', this.handleMessage.bind(this));
  }
  
  private handleLogin(event: Event) {
    console.log(`Notification: Welcome back, ${event.payload.username}!`);
  }
  
  private handleMessage(event: Event) {
    console.log(`Notification: New message from ${event.payload.sender}`);
  }
}

class AnalyticsService {
  constructor(private mediator: EventMediator) {
    this.mediator.subscribe('userLogin', this.trackLogin.bind(this));
    this.mediator.subscribe('messagePosted', this.trackMessage.bind(this));
  }
  
  private trackLogin(event: Event) {
    console.log(`Analytics: Login event at ${event.timestamp}`);
  }
  
  private trackMessage(event: Event) {
    console.log(`Analytics: Message event tracked`);
  }
}

// Usage: mediator coordinates cross-cutting concerns
const appMediator = new ApplicationMediator();
const auth = new AuthenticationService(appMediator);
const notifications = new NotificationService(appMediator);
const analytics = new AnalyticsService(appMediator);

auth.login('alice'); // All services react to the login event
```

The mediator pattern shines when coordination logic is complex and would otherwise be scattered across many components. By centralizing this logic, you gain a single place to understand, test, and modify interaction behavior. However, be cautious: the mediator can become a god object if it accumulates too much responsibility. Keep mediators focused on coordination within a bounded context.

## Worked example: Advanced air traffic control system

An airport has multiple airplanes that need to coordinate takeoff, landing, taxiing, and gate assignments. Without a mediator, every plane would need to communicate with every other plane — chaotic and dangerous. The control tower acts as a mediator, managing all coordination and enforcing safety rules.

This real-world scenario demonstrates how the mediator handles resource contention, priority queuing, and complex state transitions. The tower manages multiple runways, gates, and taxiways, ensuring safe separation and optimal flow.

```typescript
type PlaneStatus = 'approaching' | 'landing' | 'taxiing' | 'at_gate' | 'departing' | 'taking_off';
type Priority = 'emergency' | 'normal';

interface AirTrafficControl {
  requestLanding(plane: Airplane, priority: Priority): void;
  requestTakeoff(plane: Airplane): void;
  notifyLanded(plane: Airplane): void;
  notifyTakenOff(plane: Airplane): void;
}

class Airplane {
  private status: PlaneStatus = 'approaching';
  
  constructor(
    private flightNumber: string,
    private atc: AirTrafficControl
  ) {}
  
  getFlightNumber() {
    return this.flightNumber;
  }
  
  getStatus() {
    return this.status;
  }
  
  requestLanding(priority: Priority = 'normal') {
    console.log(`${this.flightNumber} requesting landing (${priority})`);
    this.atc.requestLanding(this, priority);
  }
  
  requestTakeoff() {
    console.log(`${this.flightNumber} requesting takeoff clearance`);
    this.status = 'departing';
    this.atc.requestTakeoff(this);
  }
  
  land() {
    console.log(`${this.flightNumber} is landing on the runway`);
    this.status = 'landing';
    setTimeout(() => {
      this.status = 'taxiing';
      console.log(`${this.flightNumber} has landed, now taxiing to gate`);
      this.atc.notifyLanded(this);
    }, 3000);
  }
  
  takeoff() {
    console.log(`${this.flightNumber} is taking off`);
    this.status = 'taking_off';
    setTimeout(() => {
      console.log(`${this.flightNumber} has departed`);
      this.atc.notifyTakenOff(this);
    }, 3000);
  }
  
  assignGate(gateNumber: number) {
    this.status = 'at_gate';
    console.log(`${this.flightNumber} assigned to gate ${gateNumber}`);
  }
}

interface LandingRequest {
  plane: Airplane;
  priority: Priority;
  timestamp: Date;
}

class AirportControlTower implements AirTrafficControl {
  private runways: Map<number, boolean> = new Map(); // runway -> isOccupied
  private gates: Set<number> = new Set(); // available gates
  private landingQueue: LandingRequest[] = [];
  private takeoffQueue: Airplane[] = [];
  
  constructor(runwayCount: number, gateCount: number) {
    // Initialize runways (all available)
    for (let i = 1; i <= runwayCount; i++) {
      this.runways.set(i, false);
    }
    
    // Initialize gates (all available)
    for (let i = 1; i <= gateCount; i++) {
      this.gates.add(i);
    }
  }
  
  requestLanding(plane: Airplane, priority: Priority) {
    const request: LandingRequest = { plane, priority, timestamp: new Date() };
    
    // Insert based on priority (emergency flights go first)
    if (priority === 'emergency') {
      this.landingQueue.unshift(request);
      console.log(`Tower: EMERGENCY LANDING for ${plane.getFlightNumber()} - prioritizing`);
    } else {
      this.landingQueue.push(request);
      console.log(`Tower: ${plane.getFlightNumber()} added to landing queue (position ${this.landingQueue.length})`);
    }
    
    this.processLandingQueue();
  }
  
  requestTakeoff(plane: Airplane) {
    this.takeoffQueue.push(plane);
    console.log(`Tower: ${plane.getFlightNumber()} added to takeoff queue (position ${this.takeoffQueue.length})`);
    this.processTakeoffQueue();
  }
  
  notifyLanded(plane: Airplane) {
    const runway = this.findOccupiedRunway();
    if (runway) {
      console.log(`Tower: Runway ${runway} is now clear`);
      this.runways.set(runway, false);
    }
    
    // Assign a gate
    const gate = this.assignGate(plane);
    if (gate) {
      plane.assignGate(gate);
    }
    
    // Process queues now that runway is free
    this.processLandingQueue();
    this.processTakeoffQueue();
  }
  
  notifyTakenOff(plane: Airplane) {
    const runway = this.findOccupiedRunway();
    if (runway) {
      console.log(`Tower: Runway ${runway} is now clear`);
      this.runways.set(runway, false);
    }
    
    // Process queues
    this.processLandingQueue();
    this.processTakeoffQueue();
  }
  
  private processLandingQueue() {
    if (this.landingQueue.length === 0) return;
    
    const availableRunway = this.findAvailableRunway();
    if (!availableRunway) {
      console.log('Tower: All runways busy, holding landing traffic');
      return;
    }
    
    const request = this.landingQueue.shift()!;
    this.runways.set(availableRunway, true);
    console.log(`Tower: Cleared ${request.plane.getFlightNumber()} to land on runway ${availableRunway}`);
    request.plane.land();
  }
  
  private processTakeoffQueue() {
    if (this.takeoffQueue.length === 0) return;
    
    // Landings have priority over takeoffs
    if (this.landingQueue.length > 0) {
      console.log('Tower: Holding departures, prioritizing arrivals');
      return;
    }
    
    const availableRunway = this.findAvailableRunway();
    if (!availableRunway) return;
    
    const plane = this.takeoffQueue.shift()!;
    this.runways.set(availableRunway, true);
    console.log(`Tower: Cleared ${plane.getFlightNumber()} for takeoff on runway ${availableRunway}`);
    plane.takeoff();
  }
  
  private findAvailableRunway(): number | null {
    for (const [runway, occupied] of this.runways) {
      if (!occupied) return runway;
    }
    return null;
  }
  
  private findOccupiedRunway(): number | null {
    for (const [runway, occupied] of this.runways) {
      if (occupied) return runway;
    }
    return null;
  }
  
  private assignGate(plane: Airplane): number | null {
    if (this.gates.size === 0) {
      console.log(`Tower: No gates available for ${plane.getFlightNumber()}`);
      return null;
    }
    const gate = this.gates.values().next().value;
    this.gates.delete(gate);
    return gate;
  }
  
  getStatus() {
    console.log(`\n=== AIRPORT STATUS ===`);
    console.log(`Runways available: ${Array.from(this.runways.entries()).filter(([_, busy]) => !busy).map(([num]) => num).join(', ') || 'None'}`);
    console.log(`Gates available: ${Array.from(this.gates).join(', ') || 'None'}`);
    console.log(`Landing queue: ${this.landingQueue.length} aircraft`);
    console.log(`Takeoff queue: ${this.takeoffQueue.length} aircraft`);
    console.log(`=====================\n`);
  }
}

// Usage: simulate busy airport operations
const tower = new AirportControlTower(2, 3); // 2 runways, 3 gates

const flight101 = new Airplane('AA101', tower);
const flight202 = new Airplane('UA202', tower);
const flight303 = new Airplane('DL303', tower);
const flight404 = new Airplane('SW404', tower);
const emergencyFlight = new Airplane('EMG999', tower);

// Normal operations
flight101.requestLanding();
flight202.requestLanding();
flight303.requestLanding();

// Emergency takes priority
setTimeout(() => {
  emergencyFlight.requestLanding('emergency');
  tower.getStatus();
}, 1000);

// Departures wait for arrivals
setTimeout(() => {
  flight404.requestTakeoff();
  tower.getStatus();
}, 2000);

setTimeout(() => tower.getStatus(), 8000);
```

This example illustrates several key mediator benefits:

1. **Centralized coordination**: All runway allocation, gate assignment, and priority logic lives in one place
2. **Resource management**: The tower manages shared resources (runways, gates) without planes needing to know about each other
3. **Priority handling**: Emergency flights can jump the queue without individual planes implementing priority logic
4. **Testability**: We can test the tower's coordination logic independently of airplane implementations
5. **Flexibility**: Adding new rules (like weather delays or maintenance windows) only requires changing the mediator

Without the mediator, each airplane would need references to all other airplanes, all runways, and all gates — a maintenance nightmare that scales poorly.

## Mediator vs Observer

| **Mediator** | **Observer** |
|--------------|--------------|
| Centralized communication | Distributed notification |
| Mediator knows about all participants | Subject doesn't know concrete observers |
| Many-to-many becomes many-to-one-to-many | One-to-many |
| Coordination logic lives in mediator | Observers react independently |

Use Mediator when objects need **complex, coordinated interaction**.
Use Observer when objects need **simple notification** of state changes.

## When to use it

Mediator justifies its cost when you face specific architectural pressures that simpler patterns can't address. Use it when you observe these conditions:

**Clear use cases:**
- **Complex many-to-many interactions**: When you have 5+ objects where each potentially needs to communicate with multiple others, and the interaction graph is dense rather than sparse. A dialog with 10 UI components where toggling any checkbox might affect validation rules for 3 text fields and enable/disable 2 buttons is a good candidate.
- **Centralized coordination rules**: When business logic dictates how objects should interact, and that logic doesn't naturally belong to any single participant. Air traffic control, workflow orchestration, and form validation with cross-field dependencies all benefit from a central coordinator.
- **Reusable components**: When components should work in different contexts with different coordination rules. UI widgets that can be assembled into different dialogs with different validation logic should delegate coordination to a mediator rather than hardcoding interactions.
- **Testing coordination independently**: When you need to test interaction logic separately from component implementations. A mediator lets you verify that "when user toggles checkbox A, fields B and C become disabled" without spinning up actual UI components.

**Anti-patterns and common pitfalls:**

**The "god object" mediator**: The most common failure mode is creating a mediator that knows too much and does too much. If your mediator handles user authentication, database transactions, UI coordination, and external API calls, you've created a god object that violates single responsibility. Keep mediators focused on coordination within a bounded context. Split large systems into multiple mediators, each responsible for coordinating one subsystem.

**Over-abstracting simple communication**: If two objects need to communicate and that communication is straightforward and unlikely to change, a direct reference is simpler than a mediator. Don't introduce a mediator for a button that always enables/disables one text field — that's over-engineering. Mediator pays off when coordination complexity exceeds a certain threshold.

**Mediator vs. tight coupling**: Ironically, mediators can create tight coupling if components are tightly bound to a specific mediator implementation. Use the mediator interface, not the concrete mediator class, in component constructors. Consider whether components should be mediator-agnostic and instead use an event bus or observer pattern.

**Scalability concerns**: As you add components, the mediator's `notify()` method can become a massive switch statement or if-else chain. Use event types or command patterns within the mediator to keep coordination logic maintainable. Consider breaking a monolithic mediator into specialized mediators (e.g., separate mediators for form validation vs. form submission).

**Circular dependencies**: The chicken-and-egg problem: the mediator needs references to components, but components need a reference to the mediator. Resolve this with two-phase construction (create all components with null mediator, create mediator with component references, inject mediator into components) or builder patterns.

**Don't use mediator when:**
- Communication is one-to-many and recipients don't need coordination — use Observer
- You have two objects with simple, direct interaction — use a direct reference
- Components are already decoupled via events and don't need active coordination
- The coordination logic naturally belongs to one participant — let that object own it
- You're adding indirection without reducing coupling or improving testability

## Key points

- **Mediator centralizes coordination logic** in a single object, transforming many-to-many communication into many-to-one-to-many. This reduces coupling from O(n²) potential references to O(n) references to the mediator.

- **Components communicate through the mediator**, not with each other directly. Each component holds a reference to the mediator interface and calls `notify(this, event)` when its state changes. The mediator decides which other components to update based on centralized rules.

- **Best for complex, coordinated interactions** where multiple objects must react to each other's state changes in ways that don't naturally belong to any single participant. Form validation with cross-field dependencies, multi-party communication systems, and resource schedulers are canonical use cases.

- **The mediator knows about participants**, which means adding new components often requires modifying the mediator. This is acceptable — the coupling is centralized and explicit rather than scattered and hidden. The trade-off is worthwhile when the alternative is a web of bidirectional dependencies.

- **Differs from Observer in coordination**: Observer is passive notification where observers independently react to subject changes. Mediator actively coordinates: it determines which components should change and in what order based on orchestration logic.

- **Risk of god objects is real**: Keep mediators focused on coordination within a bounded context. If your mediator handles business logic, persistence, UI coordination, and external communication, split it into multiple focused mediators or introduce layers of abstraction.

- **Complements other patterns**: Mediator often works alongside Command (to encapsulate requests sent through the mediator), Observer (mediator can use observer internally), and Facade (to present a simplified interface to the mediated subsystem).

- **Testing advantage**: You can verify coordination logic in isolation by mocking components or using test doubles. Test the mediator's decision-making separately from component implementations, then integration test the full system.

- **Common in UI frameworks**: Many GUI frameworks use mediator-like patterns for dialog coordination. The framework's event dispatcher or controller often acts as a mediator coordinating widget interactions.

- **Not a silver bullet**: Only introduce a mediator when direct references create maintenance problems. Two objects with simple interaction should communicate directly. The pattern's value comes from taming complexity, not from adding architectural purity.

## Go deeper

- [L23 Observer: Notifying Dependents of State Changes](./L23-observer-notifying-dependents-of-state-changes.md) — Mediator vs Observer comparison
- [S012](../../vault/research/design-patterns-under-pressure-low-level-system-design/01-sources/web/S012-pattern-language-recurring.md) — Patterns compose; Mediator and Observer often work together

---

*← [L27 Chain of Responsibility: Passing Requests Along a Chain](./L27-chain-of-responsibility-passing-requests-along-a-chain.md)* · *[L29 Iterator: Accessing Elements Sequentially](./L29-iterator-accessing-elements-sequentially.md) →*
