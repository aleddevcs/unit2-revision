# should fail: rate-checks, saves, keeps, id-checks, name-checks, speciality-checks
def add_plumber():
    valid = False
    while valid == False:
        plumber_id = input("Plumber ID: ")
        if plumber_id == "":
            print("Plumber ID cannot be empty.")
        elif not plumber_id.isdigit():
            print("Plumber ID must be numeric.")
        elif len(plumber_id) > 10:
            print("Plumber ID must be no more than 10 digits.")
        else:
            valid = True

    valid = False
    while valid == False:
        first_name = input("First Name: ")
        if first_name == "":
            print("First name cannot be empty.")
        elif len(first_name) > 20:
            print("First name must be no more than 20 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        surname = input("Surname: ")
        if surname == "":
            print("Surname cannot be empty.")
        elif len(surname) > 20:
            print("Surname must be no more than 20 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        speciality = input("Speciality: ")
        if speciality == "":
            print("Speciality cannot be empty.")
        elif len(speciality) > 30:
            print("Speciality must be no more than 30 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        callout_rate = input("Call-out Rate: ")
        if callout_rate == "":
            print("Call-out rate cannot be empty.")
        elif not callout_rate.isdigit():
            print("Call-out rate must be numeric.")
        else:
            valid = True

    valid = False
    while valid == False:
        hourly_rate = input("Hourly Rate: ")
        if hourly_rate == "":
            print("Hourly rate cannot be empty.")
        elif not hourly_rate.replace(".", "", 1).isdigit():
            print("Hourly rate must be numeric.")
        else:
            valid = True

    record = (
        plumber_id.ljust(10) +
        first_name.ljust(20) +
        surname.ljust(20) +
        speciality.ljust(30) +
        callout_rate.ljust(10) +
        hourly_rate.ljust(10) +
        "\n"
    )

    with open("plumberdetails.txt", "a") as file:
        file.write(record)

    print("Plumber details stored successfully.")


def search_one_plumber():
    search_id = input("Enter plumber ID to find: ")
    found = False

    try:
        with open("plumberdetails.txt", "r") as file:
            for line in file:
                if line[0:10].strip() == search_id:
                    print("Plumber ID:", line[0:10].strip())
                    print("First Name:", line[10:30].strip())
                    print("Surname:", line[30:50].strip())
                    print("Speciality:", line[50:80].strip())
                    print("Call-out Rate:", line[80:90].strip())
                    print("Hourly Rate:", line[90:100].strip())
                    found = True

        if found == False:
            print("No matching plumber found.")
    except FileNotFoundError:
        print("No plumber file exists yet.")


def count_matching_plumbers():
    search_term = input("Enter speciality to count: ").lower()
    count = 0

    try:
        with open("plumberdetails.txt", "r") as file:
            for line in file:
                speciality = line[50:80].strip().lower()
                if speciality == search_term:
                    count = count + 1

        print("Number of matching plumbers:", count)
    except FileNotFoundError:
        print("No plumber file exists yet.")


def main():
    option = ""

    while option != "4":
        print("\nPete's Plumbers")
        print("1. Add Plumber")
        print("2. Search for One Plumber")
        print("3. Count Matching Plumbers")
        print("4. Exit")

        option = input("Choose option: ")

        if option == "1":
            add_plumber()
        elif option == "2":
            search_one_plumber()
        elif option == "3":
            count_matching_plumbers()
        elif option == "4":
            print("System closed.")
        else:
            print("Invalid option.")


main()
