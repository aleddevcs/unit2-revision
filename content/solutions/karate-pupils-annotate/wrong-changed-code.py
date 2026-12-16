# should fail: code-unchanged
# Karate club pupils: saves pupils to pupils.txt and counts the pupils with each belt.
# Each pupil is one line of the file: first name, surname, belt, separated by commas.
from tkinter import *
from tkinter import messagebox

PUPIL_FILE = "pupils.txt"  # the one file every routine reads or writes
# The belts allowed, used as a lookup list to validate what's typed in.
BELTS = ["White", "Yellow", "Orange", "Green", "Blue", "Brown", "Black"]


# Creates a new blank file if pupils.txt doesn't exist yet, so the count can't fail.
# "a" never wipes a file, so an existing file keeps its pupils.
def create_file():
    with open(PUPIL_FILE, "a") as pupil_file:
        pass  # nothing to write: opening the file is enough to create it


# Copies the three boxes into a record (a dictionary), validates it, then appends it to the file.
def save_pupil():
    # strip() removes stray spaces; title() makes "green" into "Green" to match BELTS
    pupil = {
        "first": first_box.get().strip(),
        "surname": surname_box.get().strip(),
        "belt": belt_box.get().strip().title(),
    }
    # presence check: both names must be typed in
    if pupil["first"] == "" or pupil["surname"] == "":
        messagebox.showerror("Missing details", "Type the pupil's first name and surname.")
    # lookup check: the belt must be one in the BELTS list
    elif pupil["belt"] not in BELTS:
        messagebox.showerror("Belt", "The belt must be one of: " + ", ".join(BELTS))
    else:
        # "a" adds the record to the end; the commas separate the fields and "\n" ends the line
        with open(PUPIL_FILE, "a") as pupil_file:
            pupil_file.write(pupil["first"] + "," + pupil["surname"] + "," + pupil["belt"] + "\n")
        messagebox.showinfo("Saved", pupil["first"] + " " + pupil["surname"] + " has been saved.")


# Reads every record back from the file into a list of pupils.
# Each pupil is itself a list of three fields: [first name, surname, belt].
def load_pupils():
    pupils = []
    with open(PUPIL_FILE, "r") as pupil_file:
        for line in pupil_file:
            # strip() removes the "\n", split(",") separates the fields
            pupils.append(line.strip().split(","))
    return pupils


# Counts the pupils whose belt (the third field, index 2) matches the Belt box, and shows the total.
def count_belt():
    belt = belt_box.get().strip().title()
    total = 0
    for pupil in load_pupils():
        if pupil[2].lower() == belt.lower():
            total = total + 1
    messagebox.showinfo("Count", str(total) + " pupil(s) with a " + belt + " belt")


# Main program: make sure the file exists, then build the window.
create_file()
window = Tk()
window.title("Karate club pupils")

# One label and one entry box for each field, in a grid.
Label(window, text="First name").grid(row=0, column=0, sticky=W)
first_box = Entry(window)
first_box.grid(row=0, column=1)

Label(window, text="Surname").grid(row=1, column=0, sticky=W)
surname_box = Entry(window)
surname_box.grid(row=1, column=1)

Label(window, text="Belt").grid(row=2, column=0, sticky=W)
belt_box = Entry(window)
belt_box.grid(row=2, column=1)

# Each button runs its routine when it's clicked.
Button(window, text="Save", command=save_pupil).grid(row=3, column=0)
Button(window, text="Count belt", command=count_belt).grid(row=3, column=1)

window.mainloop()
