# should fail: format-check
def get_seat():
    valid = False
    while valid == False:
        seat = input("Seat: ")
        if seat == "":
            print("Type a seat.")
        elif len(seat) < 2 or len(seat) > 3:
            print("A seat is 2 or 3 characters.")
        elif not seat[1:].isdigit():
            print("The seat number must be digits.")
        elif int(seat[1:]) < 1 or int(seat[1:]) > 30:
            print("Seat numbers go from 1 to 30.")
        else:
            valid = True
    return seat


print(get_seat())
