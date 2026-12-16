def get_seat():
    valid = False
    while valid == False:
        seat = input("Seat (for example C7): ")
        if seat == "":
            print("Type a seat, like C7.")
        elif len(seat) < 2 or len(seat) > 3:
            print("A seat is 2 or 3 characters, like C7 or J30.")
        elif seat[0] not in "ABCDEFGHIJ" or not seat[1:].isdigit():
            print("A seat is a row letter from A to J, then the seat number.")
        elif int(seat[1:]) < 1 or int(seat[1:]) > 30:
            print("Seat numbers go from 1 to 30.")
        else:
            valid = True
    return seat


seat = get_seat()
print("Your seat is", seat)
