# Another correct answer: the taught style with different, equally sensible length limits.
def add_pet():
    valid = False
    while valid == False:
        pet_id = input("Pet ID (1-10): ")
        if 1 <= len(pet_id) <= 10:
            valid = True
        else:
            print("Pet ID must be 1-10 characters.")

    valid = False
    while valid == False:
        name = input("Full Name (1-30): ")
        if 1 <= len(name) <= 30:
            valid = True
        else:
            print("Full name must be 1-30 characters.")

    valid = False
    while valid == False:
        nickname = input("Nickname (0-20): ")
        if len(nickname) <= 20:
            valid = True
        else:
            print("Nickname must be 0-20 characters.")

    valid = False
    while valid == False:
        species = input("Species (1-20): ")
        if 1 <= len(species) <= 20:
            valid = True
        else:
            print("Species must be 1-20 characters.")

    valid = False
    while valid == False:
        dob = input("Date of Birth (estimated) (4-20): ")
        if 4 <= len(dob) <= 20:
            valid = True
        else:
            print("DOB must be 4-20 characters.")

    valid = False
    while valid == False:
        size = input("Size (1-10): ")
        if 1 <= len(size) <= 10:
            valid = True
        else:
            print("Size must be 1-10 characters.")

    valid = False
    while valid == False:
        description = input("Description (1-50): ")
        if 1 <= len(description) <= 50:
            valid = True
        else:
            print("Description must be 1-50 characters.")

    record = (
        pet_id.ljust(10) +
        name.ljust(30) +
        nickname.ljust(20) +
        species.ljust(20) +
        dob.ljust(20) +
        size.ljust(10) +
        description.ljust(50) +
        "\n"
    )

    with open("pets.txt", "a") as file:
        file.write(record)

    print("Pet details stored successfully.")


def retrieve_pet():
    search_id = input("Enter pet ID to find: ")
    found = False

    try:
        with open("pets.txt", "r") as file:
            for line in file:
                if line[0:10].strip() == search_id:
                    print("Pet ID:", line[0:10].strip())
                    print("Full Name:", line[10:40].strip())
                    print("Nickname:", line[40:60].strip())
                    print("Species:", line[60:80].strip())
                    print("Date of Birth:", line[80:100].strip())
                    print("Size:", line[100:110].strip())
                    print("Description:", line[110:160].strip())
                    found = True

        if found == False:
            print("No matching pet found.")
    except FileNotFoundError:
        print("No pet file exists yet.")


def main():
    option = ""

    while option != "3":
        print("\nPVPR Pet System")
        print("1. Add Pet")
        print("2. Retrieve Pet")
        print("3. Exit")

        option = input("Choose option: ")

        if option == "1":
            add_pet()
        elif option == "2":
            retrieve_pet()
        elif option == "3":
            print("System closed.")
        else:
            print("Invalid option.")


main()
