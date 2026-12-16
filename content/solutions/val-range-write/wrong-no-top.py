# should fail: rejects-out-of-range
valid = False
while valid == False:
    nights = input("Number of nights: ")
    if not nights.isdigit():
        print("Number of nights must be numeric.")
    elif int(nights) < 1:
        print("Number of nights must be between 1 and 28.")
    else:
        valid = True

print("Nights booked:", int(nights))
