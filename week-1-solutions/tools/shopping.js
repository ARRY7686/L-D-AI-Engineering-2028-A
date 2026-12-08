// Assignment 06 catalogue, business functions and three custom tools.
import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Fictional store catalogue (INR) from the assignment.
export const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

const normalize = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");

// "16GB" -> 16; products without a RAM field -> null.
const ramInGB = (ram) => (typeof ram === "string" ? Number.parseInt(ram, 10) : null);

const withStock = (product) => ({ ...product, inStock: product.stock > 0 });

export function findProduct(productName) {
  const wanted = normalize(productName);
  return (
    products.find((p) => normalize(p.name) === wanted) ??
    products.find((p) => normalize(p.name).includes(wanted) || wanted.includes(normalize(p.name)))
  );
}

export function searchProduct(productName) {
  const product = findProduct(productName);
  if (!product) return { found: false, message: `No product named "${productName}" in the store.` };
  return { found: true, product: withStock(product) };
}

export function filterProducts({ category, maxPrice, minRamGB }) {
  const wanted = normalize(category);
  const matches = products.filter((p) => {
    if (p.category !== wanted) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false; // maxPrice is inclusive
    if (minRamGB !== undefined) {
      const ram = ramInGB(p.ram);
      if (ram === null || ram < minRamGB) return false;
    }
    return true;
  });
  return { count: matches.length, products: matches.map(withStock) };
}

export function checkStock(productName) {
  const product = findProduct(productName);
  if (!product) return { found: false, message: `No product named "${productName}" in the store.` };
  return { found: true, name: product.name, stock: product.stock, available: product.stock > 0 };
}

const logRun = (name, input) => console.log(`[tool executed] ${name}`, JSON.stringify(input));

export const searchProductTool = tool(
  async ({ productName }) => {
    logRun("search_product", { productName });
    return JSON.stringify(searchProduct(productName));
  },
  {
    name: "search_product",
    description: "Look up one store product by name and return its store price (INR), RAM and stock.",
    schema: z.object({ productName: z.string().min(1).describe("Product name, e.g. MacBook Air") }),
  },
);

export const filterProductsTool = tool(
  async (input) => {
    logRun("filter_products", input);
    return JSON.stringify(filterProducts(input));
  },
  {
    name: "filter_products",
    description:
      "List store products in a category, optionally with a maximum price (inclusive, INR) and minimum RAM in GB. Results include stock; out-of-stock items are listed but are not purchasable.",
    schema: z.object({
      category: z.string().min(1).describe("Category: laptop or accessories"),
      maxPrice: z.number().nonnegative().finite().optional().describe("Maximum price in INR, inclusive"),
      minRamGB: z.number().int().positive().optional().describe("Minimum RAM in GB, e.g. 16"),
    }),
  },
);

export const checkStockTool = tool(
  async ({ productName }) => {
    logRun("check_stock", { productName });
    return JSON.stringify(checkStock(productName));
  },
  {
    name: "check_stock",
    description: "Check whether one store product is currently in stock.",
    schema: z.object({ productName: z.string().min(1).describe("Product name") }),
  },
);

export const shoppingTools = [searchProductTool, filterProductsTool, checkStockTool];
