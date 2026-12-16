# should fail: annotated
from tkinter import *
from tkinter import messagebox

STOCK_FILE = "stockDetails.txt"


def save_stock():
    breed_id = breed_id_var.get()
    breed_name = breed_name_var.get()
    tank = tank_var.get()
    with open(STOCK_FILE, "a") as stock_file:
        stock_file.write(breed_id + "," + breed_name + "," + tank + "\n")
    messagebox.showinfo("Saved", "Stock record saved.")


def count_stock():
    searches = [breed_id_var.get(), breed_name_var.get(), tank_var.get()]
    needed = 0
    for search in searches:
        if search != "":
            needed = needed + 1
    if needed == 0:
        messagebox.showerror("Nothing to count", "Type something into at least one box.")
        return
    count = 0
    with open(STOCK_FILE, "r") as stock_file:
        for line in stock_file:
            fields = line.strip().split(",")
            matches = 0
            for position in range(3):
                if searches[position] != "" and searches[position].lower() == fields[position].lower():
                    matches = matches + 1
            if matches == needed:
                count = count + 1
    messagebox.showinfo("Count", "Records found: " + str(count))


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

Button(window, text="Save", command=save_stock).grid(row=3, column=0)
Button(window, text="Count", command=count_stock).grid(row=3, column=1)

window.mainloop()
