await import('./starter-set-cards.mjs');
// Several sheets borrow styling from earlier sets. Build in dependency order.
for(const file of ['starter-kit','build-combat','build-expansion','build-focus','build-dual','build-stompy','build-signatures','build-exceptions','build-reference','build-tabletop','build-rulebook'])await import('./'+file+'.mjs');
await import('./build-pieces.mjs');
