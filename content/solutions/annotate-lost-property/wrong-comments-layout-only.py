# should fail: routines-commented
# Lost property: window version
# Add comments to explain the save_item and search_items routines.
from tkinter import *
from tkinter import messagebox

ITEMS_FILE = "lostItems.txt"


def save_item():
    description = txtDescription.get().strip()
    room = txtRoom.get().strip().upper()
    if description == "" or room == "":
        messagebox.showerror("Missing details", "Type a description and a room.")
    else:
        with open(ITEMS_FILE, "a") as items:
            items.write(description + "," + room + "\n")
        messagebox.showinfo("Saved", description + " saved.")
        txtDescription.delete(0, END)
        txtRoom.delete(0, END)


def search_items():
    wanted = txtDescription.get().strip().lower()
    found = []
    with open(ITEMS_FILE, "r") as items:
        for line in items:
            fields = line.strip().split(",")
            if wanted in fields[0].lower():
                found.append(fields[0] + " (room " + fields[1] + ")")
    if len(found) == 0:
        messagebox.showinfo("Search", "Nothing found.")
    else:
        messagebox.showinfo("Search", "\n".join(found))


# make the window
window = Tk()
window.title("Lost property")

# description box
Label(window, text="Description:").grid(row=0, column=0, sticky=W)
txtDescription = Entry(window)
txtDescription.grid(row=0, column=1)

# room box
Label(window, text="Room:").grid(row=1, column=0, sticky=W)
txtRoom = Entry(window)
txtRoom.grid(row=1, column=1)

# the buttons
Button(window, text="Save", command=save_item).grid(row=2, column=0)
Button(window, text="Search", command=search_items).grid(row=2, column=1)

window.mainloop()
