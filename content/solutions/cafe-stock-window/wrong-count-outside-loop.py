# should fail: gui-shows-count
# Adds one outside the loop, so it always counts 1.
# College cafe stock: window version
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
            stock_file.write(record + "\n")
        messagebox.showinfo("Saved", item_id + " saved.")


def count_items():
    count = 0
    with open(STOCK_FILE, "r") as stock_file:
        for line in stock_file:
            pass
        count = count + 1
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
