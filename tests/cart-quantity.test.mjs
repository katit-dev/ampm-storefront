import assert from "node:assert/strict";
import { test } from "node:test";
import { createStore } from "jotai";
import { addToCartAtom, cartItemsAtom } from "../src/stores/cartStore.ts";

test("adding a selected quantity adds to the existing cart instead of replacing it", () => {
  const store = createStore();
  store.set(cartItemsAtom, [{ productId: "AMS001", quantity: 2 }]);
  store.set(addToCartAtom, { productId: "AMS001", quantity: 3 });
  assert.deepEqual(store.get(cartItemsAtom), [{ productId: "AMS001", quantity: 5 }]);
  store.set(addToCartAtom, "AMS001");
  assert.equal(store.get(cartItemsAtom)[0].quantity, 6);
});

test("invalid quantities cannot create a cart item", () => {
  const store = createStore();
  store.set(cartItemsAtom, []);
  for (const quantity of [0, -1, 1.5, Infinity, NaN]) store.set(addToCartAtom, { productId: "AMS001", quantity });
  assert.deepEqual(store.get(cartItemsAtom), []);
});
