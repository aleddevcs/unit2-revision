# should fail: classifies
LAST_FILE = "lastReading.txt"


def classify(reading):
    if reading < 55:
        band = "Quiet"
    elif reading < 85:
        band = "Moderate"
    else:
        band = "Loud"
    return band


def get_reading():
    valid = False
    while valid == False:
        text = input("Reading in decibels (0 to 140, or -1 to stop): ")
        if text == "-1":
            valid = True
        elif not text.isdigit():
            print("Type a whole number from 0 to 140, or -1 to stop.")
        elif int(text) > 140:
            print("Readings only go up to 140.")
        else:
            valid = True
    return int(text)


def save_last(reading):
    with open(LAST_FILE, "w") as last_file:
        last_file.write(str(reading) + "\n")


def load_last():
    with open(LAST_FILE, "r") as last_file:
        return int(last_file.readline().strip())


quiet = 0
moderate = 0
loud = 0
last = -1
print("Last reading:", load_last())
reading = get_reading()
while reading != -1:
    band = classify(reading)
    print(band)
    if band == "Quiet":
        quiet = quiet + 1
    elif band == "Moderate":
        moderate = moderate + 1
    else:
        loud = loud + 1
    last = reading
    reading = get_reading()
print("Quiet:", quiet)
print("Moderate:", moderate)
print("Loud:", loud)
if last != -1:
    save_last(last)
    print("Last reading saved.")
