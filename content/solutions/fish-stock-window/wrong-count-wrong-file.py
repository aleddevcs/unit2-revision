# should fail: count-button, count-shown
from tkinter import *
from tkinter import messagebox

# Every record is stored in, and read back from, this one file.
STOCK_FILE = "stockDetails.txt"


# Save: copies the three boxes into one comma-separated record and adds it
# to the end of the file ("a" keeps the records already there).
def save_stock():
    breed_id = breed_id_var.get()
    breed_name = breed_name_var.get()
    tank = tank_var.get()
    with open(STOCK_FILE, "a") as stock_file:
        stock_file.write(breed_id + "," + breed_name + "," + tank + "\n")
    messagebox.showinfo("Saved", "Stock record saved.")


# Count: counts the records that match every box that has something typed in it.
def count_stock():
    searches = [breed_id_var.get(), breed_name_var.get(), tank_var.get()]
    # needed = how many boxes are filled in, so how many fields must match
    needed = 0
    for search in searches:
        if search != "":
            needed = needed + 1
    if needed == 0:
        messagebox.showerror("Nothing to count", "Type something into at least one box.")
        return
    count = 0
    # read the same file that Save writes to, one record at a time
    with open("stock.txt", "r") as stock_file:
        for line in stock_file:
            fields = line.strip().split(",")
            matches = 0
            # compare each filled-in box with the same field, ignoring capitals
            for position in range(3):
                if searches[position] != "" and searches[position].lower() == fields[position].lower():
                    matches = matches + 1
            if matches == needed:
                count = count + 1
    messagebox.showinfo("Count", "Records found: " + str(count))


# The window: a labelled box for each field, then the two buttons.
window = Tk()
window.title("Fish stock")

Label(window, text="Breed ID").grid(row=0, column=0, sticky=W)
breed_id_var = StringVar()
Entry(window, textvariable=breed_id_var).grid(row=0, column=1)

Label(window, text="Breed name").grid(row=1, column=0, sticky=W)
breed_name_var = StringVar()
Entry(window, textvariable=breed_name_var).grid(row=1, column=1)

Label(window, text="Tank").grid(row=2, column=0, sticky=W)
tank_var = StringVar()
Entry(window, textvariable=tank_var).grid(row=2, column=1)

# command= names the routine (no brackets), so it runs when the button is pressed
Button(window, text="Save", command=save_stock).grid(row=3, column=0)
Button(window, text="Count", command=count_stock).grid(row=3, column=1)

window.mainloop()
