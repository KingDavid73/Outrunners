// Inlined in browser-core.js so the live game, route previews, and bots agree.
export function entersRough(car, dest, rough) {
  return !!rough && (car.q !== dest.q || car.r !== dest.r)
    && rough.some(hex => hex.q === dest.q && hex.r === dest.r);
}

export function roughHeat(car) {
  if (car.roughOff || car.wrecked || car.gear < 3) return 0;
  return car.mods?.grip ? 1 : 2;
}
