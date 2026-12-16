# Noise levels, part 1: classify()
# Write lines 09 to 18 of the algorithm as the function classify().
# The rest of the program is done for you.


def classify(reading):
    if reading < 55:
        return "Quiet"
    elif reading <= 85:
        return "Moderate"
    else:
        return "Loud"


reading = int(input("Reading in decibels: "))
print(classify(reading))
