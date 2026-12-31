// add words here to teach the app new categories
const KEYWORDS: Record<string, string[]> = {
  Shirt: ["shirt", "t-shirt", "tshirt", "tee", "jersey", "polo", "baju"],
  Shoes: ["shoe", "shoes", "sneaker", "sneakers", "boot", "boots", "sandal", "sandals", "slipper", "kasut"],
  Lanyard: ["lanyard", "lanyards", "tali"],
  Hoodie: ["hoodie", "sweater", "sweatshirt", "jacket"],
  Cap: ["cap", "hat", "topi"],
  Bag: ["bag", "tote", "backpack", "pouch", "beg"],
  Bottle: ["bottle", "tumbler", "botol"],
  Accessory: ["keychain", "badge", "pin", "sticker", "wristband"],
};

export function detectCategory(text: string) {
  const input = text.trim().toLowerCase();
  const words = input.split(/[^a-z-]+/);
  const match = Object.keys(KEYWORDS).find(
    (name) => name.toLowerCase() === input || KEYWORDS[name].some((word) => words.includes(word))
  );
  if (match) return match;
  return input ? input[0].toUpperCase() + input.slice(1) : "";
}
