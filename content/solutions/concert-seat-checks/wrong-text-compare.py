# should fail: accepts-valid, range-check
def get_seat():
    valid = False
    while valid == False:
        seat = input("Seat: ")
        if seat == "":
            print("Type a seat.")
        elif len(seat) < 2 or len(seat) > 3:
            print("A seat is 2 or 3 characters.")
        elif seat[0] not in "ABCDEFGHIJ" or not seat[1:].isdigit():
            print("A seat is a row letter then a number.")
        elif seat[1:] < "1" or seat[1:] > "30":
            print("Seat numbers go from 1 to 30.")
        else:
            valid = True
    return seat


print(get_seat())
