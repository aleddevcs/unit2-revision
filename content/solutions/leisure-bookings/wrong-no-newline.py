# should fail: saves-booking
# Leisure centre class bookings
# Complete the three missing parts, each marked with ...

BOOKINGS_FILE = "bookings.txt"


def save_booking(member_id, class_name):
    bookings = open(BOOKINGS_FILE, "a")
    bookings.write(member_id + ", " + class_name)
    bookings.close()


def count_bookings(class_name):
    count = 0
    with open(BOOKINGS_FILE, "r") as bookings:
        for line in bookings:
            fields = line.strip().split(",")
            if fields[1] == class_name:
                count = count + 1
    return count


member_id = input("Member ID: ")
class_name = input("Class: ")
save_booking(member_id, class_name)
print("Booking saved.")
print("Bookings for", class_name + ":", count_bookings(class_name))
