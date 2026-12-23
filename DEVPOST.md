# WearWise AI — Try-On Commerce

**Draft only. Live verification outstanding.**

A saved look can lead to a shopping list full of things you already own. WearWise lets you select one piece, compare new and secondhand alternatives, and see how a confirmed wardrobe substitute changes what you need to spend.

Built from scratch with Next.js, TypeScript, Zod and Sharp. The server implements AgentRouter vision with Groq fallback. You can also tag garments locally. A transparent score compares style, color, cut and pattern. Your spending cap, condition preference and confirmed wardrobe determine Buy, Thrift, Recreate or Skip.

For virtual try-on, the Clothsy HTTP adapter uploads the two approved images separately, creates a consented generation with an idempotency key and polls for an AI-labeled preview. It does not estimate size or guarantee fit.

The included wardrobe, inventory, prices and illustrated looks are examples. Browser and HTTP tests use simulated provider responses. Live detection, actual Clothsy results, elapsed time, public testing access and the recorded demo remain unverified. Add only confirmed evidence and verified links before submitting.
