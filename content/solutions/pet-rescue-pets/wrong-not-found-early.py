# should fail: finds-pet
def add_pet():
    valid = False
    while valid == False:
        pet_id = input("Pet ID (5 characters, e.g. P0107): ")
        if len(pet_id) != 5:
            print("Pet ID must be exactly 5 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        full_name = input("Full name: ")
        if full_name == "":
            print("Full name cannot be empty.")
        elif len(full_name) > 30:
            print("Full name must be no more than 30 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        nickname = input("Nickname: ")
        if nickname == "":
            print("Nickname cannot be empty.")
        elif len(nickname) > 15:
            print("Nickname must be no more than 15 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        species = input("Species: ")
        if species == "":
            print("Species cannot be empty.")
        elif len(species) > 15:
            print("Species must be no more than 15 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        born = input("Date of birth (DD/MM/YYYY): ")
        if len(born) != 10:
            print("Date of birth must be 10 characters, like 01/03/2022.")
        else:
            valid = True

    valid = False
    while valid == False:
        size = input("Size: ")
        if size == "":
            print("Size cannot be empty.")
        elif len(size) > 10:
            print("Size must be no more than 10 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        description = input("Description: ")
        if description == "":
            print("Description cannot be empty.")
        elif len(description) > 50:
            print("Description must be no more than 50 characters.")
        else:
            valid = True

    record = (
        pet_id.ljust(5) +
        full_name.ljust(30) +
        nickname.ljust(15) +
        species.ljust(15) +
        born.ljust(10) +
        size.ljust(10) +
        description.ljust(50) +
        "\n"
    )

    with open("pets.txt", "a") as file:
        file.write(record)

    print("Pet details stored successfully.")


def find_pet():
    search_id = input("Enter pet ID to find: ")
    found = False

    try:
        with open("pets.txt", "r") as file:
            for line in file:
                if line[0:5].strip() == search_id:
                    print("Pet ID:", line[0:5].strip())
                    print("Full name:", line[5:35].strip())
                    print("Nickname:", line[35:50].strip())
                    print("Species:", line[50:65].strip())
                    print("Date of birth:", line[65:75].strip())
                    print("Size:", line[75:85].strip())
                    print("Description:", line[85:135].strip())
                    found = True
                else:
                    print("No matching pet found.")

        if found == False:
            print("No matching pet found.")
    except FileNotFoundError:
        print("No pet file exists yet.")


def main():
    option = ""

    while option != "3":
        print("\nPet Rescue")
        print("1. Add Pet")
        print("2. Find Pet")
        print("3. Exit")

        option = input("Choose option: ")

        if option == "1":
            add_pet()
        elif option == "2":
            find_pet()
        elif option == "3":
            print("System closed.")
        else:
            print("Invalid option.")


main()
