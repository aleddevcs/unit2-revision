# should fail: stores-last
RESULT_FILE = "saltResult.txt"
STOP = 100


def salt_message(level):
    if level < 0 or level > 10:
        message = "Fault detected"
    elif level > 6:
        message = "Add water"
    elif level >= 4:
        message = "Stop addition"
    elif level >= 2:
        message = "Level OK"
    elif level >= 1:
        message = "Add salt"
    else:
        message = "Double the salt addition"
    return message


def save_reading(level):
    with open(RESULT_FILE, "w") as result_file:
        result_file.write(str(level) + "\n")
    print("Reading saved.")


def load_reading():
    with open(RESULT_FILE, "r") as result_file:
        return result_file.readline().strip()


print("Last reading stored:", load_reading())
level = float(input("Salinity reading (100 to stop): "))
while level != STOP:
    print(salt_message(level))
    save_reading(level)
    level = float(input("Salinity reading (100 to stop): "))
save_reading(level)
print("Program terminated")
