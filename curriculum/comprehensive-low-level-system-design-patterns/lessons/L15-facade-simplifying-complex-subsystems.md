# Facade: Simplifying Complex Subsystems

**Module**: M03 · Structural Patterns: Managing Interface Boundaries  
**Type**: applied  
**Estimated time**: 60 minutes  
**Claim**: C3 from Strata synthesis

---

## The situation

You're working with a complex subsystem composed of many interdependent classes with intricate workflows. Common scenarios:

- **Video encoding pipeline**: Converting video formats requires coordinating codecs, audio mixing, bitrate adjustment, container formatting, and metadata extraction
- **Payment processing**: Charging a customer involves fraud detection, currency conversion, gateway communication, transaction logging, receipt generation, and analytics
- **Machine learning model deployment**: Serving predictions requires model loading, input preprocessing, batch inference, output postprocessing, caching, and monitoring

**The problem**: Every client that uses the subsystem must:
1. Understand the subsystem's internal structure (which classes exist, what they do)
2. Know the correct sequence of operations (call A before B, initialize C with the result of D)
3. Manage dependencies between subsystem components
4. Duplicate orchestration logic across every use case

Consider what happens without a facade:

```typescript
// Complex video encoding subsystem (10+ classes)
class VideoFile {
  constructor(public filename: string) {}
  getMetadata() { return { codec: 'h264', resolution: '1080p' }; }
}

class AudioFile {
  constructor(public filename: string) {}
  extract() { return 'audio_stream'; }
}

class CodecFactory {
  extractCodec(file: VideoFile): string {
    return file.getMetadata().codec;
  }
  
  getCodec(format: string): string {
    const map = { 'mp4': 'h264', 'webm': 'vp9', 'avi': 'mpeg4' };
    return map[format] || 'h264';
  }
}

class BitrateReader {
  read(filename: string, codec: string): Buffer {
    console.log(`Reading ${filename} with codec ${codec}`);
    return Buffer.from('video_data');
  }
  
  convert(buffer: Buffer, targetBitrate: number): Buffer {
    console.log(`Converting to ${targetBitrate} kbps`);
    return buffer;
  }
}

class AudioMixer {
  fix(audioStream: string, volume: number = 1.0): string {
    console.log(`Normalizing audio at volume ${volume}`);
    return audioStream + '_normalized';
  }
}

class VideoConverter {
  convert(buffer: Buffer, codec: string): Buffer {
    console.log(`Converting video to ${codec}`);
    return buffer;
  }
}

class ContainerFormatter {
  format(video: Buffer, audio: string, format: string): Buffer {
    console.log(`Packaging into ${format} container`);
    return Buffer.concat([video, Buffer.from(audio)]);
  }
}

// WITHOUT FACADE: Every client must orchestrate all these parts
function convertVideo(inputFile: string, outputFormat: string): Buffer {
  // Step 1: Load video file
  const videoFile = new VideoFile(inputFile);
  const audioFile = new AudioFile(inputFile);
  
  // Step 2: Detect source codec
  const codecFactory = new CodecFactory();
  const sourceCodec = codecFactory.extractCodec(videoFile);
  const targetCodec = codecFactory.getCodec(outputFormat);
  
  // Step 3: Read and convert bitrate
  const reader = new BitrateReader();
  const buffer = reader.read(inputFile, sourceCodec);
  const adjustedBuffer = reader.convert(buffer, 2000); // 2000 kbps
  
  // Step 4: Convert video
  const converter = new VideoConverter();
  const convertedVideo = converter.convert(adjustedBuffer, targetCodec);
  
  // Step 5: Extract and normalize audio
  const audioStream = audioFile.extract();
  const mixer = new AudioMixer();
  const normalizedAudio = mixer.fix(audioStream, 1.2);
  
  // Step 6: Package into container
  const formatter = new ContainerFormatter();
  return formatter.format(convertedVideo, normalizedAudio, outputFormat);
}

// This orchestration logic is DUPLICATED in every file that needs video conversion!
```

**Problems**:
1. **Complexity leak**: Clients must understand 7 subsystem classes and their interactions
2. **Duplication**: The 6-step workflow is copied everywhere
3. **Fragility**: If the workflow changes (e.g., add watermarking), every client breaks
4. **Coupling**: Clients depend on subsystem internals, not a stable interface

**The facade principle**: Hide subsystem complexity behind a single, simple interface that encapsulates the workflow.

## The approach

**Facade** provides a unified, simplified interface to a complex subsystem. It wraps orchestration logic, hides internal dependencies, and exposes only high-level operations.

### Pattern structure

```typescript
// Step 1: Define the facade with a simple interface
class VideoConversionFacade {
  // Subsystem components (hidden from clients)
  private codecFactory = new CodecFactory();
  private bitrateReader = new BitrateReader();
  private audioMixer = new AudioMixer();
  private videoConverter = new VideoConverter();
  private formatter = new ContainerFormatter();
  
  // Simple public interface
  convert(inputFile: string, outputFormat: string, options?: ConversionOptions): Buffer {
    const bitrate = options?.bitrate || 2000;
    const volume = options?.volume || 1.0;
    
    // Orchestrate subsystem (clients don't see this complexity)
    const videoFile = new VideoFile(inputFile);
    const audioFile = new AudioFile(inputFile);
    
    const sourceCodec = this.codecFactory.extractCodec(videoFile);
    const targetCodec = this.codecFactory.getCodec(outputFormat);
    
    const buffer = this.bitrateReader.read(inputFile, sourceCodec);
    const adjustedBuffer = this.bitrateReader.convert(buffer, bitrate);
    
    const convertedVideo = this.videoConverter.convert(adjustedBuffer, targetCodec);
    
    const audioStream = audioFile.extract();
    const normalizedAudio = this.audioMixer.fix(audioStream, volume);
    
    return this.formatter.format(convertedVideo, normalizedAudio, outputFormat);
  }
  
  // Convenience methods for common operations
  convertToMP4(inputFile: string): Buffer {
    return this.convert(inputFile, 'mp4');
  }
  
  convertToWeb(inputFile: string): { webm: Buffer; mp4: Buffer } {
    return {
      webm: this.convert(inputFile, 'webm', { bitrate: 1500 }),
      mp4: this.convert(inputFile, 'mp4', { bitrate: 1500 })
    };
  }
}

interface ConversionOptions {
  bitrate?: number;
  volume?: number;
}

// Step 2: Clients use the simple facade interface
const converter = new VideoConversionFacade();
const output = converter.convert('input.avi', 'mp4'); // Simple!
const webOutput = converter.convertToMP4('input.mov'); // Even simpler!
```

**Key insight**: The facade **doesn't hide** the subsystem—clients can still access individual classes if they need fine-grained control. The facade provides a convenient, high-level interface for common workflows.

## Worked example: Payment processing facade

A payment system coordinates multiple services: fraud detection, currency conversion, payment gateway communication, transaction logging, receipt generation, and analytics.

```typescript
// Complex subsystem (6+ services)
class FraudDetector {
  check(amount: number, customerId: string, cardFingerprint: string): FraudCheck {
    console.log(`[Fraud] Checking transaction for customer ${customerId}`);
    const riskScore = Math.random(); // Simplified
    return {
      approved: riskScore < 0.8,
      riskScore,
      reason: riskScore >= 0.8 ? 'High-risk pattern detected' : 'OK'
    };
  }
}

interface FraudCheck {
  approved: boolean;
  riskScore: number;
  reason: string;
}

class CurrencyConverter {
  convert(amount: number, fromCurrency: string, toCurrency: string): number {
    const rates: Record<string, number> = {
      'USD_EUR': 0.85,
      'EUR_USD': 1.18,
      'USD_GBP': 0.73
    };
    const rate = rates[`${fromCurrency}_${toCurrency}`] || 1.0;
    console.log(`[Currency] Converting ${amount} ${fromCurrency} -> ${toCurrency} (rate: ${rate})`);
    return amount * rate;
  }
}

class PaymentGateway {
  async charge(amount: number, currency: string, paymentMethod: PaymentMethod): Promise<ChargeResult> {
    console.log(`[Gateway] Charging ${amount} ${currency}`);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      success: true,
      transactionId: `txn_${Date.now()}`,
      amount,
      currency,
      timestamp: new Date()
    };
  }
}

interface ChargeResult {
  success: boolean;
  transactionId: string;
  amount: number;
  currency: string;
  timestamp: Date;
}

class TransactionLogger {
  log(transaction: Transaction): void {
    console.log('[Logger] Transaction logged:', JSON.stringify(transaction));
    // Write to database
  }
}

interface Transaction {
  id: string;
  customerId: string;
  amount: number;
  currency: string;
  status: 'approved' | 'declined' | 'pending';
  fraudScore: number;
  timestamp: Date;
}

class ReceiptGenerator {
  generate(transaction: Transaction, customerEmail: string): string {
    console.log(`[Receipt] Generating receipt for ${customerEmail}`);
    return `Receipt for ${transaction.id}: ${transaction.amount} ${transaction.currency}`;
  }
  
  async send(receipt: string, email: string): Promise<void> {
    console.log(`[Receipt] Sending to ${email}`);
    // Email service call
  }
}

class AnalyticsTracker {
  trackPayment(transaction: Transaction, metadata: Record<string, any>): void {
    console.log('[Analytics] Tracked:', { transaction, metadata });
    // Send to analytics platform
  }
}

interface PaymentMethod {
  type: 'card' | 'paypal' | 'bank_transfer';
  token: string;
  cardFingerprint?: string;
}

// WITHOUT FACADE: Clients must orchestrate all services
async function processPaymentTheHardWay(
  customerId: string,
  amount: number,
  currency: string,
  paymentMethod: PaymentMethod,
  customerEmail: string
): Promise<ChargeResult | null> {
  // Step 1: Fraud check
  const fraudDetector = new FraudDetector();
  const fraudCheck = fraudDetector.check(amount, customerId, paymentMethod.cardFingerprint || '');
  
  if (!fraudCheck.approved) {
    console.log('Payment declined: fraud');
    return null;
  }
  
  // Step 2: Convert currency if needed
  const converter = new CurrencyConverter();
  const amountUSD = currency !== 'USD' 
    ? converter.convert(amount, currency, 'USD')
    : amount;
  
  // Step 3: Charge payment
  const gateway = new PaymentGateway();
  const result = await gateway.charge(amountUSD, 'USD', paymentMethod);
  
  if (!result.success) {
    return null;
  }
  
  // Step 4: Log transaction
  const logger = new TransactionLogger();
  logger.log({
    id: result.transactionId,
    customerId,
    amount: result.amount,
    currency: result.currency,
    status: 'approved',
    fraudScore: fraudCheck.riskScore,
    timestamp: result.timestamp
  });
  
  // Step 5: Generate and send receipt
  const receiptGen = new ReceiptGenerator();
  const receipt = receiptGen.generate({
    id: result.transactionId,
    customerId,
    amount: result.amount,
    currency: result.currency,
    status: 'approved',
    fraudScore: fraudCheck.riskScore,
    timestamp: result.timestamp
  }, customerEmail);
  await receiptGen.send(receipt, customerEmail);
  
  // Step 6: Track analytics
  const analytics = new AnalyticsTracker();
  analytics.trackPayment({
    id: result.transactionId,
    customerId,
    amount: result.amount,
    currency: result.currency,
    status: 'approved',
    fraudScore: fraudCheck.riskScore,
    timestamp: result.timestamp
  }, { originalCurrency: currency, originalAmount: amount });
  
  return result;
}
```

**Solution: Payment processing facade**

```typescript
class PaymentProcessingFacade {
  private fraudDetector = new FraudDetector();
  private currencyConverter = new CurrencyConverter();
  private gateway = new PaymentGateway();
  private logger = new TransactionLogger();
  private receiptGenerator = new ReceiptGenerator();
  private analytics = new AnalyticsTracker();
  
  async processPayment(request: PaymentRequest): Promise<PaymentResult> {
    // Step 1: Fraud detection
    const fraudCheck = this.fraudDetector.check(
      request.amount,
      request.customerId,
      request.paymentMethod.cardFingerprint || ''
    );
    
    if (!fraudCheck.approved) {
      return {
        success: false,
        error: `Payment declined: ${fraudCheck.reason}`,
        fraudScore: fraudCheck.riskScore
      };
    }
    
    // Step 2: Currency conversion
    const amountUSD = request.currency !== 'USD'
      ? this.currencyConverter.convert(request.amount, request.currency, 'USD')
      : request.amount;
    
    // Step 3: Charge payment
    const chargeResult = await this.gateway.charge(amountUSD, 'USD', request.paymentMethod);
    
    if (!chargeResult.success) {
      return { success: false, error: 'Payment gateway declined' };
    }
    
    // Step 4: Log transaction
    const transaction: Transaction = {
      id: chargeResult.transactionId,
      customerId: request.customerId,
      amount: chargeResult.amount,
      currency: chargeResult.currency,
      status: 'approved',
      fraudScore: fraudCheck.riskScore,
      timestamp: chargeResult.timestamp
    };
    this.logger.log(transaction);
    
    // Step 5: Send receipt
    const receipt = this.receiptGenerator.generate(transaction, request.customerEmail);
    await this.receiptGenerator.send(receipt, request.customerEmail);
    
    // Step 6: Track analytics
    this.analytics.trackPayment(transaction, {
      originalCurrency: request.currency,
      originalAmount: request.amount
    });
    
    return {
      success: true,
      transactionId: chargeResult.transactionId,
      amount: chargeResult.amount,
      currency: chargeResult.currency
    };
  }
  
  // Convenience method for refunds
  async refundPayment(transactionId: string, amount?: number): Promise<PaymentResult> {
    // Orchestrate refund workflow (simplified)
    console.log(`[Facade] Processing refund for ${transactionId}`);
    return { success: true, transactionId, amount: amount || 0, currency: 'USD' };
  }
}

interface PaymentRequest {
  customerId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  customerEmail: string;
}

interface PaymentResult {
  success: boolean;
  transactionId?: string;
  amount?: number;
  currency?: string;
  error?: string;
  fraudScore?: number;
}

// Usage: Simple, one-line payment processing
const paymentProcessor = new PaymentProcessingFacade();

const result = await paymentProcessor.processPayment({
  customerId: 'cust_123',
  amount: 99.99,
  currency: 'EUR',
  paymentMethod: {
    type: 'card',
    token: 'tok_visa',
    cardFingerprint: 'fp_abc123'
  },
  customerEmail: 'customer@example.com'
});

console.log(result.success ? 'Payment succeeded!' : `Failed: ${result.error}`);
```

**Result**: Clients call `processPayment()` without knowing about fraud detection, currency conversion, logging, receipts, or analytics. The facade orchestrates everything.

## Worked example: Home automation system

A smart home system controls lights, thermostats, security cameras, door locks, and entertainment systems. Each subsystem has its own API.

```typescript
// Complex subsystem (5+ device types)
class LightingSystem {
  turnOn(room: string, brightness: number = 100): void {
    console.log(`[Lights] ${room} lights ON at ${brightness}%`);
  }
  
  turnOff(room: string): void {
    console.log(`[Lights] ${room} lights OFF`);
  }
  
  setColor(room: string, color: string): void {
    console.log(`[Lights] ${room} color set to ${color}`);
  }
}

class ThermostatSystem {
  setTemperature(zone: string, temp: number): void {
    console.log(`[Thermostat] ${zone} temperature set to ${temp}°F`);
  }
  
  setMode(zone: string, mode: 'heat' | 'cool' | 'auto'): void {
    console.log(`[Thermostat] ${zone} mode set to ${mode}`);
  }
}

class SecuritySystem {
  arm(): void {
    console.log('[Security] System armed');
  }
  
  disarm(): void {
    console.log('[Security] System disarmed');
  }
  
  lockDoors(): void {
    console.log('[Security] All doors locked');
  }
  
  unlockDoors(): void {
    console.log('[Security] All doors unlocked');
  }
}

class EntertainmentSystem {
  turnOnTV(): void {
    console.log('[Entertainment] TV ON');
  }
  
  turnOffTV(): void {
    console.log('[Entertainment] TV OFF');
  }
  
  setVolume(level: number): void {
    console.log(`[Entertainment] Volume set to ${level}`);
  }
}

class WindowBlinds {
  open(room: string): void {
    console.log(`[Blinds] ${room} blinds opened`);
  }
  
  close(room: string): void {
    console.log(`[Blinds] ${room} blinds closed`);
  }
}

// Facade: Simplify common scenarios
class HomeAutomationFacade {
  private lights = new LightingSystem();
  private thermostat = new ThermostatSystem();
  private security = new SecuritySystem();
  private entertainment = new EntertainmentSystem();
  private blinds = new WindowBlinds();
  
  // Scenario: Leaving home
  leaveHome(): void {
    console.log('=== Activating "Leave Home" mode ===');
    this.lights.turnOff('living_room');
    this.lights.turnOff('bedroom');
    this.lights.turnOff('kitchen');
    this.thermostat.setTemperature('main', 62); // Energy saving
    this.thermostat.setMode('main', 'auto');
    this.security.lockDoors();
    this.security.arm();
    this.entertainment.turnOffTV();
    this.blinds.close('living_room');
  }
  
  // Scenario: Arriving home
  arriveHome(): void {
    console.log('=== Activating "Arrive Home" mode ===');
    this.security.disarm();
    this.security.unlockDoors();
    this.lights.turnOn('living_room', 70);
    this.lights.turnOn('kitchen', 100);
    this.thermostat.setTemperature('main', 72);
    this.thermostat.setMode('main', 'auto');
    this.blinds.open('living_room');
  }
  
  // Scenario: Movie night
  movieNight(): void {
    console.log('=== Activating "Movie Night" mode ===');
    this.lights.turnOn('living_room', 20); // Dim lights
    this.lights.setColor('living_room', 'warm_white');
    this.entertainment.turnOnTV();
    this.entertainment.setVolume(30);
    this.blinds.close('living_room');
  }
  
  // Scenario: Bedtime
  bedtime(): void {
    console.log('=== Activating "Bedtime" mode ===');
    this.lights.turnOff('living_room');
    this.lights.turnOff('kitchen');
    this.lights.turnOn('bedroom', 10); // Night light
    this.thermostat.setTemperature('main', 68);
    this.security.lockDoors();
    this.security.arm();
    this.entertainment.turnOffTV();
    this.blinds.close('bedroom');
  }
}

// Usage: One method call instead of 10+
const home = new HomeAutomationFacade();

home.leaveHome(); // Orchestrates 8 operations
home.arriveHome(); // Orchestrates 6 operations
home.movieNight(); // Orchestrates 5 operations
home.bedtime(); // Orchestrates 8 operations
```

**Result**: Common workflows (leaving home, movie night) are one-line operations instead of manually coordinating 5-10 subsystems.

## When to use it

**Use Facade when:**

1. **Subsystem is complex** with many interdependent classes and intricate workflows
2. **Common use cases exist** that always follow the same orchestration pattern
3. **You want to decouple clients** from subsystem internals (subsystem can evolve without breaking clients)
4. **Subsystem API is poorly designed** or unstable, and you want a stable wrapper

**Red flags indicating you need a facade:**

- Clients duplicate the same multi-step workflow in multiple places
- New developers struggle to use the subsystem ("Where do I even start?")
- Subsystem changes ripple through many client files
- You find yourself writing documentation that says "First call A, then B, then C..."

**Don't use Facade if:**

- **Subsystem is already simple** (1-2 classes with clear interfaces)
- **Clients need fine-grained control** and don't follow common workflows
- **The facade becomes a god object** that does too much (breaks Single Responsibility Principle)

**When facades become anti-patterns:**

- **God facade**: The facade grows to hundreds of lines and becomes a maintenance nightmare
- **Leaky abstraction**: The facade exposes subsystem types in its interface (defeats the purpose)
- **Premature simplification**: You build a facade for a subsystem that isn't actually complex

## Key points

- Facade simplifies a complex subsystem by providing a unified, high-level interface
- Hides orchestration logic and subsystem dependencies from clients
- Reduces coupling: clients depend on the facade, not subsystem internals
- Essential for complex workflows (payments, video encoding, home automation) with common use cases
- Becomes an anti-pattern when the subsystem is simple, clients need fine-grained control, or the facade grows into a god object

## Go deeper

- **Gang of Four Design Patterns**: Facade pattern (classic reference)
- **Strata claim C3**: Structural patterns manage boundaries by simplifying interfaces
- **Service Layer** (L34): Application-level facade over business logic
- **Adapter vs. Facade**: Adapter translates interfaces (focus on compatibility), Facade simplifies interfaces (focus on usability)

---

*← [L14 Bridge: Separating Abstraction from Implementation](./L14-bridge-separating-abstraction-from-implementation.md)* · *[L16 Decorator: Extending Behavior Without Modification](./L16-decorator-extending-behavior-without-modification.md) →*
