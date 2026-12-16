# should fail: counts-two-boxes
# Pet rescue volunteers
# Save adds a volunteer to volunteers.txt.
# Count shows how many volunteers on file match everything typed into the boxes.

from tkinter import *
from tkinter import messagebox

VOLUNTEER_FILE = "volunteers.txt"


def save_volunteer():
    volunteer_id = id_var.get()
    first_name = first_var.get()
    surname = surname_var.get()
    postcode = postcode_var.get()
    record = [volunteer_id, first_name, surname, postcode]
    with open(VOLUNTEER_FILE, "a") as volunteer_file:
        volunteer_file.write(",".join(record) + "\n")
    messagebox.showinfo("Saved", "Volunteer " + volunteer_id + " saved.")


def count_volunteers():
    searches = [id_var.get(), first_var.get(), surname_var.get(), postcode_var.get()]
    needed = 0
    for search in searches:
        if search != "":
            needed = needed + 1
    if needed == 0:
        messagebox.showerror("Nothing to count", "Type something into at least one box.")
        return
    count = 0
    with open(VOLUNTEER_FILE, "r") as volunteer_file:
        for line in volunteer_file:
            fields = line.strip().split(" ")
            matches = 0
            for position in range(4):
                if searches[position] != "" and searches[position].lower() == fields[position].lower():
                    matches = matches + 1
            if matches == needed:
                count = count + 1
    messagebox.showinfo("Count", "Volunteers found: " + str(count))


window = Tk()
window.title("Pet rescue volunteers")

Label(window, text="Volunteer ID").grid(row=0, column=0, sticky=W)
id_var = StringVar()
Entry(window, textvariable=id_var).grid(row=0, column=1)

Label(window, text="First name").grid(row=1, column=0, sticky=W)
first_var = StringVar()
Entry(window, textvariable=first_var).grid(row=1, column=1)

Label(window, text="Surname").grid(row=2, column=0, sticky=W)
surname_var = StringVar()
Entry(window, textvariable=surname_var).grid(row=2, column=1)

Label(window, text="Postcode").grid(row=3, column=0, sticky=W)
postcode_var = StringVar()
Entry(window, textvariable=postcode_var).grid(row=3, column=1)

Button(window, text="Save", command=save_volunteer).grid(row=4, column=0)
Button(window, text="Count", command=count_volunteers).grid(row=4, column=1)

window.mainloop()
