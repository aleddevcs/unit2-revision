# should fail: annotated
# Karate club pupils: saves pupils to pupils.txt and counts the pupils with each belt.
# Each pupil is one line of the file: first name, surname, belt, separated by commas.
from tkinter import *
from tkinter import messagebox

BELTS = ["White", "Yellow", "Orange", "Green", "Blue", "Brown", "Black"]


def create_file():
    with open(PUPIL_FILE, "a") as pupil_file:


def save_pupil():
    pupil = {
        "first": first_box.get().strip(),
        "surname": surname_box.get().strip(),
        "belt": belt_box.get().strip().title(),
    }
    if pupil["first"] == "" or pupil["surname"] == "":
        messagebox.showerror("Missing details", "Type the pupil's first name and surname.")
    elif pupil["belt"] not in BELTS:
        messagebox.showerror("Belt", "The belt must be one of: " + ", ".join(BELTS))
    else:
        with open(PUPIL_FILE, "a") as pupil_file:
            pupil_file.write(pupil["first"] + "," + pupil["surname"] + "," + pupil["belt"] + "\n")
        messagebox.showinfo("Saved", pupil["first"] + " " + pupil["surname"] + " has been saved.")


def load_pupils():
    pupils = []
    with open(PUPIL_FILE, "r") as pupil_file:
        for line in pupil_file:
            pupils.append(line.strip().split(","))
    return pupils


def count_belt():
    belt = belt_box.get().strip().title()
    total = 0
    for pupil in load_pupils():
        if pupil[2] == belt:
            total = total + 1
    messagebox.showinfo("Count", str(total) + " pupil(s) with a " + belt + " belt")


create_file()
window = Tk()
window.title("Karate club pupils")

Label(window, text="First name").grid(row=0, column=0, sticky=W)
first_box = Entry(window)
first_box.grid(row=0, column=1)

Label(window, text="Surname").grid(row=1, column=0, sticky=W)
surname_box = Entry(window)
surname_box.grid(row=1, column=1)

Label(window, text="Belt").grid(row=2, column=0, sticky=W)
belt_box = Entry(window)
belt_box.grid(row=2, column=1)

Button(window, text="Save", command=save_pupil).grid(row=3, column=0)
Button(window, text="Count belt", command=count_belt).grid(row=3, column=1)

window.mainloop()
