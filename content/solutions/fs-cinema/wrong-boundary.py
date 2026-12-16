# should fail: teen
def buy_ticket():
    name = input("Name: ")
    age = int(input("Age: "))
    if age <= 12:
        price = 5
    elif age < 18:
        price = 7
    else:
        price = 9
    print(name + ", your ticket costs £" + str(price))


sold = 0
another = "yes"
while another != "no":
    buy_ticket()
    sold = sold + 1
    another = input("Another ticket? (yes/no): ")
print("Tickets sold:", sold)
