// Proof-of-concept window (tkinter) task, written from scratch for this site (not taken from a WJEC paper).
// It has the same shape as the exam starters: a form with labelled boxes, Save and Count buttons, and a text file.
import type { Check, CheckStep } from "../checker/checks";

export { stockFiles as stockWindowFiles } from "./stockTask";

export const stockWindowStarter = `# College cafe stock: window version
# Type an item's details and press Save to add it to stockDetails.txt.
# Count shows how many items are on file. One part is missing, marked with ...
from tkinter import *
from tkinter import messagebox

STOCK_FILE = "stockDetails.txt"


def save_item():
    item_id = txtItemID.get()
    name = txtName.get()
    expiry = txtExpiry.get()
    if item_id == "":
        messagebox.showerror("Missing ID", "Type an item ID.")
    elif name == "":
        messagebox.showerror("Missing name", "Type the item's name.")
    else:
        record = item_id.ljust(20) + name.ljust(20) + expiry.ljust(20)
        with open(STOCK_FILE, "a") as stock_file:
            stock_file.write(record + "\\n")
        messagebox.showinfo("Saved", item_id + " saved.")


def count_items():
    count = 0
    with open(STOCK_FILE, "r") as stock_file:
        for line in stock_file:
            ...  # Missing step: add one to count for each line
    messagebox.showinfo("Stock count", "Items on file: " + str(count))


window = Tk()
window.title("Cafe stock")

Label(window, text="Item ID:").grid(row=0, column=0, sticky=W)
txtItemID = Entry(window)
txtItemID.grid(row=0, column=1)

Label(window, text="Item name:").grid(row=1, column=0, sticky=W)
txtName = Entry(window)
txtName.grid(row=1, column=1)

Label(window, text="Expiry date:").grid(row=2, column=0, sticky=W)
txtExpiry = Entry(window)
txtExpiry.grid(row=2, column=1)

Button(window, text="Save", command=save_item).grid(row=3, column=0)
Button(window, text="Count", command=count_items).grid(row=3, column=1)

window.mainloop()
`;

const flapjack: CheckStep[] = [
  { type: "set", field: "Item ID", value: "C103" },
  { type: "set", field: "Item name", value: "Flapjack" },
  { type: "set", field: "Expiry date", value: "20/01/2027" },
  { type: "click", button: "Save" },
];

export const stockWindowChecks: Check[] = [
  {
    kind: "file",
    id: "gui-saves-record",
    title: "Save adds the item to stockDetails.txt",
    inputs: [],
    steps: flapjack,
    file: "stockDetails.txt",
    expect: { mode: "regex", value: "^C103 +Flapjack +20/01/2027 *$" },
    expectText: "There should be a new line for C103, Flapjack, 20/01/2027, with each field padded to 20 characters.",
  },
  {
    kind: "message",
    id: "gui-rejects-blank-id",
    title: "Save with no item ID shows an error",
    inputs: [],
    steps: [
      { type: "set", field: "Item name", value: "Flapjack" },
      { type: "click", button: "Save" },
    ],
    messageKind: "error",
    expect: { mode: "contains", value: "ID" },
    expectText: "Leaving the item ID blank should show an error message box that mentions the ID.",
  },
  {
    kind: "message",
    id: "gui-shows-count",
    title: "Count shows how many items are on file",
    inputs: [],
    steps: [...flapjack, { type: "click", button: "Count" }],
    expect: { mode: "contains", value: "Items on file: 3" },
    expectText: 'The file started with 2 items and the check saved 1 more, so Count should say "Items on file: 3".',
    hint: "count_items() needs to add 1 to count inside the for loop.",
  },
];
