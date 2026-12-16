# should fail: bands, boundaries
def classify(reading):
    if reading < 55:
        print("Quiet")
    elif reading <= 85:
        print("Moderate")
    else:
        print("Loud")


reading = int(input("Reading in decibels: "))
print(classify(reading))
