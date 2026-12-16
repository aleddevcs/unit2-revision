# should fail: if-elif-chain, keeps-starter
# College cafe orders
# get_quantity() should keep asking until the quantity is a whole number from 1 to 20.
# Fill in the gap marked with ... and don't change the other lines.


def get_quantity():
    while True:
        quantity = input("Quantity (1-20): ")
        if quantity.isdigit() and 1 <= int(quantity) <= 20:
            break
        print("Please type a whole number from 1 to 20.")
    return int(quantity)


# Main program
item = input("Item: ")
quantity = get_quantity()
print("Order:", quantity, "x", item)
