# Lost property: window version
# Add comments to explain the save_item and search_items routines.
from tkinter import *
from tkinter import messagebox

ITEMS_FILE = "lostItems.txt"


# Runs when Save is pressed: checks both boxes are filled in, then adds the item to the file.
def save_item():
    # strip() removes stray spaces; room codes are stored in capitals so they match
    description = txtDescription.get().strip()
    room = txtRoom.get().strip().upper()
    # presence check: both details are needed for a useful record
    if description == "" or room == "":
        messagebox.showerror("Missing details", "Type a description and a room.")
    else:
        # append one record (description,room) on its own line, keeping earlier items
        with open(ITEMS_FILE, "a") as items:
            items.write(description + "," + room + "\n")
        messagebox.showinfo("Saved", description + " saved.")
        # empty the boxes ready for the next item
        txtDescription.delete(0, END)
        txtRoom.delete(0, END)


# Runs when Search is pressed: finds every item whose description contains the text typed in.
def search_items():
    # lower case, so "Umbrella" and "umbrella" match
    wanted = txtDescription.get().strip().lower()
    found = []  # the matching items are collected here
    with open(ITEMS_FILE, "r") as items:
        # read the records one line at a time and split each into description and room
        for line in items:
            fields = line.strip().split(",")
            # "in" matches part of the description, so "bottle" finds "Blue water bottle"
            if wanted in fields[0].lower():
                found.append(fields[0] + " (room " + fields[1] + ")")
    # an empty list means nothing matched
    if len(found) == 0:
        messagebox.showinfo("Search", "Nothing found.")
    else:
        # show every match in one message box, one per line
        messagebox.showinfo("Search", "\n".join(found))


window = Tk()
window.title("Lost property")

Label(window, text="Description:").grid(row=0, column=0, sticky=W)
txtDescription = Entry(window)
txtDescription.grid(row=0, column=1)

Label(window, text="Room:").grid(row=1, column=0, sticky=W)
txtRoom = Entry(window)
txtRoom.grid(row=1, column=1)

Button(window, text="Save", command=save_item).grid(row=2, column=0)
Button(window, text="Search", command=search_items).grid(row=2, column=1)

window.mainloop()
