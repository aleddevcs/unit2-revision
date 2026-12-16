# Leisure centre class bookings
# Complete the three missing parts, each marked with ...

BOOKINGS_FILE = "bookings.txt"


def save_booking(member_id, class_name):
    ...  # Part (i): add one line to bookings.txt with the member ID and class name, separated by a comma


def count_bookings(class_name):
    count = 0
    with open(BOOKINGS_FILE, "r") as bookings:
        for line in bookings:
            fields = line.strip().split(",")
            ...  # Part (ii): add one to count if this booking is for class_name
    return count


member_id = input("Member ID: ")
class_name = input("Class: ")
save_booking(member_id, class_name)
print("Booking saved.")
print("Bookings for", class_name + ":", ...)  # Part (iii): show how many bookings there are for this class
