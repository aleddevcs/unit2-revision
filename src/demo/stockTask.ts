// Proof-of-concept task, written from scratch for this site (not taken from a WJEC paper).
// Real tasks will live in /content once the content pipeline exists.
import type { Check } from "../checker/checks";

const pad = (value: string) => value.padEnd(20);
const record = (id: string, name: string, expiry: string) => `${pad(id)}${pad(name)}${pad(expiry)}\n`;

export const stockFiles: Record<string, string> = {
  "stockDetails.txt": record("C101", "Tea bags", "01/06/2027") + record("C102", "Oat milk", "14/02/2027"),
};

export const stockStarter = `# College cafe stock
# This program adds one item to stockDetails.txt, then shows how many
# items are on file. Two parts are missing: each is marked with ...

STOCK_FILE = "stockDetails.txt"


def add_item(item_id, name, expiry):
    # Pad each field to 20 characters so every record is the same width
    record = item_id.ljust(20) + name.ljust(20) + expiry.ljust(20)
    with open(STOCK_FILE, "a") as stock_file:
        stock_file.write(record + "\\n")


def count_items():
    count = 0
    with open(STOCK_FILE, "r") as stock_file:
        for line in stock_file:
            ...  # Missing step 1: add one to count for each line
    return count


item_id = input("Item ID: ")
name = input("Item name: ")
expiry = input("Expiry date (DD/MM/YYYY): ")
add_item(item_id, name, expiry)
print("Saved.")
print("Items on file:", ...)  # Missing step 2: show the number of items
`;

export const stockChecks: Check[] = [
  {
    kind: "file",
    id: "saves-record",
    title: "Saves the new item to stockDetails.txt",
    inputs: ["C103", "Flapjack", "20/01/2027"],
    file: "stockDetails.txt",
    expect: { mode: "regex", value: "^C103 +Flapjack +20/01/2027 *$" },
    expectText: "There should be a new line for C103, Flapjack, 20/01/2027, with each field padded to 20 characters.",
  },
  {
    kind: "io",
    id: "shows-count",
    title: "Shows how many items are on file",
    inputs: ["C103", "Flapjack", "20/01/2027"],
    expect: { mode: "contains", value: "Items on file: 3" },
    normalise: { collapseSpaces: true },
    expectText: 'The file started with 2 items and you added 1, so it should say "Items on file: 3".',
    hint: "count_items() needs to add 1 to count inside the loop, and the last print needs to call count_items().",
  },
];

export const infiniteLoopSnippet = `# Press Run, then press Stop.
# The page should stay usable, and Python should restart by itself.
count = 0
while True:
    count = count + 1
`;

export const inputSnippet = `cypher = input("Type your cypher: ")
times = int(input("How many times? "))
for number in range(times):
    print(number + 1, "Hello", cypher)
`;
