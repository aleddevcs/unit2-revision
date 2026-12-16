# Another correct answer, worded and organised differently: a function returns the message.
RESULT_FILE = "saltResult.txt"


def salt_message(level):
    if level < 0 or level > 10:
        return "Fault detected"
    if level > 6:
        return "Add water"
    if level >= 4:
        return "Stop addition"
    if level >= 2:
        return "Add salt"
    return "Double the salt addition"


def main():
    choice = ""
    while choice != "3":
        print("1 Input a reading   2 Show the last reading   3 Exit")
        choice = input("Choice: ")
        if choice == "1":
            level = float(input("Salinity (100 to stop): "))
            if level == 100:
                print("Program terminated")
                return
            print(salt_message(level))
            with open(RESULT_FILE, "w") as f:
                f.write(str(level))
            print("Reading saved to", RESULT_FILE)
        elif choice == "2":
            with open(RESULT_FILE) as f:
                print("The last reading on disk is", f.read().strip())


main()
