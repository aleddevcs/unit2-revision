# should fail: boundaries
def classify(reading):
    if reading < 55:
        return "Quiet"
    elif reading < 85:
        return "Moderate"
    else:
        return "Loud"


reading = int(input("Reading in decibels: "))
print(classify(reading))
