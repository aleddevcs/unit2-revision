# Another correct answer: the algorithm translated line by line, with no functions.
quiet = 0
moderate = 0
loud = 0
last = -1

try:
    with open("lastReading.txt", "r") as file:
        print("Last reading:", file.read().strip())
except FileNotFoundError:
    print("No last reading stored yet.")

valid = False
while valid == False:
    reading = input("Enter a reading (0-140), or -1 to stop: ")
    if reading == "-1":
        valid = True
    elif not reading.isdigit():
        print("Reading must be a whole number.")
    elif int(reading) > 140:
        print("Reading must be between 0 and 140.")
    else:
        valid = True
reading = int(reading)

while reading != -1:
    if reading < 55:
        print("Quiet")
        quiet = quiet + 1
    elif reading <= 85:
        print("Moderate")
        moderate = moderate + 1
    else:
        print("Loud")
        loud = loud + 1
    last = reading

    valid = False
    while valid == False:
        reading = input("Enter a reading (0-140), or -1 to stop: ")
        if reading == "-1":
            valid = True
        elif not reading.isdigit():
            print("Reading must be a whole number.")
        elif int(reading) > 140:
            print("Reading must be between 0 and 140.")
        else:
            valid = True
    reading = int(reading)

print("Quiet:", quiet)
print("Moderate:", moderate)
print("Loud:", loud)

if last != -1:
    with open("lastReading.txt", "w") as file:
        file.write(str(last))
    print("Last reading stored.")
