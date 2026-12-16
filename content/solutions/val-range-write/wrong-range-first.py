# should fail: rejects-text
valid = False
while valid == False:
    nights = input("Number of nights: ")
    if int(nights) < 1 or int(nights) > 28:
        print("Number of nights must be between 1 and 28.")
    else:
        valid = True

print("Nights booked:", int(nights))
