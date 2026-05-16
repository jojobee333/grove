# Narrative — Options Fundamentals

## The Foundational Story

An option is a financial contract that grants the buyer a right without imposing an obligation. This asymmetry — rights for the buyer, obligation for the seller — is the defining feature that separates options from all other instruments. The buyer pays a premium to acquire this right; the seller collects the premium in exchange for accepting the obligation.

## What You're Actually Buying

When you buy an option, you're buying two things at once: *intrinsic value* (what the option would be worth if exercised right now) and *time value* (the probability-weighted possibility that the underlying will move further in your favor before expiry). An at-the-money option has zero intrinsic value and maximum time value. A deep in-the-money option has mostly intrinsic value and little time remaining. Understanding this decomposition is essential for every options decision.

## The Clock Always Ticks Against Buyers

Time is the options buyer's enemy and the options seller's friend. Every day that passes erodes the time value portion of an option's premium through theta decay. This decay is not linear — it accelerates as expiration approaches. An option with 60 days to expiry loses time value slowly; the same option with 7 days left bleeds value rapidly. This creates a structural advantage for option sellers and a structural cost for option buyers.

## Four Variables Drive Everything Else

The Greeks — delta, gamma, theta, vega — are not abstract mathematics. They are the control dials for an options position. Delta tells you how much money you make or lose per $1 move in the stock. Gamma tells you how fast your delta is changing. Theta tells you how much time decay costs you daily. Vega tells you how much your position benefits or suffers from changes in implied volatility. Mastering the Greeks means mastering options risk.

## Implied Volatility: The Market's Fear Gauge

Implied volatility is the single most important variable that pure buyers and sellers of options negotiate over. It cannot be observed directly — it is extracted from observed option prices by inverting the Black-Scholes model. When the market is fearful, options become expensive (high IV); when complacent, they become cheap (low IV). Knowing whether IV is high or low relative to historical norms is the starting point for every options trade.

## The Framework Leads Somewhere

These fundamentals are not ends in themselves. They are the vocabulary required to understand options strategies (why spreads reduce vega exposure, why iron condors benefit from theta), and ultimately to automate those strategies programmatically. Every principle here will appear again in the strategy and automation courses.