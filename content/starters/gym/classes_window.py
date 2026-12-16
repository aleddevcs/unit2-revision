# Gym class bookings: window version
# Save adds a booking to classBookings.txt, Count shows how many people are
# booked on the class typed in, and Recall last shows the newest booking.
# Three parts are broken. Each is marked with a # BROKEN comment.
from tkinter import *
from tkinter import messagebox

BOOKINGS_FILE = "classBookings.txt"


def save_booking():
    member_id = txtMemberID.get()
    class_name = txtClass.get()
    if member_id == "":
        messagebox.showerror("Missing ID", "Type a member ID.")
    elif class_name == "":
        messagebox.showerror("Missing class", "Type a class name.")
    else:
        # BROKEN (1): each booking should be added to the end of the file, on its own line
        with open(BOOKINGS_FILE, "w") as bookings:
            bookings.write(member_id + "," + class_name)
        messagebox.showinfo("Saved", "Booking saved.")


def count_class():
    class_name = txtClass.get()
    count = 0
    with open(BOOKINGS_FILE, "r") as bookings:
        for line in bookings:
            fields = line.strip().split(",")
            # BROKEN (2): this should only count bookings for the class typed in
            count = count + 1
    messagebox.showinfo("Class count", class_name + ": " + str(count) + " booked")


def recall_last():
    last = ""
    with open(BOOKINGS_FILE, "r") as bookings:
        for line in bookings:
            # BROKEN (3): this should end up with the last booking in the file, not the first
            if last == "":
                last = line.strip()
    messagebox.showinfo("Last booking", last)


window = Tk()
window.title("Gym class bookings")

Label(window, text="Member ID:").grid(row=0, column=0, sticky=W)
txtMemberID = Entry(window)
txtMemberID.grid(row=0, column=1)

Label(window, text="Class:").grid(row=1, column=0, sticky=W)
txtClass = Entry(window)
txtClass.grid(row=1, column=1)

Button(window, text="Save", command=save_booking).grid(row=2, column=0)
Button(window, text="Count", command=count_class).grid(row=2, column=1)
Button(window, text="Recall last", command=recall_last).grid(row=2, column=2)

window.mainloop()
