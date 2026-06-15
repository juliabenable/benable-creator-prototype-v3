# Benable Creator Prototype v3

iOS-style creator mobile prototype. The newest brand thank-you plays a
celebratory envelope-open takeover; the Campaigns → **Finished** tab is a
keepsake deck of every thank-you the creator has collected.

Standalone with seeded mock data; storage shape is intentionally
byte-compatible with the brand prototype (`benable.creatorActions.v3`) so a
later iteration can read real brand-sent thank-yous.

## What's new in v3

The **Finished** tab is now a **Keepsake Deck** (design-study direction D):

- **A stack of thank-yous** — the newest polaroid sits on top with the rest
  fanned behind it; a "N thank-yous" count and dots show the collection size.
- **Swipe / arrows / arrow keys** to flip through the deck.
- **Tap the front card** to flip it to the brand's private note (cards
  without a note simply don't offer the flip).
- **Campaign reference stays outside the card** — brand · campaign · date
  sits below the deck, never on the polaroid face.

Seeds five demo collabs from different brands so the multi-card collection is
real. `getFinishedCollabs()` reads them from the shared store; the takeover
plays the newest unseen one.

## What landed in v2 (still here)

The polaroid the creator receives now matches what the brand actually
composes & sends in `benable-brand-prototype-v23` (ported from its
`Postcards.jsx`):

- **Multi-photo layout** — all of the creator's campaign posts render as a
  single contained print (1), an offset "peek" (2), or a tilted pile (3+),
  instead of one cropped thumbnail.
- **True-aspect photos on a blurred backdrop** — photos sit at their real
  ratio over a blurred + scrimmed copy of the first photo, so faces and
  products are never cropped.
- **Die-cut wavy signer sticker** — a paper-cutout photo of the person who
  signed (read-only here; the creator only views it).
- **Personalized sign-off** — names the signer alongside the team.

The `postcard.signerAvatar` field and the `post.photos` array are the
brand-side shape (added after v4) that the creator app now reads.

## Dev
npm install && npm run dev

## Deploy
Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.
