# Client-Server Architecture: Centralization Tradeoffs

**Module**: M04 · Scalability and Performance Patterns
**Type**: core
**Estimated time**: 25 minutes
**Claim**: C7 from Strata synthesis

---

## The core idea

Client-server architecture separates systems into **client components** (handle user interaction, send requests) and **server components** (provide services, manage data), with synchronous request-response communication.

This centralization enables **easier resource management and access control** (one server to update, one place to enforce security policies) but creates **server as single point of failure and performance bottleneck** (all requests funnel through server, server capacity limits system scale).

The pattern: clients are thin (lightweight apps, browsers) and servers are thick (hold business logic, data, shared resources). This asymmetry is both client-server's strength (centralized updates) and weakness (centralized bottleneck).

## Why it matters

Client-server is the **foundational pattern** for understanding distributed systems. Most web applications, mobile apps, and database systems use client-server model. Before microservices, before event-driven architectures, there was client-server.

Understanding client-server's centralization tradeoff helps you recognize:
- **When centralization is appropriate** (resource sharing, access control, centralized updates more important than scalability)
- **When centralization becomes a problem** (server bottleneck limits scale, single point of failure unacceptable)
- **How to evolve beyond client-server** (replicate servers, add load balancers, eventually move to microservices if scaling needs demand it)

For many systems, client-server with server replication and load balancing is the correct long-term architecture—not every system needs microservices' distributed complexity.

## A concrete example

**Traditional web application: E-commerce site**

### Client Side (Web Browser)
```javascript
// Thin client - just displays data and sends requests
async function loadProductCatalog() {
    const response = await fetch('/api/products'); // Request to server
    const products = await response.json();
    displayProducts(products); // Render UI
}

async function addToCart(productId) {
    await fetch('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ productId })
    });
    showNotification('Added to cart');
}
```
**Client responsibilities**: Display UI, capture user input, send requests to server, render server responses
**What client does NOT do**: Business logic, data validation, database access, security enforcement

---

### Server Side (Node.js/Express)
```javascript
// Thick server - holds business logic, data, shared resources
app.get('/api/products', async (req, res) => {
    // Query database (centralized data)
    const products = await db.query('SELECT * FROM products WHERE in_stock = true');
    
    // Apply business logic (pricing rules, inventory checks)
    const enrichedProducts = products.map(p => ({
        ...p,
        discountedPrice: applySeasonalDiscount(p.price),
        availableQuantity: checkInventory(p.id)
    }));
    
    res.json(enrichedProducts);
});

app.post('/api/cart', authenticate, async (req, res) => {
    const { productId } = req.body;
    const userId = req.user.id;
    
    // Centralized access control - server enforces security
    if (!canAddToCart(userId, productId)) {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    // Centralized data - all cart state in server database
    await db.query('INSERT INTO cart_items (user_id, product_id) VALUES (?, ?)', [userId, productId]);
    res.json({ success: true });
});
```
**Server responsibilities**: Enforce security, execute business logic, manage database, serve as single source of truth
**What server controls**: All data, all business rules, access policies

---

### The Centralization Tradeoff in Action

**Benefit: Easier updates**
- Bug fix in discount calculation? Update server code once, all clients get fix immediately (next request)
- No need to push updates to thousands of client devices
- Server upgrade doesn't require client upgrade (as long as API stays compatible)

**Benefit: Centralized access control**
- Server enforces "only cart owner can add to cart" rule
- Clients can't bypass security—server is authoritative
- One place to audit access logs

**Cost: Server bottleneck**
- Black Friday traffic spike: 10,000 concurrent requests → server CPU/memory saturated
- All requests queue at server → slow response times for all users
- **Solution**: Replicate server horizontally (10 server instances behind load balancer), but adds operational complexity

**Cost: Single point of failure**
- Server crashes → entire system down (no clients can load products, add to cart, check out)
- **Solution**: Server replication + health checks + automatic failover, but adds cost and complexity

---

## Contrast with peer-to-peer (P2P)

In **peer-to-peer** architecture, all nodes are equivalent—each node is both client and server. Examples: BitTorrent, blockchain networks.

**P2P characteristics**:
- **No central server**: Nodes communicate directly with each other
- **Scales by adding peers**: Each new node adds both demand AND capacity (contrast with client-server where each new client adds demand but not capacity)
- **Resilient to node failure**: No single point of failure (lose one peer, others continue)

**P2P tradeoffs**:
- **Pro**: Decentralized resilience, scales well for content distribution
- **Con**: Harder to enforce access control (no central authority), data consistency challenges (distributed state), complex coordination (consensus algorithms)

**When to use P2P**: Content distribution at massive scale (BitTorrent), decentralized trust systems (blockchain), systems where centralized control is unacceptable

**When to use client-server**: Most business applications requiring centralized control, access policies, and data consistency

## Key points

- **Client-server separates presentation (client) from logic/data (server) with synchronous request-response**—clients are thin, servers are thick
- **Centralization enables easier updates, maintenance, and access control**—one server to update, one place to enforce security, centralized audit logs
- **Centralization creates server as bottleneck and single point of failure**—all requests funnel through server, server capacity limits system scale, server crash takes down system
- **Modern mitigation**: Server replication + load balancing addresses bottleneck and failure concerns but adds operational complexity—still fundamentally client-server, just multiple servers
- **P2P is alternative for decentralized use cases** (content distribution, blockchain), but client-server remains correct choice for most business applications needing centralized control

## Go deeper

- [S007: Wikipedia Client-Server Model](../../research/architectural-styles-for-software-systems/01-sources/web/S007-wikipedia-client-server.md) — Foundational client-server characteristics and comparison to P2P
- [S002: Microsoft Azure Architecture Styles](../../research/architectural-styles-for-software-systems/01-sources/web/S002-microsoft-azure-architecture-styles.md) — N-tier architecture as modern client-server evolution

---

*← [Previous lesson](./L05-scalability-requirements-driving-architecture-selection.md)* · *[Next lesson](./L07-acid-vs-base-consistency-models.md) →*
