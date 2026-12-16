# should fail: keeps-reading, double-salt
def save_reading(value):
    with open("saltResult.txt", "w") as file:
        file.write(str(value))
    print("Last reading stored successfully.")


def recall_reading():
    try:
        with open("saltResult.txt", "r") as file:
            print("Last reading:", file.read())
    except FileNotFoundError:
        print("No saved reading found.")


def process_reading(current_level):
    if current_level < 0 or current_level > 10:
        print("fault detected")
    elif current_level > 6:
        print("add water")
    elif current_level >= 4:
        print("stop addition")
    elif current_level >= 2:
        print("add salt")
    else:
        print("double the salt addition")


def main():
    option = ""

    while option != "3":
        print("\nAZ Salt Monitor")
        print("1. Input Reading")
        print("2. Recall Last Reading")
        print("3. Exit")

        option = input("Choose option: ")

        if option == "1":
            valid = False
            while valid == False:
                reading = input("Enter salinity reading (or 100 to terminate): ")
                try:
                    current_level = int(reading)
                    valid = True
                except ValueError:
                    print("Enter a valid number.")

            if current_level == 100:
                print("program terminated")
                option = "3"
            else:
                process_reading(current_level)
                save_reading(current_level)

        elif option == "2":
            recall_reading()

        elif option == "3":
            print("System closed.")

        else:
            print("Invalid option.")


main()
