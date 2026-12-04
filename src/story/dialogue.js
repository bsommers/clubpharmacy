// Story text outside the levels' own intro/outro dialogue (ARCHITECTURE.md §10): the ending, between-stage tips and the
// store PA announcements. Pure data plus tiny deterministic pickers; no imports, no DOM, safe to load in node tests.
//
//   ENDING                    { title, lines[], signoff }      shown by the HUD ending screen
//   TIPS                      string[]                         one per stage-clear / game-over screen
//   PA_LINES                  { [levelId]: string[], any: string[] }   "ding-dong" store announcements, Pete-hijacked or not
//   GAMEOVER_QUIPS            string[]                         one line under GAME OVER
//   pickTip(n) / pickQuip(n)  deterministic choice by an integer (score, seed, level order...)
//   paLines(levelId)          that department's PA lines followed by the store-wide ones
//   paLine(levelId, n)        the n-th of those, wrapping
// Tone (docs/STORY.md): deadpan parody with a warm streak. Every name, brand and product is made up. Lines stay ≤ 90 characters.

export const ENDING = Object.freeze({
  title: 'THE SHIPMENT IS BACK!',
  lines: Object.freeze([
    'Lady Melanie finally gets her blood-pressure pills.',
    'She is extremely polite about the wait, which is somehow worse.',
    'Mams Club is safe, thanks to Ned the Pharmacist.',
  ]),
  signoff: 'Ned the Pharmacist will return, after a short consultation.',
});

export const TIPS = Object.freeze([
  'Patients are not enemies. Throw an Rx bag (RX) to cure them for big points.',
  'Out of Rx bags? The pharmacy refills one every 5 seconds until you hold 3.',
  'Three quick attacks make a combo. The third hit knocks shoppers down.',
  'Surrounded? SPECIAL spins and clears the crowd, at a small cost to your health.',
  'Change lanes (up/down) to dodge a charging cart. Charges only go straight.',
  'Rotisserie chicken heals. Free samples heal a little. Both are allowed on shift.',
  'Break carts, crates and displays for pickups. The store has insurance.',
  'ALLY calls in a friend once your assist meter is full. Super Colby never says no.',
  'Bosses wind up before a charge. That is your cue to change lanes.',
  'Jump, then attack, for a flying kick.',
  'Coughing patients spread germs. Cure them from a distance with a thrown Rx bag.',
  'The GO arrow means the aisle is clear. Keep moving right.',
  'A bag thrown at someone who cannot be cured still does damage. Save bags for patients.',
  'Coffee makes Ned faster for a few seconds. Cash is just points. Pills refill your Rx bags.',
  'Line cutters hate it when you take your time. Take your time.',
]);

export const GAMEOVER_QUIPS = Object.freeze([
  'Ned has taken a short, unscheduled break.',
  'Please hold. Your pharmacist is important to us.',
  'The line has grown. The line always grows.',
  'Even pharmacists need a lie-down sometimes.',
  'Pete is laughing over the PA. Do not let him have the last word.',
]);

// "Ding-dong." Store-wide lines, then each department's. Some are the real store PA, some are Pete after he grabbed the mic.
export const PA_LINES = Object.freeze({
  any: Object.freeze([
    'Attention shoppers: the pharmacy is open. The pharmacy is under siege, but open.',
    'Will the owner of a cart with forty pounds of pickles please return to it. It misses you.',
    'Reminder: membership cards must be shown at the door. Fists need not be shown at all.',
    'This is Perring Parkway Pete. The medicine truck is MINE. Have a nice shopping day.',
    'Clean-up on every aisle. Every single aisle.',
  ]),
  'l01-pharmacy': Object.freeze([
    'Now serving number 48. Now serving number 48. Number 48, we can see you.',
    'Flu shots are available at the pharmacy. Please do not sneeze on the pharmacist.',
  ]),
  'l02-main-store': Object.freeze([
    'Today only: 48-roll paper towels. Limit two per customer. Fighting is not a coupon.',
    'Electronics is on aisle 9. The shopper standing on aisle 9 is not for sale.',
  ]),
  'l03-cafe': Object.freeze([
    'The cafe has hot dogs for a dollar fifty. That price is a promise and a threat.',
    'Soda refills are free. Throwing the soda is not.',
  ]),
  'l04-tire-shop': Object.freeze([
    'Tire center customers, your car is ready. So is the man holding the lug nuts.',
    'Please stay behind the yellow line in the tire bays. Pete did not.',
  ]),
  'l05-specials': Object.freeze([
    'Fifty percent off pool floats. One hundred percent off manners in the clearance aisle.',
    'Garden gnomes are not weapons. Please put the garden gnome down.',
  ]),
  'l06-customer-service': Object.freeze([
    'No receipt? No problem. No patience? Big problem.',
    'Customer service is happy to help the next guest. The next guest is very loud.',
  ]),
  'l07-rotisserie': Object.freeze([
    'Fresh rotisserie chickens, four ninety-nine. Hot, ready, and in very high demand.',
    'Please take one chicken per family. A family is not a crowd of forty.',
  ]),
  'l08-bakery': Object.freeze([
    'The bakery has a fresh batch of muffins. Please eat them. Please stop throwing them.',
    'Sheet cakes are made to order. That order was not "launch it at the pharmacist".',
  ]),
  'l09-product-demos': Object.freeze([
    'Free samples in the demo space! One per customer. One. Per. Customer.',
    'Today\'s demo: the Slice-O-Matic. Do not try this at home, or here.',
  ]),
  'l10-christmas-trees': Object.freeze([
    'Fresh-cut trees in the outdoor lot. Wreaths are for doors, not for throwing.',
    'It is cold outside. The shoppers are colder.',
  ]),
  'l11-breakrooms': Object.freeze([
    'Employees only past this point. Whoever ate the labeled lunch: we know.',
    'The microwave is out of order. The breakroom is out of order. Everything is out of order.',
  ]),
  'l12-bathrooms': Object.freeze([
    'Wet floor in the restrooms. Mind your step. Mind your plunger.',
    'Please wash your hands. This is Pete. I washed mine of all of you.',
  ]),
  'l13-loading-docks': Object.freeze([
    'Receiving, dock three: the medicine truck is here. So is everyone else.',
    'This is Pete, live from the forklift. Come and get your shipment, pharmacist.',
  ]),
});

const at = (list, n) => list[((Math.trunc(Number(n) || 0) % list.length) + list.length) % list.length];
export const pickTip = (n) => at(TIPS, n);
export const pickQuip = (n) => at(GAMEOVER_QUIPS, n);
export const paLines = (levelId) => [...(PA_LINES[levelId] ?? []), ...PA_LINES.any];
export const paLine = (levelId, n) => at(paLines(levelId), n);
