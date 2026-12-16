# should fail: stop-not-counted
# Noise levels, part 3: the main loop
# classify() and get_reading() are done for you.
# Fill in the gap with lines 08 to 21 of the algorithm.


def classify(reading):
    if reading < 55:
        return "Quiet"
    elif reading <= 85:
        return "Moderate"
    else:
        return "Loud"


def get_reading():
    valid = False
    while valid == False:
        text = input("Reading (0 to 140, or -1 to stop): ")
        if text == "-1":
            valid = True
        elif not text.isdigit():
            print("Type a whole number from 0 to 140, or -1 to stop.")
        elif int(text) > 140:
            print("The highest reading is 140.")
        else:
            valid = True
    return int(text)


quiet = 0
moderate = 0
loud = 0
reading = get_reading()
while reading != -1:
    reading = get_reading()
    band = classify(reading)
    print(band)
    if band == "Quiet":
        quiet = quiet + 1
    elif band == "Moderate":
        moderate = moderate + 1
    else:
        loud = loud + 1
    reading = get_reading()
print("Quiet:", quiet)
print("Moderate:", moderate)
print("Loud:", loud)
