# Layered Architecture: Technical Responsibility Slicing

**Module**: M02 · Monolithic and Layered Architectures
**Type**: core
**Estimated time**: 25 minutes
**Claim**: C6 from Strata synthesis

---

## The core idea

Layered (n-tier) architecture organizes systems **horizontally by technical responsibility** rather than business capability. The classic three-tier model separates:

1. **Presentation layer** (UI): Handles user interaction, displays data, captures input
2. **Business logic layer** (domain logic): Implements business rules, processes data, enforces constraints
3. **Data access layer** (persistence): Manages database interactions, queries, updates

Each layer has a specific technical responsibility and depends only on layers below it (strict layering discipline). This enables **clear separation of technical concerns** but **couples all layers in deployment** and makes business capability changes ripple across multiple layers.

Martin Fowler describes this as one of the most common ways to modularize information-rich programs—you slice the system by *what it's made of* (UI technology, business rules, database) rather than *what it does* (user management, order processing, payment).

## Why it matters

Layered architecture answers a specific organizational and technical question: **"How do we separate technical concerns so specialists can work in their domains?"**

This matters when:
- You have specialized teams (frontend developers, backend developers, DBAs)
- Technical concerns change at different rates (UI frameworks evolve faster than business rules)
- You want to enforce architecture discipline (presentation layer can't directly query database)

Understanding layered architecture's tradeoff helps you recognize when it's appropriate:
- **Appropriate**: Traditional business applications with clear UI/logic/data separation, teams organized by technical specialty
- **Not appropriate**: Systems needing frequent independent deployment of business capabilities (microservices better), systems where business logic is minimal (simpler patterns better)

## A concrete example

**Scenario: Employee management system with layered architecture**

**Presentation Layer** (`EmployeeController.cs`):
```csharp
public class EmployeeController : Controller {
    private IEmployeeService _employeeService;
    
    public ActionResult GetEmployee(int id) {
        var employee = _employeeService.GetById(id);
        return View(employee); // Render UI with employee data
    }
    
    public ActionResult UpdateSalary(int id, decimal newSalary) {
        _employeeService.UpdateSalary(id, newSalary);
        return RedirectToAction("GetEmployee", new { id });
    }
}
```
*Responsibility: Handle HTTP requests, render views, no business logic*

---

**Business Logic Layer** (`EmployeeService.cs`):
```csharp
public class EmployeeService : IEmployeeService {
    private IEmployeeRepository _repo;
    
    public void UpdateSalary(int id, decimal newSalary) {
        var employee = _repo.GetById(id);
        
        // Business rule: salary increases limited to 20%
        if (newSalary > employee.Salary * 1.20m) {
            throw new BusinessRuleException("Salary increase exceeds 20% limit");
        }
        
        employee.Salary = newSalary;
        employee.LastModified = DateTime.Now;
        _repo.Save(employee);
    }
}
```
*Responsibility: Enforce business rules, coordinate data access, no UI or database logic*

---

**Data Access Layer** (`EmployeeRepository.cs`):
```csharp
public class EmployeeRepository : IEmployeeRepository {
    private DbContext _context;
    
    public Employee GetById(int id) {
        return _context.Employees
            .Include(e => e.Department)
            .FirstOrDefault(e => e.Id == id);
    }
    
    public void Save(Employee employee) {
        _context.Employees.Update(employee);
        _context.SaveChanges();
    }
}
```
*Responsibility: Database queries, ORM mapping, no business rules*

---

**The vertical ripple effect**:

Now imagine a new requirement: "Add employee bonus calculation based on department performance."

- **Presentation layer** change: New UI form field for bonus, new view to display bonus
- **Business logic layer** change: New `CalculateBonus()` method with bonus calculation rules
- **Data access layer** change: New `Bonus` column in database, update repository to persist it

**One business capability change touches all three layers.** This is layered architecture's core tradeoff: technical separation at the cost of business capability coupling.

Contrast with **microservices** (vertical slicing): An "Employee Service" would own UI, logic, and data for all employee-related capabilities. Adding bonus functionality touches one service only.

## Key points

- **Layered architecture slices horizontally by technical responsibility** (UI, logic, data), not vertically by business capability (employees, orders, payments)
- **This enables specialist teams and technical separation** but creates vertical ripple effect—business changes touch multiple layers
- **Strict layering discipline means dependencies flow downward**—presentation depends on business logic, business logic depends on data access, never the reverse
- **When appropriate**: Information-rich applications with clear technical layer boundaries, teams organized by technical specialty, less frequent business capability changes. **When not**: Systems needing independent deployment of business capabilities (prefer microservices' vertical slicing)

## Go deeper

- [S003: Martin Fowler Architecture Guide](../../research/architectural-styles-for-software-systems/01-sources/web/S003-martin-fowler-architecture-guide.md) — Foundational layering patterns and discipline
- [S002: Microsoft Azure Architecture Styles](../../research/architectural-styles-for-software-systems/01-sources/web/S002-microsoft-azure-architecture-styles.md) — N-tier architecture characteristics and tradeoffs

---

*← [Previous lesson](./L02-context-dependent-architecture-selection.md)* · *[Next lesson](./L04-microservices-organizational-maturity-prerequisites.md) →*
