# Rolling — Managing Active Income Positions

**Module**: M02 · Income Strategies  
**Type**: applied  
**Estimated time**: 20 minutes  
**Claims**: CLAIM-S02

---

## Think of it this way

Rolling is like refinancing your mortgage. Your current loan (option) has terms you're not thrilled about — maybe the interest rate changed, maybe the payments are too high. You don't default (close and accept the full loss). Instead, you refinance: close out the old terms and open new ones that better fit your current situation.

Like refinancing, rolling makes sense when the new terms are genuinely better (you receive a credit, your thesis still holds). It does not make sense when you're just rolling because you hate accepting a loss — that's emotional refinancing, and it usually makes things worse.

---

## The core idea

Options traders rarely just open positions and wait passively. Most active income traders manage their positions during the life of the contract. "Rolling" means closing your current option position and opening a new one — typically at a different expiration, different strike, or both — to extend income collection, manage risk, or avoid unwanted assignment.

Rolling is not always the right answer. It is a tool, not a reflex.

## What rolling means mechanically

A roll is a two-transaction operation done simultaneously (or nearly so):

1. **Close the current position**: buy back the option you sold (buy-to-close)
2. **Open the new position**: sell a new option with different parameters (sell-to-open)

The combination is often executed as a single spread order to minimize slippage and ensure both legs fill at the same time.

## Types of rolls

**Roll out** (time roll) — extend to a later expiration at the same strike:
- Close the current $27 call expiring this Friday
- Open a new $27 call expiring next month
- Use case: your covered call is about to expire worthless — instead of letting it expire and re-entering, roll forward to keep collecting premium without gaps
- Debit or credit: typically a small net credit if the new option is worth more than the cost to close

**Roll up** (strike adjustment, for covered calls):
- Close the current $27 call
- Open a new $30 call (higher strike)
- Use case: stock has risen to $28 and you want to allow more upside while still collecting income
- Typically a net debit (you pay to move the strike up)

**Roll down** (strike adjustment, for puts):
- Close the current $170 put
- Open a new $165 put (lower strike)
- Use case: stock fell to $168 and you want to reduce assignment risk by lowering the strike
- Typically a net debit

**Roll out and up/down** (combined):
- Change both expiration and strike simultaneously
- More flexibility; often done to "repair" a position that has moved against you

## When to roll vs. when to close

Rolling is **not** always optimal. Ask these questions before rolling:

1. **Are you collecting net credit?** A defensive roll for a net debit means you are paying to extend a losing position. The position may be better closed entirely and re-evaluated.
2. **Has your thesis changed?** If you sold a covered call because you were neutral-to-bullish and now the stock has broken out strongly, rolling up and out still caps your upside. Consider whether you should just let assignment happen and redeploy capital.
3. **Are you chasing losses?** Rolling repeatedly on a position that keeps going against you is a common trap. Define your maximum loss at entry and stick to it.

The simple rule: **roll when you are collecting a meaningful credit and your thesis still holds. Close when your thesis has changed or rolling is a net debit.**

## Common beginner mistakes

**Mistake 1 — Rolling a losing position for a net debit to "repair" it**  
You sold a put at $180. The stock dropped to $160 and the put is now deep ITM. You roll down and out — but the new position requires you to pay a net debit to do so. You've just locked in a realized loss AND committed more capital to the same thesis that just failed. Rolling losing positions for a net debit is loss-chasing in disguise.

**Mistake 2 — Rolling indefinitely without a maximum-loss rule**  
Some traders roll a position 4, 5, even 6 times without ever accepting a loss. Each roll extends the pain and ties up capital. Before entering *any* income position, define: "I will close this position for a loss if the credit I've received is offset by a loss equal to [2×, 3×, etc.]." When you hit that threshold, close — don't roll.

**Mistake 3 — Automating rolls without checking for net credit**  
In automated systems, a naive roll rule ("roll if delta > 0.70") can trigger a net-debit roll automatically. Always add a credit check to the roll logic: only execute the roll if the net credit received is above a minimum threshold (e.g., $0.10 or more). Rolling for a $0.02 credit is almost never worth the commissions.

---

## Rolling in an automated system

Automated covered call and cash-secured put systems must encode rolling rules explicitly:

```python
# Example roll decision logic (pseudocode)
if days_to_expiry <= 7 and option_value < 0.10:
    # Option is nearly worthless — roll forward to collect more premium
    roll_out(current_position, new_expiry=next_monthly)
elif delta > 0.70:
    # Option is deep ITM — consider rolling up-and-out to manage assignment risk
    roll_up_and_out(current_position, new_strike=current_strike + 3, new_expiry=next_monthly)
```

The key: encode your rolling criteria before deploying. Ad hoc rolling decisions made under pressure tend to be poor.

## Key points

- Rolling = close current option + open new option (different strike and/or expiration)
- Roll out: same strike, later date — extend premium collection
- Roll up/down: adjust strike to manage risk or give position more room
- Roll only when collecting a net credit and thesis still holds; close when thesis has changed
- Automated systems must encode explicit rolling rules before deployment — not discretionary

---

*[← Previous lesson: The Cash-Secured Put](./L05-cash-secured-put.md)*  
*[Next lesson: Vertical Spreads →](./L07-vertical-spreads.md)*

## The Central Insight

This lesson identifies the primary decision pattern and shows how to apply it reliably under real constraints.

## Example with edge case

A baseline scenario may appear correct, but boundary conditions usually reveal hidden risk. Test one edge case and document the safe fallback behavior.

## Limitations and uncertainty

Guidance in this lesson is context-dependent. Team maturity, risk tolerance, and operational constraints can change the best choice.

## Source Evidence Trail

- [Research report](../../../research/options-strategies/04-output/report.md) [S001] [S002]

Evidence notes: [S001] [S002] [S003].